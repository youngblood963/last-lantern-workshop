import csv
from email.message import Message
import io
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import direct_candidate
import release
import validate_pages

ART = 'neon-in-the-snow/devtest/assets/fire sprite.webp'

class ReleaseTest(unittest.TestCase):
    def setUp(self):
        sandbox = tempfile.TemporaryDirectory()
        self.addCleanup(sandbox.cleanup)
        self.root = Path(sandbox.name)
        self.paths = [Path(ART), Path('index.html'), Path('docs/review.jpg')]
        for path in self.paths:
            target = self.root / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(b'sample file data')
        self.row = {'path': ART, 'project': 'Neon in the Snow', 'environment': 'devtest',
                    'bytes': '16', 'sha256': release.checksum(self.root / ART),
                    'content_type': 'image/webp'}
        self.row['url'] = release.asset_url(self.row)
        self.mock_tracked = patch.object(release, 'tracked', return_value=self.paths)
        self.mock_tracked.start()
        self.addCleanup(self.mock_tracked.stop)

    def test_immutable_url_keeps_filename_and_encodes_spaces(self):
        self.assertTrue(self.row['url'].endswith(self.row['sha256'] + '/fire%20sprite.webp'))
        self.assertEqual(list(release.checked_artwork(self.root, [self.row])), [self.row])

    def test_changed_or_nonpublic_files_cannot_enter_manifest(self):
        with self.assertRaises(ValueError):
            list(release.checked_artwork(self.root, [{**self.row, 'bytes': '17'}]))
        with self.assertRaises(ValueError):
            list(release.checked_artwork(self.root, [{**self.row, 'path': 'docs/review.jpg'}]))

    def test_remote_verification_checks_bytes_and_metadata(self):
        response = io.BytesIO(b'sample file data')
        response.headers = Message()
        response.headers['Content-Type'] = 'image/webp'
        response.headers['Cache-Control'] = release.IMMUTABLE_CACHE
        response.geturl = lambda: self.row['url']
        with patch.object(release, 'urlopen', return_value=response):
            release.verify_remote(self.row)
        response = io.BytesIO(b'changed file data')
        response.headers = Message()
        response.headers['Content-Type'] = 'image/webp'
        response.headers['Cache-Control'] = release.IMMUTABLE_CACHE
        response.geturl = lambda: self.row['url']
        with patch.object(release, 'urlopen', return_value=response):
            with self.assertRaisesRegex(ValueError, 'Checksum mismatch'):
                release.verify_remote(self.row)

    def test_candidate_keeps_the_offline_shell_urls_byte_identical(self):
        with tempfile.TemporaryDirectory() as directory:
            site = Path(directory)
            shell = site / 'veiled-moon' / 'index.html'
            shell.parent.mkdir()
            original = b'<head><link rel="stylesheet" href="styles.css"></head><script src="app.js"></script>'
            shell.write_bytes(original)
            release.publish_artwork_references(site, [])
            self.assertEqual(shell.read_bytes(), original)

    def test_candidate_respects_html_base_and_keeps_svg_fragments(self):
        output = self.root / 'candidate'
        page = output / 'route127/devtest/index.html'
        page.parent.mkdir(parents=True)
        page.write_text(
            '<head><base href="../playtest/"></head>'
            '<img src="assets/ui/icons.svg?v=old#bag">'
            '<img src="../devtest/assets/ui/icons.svg#door">'
            '<a href="https://other.example/route127/playtest/assets/ui/icons.svg">other</a>',
            encoding='utf-8',
        )
        local_path = 'route127/playtest/assets/ui/icons.svg'
        hosted = 'https://assets.lastlanternworkshop.com/icons.svg'
        release.publish_artwork_references(output, [{'path': local_path, 'url': hosted}])
        html = page.read_text(encoding='utf-8')
        self.assertIn('src="' + hosted + '#bag"', html)
        self.assertIn('src="../devtest/assets/ui/icons.svg#door"', html)
        self.assertIn('href="https://other.example/' + local_path + '"', html)
        self.assertRegex(html, r'src="/artwork-hosting\.js\?v=[0-9a-f]{16}"')

    def test_retired_luna_devtest_publishes_only_redirect(self):
        self.assertFalse(release.development_file(Path('lunas-game/devtest/index.html')))
        for path in ('lunas-game/devtest/game.mjs', 'lunas-game/devtest/courtyard.css',
                     'lunas-game/devtest/art/example.webp', 'lunas-game/devtest/tests/browser.py',
                     'development_archive/lunas-game/devtest/index.html'):
            self.assertTrue(release.development_file(Path(path)), path)
        for path in ('lunas-game/index.html', 'lunas-game/play/index.html',
                     'lunas-game/play/game.mjs', 'lunas-game/adventure-lab/index.html'):
            self.assertFalse(release.development_file(Path(path)), path)

    def test_private_route127_trees_excluded_from_pages_and_artwork(self):
        private = ('route127/private-playtest', 'route127/backend', 'route127/online-game',
                   'Route127/Online-Game')
        public = ('route127/devtest', 'route127/playtest')
        for directory in private + public:
            path = Path(directory) / 'sample.webp'
            target = self.root / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(b'sample file data')
            self.paths.append(path)
            row = {**self.row, 'path': path.as_posix(), 'project': 'Route 127'}
            with self.subTest(directory=directory):
                if directory in private:
                    self.assertTrue(release.development_file(path))
                    with self.assertRaisesRegex(ValueError, 'not eligible'):
                        list(release.checked_artwork(self.root, [row]))
                else:
                    self.assertFalse(release.development_file(path))
                    self.assertEqual(list(release.checked_artwork(self.root, [row])), [row])
        output = self.root / 'candidate'
        with patch.object(release, 'reviewed_rows', return_value=[]), \
                patch.object(release, 'publish_artwork_references'):
            release.stage(self.root, None, output, None)
        for directory in private:
            self.assertFalse((output / directory).exists())
            self.assertTrue((self.root / directory / 'sample.webp').is_file())
        for directory in public:
            self.assertTrue((output / directory / 'sample.webp').is_file())

    def test_historical_receipts_do_not_reintroduce_private_artwork(self):
        public_row = {**self.row, 'path': 'route127/playtest/sample.webp', 'project': 'Route 127'}
        private_rows = [{**self.row, 'path': f'{directory}/sample.webp', 'project': 'Route 127'}
                        for directory in ('route127/private-playtest', 'route127/backend',
                                          'route127/online-game', 'Route127/Online-Game')]
        shared = [self.row, *private_rows]
        manifests = {'migration-artwork.csv': [public_row],
                     'route127-legacy-public-artwork.csv': [],
                     'shared-public-artwork.csv': shared}
        with patch.object(direct_candidate, 'routes',
                          return_value={public_row['path']: release.asset_url(public_row)}), \
                patch.object(direct_candidate, 'manifest', side_effect=lambda path: manifests[path.name]):
            self.assertEqual(direct_candidate.selected(self.root), [public_row, self.row])
        self.assertEqual(shared, [self.row, *private_rows])

    def test_pages_validator_rejects_each_private_route127_tree(self):
        for directory in ('route127/private-playtest', 'route127/backend', 'route127/online-game'):
            with tempfile.TemporaryDirectory() as temporary, self.subTest(directory=directory):
                site = Path(temporary)
                (site / directory).mkdir(parents=True)
                with self.assertRaisesRegex(ValueError, 'Private Route 127 files leaked'):
                    validate_pages.validate(site, self.root)

    def test_stage_rechecks_remote_and_excludes_only_approved_art(self):
        receipt, omissions, stage = (self.root / name for name in ('receipt.csv', 'omit.txt', 'stage'))
        with receipt.open('w') as handle:
            writer = csv.DictWriter(handle, fieldnames=self.row)
            writer.writeheader()
            writer.writerow(self.row)
        omissions.write_text(ART + '\n')
        with patch.object(release, 'verify_remote', side_effect=OSError('unreachable')):
            with self.assertRaises(OSError):
                release.stage(self.root, receipt, stage, omissions)
        self.assertFalse(stage.exists())
        with patch.object(release, 'verify_remote') as check:
            release.stage(self.root, receipt, stage, omissions)
            check.assert_called_once()
        self.assertTrue((stage / 'index.html').exists())
        self.assertFalse((stage / ART).exists())
        self.assertFalse((stage / 'docs/review.jpg').exists())
        self.assertTrue((self.root / ART).exists())

if __name__ == '__main__':
    unittest.main()
