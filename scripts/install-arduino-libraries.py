"""Install the checksum-pinned library set. Compile jobs remain offline."""
import hashlib
import io
import json
import os
import pathlib
import stat
import tempfile
import urllib.request
import zipfile


def unpack(payload, item, destination):
    if hashlib.sha256(payload).hexdigest() != item['sha256']:
        raise ValueError('Archive checksum mismatch: ' + item['name'])
    root = item['archiveRoot']
    with zipfile.ZipFile(io.BytesIO(payload)) as archive:
        entries = archive.infolist()
        if len(entries) > 10000 or sum(i.file_size for i in entries) > 32 * 1024 * 1024:
            raise ValueError('Archive expansion limit')
        for info in entries:
            path = pathlib.PurePosixPath(info.filename)
            mode = info.external_attr >> 16
            if (path.is_absolute() or '..' in path.parts or not path.parts
                    or path.parts[0] != root or '\\' in info.filename
                    or stat.S_ISLNK(mode) or info.file_size > 4 * 1024 * 1024):
                raise ValueError('Unsafe library archive entry')
            if not (destination / info.filename).resolve().is_relative_to(destination.resolve()):
                raise ValueError('Archive path escapes staging')
        archive.extractall(destination)
    properties = dict(line.split('=', 1) for line in (destination / root / 'library.properties').read_text().splitlines() if '=' in line)
    if properties.get('name') != item['name'] or properties.get('version') != item.get('sourceVersion', item['version']):
        raise ValueError('Library identity mismatch')
    for header in item['headers']:
        if not any((destination / root / prefix / header).is_file() for prefix in ['src', '']):
            raise ValueError('Missing public header: ' + header)


def tree_hashes(path):
    return {str(p.relative_to(path)): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in path.rglob('*') if p.is_file()}


def main():
    if os.getuid() != 0 or os.environ.get('WSL_DISTRO_NAME') != 'CircuitStudioBuild':
        raise RuntimeError('Run in the dedicated CircuitStudioBuild WSL provisioner')
    source = pathlib.Path(__file__).with_name('arduino-libraries.lock.json')
    if not source.exists():
        source = pathlib.Path(__file__).parent.parent / 'config/arduino-libraries.lock.json'
    lock = json.loads(source.read_text())
    base = pathlib.Path('/opt/circuitstudio/toolchain/libraries').resolve()
    base.mkdir(parents=True, exist_ok=True)
    available = {i['name'] for i in lock['libraries'] + lock['coreLibraries']}
    for item in lock['libraries']:
        if any(d not in available for d in item['dependencies']):
            raise ValueError('Unpinned dependency: ' + item['name'])
    # Verify the whole set before publishing any new library directories.
    with tempfile.TemporaryDirectory(prefix='bytelab-libraries-', dir=base.parent) as staging:
        stage = pathlib.Path(staging)
        for item in lock['libraries']:
            if not item['url'].startswith('https://downloads.arduino.cc/libraries/'):
                raise ValueError('Unexpected archive provider')
            with urllib.request.urlopen(item['url'], timeout=60) as response:
                payload = response.read(4 * 1024 * 1024 + 1)
            if len(payload) > 4 * 1024 * 1024:
                raise ValueError('Archive download limit')
            unpack(payload, item, stage)
            target = base / item['archiveRoot']
            if target.exists() and tree_hashes(target) != tree_hashes(stage / item['archiveRoot']):
                raise ValueError('Existing library differs from pinned archive: ' + item['name'])
        for item in lock['libraries']:
            target = base / item['archiveRoot']
            if not target.exists():
                (stage / item['archiveRoot']).rename(target)
            print('Verified ' + item['name'] + ' ' + item['version'], flush=True)
    temporary = base / 'libraries.lock.json.tmp'
    temporary.write_text(json.dumps(lock, indent=2))
    temporary.replace(base / 'libraries.lock.json')


if __name__ == '__main__':
    main()
