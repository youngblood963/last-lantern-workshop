import unittest
from deployment_scope import classify, GAMES
from project_audio_scope import PROJECTS, ARCHIVE, BOOTSTRAP_BASE, BOOTSTRAP_FILES, REVIEWED_BLOBS, RECEIPT, verify_bootstrap, selected_projects

class ProjectAudioScopeTest(unittest.TestCase):
    def active(self, paths, approved=frozenset()):
        s=classify(paths, approved_audio_paths=approved)
        return {g for g in GAMES if s[g]}, s

    def test_independent_project_audio(self):
        for slug,(game, _) in PROJECTS.items():
            paths=[f'{ARCHIVE}{slug}/soundtrack-manifest.json', f'{ARCHIVE}{slug}/theme.mp3']
            with self.subTest(slug=slug):
                games, scope=self.active(paths)
                self.assertEqual(games,{game})
                self.assertTrue(scope['project_audio'])
                self.assertFalse(scope['website'] or scope['full'] or scope['wintermere_audio'])
                self.assertEqual(selected_projects(paths),[slug])
        self.assertEqual(selected_projects([f'{ARCHIVE}cogs-and-coin/a.mp3',f'{ARCHIVE}route127/b.mp3']), ['cogs-and-coin','route127'])

    def fixture(self):
        old={p:'a'*40 for p in BOOTSTRAP_FILES}
        new={p:'b'*40 for p in BOOTSTRAP_FILES}|REVIEWED_BLOBS
        receipt={'base':BOOTSTRAP_BASE,'project':'cogs-and-coin','files':{p:{'before':old[p],'after':new[p]} for p in BOOTSTRAP_FILES}}
        paths=list(BOOTSTRAP_FILES|{RECEIPT})+[f'{ARCHIVE}cogs-and-coin/theme.mp3','brass-broker/devtest/audio.js']
        def blob(rev,p):return (old if rev==BOOTSTRAP_BASE else new).get(p)
        return old,new,receipt,paths,blob

    def test_exact_bootstrap_and_mixed(self):
        _,_,receipt,paths,blob=self.fixture()
        approved=verify_bootstrap(BOOTSTRAP_BASE,paths,lambda:receipt,blob)
        self.assertEqual(approved,BOOTSTRAP_FILES|{RECEIPT})
        games,scope=self.active(paths,approved)
        self.assertEqual(games,{'brass'})
        self.assertTrue(scope['project_audio'] and scope['browser'])
        self.assertFalse(scope['website'] or scope['audiobook'])
        self.assertEqual(self.active(paths+['route127/playtest/app.js'],approved)[0],{'brass','route127'})
        self.assertEqual(self.active(paths+['reading/private/runtime/engine.js'],approved)[0],{'brass','audiobook'})
        self.assertEqual(self.active(paths+['tools/artwork-hosting/scope_receipt.py'],approved)[0],set(GAMES))
        self.assertTrue(all(classify([],True,approved).values()))

    def test_fail_closed(self):
        old,new,receipt,paths,blob=self.fixture()
        self.assertFalse(verify_bootstrap('other-base',paths,lambda:receipt,blob))
        self.assertFalse(verify_bootstrap(BOOTSTRAP_BASE,[p for p in paths if p != RECEIPT],lambda:receipt,blob))
        new['.github/workflows/direct-r2-pages.yml']='c'*40
        self.assertFalse(verify_bootstrap(BOOTSTRAP_BASE,paths,lambda:receipt,blob))
        receipt['files']['.github/workflows/direct-r2-pages.yml']['after']='c'*40
        self.assertFalse(verify_bootstrap(BOOTSTRAP_BASE,paths,lambda:receipt,blob))
        self.assertEqual(self.active(paths)[0],set(GAMES))
        for p in BOOTSTRAP_FILES|{RECEIPT}:
            self.assertEqual(self.active([p])[0],set(GAMES))
        self.assertEqual(self.active(['assets/unknown.js'])[0],set(GAMES))
        self.assertEqual(self.active([f'{ARCHIVE}unknown/soundtrack-manifest.json'])[0],set(GAMES))
        self.assertEqual(self.active([f'{ARCHIVE}cogs-and-coin/executable.py'])[0],set(GAMES))

if __name__=='__main__':unittest.main()
