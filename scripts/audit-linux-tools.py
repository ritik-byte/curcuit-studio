#!/usr/bin/env python3
"""Record installed, verified archive provenance and bundled license records."""
import hashlib
import json
from pathlib import Path

base=Path('/opt/circuitstudio')
records=json.loads((base/'provisioned-tools.json').read_text())
index=json.loads((base/'toolchain/data/package_index.json').read_text())
package=next(p for p in index['packages'] if p['name']=='builtin')
pins={'ctags':'5.8-arduino11','dfu-discovery':'0.1.2','mdns-discovery':'1.1.0',
      'serial-discovery':'1.5.2','serial-monitor':'0.15.0'}
for name,version in pins.items():
    tool=next(t for t in package['tools'] if t['name']==name and t['version']==version)
    system=next(s for s in tool['systems'] if s['host'] in ('x86_64-pc-linux-gnu','x86_64-linux-gnu'))
    archive=base/'archives/packages'/system['archiveFileName']
    digest=hashlib.file_digest(archive.open('rb'),'sha256').hexdigest()
    assert system['checksum'].lower()=='sha-256:'+digest, name
    records.append({'name':name,'version':version,'url':system['url'],'sha256':digest,
                    'installed':str(base/'toolchain/data/packages/builtin/tools'/name/version)})
licenses=[]
for entry in records:
    root=Path(entry['installed'])
    for path in sorted(root.rglob('*')):
        if path.is_file() and (path.name.upper().startswith(('LICENSE','COPYING','COPYRIGHT')) or path.name=='Arduino.h'):
            raw=path.read_bytes()
            licenses.append({'tool':entry['name'],'path':str(path.relative_to(root)),
                'sha256':hashlib.sha256(raw).hexdigest(),'text':raw.decode('utf8',errors='replace')})
report={'scope':'Private local evaluation; no distribution clearance implied',
        'archives':records,'bundled_license_records':licenses}
(base/'toolchain-audit.json').write_text(json.dumps(report,indent=2))
print(f'Verified {len(records)} archives; retained {len(licenses)} bundled license records')
