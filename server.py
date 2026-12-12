#!/usr/bin/env python3
"""
SecureLearn (BTL-24 – CSE122)
Zero-dependency Static Web Server + JSON-Server-compatible Mock REST API.

Chạy mặc định:
    python server.py
Hoặc đổi cổng:
    python server.py 8080

Endpoints Mock API:
    GET    /api/_db                 -> Toàn bộ CSDL hiện tại
    POST   /api/_reset              -> Khôi phục dữ liệu sạch từ db.json
    GET    /api/<entity>            -> Danh sách bản ghi (hỗ trợ ?field=val, ?q=keyword, ?_sort=field&_order=asc|desc)
    GET    /api/<entity>/<id>       -> Chi tiết 1 bản ghi
    POST   /api/<entity>            -> Tạo bản ghi mới (tự sinh id & createdAt)
    PUT    /api/<entity>/<id>       -> Thay thế bản ghi
    PATCH  /api/<entity>/<id>       -> Cập nhật một phần bản ghi
    DELETE /api/<entity>/<id>       -> Xóa bản ghi
"""

from __future__ import annotations

import json
import os
import sys
import threading
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT_DIR = Path(__file__).resolve().parent
SEED_DB_PATH = ROOT_DIR / "db.json"
RUNTIME_DB_PATH = ROOT_DIR / ".runtime_db.json"
DB_LOCK = threading.Lock()

# Cho phép truy cập tắt /student-attack-sim.html -> /pages/student/student-attack-sim.html
SHORTCUT_MAP = {
    "/visitor-attack-preview.html": "/pages/visitor/visitor-attack-preview.html",
    "/visitor-topic-feedback.html": "/pages/visitor/visitor-topic-feedback.html",
    "/student-dashboard.html": "/pages/student/student-dashboard.html",
    "/student-lessons.html": "/pages/student/student-lessons.html",
    "/student-attack-sim.html": "/pages/student/student-attack-sim.html",
    "/student-security-awareness.html": "/pages/student/student-security-awareness.html",
    "/student-crypto-auth.html": "/pages/student/student-crypto-auth.html",
    "/student-defense-guide.html": "/pages/student/student-defense-guide.html",
    "/teacher-dashboard.html": "/pages/teacher/teacher-dashboard.html",
    "/teacher-attack-scenario-build.html": "/pages/teacher/teacher-attack-scenario-build.html",
    "/teacher-exercise-build.html": "/pages/teacher/teacher-exercise-build.html",
    "/teacher-grading.html": "/pages/teacher/teacher-grading.html",
    "/teacher-class-analysis.html": "/pages/teacher/teacher-class-analysis.html",
    "/admin-dashboard.html": "/pages/admin/admin-dashboard.html",
    "/admin-user-management.html": "/pages/admin/admin-user-management.html",
    "/admin-scenario-config.html": "/pages/admin/admin-scenario-config.html",
    "/login.html": "/pages/shared/login.html",
    "/register.html": "/pages/shared/register.html",
    "/forgot-password.html": "/pages/shared/forgot-password.html",
    "/profile.html": "/pages/shared/profile.html",
    "/settings.html": "/pages/shared/settings.html",
    "/notifications.html": "/pages/shared/notifications.html",
    "/403.html": "/pages/shared/403.html",
    "/404.html": "/pages/shared/404.html",
}


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def load_db() -> dict:
    path = RUNTIME_DB_PATH if RUNTIME_DB_PATH.exists() else SEED_DB_PATH
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def save_db(data: dict) -> None:
    with RUNTIME_DB_PATH.open("w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def reset_db() -> dict:
    with SEED_DB_PATH.open("r", encoding="utf-8") as f:
        data = json.load(f)
    save_db(data)
    return data


def coerce_id(raw_id: str):
    return int(raw_id) if raw_id.isdigit() else raw_id


class SecureLearnHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def _send_json(self, status: int, payload) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_json_body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw) if raw.strip() else {}

    def _parse_api_path(self):
        parsed = urlparse(self.path)
        if not parsed.path.startswith("/api/"):
            return None, None, None
        parts = [p for p in parsed.path[len("/api/"):].split("/") if p]
        collection = parts[0] if len(parts) >= 1 else None
        item_id = coerce_id(parts[1]) if len(parts) >= 2 else None
        query = parse_qs(parsed.query)
        return collection, item_id, query

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path in SHORTCUT_MAP:
            target = SHORTCUT_MAP[parsed.path]
            if parsed.query:
                target = f"{target}?{parsed.query}"
            self.send_response(302)
            self.send_header("Location", target)
            self.end_headers()
            return

        collection, item_id, query = self._parse_api_path()
        if collection is None:
            # Nếu không tồn tại tệp tĩnh HTML -> trả 404.html thân thiện
            candidate = ROOT_DIR / parsed.path.lstrip("/")
            if parsed.path != "/" and not candidate.exists():
                not_found_page = ROOT_DIR / "pages" / "shared" / "404.html"
                if not_found_page.exists() and not parsed.path.endswith((".js", ".css", ".json", ".svg", ".png", ".ico")):
                    data = not_found_page.read_bytes()
                    self.send_response(404)
                    self.send_header("Content-Type", "text/html; charset=utf-8")
                    self.send_header("Content-Length", str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
                    return
            return super().do_GET()

        with DB_LOCK:
            db = load_db()

        if collection == "_db":
            return self._send_json(200, db)

        if collection not in db or not isinstance(db[collection], list):
            return self._send_json(404, {"error": f"Collection '{collection}' not found"})

        items = list(db[collection])
        if item_id is not None:
            for item in items:
                if item.get("id") == item_id:
                    return self._send_json(200, item)
            return self._send_json(404, {"error": "Item not found"})

        # Hỗ trợ lọc query ?field=value và tìm kiếm ?q=keyword
        for key, vals in query.items():
            if not vals or key.startswith("_"):
                continue
            val = vals[0]
            if key == "q":
                kw = val.lower()
                items = [it for it in items if kw in json.dumps(it, ensure_ascii=False).lower()]
            else:
                items = [it for it in items if str(it.get(key, "")).lower() == val.lower()]

        sort_field = query.get("_sort", [None])[0]
        if sort_field:
            reverse = query.get("_order", ["asc"])[0].lower() == "desc"
            items.sort(key=lambda x: str(x.get(sort_field, "")), reverse=reverse)

        return self._send_json(200, items)

    def do_POST(self):
        collection, _, _ = self._parse_api_path()
        if collection is None:
            return self._send_json(405, {"error": "Method not allowed"})

        if collection == "_reset":
            with DB_LOCK:
                db = reset_db()
            return self._send_json(200, {"message": "Database reset to clean seed db.json", "collections": list(db.keys())})

        try:
            body = self._read_json_body()
        except json.JSONDecodeError:
            return self._send_json(400, {"error": "Invalid JSON body"})

        with DB_LOCK:
            db = load_db()
            if collection not in db or not isinstance(db[collection], list):
                return self._send_json(404, {"error": f"Collection '{collection}' not found"})

            items = db[collection]
            numeric_ids = [int(it["id"]) for it in items if isinstance(it.get("id"), int)]
            next_id = (max(numeric_ids) + 1) if numeric_ids else 1
            new_item = dict(body)
            new_item["id"] = next_id
            new_item.setdefault("createdAt", now_iso())
            items.append(new_item)
            save_db(db)

        return self._send_json(201, new_item)

    def do_PUT(self):
        self._handle_update(partial=False)

    def do_PATCH(self):
        self._handle_update(partial=True)

    def _handle_update(self, partial: bool):
        collection, item_id, _ = self._parse_api_path()
        if collection is None or item_id is None:
            return self._send_json(400, {"error": "Collection and item ID required"})

        try:
            body = self._read_json_body()
        except json.JSONDecodeError:
            return self._send_json(400, {"error": "Invalid JSON body"})

        with DB_LOCK:
            db = load_db()
            if collection not in db or not isinstance(db[collection], list):
                return self._send_json(404, {"error": f"Collection '{collection}' not found"})

            items = db[collection]
            for idx, item in enumerate(items):
                if item.get("id") == item_id:
                    updated = dict(item) if partial else {"id": item_id}
                    updated.update(body)
                    updated["id"] = item_id
                    updated["updatedAt"] = now_iso()
                    items[idx] = updated
                    save_db(db)
                    return self._send_json(200, updated)

        return self._send_json(404, {"error": "Item not found"})

    def do_DELETE(self):
        collection, item_id, _ = self._parse_api_path()
        if collection is None or item_id is None:
            return self._send_json(400, {"error": "Collection and item ID required"})

        with DB_LOCK:
            db = load_db()
            if collection not in db or not isinstance(db[collection], list):
                return self._send_json(404, {"error": f"Collection '{collection}' not found"})

            items = db[collection]
            for idx, item in enumerate(items):
                if item.get("id") == item_id:
                    removed = items.pop(idx)
                    save_db(db)
                    return self._send_json(200, {"deleted": True, "item": removed})

        return self._send_json(404, {"error": "Item not found"})

    def log_message(self, format, *args):
        sys.stdout.write(f"[SecureLearn] {self.address_string()} - {format % args}\n")


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), SecureLearnHandler)
    print(f"SecureLearn Mock API & Static Server running at http://localhost:{port}")
    print(f"Seed DB: {SEED_DB_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
        server.server_close()


if __name__ == "__main__":
    main()
