"""Pack TinyStories 1M for the browser, and record what the original says so the tests can compare.

python3 scripts/tinystories.py
Needs torch and transformers. Word vectors go to 8 bits, everything else to 16.
"""
import json
import numpy as np, torch
from transformers import AutoModelForCausalLM, AutoTokenizer

NAME, REVISION = "roneneldan/TinyStories-1M", "77f1b168e219585646439073245fe87e56b3023e"
STARTS = ["Once upon a time, there was a", "Lily found a red ball in the", "The little dog was sad because"]
WORDS, PLACES, WIDTH, LAYERS = 50257, 128, 64, 8

model = AutoModelForCausalLM.from_pretrained(NAME, revision=REVISION, dtype=torch.float32, attn_implementation="eager").eval()
tokens = AutoTokenizer.from_pretrained(NAME, revision=REVISION)
state = model.state_dict()

vectors = state["transformer.wte.weight"].numpy()
scale = np.abs(vectors).max(1) / 127
half = lambda name: state["transformer." + name].numpy().astype("<f2").tobytes()
out = [np.rint(vectors / scale[:, None]).astype("i1").tobytes(), scale.astype("<f4").tobytes()]
out.append(state["transformer.wpe.weight"][:PLACES].numpy().astype("<f2").tobytes())
for i in range(LAYERS):
    a, h = f"h.{i}.attn.attention.", f"h.{i}."
    for name in [h + "ln_1.weight", h + "ln_1.bias", a + "q_proj.weight", a + "k_proj.weight", a + "v_proj.weight", a + "out_proj.weight", a + "out_proj.bias",
                 h + "ln_2.weight", h + "ln_2.bias", h + "mlp.c_fc.weight", h + "mlp.c_fc.bias", h + "mlp.c_proj.weight", h + "mlp.c_proj.bias"]:
        out.append(half(name))
out += [half("ln_f.weight"), half("ln_f.bias")]
for i in range(WORDS):
    text = tokens.decode([i], clean_up_tokenization_spaces=False).encode()
    out.append(bytes([min(len(text), 255)]) + text[:255])
open("public/tinystories.bin", "wb").write(b"".join(out))

# The same rounding in the original code, so that the tests check our code and not the rounding.
def rounded():
    model.lm_head.weight = model.transformer.wte.weight
    with torch.no_grad():
        for name, p in model.named_parameters():
            p.copy_(torch.tensor(np.rint(vectors / scale[:, None]) * scale[:, None]) if "wte" in name else p.half().float())

def guess(ids, off):
    hooks = []
    for part in off:
        layer = model.transformer.h[(part - 1) // 2]
        if part % 2: hooks.append(layer.attn.register_forward_hook(lambda m, x, y: (torch.zeros_like(y[0]), *y[1:])))
        else: hooks.append(layer.mlp.register_forward_hook(lambda m, x, y: torch.zeros_like(y)))
    with torch.no_grad(): chance = model(torch.tensor([ids])).logits[0, -1].softmax(-1)
    for h in hooks: h.remove()
    top = chance.topk(5)
    return [[int(i), round(float(p), 6)] for i, p in zip(top.indices, top.values)]

def written(text):
    ids = tokens.encode(text)
    for _ in range(24): ids.append(guess(ids, [])[0][0])
    return ids
exact = [written(s) for s in STARTS]
rounded()
starts = [{"text": s, "tokens": tokens.encode(s)} for s in STARTS]
cases = []
for start in starts:
    ids = list(start["tokens"])
    for _ in range(24):
        cases.append({"tokens": list(ids), "off": [], "top": guess(ids, [])})
        ids.append(cases[-1]["top"][0][0])
    print(repr(tokens.decode(ids)))
    print("same as unrounded:", ids == exact[len(cases) // 40])
    for part in range(1, 17): cases.append({"tokens": list(ids), "off": [part], "top": guess(ids, [part])})
    print("next", [(tokens.decode([i]), p) for i, p in guess(ids, [])])
    for part in range(1, 17): print(part, [(tokens.decode([i]), round(p, 2)) for i, p in cases[part - 17]["top"][:3]])
json.dump({"model": NAME, "revision": REVISION, "starts": starts}, open("src/data/tinystories.json", "w"), indent="\t")
json.dump(cases, open("playground/stories/tests/original.json", "w"))
