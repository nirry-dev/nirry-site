#!/usr/bin/env python3
"""Publish check for the public site: an evidence card shows the measurement, not the mechanism.

Fails (exit 1) on internal routes, source-file names, command-line flags, IP addresses, home-folder paths,
e-mail addresses other than the site's own, key-like strings, and any string in a private deny list kept
outside this public repository (one entry per line; default ~/.config/nirry-site/deny.txt, or the path in
NIRRY_SITE_DENY). Allowed exceptions are listed below with their reason. Run before every push:
    python3 -I tools/publish-check.py journey/index.html [more.html ...]
"""
import os, re, sys

CHECKS = [
    ("internal route", r"(?<![\w.])/(v1|api|mcp)(/[\w./-]*)?(?![\w])"),
    ("source file name", r"\b[\w-]+\.(py|swift|mjs|cjs|ts|sh|ps1|plist|toml|conf|ini)\b"),
    ("command-line flag", r"(?<![\w-])--[a-z][a-z0-9]*(-[a-z0-9]+)*(?==|\b)"),
    ("IP address", r"\b(?:\d{1,3}\.){3}\d{1,3}\b"),
    ("home-folder path", r"(/Users/|/home/|[A-Za-z]:\\\\Users\\\\|~/)"),
    ("e-mail address", r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b"),
    ("key-like string", r"\b(sk-[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9]{8,}|AKIA[0-9A-Z]{12,}|xox[bp]-[A-Za-z0-9-]{8,})"),
    ("port number", r"(?i)\bport\s*(\+\s*)?\d{1,5}\b|(?<![\"\d\w]):\d{4,5}\b"),
    ("environment variable", r"\b[A-Z][A-Z0-9]+_[A-Z0-9_]{2,}\b"),
]
# Strings a check may match that are fine on the page. Keep each with its reason.
ALLOW = {
    "e-mail address": {"info@nirry.net", "requests@nirry.net", "labs@nirry.net"},  # public contact addresses
    "source file name": {"publish-check.py"},  # this check, named in the page's own how-to comment
}
CSS_VAR = re.compile(r"var\(--|--[a-z][\w-]*\s*:|--jv-|--fg|--bg|--line|--muted|--accent")

def deny_list():
    p = os.environ.get("NIRRY_SITE_DENY") or os.path.expanduser("~/.config/nirry-site/deny.txt")
    try:
        return [l.strip() for l in open(p, encoding="utf-8") if l.strip() and not l.startswith("#")]
    except FileNotFoundError:
        print(f"note: no private deny list at {p}; only the generic checks ran", file=sys.stderr)
        return []

def text_parts(html):
    # Check what a reader can get: page text, attributes and JSON data. Skip <style> and the page's own <script> code,
    # but keep <script type="application/json"> blocks (card data).
    blank = lambda m: "\n" * m.group(0).count("\n")  # keep line numbers true to the file
    html = re.sub(r"<style\b.*?</style>", blank, html, flags=re.S)
    def keep(m):
        return m.group(0) if 'type="application/json"' in m.group(1) else blank(m)
    return re.sub(r"<script\b([^>]*)>.*?</script>", keep, html, flags=re.S)

def main(paths):
    deny, bad = deny_list(), 0
    for path in paths:
        body = text_parts(open(path, encoding="utf-8").read())
        lines = body.split("\n")
        for i, line in enumerate(lines, 1):
            for name, pat in CHECKS:
                for m in re.finditer(pat, line):
                    s = m.group(0)
                    if s in ALLOW.get(name, ()): continue
                    if name == "command-line flag" and CSS_VAR.search(line[max(0, m.start() - 6):m.end() + 2]): continue
                    bad += 1
                    print(f"{path}:{i}: {name}: {s!r} … {line[max(0, m.start() - 50):m.end() + 40]!r}")
            low = line.lower()
            for d in deny:
                if d.lower() in low:
                    bad += 1
                    print(f"{path}:{i}: private deny list: an entry matched (entry not printed)")
    print(f"publish check: {bad} problem(s)" if bad else "publish check: clean")
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:] or ["journey/index.html"]))
