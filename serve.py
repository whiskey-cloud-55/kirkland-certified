import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))

import http.server
import socketserver

PORT = 3456
socketserver.TCPServer.allow_reuse_address = True

with socketserver.TCPServer(("", PORT), http.server.SimpleHTTPRequestHandler) as httpd:
    print(f"Serving on port {PORT}")
    httpd.serve_forever()
