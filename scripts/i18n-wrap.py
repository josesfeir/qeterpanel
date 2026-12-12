"""Wrap visible JSX text and placeholder props in t("...") so the i18n dictionary can translate them.

Usage: python scripts/i18n-wrap.py <file.tsx> [...]
Prints every wrapped string. It does not add `const t = useT();` to components:
run `tsc --noEmit` afterwards and add it where "Cannot find name 't'" is reported.
"""

import re
import sys

TEXT = re.compile(r">([^<>{}]*[A-Za-z][^<>{}]*)<")
PLACEHOLDER = re.compile(r'(\s)(placeholder|title|aria-label)="([^"{}]*[A-Za-z][^"{}]*)"')
CODE_HINTS = ("=", ";", "&&", "||", "=>", "`", "//", "/*", "? (", ") :", ": (")


def looks_like_text(raw: str) -> bool:
    text = raw.strip()
    if not text or any(h in text for h in CODE_HINTS):
        return False
    # A generic type such as useState<string>() or Promise<void> is not text.
    if re.fullmatch(r"[\w.\[\]|, ]+", text) and text[:1].islower():
        return False
    return True


def esc(text: str) -> str:
    return text.replace("\\", "\\\\").replace('"', '\\"')


def wrap(source: str, found: list[str]) -> str:
    def text_repl(m: re.Match) -> str:
        raw = m.group(1)
        if not looks_like_text(raw):
            return m.group(0)
        text = re.sub(r"\s+", " ", raw.strip())
        lead = raw[: len(raw) - len(raw.lstrip())]
        trail = raw[len(raw.rstrip()) :]
        found.append(text)
        return f'>{lead}{{t("{esc(text)}")}}{trail}<'

    def prop_repl(m: re.Match) -> str:
        found.append(m.group(3))
        return f'{m.group(1)}{m.group(2)}={{t("{esc(m.group(3))}")}}'

    return PLACEHOLDER.sub(prop_repl, TEXT.sub(text_repl, source))


def ensure_import(source: str) -> str:
    if 'from "~/lib/i18n"' in source:
        return source
    last = list(re.finditer(r'^import [^;]+;\n', source, re.M))
    pos = last[-1].end() if last else 0
    return source[:pos] + 'import { useT } from "~/lib/i18n";\n' + source[pos:]


for path in sys.argv[1:]:
    with open(path, encoding="utf-8") as fh:
        original = fh.read()
    found: list[str] = []
    updated = wrap(original, found)
    if found:
        updated = ensure_import(updated)
        with open(path, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(updated)
    for text in found:
        print(f"{path}\t{text}")
