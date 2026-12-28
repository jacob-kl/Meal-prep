from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from scripts import publish_android as release


class AndroidReleaseTests(unittest.TestCase):
    def setUp(self):
        self.config = (release.ROOT / "sync/wrangler.example.toml").read_text().replace(
            "REPLACE_WITH_D1_DATABASE_ID", "0" * 32)

    def test_private_config(self):
        self.assertEqual(self.config, release.private_config(self.config))
        legacy = self.config.split("[assets]")[0] + "[vars]" + self.config.split("[vars]")[1]
        self.assertIn("run_worker_first = true", release.private_config(legacy))
        for key in ("run_worker_first = true", 'name = "shire-meal-feedback"', 'binding = "DB"',
                    'directory = "./menu-assets"'):
            with self.assertRaises(ValueError):
                release.private_config(self.config.replace(key, ""))

    def test_publication_fails_with_wrong_signer_package_or_version(self):
        signer = "Signer #1 certificate SHA-256 digest: " + release.CERT
        package = f"package: name='{release.PACKAGE}' versionCode='5' versionName='1.0.5'"
        with tempfile.TemporaryDirectory() as tmp:
            apk = Path(tmp) / "fixture.apk"
            apk.write_bytes(b"synthetic")
            with patch.object(release.subprocess, "check_output", side_effect=[signer, package]):
                self.assertEqual(release.verify(apk, Path(tmp), 5)["bytes"], 9)
            for cert, name in [(signer+"a", package), (signer+"\n"+signer, package),
                               (signer, package.replace("home", "other")), (signer, package.replace("5","6"))]:
                with patch.object(release.subprocess, "check_output", side_effect=[cert, name]):
                    with self.assertRaises(ValueError):
                        release.verify(apk, Path(tmp), 5)
