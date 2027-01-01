"""Record how GPT-4o's published tokenizer splits the comparison examples.

    python3 scripts/qlm/pieces_gpt.py        (needs: pip install tiktoken)

Run from the site root. It replaces the `o200k` entries in src/lib/qlm/pieces.json
and leaves the other tokenizers' entries as they are. A space inside a piece is
written as the word-boundary mark the page already uses.
"""

import json
from pathlib import Path

import tiktoken

path = Path("src/lib/qlm/pieces.json")
samples = [s for s in json.loads(path.read_text()) if s["arm"] != "o200k"]
sentence = samples[0]["text"]
enc = tiktoken.get_encoding("o200k_base")
assert tiktoken.encoding_for_model("gpt-4o").name == "o200k_base"
for text in [sentence, "unhappiness", " unhappiness"]:
    pieces, at = [], 0
    for i in enc.encode(text):
        raw = enc.decode_single_token_bytes(i)
        token = raw.decode("utf-8")  # these examples never split a character
        pieces.append(dict(line=0, id=i, start=at, end=at + len(raw), overlap=False, token=token.replace(" ", "▁")))
        at += len(raw)
    assert at == len(text.encode()) and enc.decode(enc.encode(text)) == text
    samples.append(
        dict(arm="o200k", sha256="446a9538cb6c348e3516120d7c08b09f57c36495e2acfffe59a5bf8b0cfb1a2d",
             vocabulary=enc.n_vocab, text=text, decoded=text, loss=False, unknown=False,
             piece_count=len(pieces), pieces=pieces)
    )
path.write_text(json.dumps(samples, indent=2, ensure_ascii=False) + "\n")
for s in samples[-3:]:
    print(repr(s["text"]), " | ".join(p["token"] for p in s["pieces"]))
