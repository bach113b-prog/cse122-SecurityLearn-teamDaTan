#!/usr/bin/env python3
"""
Script hỗ trợ tạo tự động toàn bộ Labels & 18 GitHub Issues cho repo
bach113b-prog/cse122-SecurityLearn-teamDaTan từ tệp assets/data/github-issues.json.

Cách dùng (PowerShell):
    $env:GITHUB_TOKEN = "ghp_your_personal_access_token"
    python scripts/publish_github_issues.py
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "assets" / "data" / "github-issues.json"


def gh_request(method: str, path: str, token: str, body: dict | None = None):
    url = f"https://api.github.com{path}"
    data = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
    req = urllib.request.Request(
        url,
        data=data,
        method=method,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "SecureLearn-Issue-Publisher",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        return e.code, raw


def main():
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    if not token:
        print("ERROR: Vui lòng đặt biến môi trường GITHUB_TOKEN (Personal Access Token có quyền repo/issues).")
        print('Ví dụ PowerShell: $env:GITHUB_TOKEN="ghp_xxx"; python scripts/publish_github_issues.py')
        sys.exit(1)

    payload = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    repo = payload["repo"]

    print(f"=== 1. Tạo nhãn (Labels) trên {repo} ===")
    for lb in payload["labels"]:
        st, res = gh_request("POST", f"/repos/{repo}/labels", token, lb)
        if st in (200, 201):
            print(f"  [CREATED] Label: {lb['name']}")
        elif st == 422:
            print(f"  [EXISTS]  Label: {lb['name']}")
        else:
            print(f"  [WARN {st}] Label {lb['name']}: {res}")

    print(f"\n=== 2. Kiểm tra Issues hiện có trên {repo} ===")
    st, existing = gh_request("GET", f"/repos/{repo}/issues?state=all&per_page=100", token)
    existing_titles = {it.get("title", "") for it in existing} if st == 200 and isinstance(existing, list) else set()

    print(f"\n=== 3. Tạo 18 Issues theo đúng thứ tự Bước 1 -> Bước 6 ===")
    for issue in payload["issues"]:
        if issue["title"] in existing_titles:
            print(f"  [SKIP] Already exists: {issue['title']}")
            continue
        st, res = gh_request(
            "POST",
            f"/repos/{repo}/issues",
            token,
            {
                "title": issue["title"],
                "body": issue["body"],
                "labels": issue["labels"],
            },
        )
        if st == 201:
            print(f"  [CREATED #{res['number']}] {issue['title']}")
        else:
            print(f"  [ERROR {st}] {issue['title']}: {res}")
            sys.exit(1)

    print(f"\nHoàn tất! Xem toàn bộ tại: https://github.com/{repo}/issues")


if __name__ == "__main__":
    main()
