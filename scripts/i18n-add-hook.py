"""Add `const t = useT();` to the component enclosing each "Cannot find name 't'" error from a tsc log."""
import re, sys, collections
log = open(sys.argv[1], encoding="utf-8").read()
base = sys.argv[2]
hits = collections.defaultdict(set)
for f, line in re.findall(r"^(.+?)\((\d+),\d+\): error TS2304: Cannot find name 't'\.", log, re.M):
    hits[f].add(int(line))
COMP = re.compile(r"^(\s*)(export\s+)?(default\s+)?(function\s+([A-Z]\w*)\s*[(<]|const\s+([A-Z]\w*)\s*=\s*(\([^)]*\)|\w+)?)")
for f, lines in hits.items():
    path = f"{base}/{f}"
    src = open(path, encoding="utf-8").read().split("\n")
    starts = set()
    for ln in lines:
        for i in range(ln - 1, -1, -1):
            if COMP.match(src[i]):
                starts.add(i); break
    for i in sorted(starts, reverse=True):
        # first line at or after the definition that ends the signature with "{"
        j = i
        while not re.search(r"(=>|\))\s*\{\s*$|^\s*\)\s*\{\s*$|\)\s*:\s*[^{]*\{\s*$", src[j]) and not src[j].rstrip().endswith("{"):
            j += 1
        if "const t = useT();" in src[j + 1]:
            continue
        indent = re.match(r"\s*", src[i]).group(0) + "\t"
        src.insert(j + 1, f"{indent}const t = useT();")
        print(path, "->", src[i].strip()[:70])
    open(path, "w", encoding="utf-8", newline="\n").write("\n".join(src))
