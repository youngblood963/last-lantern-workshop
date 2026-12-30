import unittest
import json
from cogs_change_scope import (
    classify_cogs, INDEX, START, AUDIO, PIN, BROWSER, INTRO_BUTTON,
    INTRO_ASSERT, INTRO_CLICK, html_presentation,
)

class CogsChangeScopeTests(unittest.TestCase):
    def setUp(self):
        pin=json.dumps({'version':'1.0','revision':'a'*40})
        self.old={PIN:pin, INDEX:'<style>body{color:red}</style><script>let cash=2000;function save(){}</script><script src="./start.js?v=2" defer></script>',
                  START:'function scene(){\n'+INTRO_BUTTON+'}\n', AUDIO:"const x={url:'https://assets.lastlanternworkshop.com/cogs-and-coin/audio/"+'b'*64+"/track.mp3'}",
                  BROWSER:INTRO_CLICK}
        self.new=dict(self.old)
    def classify(self, *paths, matches=True):
        return classify_cogs(paths,'base',read_file=lambda rev,p:(self.old if rev=='base' else self.new)[p],
                             runtime_matches=lambda pin,rev:matches,regular=lambda rev,p:True)[0]
    def test_intro_removal_with_historical_companions(self):
        self.new[START]=self.old[START].replace(INTRO_BUTTON,'')
        self.new[INDEX]=self.old[INDEX].replace('start.js?v=2','start.js?v=3')
        self.new[BROWSER]=INTRO_ASSERT+INTRO_CLICK
        self.new[PIN]=json.dumps({'version':'1.0','revision':'c'*40})
        self.assertEqual(self.classify(START,INDEX,BROWSER,PIN),1)
        self.new[START]+='s.cash=0;'
        self.assertEqual(self.classify(START,INDEX,BROWSER,PIN),3)
    def test_inline_style_not_mixed_executable(self):
        self.new[INDEX]=self.old[INDEX].replace('color:red','color:gold')
        self.assertEqual(self.classify(INDEX),1)
        self.new[INDEX]=self.new[INDEX].replace('cash=2000','cash=100')
        self.assertEqual(self.classify(INDEX),3)
        self.new[INDEX]=self.old[INDEX].replace('function save(){}','function save(){localStorage.clear()}')
        self.assertEqual(self.classify(INDEX),3)
    def test_unrelated_cache_bump(self):
        self.new[INDEX]=self.old[INDEX].replace('start.js?v=2','start.js?v=3')
        self.assertEqual(self.classify(INDEX),3)
    def test_audio_data_and_gameplay_change(self):
        self.new[AUDIO]=self.old[AUDIO].replace('b'*64,'c'*64)
        self.assertEqual(self.classify(AUDIO),2)
        self.new[AUDIO]+=';s.cash=0;'
        self.assertEqual(self.classify(AUDIO),3)
    def test_audio_assets_and_uncertain_changes(self):
        self.assertEqual(self.classify('brass-broker/devtest/sfx/door.mp3'),2)
        self.assertEqual(self.classify('docs/audio-archive/cogs-and-coin/track.mp3'),2)
        self.assertEqual(self.classify('brass-broker/devtest/auction.js'),3)
        self.assertEqual(self.classify('brass-broker/devtest/inventory.js'),3)
        self.assertEqual(self.classify('brass-broker/devtest/tests/demo.cjs'),3)
        self.assertEqual(self.classify('tools/artwork-hosting/release.py',INDEX),3)
    def test_pin_divergence_or_missing(self):
        self.assertEqual(self.classify(INDEX,matches=False),3)
        self.new[PIN]='{}'
        self.assertEqual(self.classify(INDEX),3)
    def test_css_refs_are_not_ignored(self):
        self.new[INDEX]=self.old[INDEX].replace('color:red','background:url(https://example.com/x)')
        self.assertEqual(self.classify(INDEX),3)
    def test_asset_replacement_only(self):
        self.assertEqual(self.classify('brass-broker/button-art/plaque.webp'),1)
        self.assertEqual(self.classify('brass-broker/devtest/customer-roster.webp'),3)
    def test_test_changes_not_generic_exemption(self):
        self.new[BROWSER]=INTRO_ASSERT+INTRO_CLICK
        self.assertEqual(self.classify(BROWSER),3)

if __name__=='__main__':
    unittest.main()
