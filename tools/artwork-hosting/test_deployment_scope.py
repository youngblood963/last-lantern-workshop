import unittest
from deployment_scope import classify, GAMES, BATCHES, WBW_RETIREMENT_WEBSITE_PATHS, WEBSITE_FILES, BRASS_BOOTSTRAP_PATHS
from publish_changed import changed_rows

class DeploymentScopeTest(unittest.TestCase):
    def test_website_only(self):
        for path in sorted(WEBSITE_FILES | {'assets/workshop/homepage.css'}):
            with self.subTest(path=path):
                scope = classify([path])
                self.assertTrue(scope['website'])
                self.assertFalse(any(scope[key] for key in (*GAMES,*BATCHES,'artwork','full')))
        scope = classify(WEBSITE_FILES)
        self.assertFalse(any(scope[key] for key in GAMES))

    def test_website_and_game_change(self):
        scope = classify(WEBSITE_FILES | {'lunas-game/play/game.mjs'})
        self.assertTrue(scope['website'] and scope['luna'])
        self.assertFalse(any(scope[game] for game in GAMES if game != 'luna'))

    def test_project_runtime_not_accidentally_whitelisted(self):
        for path, game in (
            ('veiled-moon/index.html', 'veiled'),
            ('veiled-moon/app.js', 'veiled'),
            ('metalkeep/runtime.js', 'metalkeep'),
            ('lunas-game/play/game.mjs', 'luna'),
            ('lunas-game/adventure-lab/app.js', 'luna'),
            ('route127/game.js', 'route127'),
            ('lantern/index.html', 'lantern'),
        ):
            with self.subTest(path=path):
                scope = classify([path])
                self.assertTrue(scope[game])
                self.assertFalse(any(scope[other] for other in GAMES if other != game))
    def test_wbw_retirement_is_website_only_without_bypassing_other_changes(self):
        scope = classify(WBW_RETIREMENT_WEBSITE_PATHS)
        self.assertTrue(scope['website'])
        self.assertFalse(any(scope[key] for key in (*GAMES,*BATCHES,'artwork','full')))
        self.assertTrue(all(classify(WBW_RETIREMENT_WEBSITE_PATHS | {'lunas-game/play/game.mjs'})[game] for game in GAMES))
        self.assertTrue(all(classify(WBW_RETIREMENT_WEBSITE_PATHS, True).values()))
        self.assertTrue(all(classify(['tools/artwork-hosting/release.py'])[game] for game in GAMES))

    def test_brass_broker_scope(self):
        for paths in (BRASS_BOOTSTRAP_PATHS, {'creator.html', 'brass-broker/devtest/index.html'}, {'brass-broker/devtest/tests/demo.cjs'}):
            scope = classify(paths)
            self.assertTrue(scope['brass'] and scope['website'])
            self.assertFalse(any(scope[key] for key in GAMES if key != 'brass'))
            self.assertFalse(scope['full'] or scope['artwork'])
        self.assertTrue(all(classify(BRASS_BOOTSTRAP_PATHS | {'tools/artwork-hosting/release.py'})[game] for game in GAMES))

    def test_game_and_combined(self):
        scope = classify(['my-beautiful-nightmares/devtest/app.mjs','combat-chess/devtest/game.mjs'])
        self.assertTrue(scope['mbn'] and scope['chess'])
        self.assertFalse(scope['neon'] or scope['route127'])
    def test_luna_isolation(self):
        for path in ("lunas-game/devtest/game.mjs", "lunas-game/devtest/tests/browser.py", "lunas-game/play/game.mjs"):
            scope = classify([path])
            self.assertTrue(scope["luna"])
            self.assertFalse(any(scope[game] for game in GAMES if game != "luna"))
            self.assertFalse(scope["artwork"] or scope["full"])
        scope = classify(["lunas-game/devtest/game.mjs", "my-beautiful-nightmares/devtest/app.mjs"])
        self.assertTrue(scope["luna"] and scope["mbn"])
    def test_shared(self):
        for path in ('tools/artwork-hosting/release.py','assets/common.js','shared-runtime.js','.github/workflows/direct-r2-pages.yml'):
            self.assertTrue(all(classify([path])[game] for game in GAMES))
    def test_media(self):
        scope = classify(['docs/audio-archive/lottie-final-batch-one/SHA256SUMS'])
        self.assertTrue(scope['lottie_final'] and scope['mbn'])
        self.assertFalse(scope['old_woman'] or scope['curtain_music'])
        self.assertTrue(classify(['docs/artwork-hosting/mbn-chapter-title-artwork.csv'])['artwork'])
    def test_full(self):
        self.assertTrue(all(classify([],True).values()))
    def test_changed_rows(self):
        first = {'path':'a','sha256':'one','bytes':'10','content_type':'image/webp'}
        second = {**first,'path':'b'}
        self.assertEqual(changed_rows([first,second],{'a':first}),[second])
        self.assertEqual(changed_rows([first],{'a':{**first,'sha256':'old'}}),[first])
        self.assertEqual(changed_rows([first],{'a':first}),[])
