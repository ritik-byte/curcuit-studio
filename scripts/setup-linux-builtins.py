#!/usr/bin/env python3
"""Install only audited Arduino support archives, then freeze offline indices."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tarfile

assert os.getuid() == 0 and os.environ.get('WSL_DISTRO_NAME') == 'CircuitStudioBuild'
config=Path('/var/lib/circuitstudio/provisioning')
base=Path('/opt/circuitstudio')
lock=json.loads((config/'linux-tools.lock.json').read_text())
pins={'ctags','dfu-discovery','mdns-discovery','serial-discovery','serial-monitor'}
for record in lock['archives']:
    if record['name'] not in pins:
        continue
    target=base/'toolchain/data/packages/builtin/tools'/record['name']/record['version']
    archive=base/'archives/packages'/record['url'].rsplit('/',1)[1]
    archive.parent.mkdir(parents=True,exist_ok=True)
    if not archive.exists():
        subprocess.run(['curl','--fail','--location','--retry','2','--max-time','900',
                        '--silent','--show-error','--output',str(archive),record['url']],check=True)
    assert hashlib.file_digest(archive.open('rb'),'sha256').hexdigest()==record['sha256']
    with tarfile.open(archive) as tar:
        members=tar.getmembers()
        for member in members:
            member.name=member.name.split('/',1)[1] if '/' in member.name else ''
        members=[m for m in members if m.name]
        if not target.exists():
            target.mkdir(parents=True)
            tar.extractall(target,members=members,filter='data')
        # Existing installations must match the pinned archive; never overwrite
        # an unexplained partial or modified installation.
        for member in members:
            if member.isfile():
                assert (target/member.name).read_bytes()==tar.extractfile(member).read(),str(target/member.name)
    print('Verified '+record['name'],flush=True)
data=base/'toolchain/data'
shutil.copyfile(config/'arduino-package-index.json',data/'package_index.json')
(data/'library_index.json').write_text('{"libraries":[]}\n')
shutil.copyfile(config/'compile-arduino.sh',base/'toolchain/compile.sh')
os.chmod(base/'toolchain/compile.sh',0o755)
print('Pinned offline indices and compile recipe installed',flush=True)
