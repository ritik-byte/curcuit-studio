"""Install the pinned Arduino library set into the read-only builder toolchain."""
import hashlib, io, json, os, pathlib, urllib.request, zipfile
assert os.getuid() == 0 and os.environ.get('WSL_DISTRO_NAME') == 'CircuitStudioBuild'
lock = json.loads(pathlib.Path(__file__).with_name('arduino-libraries.lock.json').read_text())
base = pathlib.Path('/opt/circuitstudio/toolchain/libraries').resolve()
base.mkdir(parents=True, exist_ok=True)
for item in lock['libraries']:
    with urllib.request.urlopen(item['url'], timeout=60) as response:
        payload=response.read(2*1024*1024)
    assert hashlib.sha256(payload).hexdigest()==item['sha256'], 'Archive checksum mismatch'
    with zipfile.ZipFile(io.BytesIO(payload)) as archive:
        for info in archive.infolist():
            target=(base/info.filename).resolve()
            assert target.is_relative_to(base) and info.file_size<1024*1024
        archive.extractall(base)
    print('Installed '+item['name']+' '+item['version'])
(base/'libraries.lock.json').write_text(json.dumps(lock,indent=2))
