"""A public Cogs release stays pinned when DEVTEST is changed."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from direct_candidate import publish_cogs_coin

class CogsReleaseTest(unittest.TestCase):
    def test_pinned_snapshot_excludes_development_files(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)/'repo';root.mkdir()
            subprocess.run(['git','init','-q',str(root)],check=True)
            def git(*args):
                return subprocess.check_output(['git','-C',str(root),*args],text=True).strip()
            git('config','user.email','test@example.invalid');git('config','user.name','Test')
            source=root/'brass-broker/devtest'
            names=('index.html','audio.js','start.js','shop.png','interface/victorian.css',
                   'branding/clockwork.js','branding/cogs-and-coin-transparent.png',
                   'branding/cogs-and-coin-transparent.webm','rooms/opening-city.webp',
                   'tests/example.js','index.baseline.html','phase1-baseline.html','notes.md')
            for name in names:
                path=source/name;path.parent.mkdir(parents=True,exist_ok=True)
                path.write_text('<meta name="robots" content="noindex,nofollow">approved' if name=='index.html' else 'approved')
            git('add','.');git('commit','-qm','approved')
            revision=git('rev-parse','HEAD')
            (root/'brass-broker/public-release.json').write_text(json.dumps({'revision':revision}))
            (source/'audio.js').write_text('unapproved DEVTEST change')
            git('add','.');git('commit','-qm','dev experiment')
            site=Path(d)/'site'
            publish_cogs_coin(root,site)
            play=site/'brass-broker/play'
            self.assertEqual((play/'audio.js').read_text(),'approved')
            self.assertIn('https://lastlanternworkshop.com/brass-broker/play/',(play/'index.html').read_text())
            self.assertNotIn('noindex',(play/'index.html').read_text())
            for name in ('tests','index.baseline.html','phase1-baseline.html','notes.md'):
                self.assertFalse((play/name).exists())
            self.assertEqual((source/'audio.js').read_text(),'unapproved DEVTEST change')
