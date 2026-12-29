import unittest
from scope_receipt import receipt, verified

class ReceiptTest(unittest.TestCase):
    def test_reuse_requires_exact_tree_base_scope_repo_and_run(self):
        scope = {'base':'a','full':False,'audiobook':True,'brass':False}
        candidate = receipt(scope,'owner/repo','42','tree')
        self.assertTrue(verified(candidate,scope,'owner/repo','42','tree'))
        for change in ({'base':'b'}, {'brass':True}, {'full':True}, {'base':''}):
            self.assertFalse(verified(candidate,scope|change,'owner/repo','42','tree'))
        self.assertFalse(verified(candidate,scope,'owner/repo','43','tree'))
        self.assertFalse(verified(candidate,scope,'owner/repo','42','other-tree'))
        self.assertFalse(verified(candidate,scope,'other/repo','42','tree'))
        self.assertFalse(verified({},scope,'owner/repo','42','tree'))
