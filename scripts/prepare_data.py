"""Split the public Experiment 4 export into aggregates and on-demand points.
Usage: python scripts/prepare_data.py path/to/discourse.json
Never use a PRIVATE comment-level export as input.
"""
import json, sys, math
from collections import Counter
from pathlib import Path
root=Path(__file__).resolve().parents[1]
d=json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
m=d['metadata']; rows=d['counts']; topics=d['topics']; points=d['points']
assert sum(r['count'] for r in rows)==sum(t['count'] for t in topics)==len(points)==m['comments']
assert Counter({t['id']:t['count'] for t in topics})==Counter(p['topic'] for p in points)
assert all(math.isfinite(p['x']) and math.isfinite(p['y']) for p in points)
assert all(set(r)=={'date','phase','channel','topic','count'} for r in rows)
assert all(set(p)=={'topic','channel','phase','x','y'} for p in points)
assert all(set(t)=={'id','label','count','status'} for t in topics)
# Export only the fields used by the site; don't imply AI annotations were human-validated.
meta={k:m[k] for k in ('comments','videos','topics','retained_topics','disregarded_topics','channels','phases','election_day','sampling_design','review_counts')}
meta['annotation_method']='AI-assisted topic labeling; researcher verification pending'
meta['channel_roster']=[{'channel':r['channel'],'production_type':r['production_type']} for r in m['channel_roster']]
changes=[{k:r[k] for k in ('topic','after_minus_before_pp','equal_video_change_pp')} for r in d['changes']]
# Keep original topic labels; the user can verify and revise them in the notebook.
public={'metadata':meta,'topics':topics,'counts':rows,'changes':changes}
(root/'data').mkdir(exist_ok=True)
for name,obj in [('discourse.json',public),('points.json',points)]:
 (root/'data'/name).write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':'),allow_nan=False),encoding='utf-8')
print(f'Prepared {m["comments"]:,} comments, {len(topics)} topic records and {len(rows)} aggregate rows.')
