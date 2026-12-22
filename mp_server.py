#!/usr/bin/env python3
"""Zero-dependency LAN HTTP + WebSocket relay server for The Perfect Organism.

Usage:
    python3 mp_server.py [port]

Open http://<this-mac-ip>:8080/?mp=1 on both Macs on the same Wi-Fi/LAN.
"""

import base64
import hashlib
import json
import mimetypes
import os
import socket
import struct
import sys
import threading
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"

mimetypes.add_type("model/gltf-binary", ".glb")
mimetypes.add_type("audio/mp4", ".m4a")
mimetypes.add_type("application/javascript", ".js")

clients = {}  # cid -> {"conn": sock, "lock": Lock}
clients_lock = threading.Lock()
next_id = 1
host_id = None


def get_lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]
    except OSError:
        try:
            return socket.gethostbyname(socket.gethostname())
        except OSError:
            return "127.0.0.1"
    finally:
        s.close()


def ws_encode_text(text):
    payload = text.encode("utf-8")
    n = len(payload)
    if n < 126:
        header = bytes([0x81, n])
    elif n < 65536:
        header = bytes([0x81, 126]) + struct.pack("!H", n)
    else:
        header = bytes([0x81, 127]) + struct.pack("!Q", n)
    return header + payload


def ws_send(cid, obj):
    with clients_lock:
        info = clients.get(cid)
    if not info:
        return
    data = ws_encode_text(json.dumps(obj, separators=(",", ":")))
    try:
        with info["lock"]:
            info["conn"].sendall(data)
    except OSError:
        pass


def broadcast(obj, exclude=None):
    with clients_lock:
        targets = [(cid, info) for cid, info in clients.items() if cid != exclude]
    data = ws_encode_text(json.dumps(obj, separators=(",", ":")))
    for cid, info in targets:
        try:
            with info["lock"]:
                info["conn"].sendall(data)
        except OSError:
            pass


def recv_exact(conn, n):
    buf = bytearray()
    while len(buf) < n:
        chunk = conn.recv(n - len(buf))
        if not chunk:
            return None
        buf.extend(chunk)
    return bytes(buf)


def ws_recv_frame(conn):
    hdr = recv_exact(conn, 2)
    if not hdr:
        return None, None
    b1, b2 = hdr[0], hdr[1]
    opcode = b1 & 0x0F
    masked = (b2 & 0x80) != 0
    length = b2 & 0x7F
    if length == 126:
        ext = recv_exact(conn, 2)
        if not ext:
            return None, None
        length = struct.unpack("!H", ext)[0]
    elif length == 127:
        ext = recv_exact(conn, 8)
        if not ext:
            return None, None
        length = struct.unpack("!Q", ext)[0]
    if length > 262144:  # 256 KB safety cap
        return None, None
    mask = recv_exact(conn, 4) if masked else None
    if masked and not mask:
        return None, None
    payload = recv_exact(conn, length) if length else b""
    if payload is None:
        return None, None
    if masked:
        payload = bytes(payload[i] ^ mask[i % 4] for i in range(length))
    return opcode, payload


def handle_ws(conn, headers):
    global next_id, host_id
    key = headers.get("sec-websocket-key", "")
    if not key:
        conn.close()
        return
    accept = base64.b64encode(hashlib.sha1((key + WS_GUID).encode("ascii")).digest()).decode("ascii")
    resp = (
        "HTTP/1.1 101 Switching Protocols\r\n"
        "Upgrade: websocket\r\n"
        "Connection: Upgrade\r\n"
        f"Sec-WebSocket-Accept: {accept}\r\n\r\n"
    )
    conn.sendall(resp.encode("ascii"))

    with clients_lock:
        cid = f"p{next_id}"
        next_id += 1
        clients[cid] = {"conn": conn, "lock": threading.Lock()}
        if host_id is None:
            host_id = cid
        peer_ids = list(clients.keys())
        cur_host = host_id

    print(f"[MP] {cid} joined (host={cur_host}, total={len(peer_ids)})")
    ws_send(cid, {"type": "welcome", "id": cid, "host": cur_host, "peers": peer_ids})
    broadcast({"type": "peer_join", "id": cid, "host": cur_host, "peers": peer_ids}, exclude=cid)

    try:
        while True:
            opcode, payload = ws_recv_frame(conn)
            if opcode is None or opcode == 0x8:  # close
                break
            if opcode == 0x9:  # ping -> pong
                with clients_lock:
                    info = clients.get(cid)
                if info:
                    with info["lock"]:
                        conn.sendall(bytes([0x8A, len(payload)]) + payload)
                continue
            if opcode != 0x1:  # text only
                continue
            try:
                msg = json.loads(payload.decode("utf-8"))
            except (UnicodeDecodeError, json.JSONDecodeError):
                continue
            msg["from"] = cid
            broadcast(msg, exclude=cid)
    except OSError:
        pass
    finally:
        with clients_lock:
            clients.pop(cid, None)
            if host_id == cid:
                host_id = next(iter(clients.keys()), None)
            peer_ids = list(clients.keys())
            new_host = host_id
        print(f"[MP] {cid} left (host={new_host}, total={len(peer_ids)})")
        broadcast({"type": "peer_leave", "id": cid, "host": new_host, "peers": peer_ids})
        try:
            conn.close()
        except OSError:
            pass


def serve_static(conn, path):
    clean = urlparse(path).path
    if clean in ("", "/"):
        clean = "/index.html"
    # Prevent directory traversal
    rel = os.path.normpath(clean.lstrip("/"))
    full = os.path.join(ROOT, rel)
    if not full.startswith(ROOT) or not os.path.isfile(full):
        body = b"Not Found"
        conn.sendall(
            b"HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\n"
            + f"Content-Length: {len(body)}\r\nConnection: close\r\n\r\n".encode("ascii")
            + body
        )
        return
    ctype, _ = mimetypes.guess_type(full)
    if not ctype:
        ctype = "application/octet-stream"
    with open(full, "rb") as f:
        body = f.read()
    hdr = (
        f"HTTP/1.1 200 OK\r\n"
        f"Content-Type: {ctype}\r\n"
        f"Content-Length: {len(body)}\r\n"
        f"Cache-Control: no-cache\r\n"
        f"Connection: close\r\n\r\n"
    ).encode("ascii")
    conn.sendall(hdr + body)


def handle_conn(conn):
    try:
        raw = bytearray()
        while b"\r\n\r\n" not in raw:
            chunk = conn.recv(4096)
            if not chunk:
                conn.close()
                return
            raw.extend(chunk)
            if len(raw) > 65536:
                conn.close()
                return
        head = raw.split(b"\r\n\r\n", 1)[0].decode("latin-1")
        lines = head.split("\r\n")
        if not lines:
            conn.close()
            return
        parts = lines[0].split(" ")
        if len(parts) < 2:
            conn.close()
            return
        path = parts[1]
        headers = {}
        for line in lines[1:]:
            if ":" in line:
                k, v = line.split(":", 1)
                headers[k.strip().lower()] = v.strip()

        if urlparse(path).path == "/ws" and headers.get("upgrade", "").lower() == "websocket":
            handle_ws(conn, headers)
        else:
            serve_static(conn, path)
            conn.close()
    except OSError:
        try:
            conn.close()
        except OSError:
            pass


def main():
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind(("0.0.0.0", PORT))
    srv.listen(32)
    ip = get_lan_ip()
    print("=" * 56)
    print("THE PERFECT ORGANISM — LAN CO-OP SERVER")
    print("=" * 56)
    print(f"This Mac:  http://localhost:{PORT}/?mp=1")
    print(f"Other Mac: http://{ip}:{PORT}/?mp=1")
    print("Click THE BASEMENT on both Macs to test Ghost Co-op.")
    print("Press Ctrl+C to stop.")
    print("=" * 56)
    try:
        while True:
            conn, _ = srv.accept()
            t = threading.Thread(target=handle_conn, args=(conn,), daemon=True)
            t.start()
    except KeyboardInterrupt:
        print("\nStopping server.")
    finally:
        srv.close()


if __name__ == "__main__":
    main()
