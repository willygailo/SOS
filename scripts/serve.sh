#!/usr/bin/env bash
set -euo pipefail
PORT="${1:-8090}"
echo "Serving My Dream House (no-store dev server) at http://localhost:${PORT}"
exec python3 -c "
import http.server, socketserver
class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()
socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(('127.0.0.1', ${PORT}), NoCacheHandler) as httpd:
    httpd.serve_forever()
"
