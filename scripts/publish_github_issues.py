#!/usr/bin/env python3
"""
Script đồng bộ (tạo mới hoặc cập nhật trực tiếp) 18 GitHub Issues cho repo
bach113b-prog/cse122-SecurityLearn-teamDaTan từ tệp assets/data/github-issues.json.

Khi các Issue #1..#18 đã tồn tại trên GitHub, script sẽ tự động PATCH tiêu đề,
nội dung (đã bỏ icon) và chỉ giữ lại nhãn gọn (SV1/SV2/SV3), đồng thời xóa
các nhãn Step-* dư thừa.

Cách dùng (PowerShell):
    $env:GITHUB_TOKEN = "ghp_your_personal_access_token"
    python scripts/publish_github_issues.py
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_FILE = ROOT / "assets" / "data" / "github-issues.json"

REDUNDANT_LABELS = [
    "Step-1-Design",
    "Step-2-Core",
    "Step-3-Auth-Lessons",
    "Step-4-Live-Labs",
    "Step-5-Teacher-Admin",
    "Step-6-AI-QA-OBS",
    "accessibility",
]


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
            raw = resp.read().decode("utf-8")
            return resp.status, (json.loads(raw) if raw else {})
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

    print(f"=== 1. Đảm bảo 3 nhãn thành viên (SV1, SV2, SV3) trên {repo} ===")
    for lb in payload["labels"]:
        st, _ = gh_request("POST", f"/repos/{repo}/labels", token, lb)
        status_tag = "CREATED" if st in (200, 201) else "EXISTS" if st == 422 else f"WARN {st}"
        print(f"  [{status_tag}] Label: {lb['name']}")

    print(f"\n=== 2. Kiểm tra Issues hiện có trên {repo} ===")
    st, existing = gh_request("GET", f"/repos/{repo}/issues?state=all&per_page=100", token)
    existing_by_num = (
        {it["number"]: it for it in existing if isinstance(it, dict) and "pull_request" not in it}
        if st == 200 and isinstance(existing, list)
        else {}
    )

    print(f"\n=== 3. Cập nhật / Tạo mới 18 Issues gọn gàng (không icon, không tag thừa) ===")
    for issue in payload["issues"]:
        num = issue["number"]
        body_payload = {
            "title": issue["title"],
            "body": issue["body"],
            "labels": issue["labels"],
        }
        if num in existing_by_num:
            st, res = gh_request("PATCH", f"/repos/{repo}/issues/{num}", token, body_payload)
            if st == 200:
                print(f"  [UPDATED #{num}] {issue['title']}")
            else:
                print(f"  [ERROR PATCH #{num} {st}] {res}")
                sys.exit(1)
        else:
            st, res = gh_request("POST", f"/repos/{repo}/issues", token, body_payload)
            if st == 201:
                print(f"  [CREATED #{res['number']}] {issue['title']}")
            else:
                print(f"  [ERROR POST {st}] {issue['title']}: {res}")
                sys.exit(1)

    print(f"\n=== 4. Dọn các nhãn Step-* dư thừa khỏi repo ===")
    for name in REDUNDANT_LABELS:
        enc = urllib.parse.quote(name, safe="")
        st, _ = gh_request("DELETE", f"/repos/{repo}/labels/{enc}", token)
        if st == 204:
            print(f"  [DELETED] Label: {name}")

    print(f"\nHoàn tất! Xem toàn bộ tại: https://github.com/{repo}/issues")


if __name__ == "__main__":
    main()
