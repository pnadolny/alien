#!/usr/bin/env python3
import gzip
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import urllib.parse

SITE = "alien-516806"
API = "https://firebasehosting.googleapis.com/v1beta1"
ROOT = os.path.dirname(os.path.abspath(__file__))
SKIP_FILES = {"firebase.json", "deploy.py", "video.mp4"}


def get_token():
    out = subprocess.check_output(["gcloud", "auth", "print-access-token"], text=True)
    return out.strip()


def api_request(method, url, token, body=None, content_type="application/json"):
    cmd = [
        "curl", "-sS", "-w", "\n%{http_code}", "-X", method,
        "-H", f"Authorization: Bearer {token}",
        "-H", f"x-goog-user-project: {SITE}",
    ]
    tmp_path = None
    try:
        if body is not None:
            cmd.extend(["-H", f"Content-Type: {content_type}"])
            payload = json.dumps(body).encode("utf-8") if isinstance(body, (dict, list)) else body
            fd, tmp_path = tempfile.mkstemp()
            with os.fdopen(fd, "wb") as f:
                f.write(payload)
            cmd.extend(["--data-binary", f"@{tmp_path}"])
        cmd.append(url)
        out = subprocess.check_output(cmd)
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)
    text = out.decode("utf-8", errors="replace")
    raw_body, _, code_str = text.rpartition("\n")
    code = int(code_str.strip())
    if code >= 400:
        print(f"HTTP {code} on {method} {url}:\n{raw_body}", file=sys.stderr)
        sys.exit(1)
    return json.loads(raw_body) if raw_body.strip() else {}


def collect_files():
    files_map = {}
    blobs = {}
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if not d.startswith(".") and d not in {"node_modules", "__pycache__"}]
        for name in filenames:
            if name.startswith(".") or name in SKIP_FILES:
                continue
            full = os.path.join(dirpath, name)
            rel = "/" + os.path.relpath(full, ROOT).replace(os.sep, "/")
            with open(full, "rb") as f:
                gz = gzip.compress(f.read(), mtime=0)
            digest = hashlib.sha256(gz).hexdigest()
            files_map[rel] = digest
            blobs[digest] = gz
    return files_map, blobs


def stamp_index_cache_bust():
    game_path = os.path.join(ROOT, "game.js")
    idx_path = os.path.join(ROOT, "index.html")
    with open(game_path, "rb") as f:
        tag = hashlib.sha256(f.read()).hexdigest()[:10]
    with open(idx_path, "r", encoding="utf-8") as f:
        html = f.read()
    import re
    new_html = re.sub(r'game\.js(\?v=[^"\']+)?', f'game.js?v={tag}', html)
    if new_html != html:
        with open(idx_path, "w", encoding="utf-8") as f:
            f.write(new_html)
        print(f"Stamped index.html -> game.js?v={tag}")


def main():
    stamp_index_cache_bust()
    token = get_token()
    print(f"Creating Hosting version for {SITE}...")
    ver = api_request("POST", f"{API}/sites/{SITE}/versions", token, {
        "config": {
            "headers": [
                {
                    "glob": "**/*.@(html|js|css)",
                    "headers": {"Cache-Control": "no-cache, no-store, must-revalidate"}
                }
            ]
        }
    })
    version_name = ver["name"]

    files_map, blobs = collect_files()
    print(f"Populating {len(files_map)} files...")
    pop = api_request("POST", f"{API}/{version_name}:populateFiles", token, {"files": files_map})

    needed = pop.get("uploadRequiredHashes", [])
    upload_url = pop.get("uploadUrl")
    print(f"Uploading {len(needed)} changed/new file(s)...")
    for h in needed:
        api_request("POST", f"{upload_url}/{h}", token, blobs[h], "application/octet-stream")

    print("Finalizing version...")
    api_request("PATCH", f"{API}/{version_name}?updateMask=status", token, {"status": "FINALIZED"})

    print("Releasing to live...")
    q = urllib.parse.urlencode({"versionName": version_name})
    api_request("POST", f"{API}/sites/{SITE}/releases?{q}", token, {})

    print(f"Deployed: https://{SITE}.firebaseapp.com/")


if __name__ == "__main__":
    main()
