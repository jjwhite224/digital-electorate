"""Validate the public export without accessing private records."""
import json, math
from collections import Counter
from pathlib import Path
p = Path(__file__).resolve().parents[1] / "data"
d = json.loads((p / "discourse.json").read_text())
points = json.loads((p / "points.json").read_text())
rows, topics, m = d["counts"], d["topics"], d["metadata"]
assert sum(r["count"] for r in rows) == sum(t["count"] for t in topics) == len(points) == m["comments"]
assert all(set(r)=={"date","phase","channel","topic","count"} for r in rows)
assert all(set(r)=={"topic","channel","phase","x","y"} and math.isfinite(r["x"]) and math.isfinite(r["y"]) for r in points)
counts = Counter()
channels = Counter()
for r in rows:
    counts[r["channel"], r["phase"], r["topic"]] += r["count"]
    channels[r["channel"]] += r["count"]
assert counts == Counter((r["channel"], r["phase"], r["topic"]) for r in points)
assert Counter({t["id"]: t["count"] for t in topics}) == Counter(r["topic"] for r in points)
assert channels == Counter({c:5000 for c in m["channels"]})
assert m["review_counts"] == {status:sum(t["count"] for t in topics if t["status"]==status) for status in ("retained","unassigned","disregarded")}
print(f"Validated {len(points):,} points, {len(channels)} channels and {len(topics)} topic records.")
