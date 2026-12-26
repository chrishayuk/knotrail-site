"""Take the example objects that the ordered2 guides draw from the pinned segment.

python3 scripts/ordered2-bytes.py path/to/knotrail > src/data/ordered2-bytes.json
"""
import hashlib, json, struct, sys

COMMIT = "33630288ed9d674a41aee0c016541dcfff0a2da4c121fc1379c2963011a51259"
data = open(sys.argv[1] + "/tests/data/ordered2-history.seg", "rb").read()
magic, count, length, zero = struct.unpack_from("<8sQQQ", data)
assert magic == b"KTSEG003" and length == len(data) and zero == 0
objects = {pin.hex(): data[at : at + size] for pin, at, size in struct.iter_unpack("<32sQQ", data[32 : 32 + 48 * count])}
assert all(hashlib.sha256(body).hexdigest() == pin for pin, body in objects.items())
commit = objects[COMMIT]
state = objects[commit[48:80].hex()]
edges = objects[state[104:136].hex()]
assert edges[:8] == b"KTR2TE\0\1" and len(commit) == 112
print(json.dumps({"objects": count, "bytes": length, "commit": commit.hex(), "edges": edges.hex()}, indent="\t"))
