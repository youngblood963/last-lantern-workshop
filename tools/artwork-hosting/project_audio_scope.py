"""Project-local soundtrack registrations and one-time, content-bound integration review."""
import json
import re
from pathlib import Path
import subprocess

# Add tracks to the appropriate archive manifest, not to the shared workflow.
PROJECTS = {
    'cogs-and-coin': ('brass', 'brass-broker'),
    'my-beautiful-nightmares': ('mbn', 'my-beautiful-nightmares'),
    'route127': ('route127', 'route127'),
    'route127-chess': ('chess', 'combat-chess'),
    'neon-in-the-snow': ('neon', 'neon-in-the-snow'),
    'veiled-moon': ('veiled', 'veiled-moon'),
    'metalkeep': ('metalkeep', 'metalkeep'),
    'the-world-between-words': ('luna', 'lunas-game'),
    'the-names-we-lost': ('tnwl', 'the-names-we-lost'),
    'the-thirteenth-card': ('audiobook', 'reading'),
    'lantern-room': ('lantern', 'lantern'),
    'adventure-lab': ('adventure_lab', 'lunas-game/adventure-lab'),
}
ARCHIVE = 'docs/audio-archive/'
# Exact owner-authorized one-time bootstrap, consumed when production advances.
# No generic exemption for workflow/classifier changes, even with an audio diff.
BOOTSTRAP_BASE = '9b8897957e4ad604b894582ab4aa853bc708f6e0'
RECEIPT = 'tools/artwork-hosting/project-audio-bootstrap.json'
REVIEWED_BLOBS = {'.github/workflows/direct-r2-pages.yml': 'd72263594f8a5aaaf9e2b07da8b7c5403b819948', 'tools/artwork-hosting/deployment_scope.py': '346ffc4aede33ef3bd073f983cdbdf5eb52bc205', 'tools/artwork-hosting/publish_project_audio.py': '904d72180ea5036da6ff23db4e4cc19ae10bd767'}
BOOTSTRAP_FILES = frozenset({
    '.github/workflows/direct-r2-pages.yml',
    'tools/artwork-hosting/deployment_scope.py',
    'tools/artwork-hosting/test_deployment_scope.py',
    'tools/artwork-hosting/project_audio_scope.py',
    'tools/artwork-hosting/publish_project_audio.py',
    'tools/artwork-hosting/test_project_audio_scope.py',
})

def project_for_path(path):
    if not path.startswith(ARCHIVE):
        return None
    slug, sep, remainder = path[len(ARCHIVE):].partition('/')
    if sep and slug in PROJECTS and (remainder == 'soundtrack-manifest.json' or re.fullmatch(r'[a-z0-9-]+\.mp3', remainder)):
        return slug
    return None

def unknown_soundtrack_path(path):
    if not path.startswith(ARCHIVE):return False
    slug, sep, remainder = path[len(ARCHIVE):].partition('/')
    return bool(sep and (slug in PROJECTS or remainder == 'soundtrack-manifest.json') and project_for_path(path) is None)

def selected_projects(paths):
    return sorted({slug for path in paths if (slug := project_for_path(path))})

def git_blob(revision, path):
    result = subprocess.run(['git', 'rev-parse', '--verify', f'{revision}:{path}'], capture_output=True, text=True)
    return result.stdout.strip() if result.returncode == 0 else None

def verify_bootstrap(base, paths, read_receipt, blob):
    # The exception is usable only from this exact reviewed production baseline.
    if base != BOOTSTRAP_BASE or RECEIPT not in paths or not BOOTSTRAP_FILES <= set(paths):
        return frozenset()
    try:
        data = read_receipt()
        if data['base'] != BOOTSTRAP_BASE or data['project'] != 'cogs-and-coin':
            return frozenset()
        if set(data['files']) != BOOTSTRAP_FILES or blob(base, RECEIPT) is not None:
            return frozenset()
        for path, item in data['files'].items():
            if blob(base, path) != item['before'] or blob('HEAD', path) != item['after']:
                return frozenset()
            if item['after'] is None or item['after'] == item['before']:
                return frozenset()
        if any(blob('HEAD', p) != sha for p, sha in REVIEWED_BLOBS.items()):
            return frozenset()
        # No unrelated shared files are ignored: normal classification still sees them.
        return BOOTSTRAP_FILES | {RECEIPT}
    except (KeyError, TypeError, ValueError, OSError):
        return frozenset()

def approved_bootstrap(base, paths):
    return verify_bootstrap(base, paths, lambda: json.loads(Path(RECEIPT).read_text()), git_blob)
