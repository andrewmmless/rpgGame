#!/usr/bin/env python3
"""Rebuild docs/HISTORY.json and docs/HISTORY.md from git plus docs/history-highlights.json.
Run from the repo root:  python3 scripts/update_history.py
Edit docs/history-highlights.json to add or change story entries; everything else is automatic."""
import json,subprocess,os,datetime
def sh(*a): return subprocess.run(a,capture_output=True,text=True).stdout.strip()
root=sh('git','rev-parse','--show-toplevel');os.chdir(root)
if sh('git','rev-parse','--is-shallow-repository').strip()=='true':
    raise SystemExit('This is a partial (shallow) clone, so history would be lost. Run: git fetch --unshallow')
hl=json.load(open('docs/history-highlights.json'))
def loc(paths,exts):
    n=0
    for p in paths:
        for d,_,fs in os.walk(p):
            for f in fs:
                if f.endswith(exts) and 'phaser.min' not in f:
                    try: n+=sum(1 for _ in open(os.path.join(d,f),errors='ignore'))
                    except OSError: pass
    return n
commits=[]
for l in sh('git','log','--reverse','--format=%h|%ad|%s','--date=short').splitlines():
    h,d,s=l.split('|',2);commits.append({'hash':h,'date':d,'subject':s})
by={c['hash']:c for c in commits}
for h in hl['highlights']:
    c=by.get(h['commit']) if h.get('commit') else None
    if c: h['date']=c['date']
dates=sorted({c['date'] for c in commits})
out={
 'project':hl['project'],'tagline':hl['tagline'],'stack':hl['stack'],
 'generated':datetime.date.today().isoformat(),
 'stats':{'commits':len(commits),'activeDays':len(dates),'firstCommit':dates[0] if dates else None,'lastCommit':dates[-1] if dates else None,
          'linesOfCode':loc(['src','resources/static/play'],('.java','.js','.html','.css')),'testLines':loc(['web-tests'],('.java',)),
          'regions':4,'routes':12,'classes':4},
 'highlights':sorted(hl['highlights'],key=lambda h:h.get('date','')),
 'next':hl['next'],'commits':commits}
json.dump(out,open('docs/HISTORY.json','w'),indent=2,ensure_ascii=False)
md=['# '+out['project'],'',out['tagline'],'','Stack: '+', '.join(out['stack']),'','## Stats','']
for k,v in out['stats'].items(): md.append(f'- {k}: {v}')
md+=['','## Highlights','']
for h in out['highlights']: md.append(f"- **{h.get('date','')}**: {h['title']}. {h['text']}")
md+=['','## Up next','']+['- '+n for n in out['next']]+['','## Every commit','']+[f"- `{c['hash']}` {c['date']} {c['subject']}" for c in reversed(commits)]
open('docs/HISTORY.md','w').write('\n'.join(md)+'\n')
print('wrote docs/HISTORY.json and docs/HISTORY.md')
