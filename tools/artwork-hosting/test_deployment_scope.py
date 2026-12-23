import unittest
from deployment_scope import classify, GAMES, BATCHES, WBW_RETIREMENT_WEBSITE_PATHS
from publish_changed import changed_rows

class DeploymentScopeTest(unittest.TestCase):
    def test_website_only(self):
        scope = classify(['index.html','styles.css','assets/workshop/homepage.css','my-beautiful-nightmares/index.html'])
        self.assertTrue(scope['website'])
        self.assertFalse(any(scope[key] for key in (*GAMES,*BATCHES,'artwork')))
    def test_wbw_retirement_is_website_only_without_bypassing_other_changes(self):
        scope = classify(WBW_RETIREMENT_WEBSITE_PATHS)
        self.assertTrue(scope['website'])
        self.assertFalse(any(scope[key] for key in (*GAMES,*BATCHES,'artwork','full')))
        self.assertTrue(all(classify(WBW_RETIREMENT_WEBSITE_PATHS | {'lunas-game/play/game.mjs'})[game] for game in GAMES))
        self.assertTrue(all(classify(WBW_RETIREMENT_WEBSITE_PATHS, True).values()))
        self.assertTrue(all(classify(['tools/artwork-hosting/release.py'])[game] for game in GAMES))

    def test_game_and_combined(self):
        scope = classify(['my-beautiful-nightmares/devtest/app.mjs','combat-chess/devtest/game.mjs'])
        self.assertTrue(scope['mbn'] and scope['chess'])
        self.assertFalse(scope['neon'] or scope['route127'])
    def test_luna_isolation(self):
        for path in ("lunas-game/devtest/game.mjs", "lunas-game/devtest/tests/browser.py", "support.html"):
            scope = classify([path])
            self.assertTrue(scope["luna"])
            self.assertFalse(any(scope[game] for game in GAMES if game != "luna"))
            self.assertFalse(scope["artwork"] or scope["full"])
        scope = classify(["lunas-game/devtest/game.mjs", "my-beautiful-nightmares/devtest/app.mjs"])
        self.assertTrue(scope["luna"] and scope["mbn"])
    def test_shared(self):
        for path in ('tools/artwork-hosting/release.py','assets/common.js','workshop-nav.js'):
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
