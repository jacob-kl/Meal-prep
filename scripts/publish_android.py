"""Stage a verified household APK and the approved phone menu for one private Worker release."""
import argparse
import hashlib
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import tomllib
import json

ROOT = Path(__file__).resolve().parents[1]
PACKAGE = "com.jacobkl.shiretable.home"
CERT = "2b2e1c1674e2281006039f199ab87ce462705d3f4d3a15e43132762c5f525b9d"
ASSETS = """
[assets]
directory = "./menu-assets"
binding = "MENUS"
run_worker_first = true
"""


def require(ok, message):
    if not ok:
        raise ValueError(message)


def private_config(text):
    cfg = tomllib.loads(text)
    require(cfg.get("name") == "shire-meal-feedback" and cfg.get("main") in ("worker.mjs", "./worker.mjs"),
            "Expected the existing shire-meal-feedback Worker and worker.mjs.")
    require(any(db.get("binding") == "DB" and
                re.fullmatch(r"[0-9a-fA-F-]{32,36}", db.get("database_id", ""))
                for db in cfg.get("d1_databases", [])), "Missing existing household D1 binding.")
    require(not any(k in cfg for k in ("build", "site", "env", "unsafe")),
            "Unexpected build or environment settings. Review the Worker config.")
    if "assets" not in cfg:
        text += ASSETS
    assets = tomllib.loads(text)["assets"]
    require(assets.get("run_worker_first") is True and assets.get("binding") == "MENUS"
            and assets.get("directory", "").rstrip("/") in ("./menu-assets", "menu-assets"),
            "Use the protected [assets] block from sync/wrangler.example.toml.")
    return text


def verify(apk, tools, expected):
    size = apk.stat().st_size
    require(0 < size <= 25 * 1024 * 1024, "APK exceeds the private asset limit.")
    info = subprocess.check_output([tools / "apksigner", "verify", "--print-certs", apk], text=True)
    signers = re.findall(r"^Signer #\d+ certificate SHA-256 digest: (\w+)$", info, re.M)
    require(signers == [CERT], "APK does not have the household signing certificate.")
    badging = subprocess.check_output([tools / "aapt2", "dump", "badging", apk], text=True)
    match = re.search(r"^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'", badging, re.M)
    require(match and match[1] == PACKAGE and int(match[2]) == expected and
            5 <= expected <= 999999999 and match[3] == f"1.0.{expected}", "Wrong application or release version.")
    return dict(packageName=PACKAGE, versionCode=expected, versionName=match[3], bytes=size,
                sha256=hashlib.sha256(apk.read_bytes()).hexdigest())


def stage(folder, apk, tools, expected, config):
    # Only this directory is served through the authenticated binding. The live config is untouched.
    assets = folder / "menu-assets"
    assets.mkdir()
    (folder / "wrangler.toml").write_text(private_config(config))
    shutil.copyfile(ROOT / "sync/worker.mjs", folder / "worker.mjs")
    dest = assets / "android-release.apk"
    shutil.copyfile(apk, dest)
    release = verify(dest, tools, expected)
    (assets / "android-release.json").write_text(json.dumps(release))
    subprocess.run(["node", "-e", "require('./scripts/phone-menu.cjs').writeMenu(process.argv[1])",
                    assets], cwd=ROOT, check=True)
    require({p.name for p in assets.iterdir()} ==
            {"android-release.json", "android-release.apk", "menu.json", "revision.json"},
            "Unexpected private asset.")
    return release


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk", type=Path)
    parser.add_argument("--code", required=True, type=int)
    parser.add_argument("--config", type=Path, default=ROOT / "sync/wrangler.toml")
    parser.add_argument("--publish", action="store_true", help="Deploy after local verification and a dry run.")
    args = parser.parse_args()
    tools = Path(os.environ.get("ANDROID_HOME") or os.environ.get("ANDROID_SDK_ROOT") or
                 Path.home() / "Android/Sdk") / "build-tools/36.0.0"
    os.umask(0o077)
    os.environ.setdefault("WRANGLER_HIDE_BANNER", "true")
    with tempfile.TemporaryDirectory(prefix="shire-private-") as tmp:
        folder = Path(tmp)
        meta = stage(folder, args.apk, tools, args.code, args.config.read_text())
        cli = ["wrangler"] if shutil.which("wrangler") else ["npx", "--yes", "wrangler@4.177.0"]
        command = cli + ["deploy", "--config", "wrangler.toml", "--keep-vars"]
        print("Verified", meta["versionName"], meta["bytes"], "bytes.", flush=True)
        subprocess.run(command + ["--dry-run"], cwd=folder, check=True)
        if args.publish:
            print("Publishing the signed app and current approved menu to the household Worker.", flush=True)
            subprocess.run(command, cwd=folder, check=True)
        else:
            print("Dry run complete. Nothing was published.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        raise SystemExit(f"Release stopped. {exc}") from None
