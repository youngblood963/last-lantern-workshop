"""Only reuse successful PR regression coverage when the staged inputs are identical.

No downloaded code or Pages artifacts are executed or published. The receipt
is evidence only; the production build still compiles, validates and publishes
its own current revision.
"""
import argparse
import json
from pathlib import Path
import subprocess

def tree():
    return subprocess.check_output(['git', 'rev-parse', 'HEAD^{tree}'], text=True).strip()

def receipt(scope, repository, run_id, tree_id):
    return {'version': 1, 'repository': repository, 'run_id': str(run_id),
            'tree': tree_id, 'scope': scope}

def verified(candidate, scope, repository, run_id, tree_id):
    return bool(scope.get('base') and not scope.get('full') and
                candidate == receipt(scope, repository, run_id, tree_id))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=('write','verify'))
    parser.add_argument('scope', type=Path)
    parser.add_argument('receipt', type=Path)
    parser.add_argument('repository')
    parser.add_argument('run_id')
    args = parser.parse_args()
    scope = json.loads(args.scope.read_text())
    if args.mode == 'write':
        args.receipt.write_text(json.dumps(receipt(scope,args.repository,args.run_id,tree())))
    else:
        try:
            candidate = json.loads(args.receipt.read_text())
        except (ValueError,OSError):
            return 1
        return 0 if verified(candidate,scope,args.repository,args.run_id,tree()) else 1

if __name__ == '__main__':
    raise SystemExit(main())
