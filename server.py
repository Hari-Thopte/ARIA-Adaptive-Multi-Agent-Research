# ── ARIA RESEARCH TUTOR: PYTHON ENTRYPOINT ──
import os
import socketserver
from backend_py.config import PORT
from backend_py.routes import AriaSecureHandler

def run_server():
    class ThreadedAriaServer(socketserver.ThreadingTCPServer):
        allow_reuse_address = True
        daemon_threads = True
        request_queue_size = 64

    with ThreadedAriaServer(("", PORT), AriaSecureHandler) as httpd:
        has_key = bool(os.environ.get('ANTHROPIC_API_KEY') or os.environ.get('CLAUDE_API_KEY'))
        print("======================================================")
        print("ARIA Research Tutor Server running at:")
        print(f"   URL: http://localhost:{PORT}")
        print("   Real Literature Search: arXiv Academic API (Active)")
        print(f"   Claude AI Integration: {'Active (Key Detected)' if has_key else 'Ready (Client Key or Offline Fallback)'}")
        print("   User Storage: data/ (Isolated per profile)")
        print("   Security: Path traversal protection, 1MB body limit")
        print("======================================================")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server...")

if __name__ == '__main__':
    run_server()
