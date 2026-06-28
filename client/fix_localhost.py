import os
import re

SRC_DIR = "src"

REPLACEMENTS = [
    (re.compile(r"const\s+API_BASE\s*=\s*['\"]http://localhost:5001['\"];"),
     "const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';"),
    (re.compile(r"const\s+BASE_URL\s*=\s*['\"]http://localhost:5001['\"];"),
     "const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';"),
    (re.compile(r"const\s+BASE\s*=\s*['\"]http://localhost:5001['\"];"),
     "const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';"),
    (re.compile(r"const\s+API\s*=\s*['\"]http://localhost:5001(/[^'\"]*)['\"];"),
     r"const API = (import.meta.env.VITE_API_URL || 'http://localhost:5001') + '\1';"),
    (re.compile(r"const\s+PORTFOLIO_API\s*=\s*['\"]http://localhost:5001(/[^'\"]*)['\"];"),
     r"const PORTFOLIO_API = (import.meta.env.VITE_API_URL || 'http://localhost:5001') + '\1';"),
    (re.compile(r"export\s+const\s+API_BASE\s*=\s*['\"]http://localhost:5001['\"];"),
     "export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';"),
    (re.compile(r"const\s+SOCKET_URL\s*=\s*['\"]http://localhost:5001['\"];"),
     "const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';"),
]

INLINE_PATTERN = re.compile(r"""(['"])http://localhost:5001(/[^'"]*)\1""")

def replace_inline(content):
    def _sub(match):
        path = match.group(2)
        return "`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}" + path + "`"
    return INLINE_PATTERN.sub(_sub, content)

def process_file(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        original = f.read()
    content = original
    for pattern, replacement in REPLACEMENTS:
        content = pattern.sub(replacement, content)
    content = replace_inline(content)
    if content != original:
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
        return True
    return False

def main():
    changed_files = []
    for root, _, files in os.walk(SRC_DIR):
        for fname in files:
            if fname.endswith((".js", ".jsx", ".ts", ".tsx")):
                fpath = os.path.join(root, fname)
                if process_file(fpath):
                    changed_files.append(fpath)
    print(f"\nDone. Modified {len(changed_files)} file(s):\n")
    for f in changed_files:
        print(f"  - {f}")

if __name__ == "__main__":
    main()
