"""Local preview server for the Shan Cinematics site.

Run from this folder:   python serve.py        (then open http://127.0.0.1:5500/)
Optional port:          python serve.py 8000
Phones on your Wi-Fi:   python serve.py --lan  (prints a link like http://192.168.1.20:5500/)

Unlike `python -m http.server`, this supports HTTP Range requests, which browsers
need to stream and seek video without downloading whole files, and it disables
caching so edits to HTML/CSS/JS show up on a normal refresh.
"""
import os
import re
import socket
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

RANGE = re.compile(r"bytes=(\d*)-(\d*)$")


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Accept-Ranges", "bytes")
        super().end_headers()

    def send_head(self):
        match = RANGE.match(self.headers.get("Range", "").strip())
        path = self.translate_path(self.path)
        if not match or not os.path.isfile(path):
            return super().send_head()

        size = os.path.getsize(path)
        first, last = match.groups()
        if first:
            start, end = int(first), int(last) if last else size - 1
        else:  # suffix range: last N bytes
            start, end = max(0, size - int(last or 0)), size - 1
        end = min(end, size - 1)
        if start > end:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return None

        f = open(path, "rb")
        f.seek(start)
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        self._remaining = end - start + 1
        return f

    def copyfile(self, source, outputfile):
        remaining = getattr(self, "_remaining", None)
        if remaining is None:
            return super().copyfile(source, outputfile)
        try:
            while remaining > 0:
                chunk = source.read(min(256 * 1024, remaining))
                if not chunk:
                    break
                outputfile.write(chunk)
                remaining -= len(chunk)
        except (ConnectionResetError, BrokenPipeError):
            pass  # the browser stopped reading (normal when scrubbing video)
        finally:
            self._remaining = None

    def log_message(self, fmt, *args):
        pass  # keep the console quiet


class Server(ThreadingHTTPServer):
    # The default queue (5) overflows when the page requests many videos, posters
    # and scripts at once, and the browser then gets "connection refused".
    request_queue_size = 128
    daemon_threads = True


def wifi_address():
    """This computer's address on the local network (no traffic is sent)."""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return None
    finally:
        s.close()


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    args = sys.argv[1:]
    lan = "--lan" in args
    numbers = [a for a in args if a.isdigit()]
    port = int(numbers[0]) if numbers else 5500
    host = "0.0.0.0" if lan else "127.0.0.1"
    server = Server((host, port), Handler)
    print(f"Serving Shan Cinematics at http://127.0.0.1:{port}/  (Ctrl+C to stop)")
    if lan:
        ip = wifi_address()
        if ip:
            print(f"On your phone (same Wi-Fi): http://{ip}:{port}/")
        print("If the phone can't connect, allow Python through Windows Firewall for your Wi-Fi's network type (Private or Public).")
    server.serve_forever()
