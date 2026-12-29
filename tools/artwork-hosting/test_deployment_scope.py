import unittest
from deployment_scope import classify, GAMES, BATCHES, MEDIA, WEBSITE_FILES
from publish_changed import changed_rows

class DeploymentScopeTest(unittest.TestCase):
    def active(self, paths):
        scope = classify(paths)
        return {game for game in GAMES if scope[game]}

    def test_each_independent_project(self):
        for path, game in (
            ('my-beautiful-nightmares/devtest/game.mjs','mbn'),
            ('route127/playtest/runtime/roads.js','route127'),
            ('neon-in-the-snow/devtest/app.js','neon'),
            ('combat-chess/play/game.mjs','chess'),
            ('veiled-moon/app.js','veiled'),
            ('metalkeep/index.html','metalkeep'),
            ('metalkeep/metalkeep-theme.css','metalkeep'),
            ('lantern/index.html','lantern'),
            ('lunas-game/play/game.mjs','luna'),
            ('lunas-game/adventure-lab/engine.js','adventure_lab'),
            ('brass-broker/devtest/index.html','brass'),
            ('tnwl-review-693afcc6ba.html','tnwl'),
            ('reading/8f3ca47d9b6e/gift.js','audiobook'),
            ('reading/8f3ca47d9b6e/runtime/engine.js','audiobook'),
            ('lantern-keeper/worker.js','keeper'),
            ('tools/neon-cloud/index.js','neon'),
            ('route127/backend/worker.js','route127'),
            ('lunas-game/devtest/tests/adventure-engine.test.mjs','adventure_lab'),
            ('lunas-game/devtest/tests/engine.test.mjs','luna'),
        ):
            with self.subTest(path=path):
                self.assertEqual(self.active([path]), {game})
                scope = classify([path])
                self.assertFalse(scope['website'] or scope['full'])
                self.assertFalse(any(scope[k] for k in (*BATCHES,*MEDIA,'artwork')))
                self.assertEqual(scope['site'], game != 'keeper')
                self.assertEqual(scope['browser'], game != 'keeper')

    def test_website_only(self):
        for path in sorted(WEBSITE_FILES | {'assets/workshop/homepage.css'}):
            with self.subTest(path=path):
                scope = classify([path])
                self.assertTrue(scope['website'] and scope['browser'] and scope['site'])
                self.assertFalse(any(scope[key] for key in (*GAMES,*BATCHES,*MEDIA,'full')))
        self.assertFalse(self.active(WEBSITE_FILES))

    def test_mixed_and_cumulative(self):
        paths = ['reading/8f3ca47d9b6e/index.html','brass-broker/devtest/index.html',
                 'docs/adventure-studio/The-Thirteenth-Card-Story-Bible.md','index.html']
        self.assertEqual(self.active(paths), {'audiobook','brass'})
        self.assertTrue(classify(paths)['website'])
        self.assertEqual(self.active(['lunas-game/devtest/tests/browser.py']), {'luna','adventure_lab'})

    def test_docs_and_retired_source(self):
        for path in ('brass-broker/docs/bible.md','route127/README.md','docs/route127/info.json',
                     'docs/adventure-studio/The-Thirteenth-Card-Story-Bible.md',
                     'development_archive/lunas-game/devtest/index.html'):
            scope=classify([path])
            self.assertFalse(any(scope.values()), path)

    def test_shared_and_unknown_fail_closed(self):
        for path in ('tools/artwork-hosting/release.py','assets/common.js','shared-runtime.js',
                     '.github/workflows/direct-r2-pages.yml','unknown-project/index.html'):
            scope=classify([path])
            self.assertTrue(all(scope[g] for g in GAMES))
            self.assertTrue(scope['website'] and scope['site'] and scope['browser'])
            self.assertFalse(any(scope[k] for k in (*MEDIA,*BATCHES,'artwork','full')))

    def test_media(self):
        for path in ('docs/audio-archive/cogs-and-coin/soundtrack-manifest.json','docs/audio-archive/cogs-and-coin/clockwork-alley.mp3'):
            self.assertEqual(self.active([path]), {'brass'})
            self.assertTrue(classify([path])['project_audio'])
        scope=classify(['docs/audio-archive/lottie-final-batch-one/SHA256SUMS'])
        self.assertTrue(scope['lottie_final'] and scope['mbn'])
        self.assertFalse(scope['old_woman'] or scope['curtain_music'])
        scope=classify(['docs/artwork-hosting/mbn-chapter-title-artwork.csv'])
        self.assertTrue(scope['artwork'])
        self.assertEqual(self.active(['docs/artwork-hosting/mbn-chapter-title-artwork.csv']), {'mbn'})
        self.assertEqual(self.active(['docs/audio-archive/wintermere/chapter-01/manifest.json']), {'audiobook','adventure_lab'})
        self.assertTrue(classify(['docs/audio-archive/wintermere/chapter-01/manifest.json'])['wintermere_audio'])
        self.assertTrue(classify(['docs/artwork-archive/wintermere/chapter-01/manifest.json'])['wintermere_artwork'])
        self.assertTrue(classify(['brass-broker/devtest/art/object.webp'])['artwork'])
        self.assertEqual(self.active(['brass-broker/devtest/art/object.webp']), {'brass'})

    def test_full(self):
        self.assertTrue(all(classify([],True).values()))
    def test_changed_rows(self):
        first = {'path':'a','sha256':'one','bytes':'10','content_type':'image/webp'}
        second = {**first,'path':'b'}
        self.assertEqual(changed_rows([first,second],{'a':first}),[second])
        self.assertEqual(changed_rows([first],{'a':{**first,'sha256':'old'}}),[first])
        self.assertEqual(changed_rows([first],{'a':first}),[])

