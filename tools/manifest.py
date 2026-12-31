"""Generate exact uninstall commands from our build tree. Never delete user files recursively."""
from pathlib import Path
import sys
root=Path(sys.argv[1])
for path in sorted(root.rglob('*'),reverse=True):
    rel=str(path.relative_to(root)).replace('/','\\')
    if any(c in rel for c in '$"\r\n*?'):
        raise ValueError(rel)
    print(('RMDir' if path.is_dir() else 'Delete')+' "$INSTDIR\\'+rel+'"')
