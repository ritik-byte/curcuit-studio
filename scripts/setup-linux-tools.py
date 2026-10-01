#!/usr/bin/env python3
"""Provision verified official archives; never runs submitted firmware."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tarfile

assert os.getuid() == 0 and os.environ.get("WSL_DISTRO_NAME") == "CircuitStudioBuild"
base = Path('/opt/circuitstudio')
cache = base / 'archives'
cache.mkdir(parents=True, exist_ok=True)
artifacts = [
    ('go', 'https://go.dev/dl/go1.27.1.linux-amd64.tar.gz',
     '63d339f0da5ab53635a56f2490a7984dfe12dfcff22ad749f63edaf590168445', 'host/go', True),
    ('arduino-cli', 'https://github.com/arduino/arduino-cli/releases/download/v1.5.1/arduino-cli_1.5.1_Linux_64bit.tar.gz',
     '28a8e119c498a25607821c36cb2dc49e8463941b261a0d99091baa7bc692dd2b', 'toolchain/cli', False),
    ('avr-core', 'https://downloads.arduino.cc/cores/staging/avr-1.8.8.tar.bz2',
     'a234c2a43dcd01ce54be665806f183b8e6ec4e966d2e3e0c3358b63023d6390c', 'toolchain/data/packages/arduino/hardware/avr/1.8.8', True),
    ('avr-gcc', 'https://downloads.arduino.cc/tools/avr-gcc-7.3.0-atmel3.6.1-arduino7-x86_64-pc-linux-gnu.tar.bz2',
     'bd8c37f6952a2130ac9ee32c53f6a660feb79bee8353c8e289eb60fdcefed91e', 'toolchain/data/packages/arduino/tools/avr-gcc/7.3.0-atmel3.6.1-arduino7', True),
]
records = []
for name, url, digest, target, strip in artifacts:
    archive = cache / url.rsplit('/', 1)[1]
    if not archive.exists() or hashlib.file_digest(archive.open('rb'), 'sha256').hexdigest() != digest:
        subprocess.run(['curl', '--fail', '--location', '--retry', '2', '--max-time', '900',
                        '--silent', '--show-error', '--output', str(archive), url], check=True)
    assert hashlib.file_digest(archive.open('rb'), 'sha256').hexdigest() == digest, name
    destination = base / target
    marker = destination / '.archive-sha256'
    if not marker.exists():
        if destination.exists() and any(destination.iterdir()):
            raise RuntimeError('Refusing to overwrite partial installation: ' + str(destination))
        destination.mkdir(parents=True, exist_ok=True)
        with tarfile.open(archive) as tar:
            members = tar.getmembers()
            if strip:
                for member in members:
                    parts = member.name.split('/', 1)
                    member.name = parts[1] if len(parts) == 2 else ''
                    if member.islnk():
                        member.linkname = member.linkname.split('/', 1)[1]
                members = [member for member in members if member.name]
            tar.extractall(destination, members=members, filter='data')
        marker.write_text(digest)
    assert marker.read_text() == digest
    records.append({'name': name, 'url': url, 'sha256': digest, 'installed': str(destination)})
    (base / 'provisioned-tools.json').write_text(json.dumps(records, indent=2))
    print('Verified and installed ' + name, flush=True)
