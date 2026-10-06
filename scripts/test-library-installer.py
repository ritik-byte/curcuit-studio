import hashlib
import importlib.util
import io
import os
import pathlib
import tempfile
import sys
import unittest
import zipfile

spec = importlib.util.spec_from_file_location('installer', pathlib.Path(__file__).with_name('install-arduino-libraries.py'))
sys.dont_write_bytecode = True
installer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(installer)


class Archives(unittest.TestCase):
    def archive(self, extra=None):
        out = io.BytesIO()
        with zipfile.ZipFile(out, 'w') as z:
            z.writestr('Test-1.0.0/library.properties', 'name=Test\nversion=1.0.0\n')
            z.writestr('Test-1.0.0/src/Test.h', '// header')
            if extra:
                name, content = extra
                if isinstance(name, str):
                    entry = zipfile.ZipInfo()
                    entry.filename = name  # Keep malicious separators literal on Windows too.
                else:
                    entry = name
                z.writestr(entry, content)
        payload = out.getvalue()
        item = dict(name='Test', version='1.0.0', archiveRoot='Test-1.0.0', headers=['Test.h'], sha256=hashlib.sha256(payload).hexdigest())
        return payload, item

    def test_valid_pinned_library(self):
        payload, item = self.archive()
        with tempfile.TemporaryDirectory() as d:
            installer.unpack(payload, item, pathlib.Path(d))
            self.assertTrue((pathlib.Path(d) / 'Test-1.0.0/src/Test.h').is_file())

    def test_checksum_and_identity(self):
        payload, item = self.archive()
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaisesRegex(ValueError, 'checksum'):
                installer.unpack(payload + b'tampered', item, pathlib.Path(d))
            item['name'] = 'Other'
            with self.assertRaisesRegex(ValueError, 'identity'):
                installer.unpack(payload, item, pathlib.Path(d))

    def test_traversal_absolute_wrong_root_and_symlink(self):
        link = zipfile.ZipInfo('Test-1.0.0/link')
        link.create_system = 3
        link.external_attr = 0o120777 << 16
        for name in ['Test-1.0.0/../../escape', '/escape', 'Other/src/header.h', link]:
            payload, item = self.archive((name, 'data'))
            with tempfile.TemporaryDirectory() as d:
                with self.assertRaisesRegex(ValueError, 'Unsafe'):
                    installer.unpack(payload, item, pathlib.Path(d))
                self.assertEqual(list(pathlib.Path(d).iterdir()), [])

    @unittest.skipIf(os.name == 'nt', 'Windows zipfile normalizes backslashes while reading; test on Linux provisioner')
    def test_literal_backslash_on_linux(self):
        payload, item = self.archive(('Test-1.0.0\\escape', 'data'))
        with tempfile.TemporaryDirectory() as d:
            with self.assertRaisesRegex(ValueError, 'Unsafe'):
                installer.unpack(payload, item, pathlib.Path(d))


if __name__ == '__main__':
    unittest.main()
