"""Replace the visible "Dokploy" brand with "Qeter" in UI text and messages.

Leaves alone: import paths, URLs (github.com/Dokploy/...), identifiers such as
detachDokployNetwork, the stored enum value type "Dokploy", the local server
name constant, and /proprietary code.
"""
import pathlib, re, sys

ROOTS = ["apps/dokploy/src", "packages/server/src", "apps/dokploy/public/locales"]
SKIP_PARTS = {"proprietary", "schema"}
SKIP_FILES = {"routeTree.gen.ts", "i18n.ts"}
SKIP_LINE = re.compile(r'import |type: "Dokploy"|"Dokploy" \||z\.enum\(\["Dokploy"|LOCAL_SERVER_NAME')
WORD = re.compile(r'(?<![/\w.@-])Dokploy(?![\w-])')

changed = 0
for root in ROOTS:
    for p in pathlib.Path(root).rglob("*"):
        if p.suffix not in (".ts", ".tsx", ".json") or p.name in SKIP_FILES or SKIP_PARTS & set(p.parts):
            continue
        text = p.read_text(encoding="utf-8")
        lines = text.split("\n")
        new = [l if SKIP_LINE.search(l) else WORD.sub("QeterPanel", l) for l in lines]
        if new != lines:
            if "--dry" in sys.argv:
                for a, b in zip(lines, new):
                    if a != b:
                        print(f"{p}: {b.strip()[:150]}")
                continue
            p.write_text("\n".join(new), encoding="utf-8", newline="")
            changed += 1
print("files changed:", changed)
