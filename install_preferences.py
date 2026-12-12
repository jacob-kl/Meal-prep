"""Apply additive preference upgrade to a Meal-prep working tree. No week files touched."""
import argparse, json, re, shutil, sys
from pathlib import Path
BASE=Path(__file__).resolve().parent
FILES=['js/Preferences.js','preferences.json','scripts/analyze_preferences.py','tests/test_preferences.py','PREFERENCES.md','.github/workflows/preferences.yml']
def install(repo, dry=False):
    index=repo/'index.html'; components=repo/'js/components.js'; week=repo/'js/WeekView.js'
    for p in (index,components,week):
        if not p.is_file(): raise ValueError(f'Missing {p}')
    html=index.read_text(); comp=components.read_text(); view=week.read_text()
    if 'js/Preferences.js' not in html:
        anchor=re.search(r'<script\b[^>]*src=["\'](?:\./)?js/components\.js["\'][^>]*>\s*</script>',html)
        if not anchor: raise ValueError('Cannot locate components.js script tag; see manual install.')
        html=html[:anchor.start()]+'<script type="text/babel" src="js/Preferences.js"></script>\n  '+html[anchor.start():]
    if 'PREFERENCES_ADAPTER_V1' not in comp:
        pattern=r'(?m)^function\s+MealRating\s*\([^\n]*\)\s*\{.*?^\}'
        comp,n=re.subn(pattern,'// PREFERENCES_ADAPTER_V1\nfunction MealRating(props) {\n  return <PreferenceMealRating {...props}/>;\n}',comp,count=1,flags=re.S|re.M)
        if n!=1: raise ValueError('MealRating function not recognized; see manual install.')
    if 'PREFERENCES_WEEK_WRAPPER_V1' not in view:
        view,n=re.subn(r'(?m)^function\s+WeekView\s*\(', 'function WeekViewContent(',view,count=1)
        if n!=1: raise ValueError('WeekView function not recognized; see manual install.')
        view+='\n// PREFERENCES_WEEK_WRAPPER_V1\nfunction WeekView(props) {\n  const id=props.week?.id||props.week?.weekId||props.week?._id||null;\n  return <FeedbackWeekContext.Provider value={id}><FeedbackExport/><WeekViewContent {...props}/></FeedbackWeekContext.Provider>;\n}\n'
    changes={index:html,components:comp,week:view}
    for rel in FILES:
        src=BASE/rel; dst=repo/rel
        if not src.is_file(): raise ValueError(f'Missing upgrade file: {src}')
        if dst.exists() and dst.read_bytes()!=src.read_bytes():
            if rel=='preferences.json':
                d=json.loads(dst.read_text()); seed=json.loads(src.read_text())
                if d.get('schema_version')!=1: raise ValueError('Existing preferences.json has incompatible schema; merge manually.')
                # Preserve existing rules and feedback, seed only missing historical IDs.
                for field in ('feedback','receipts'):
                    existing=d.setdefault(field,[]); known={r['id'] for r in existing}
                    existing.extend(r for r in seed[field] if r['id'] not in known)
                for k,v in seed.items(): d.setdefault(k,v)
                changes[dst]=json.dumps(d,indent=2,ensure_ascii=False)+'\n'
            else: raise ValueError(f'Existing different file {rel}; refusing to overwrite. Merge manually.')
        else: changes[dst]=src.read_text()
    for p,content in changes.items():
        if p.exists() and p.read_text()==content: continue
        print(('Would update ' if dry else 'Updating ')+str(p.relative_to(repo)))
        if not dry:
            p.parent.mkdir(parents=True,exist_ok=True); p.write_text(content)
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('repo',type=Path);parser.add_argument('--dry-run',action='store_true');args=parser.parse_args()
    try: install(args.repo.resolve(),args.dry_run)
    except (ValueError,OSError,KeyError) as e: sys.exit(str(e))
