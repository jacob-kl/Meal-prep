"""Pull the authenticated shared inbox, merge idempotently, and regenerate analysis."""
import json, os, urllib.request, urllib.parse
from analyze_preferences import ROOT, read, validate_db, merge, analyze, write_atomic

def main():
    url=os.environ['FEEDBACK_SYNC_URL'].rstrip('/')
    parsed=urllib.parse.urlsplit(url)
    if parsed.scheme!='https' or not parsed.netloc or parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ValueError('FEEDBACK_SYNC_URL must be an HTTPS URL without credentials or query')
    req=urllib.request.Request(url+'/feedback',headers={
        'Authorization':'Bearer '+os.environ['FEEDBACK_EXPORT_CODE'],
        'User-Agent':'ShireMealFeedback/1.0 (+https://github.com/jacob-kl/Meal-prep)',
    })
    with urllib.request.urlopen(req,timeout=30) as response:
        remote=json.load(response)
    if remote.get('person')!='export' or not isinstance(remote.get('feedback'),list): raise ValueError('Unexpected sync response')
    path=ROOT/'preferences.json'; db=validate_db(read(path))
    print('Import:',merge(db,{'schema_version':1,'export_type':'meal_feedback','feedback':remote['feedback']}))
    result=analyze(db);write_atomic(path,db);write_atomic(ROOT/'preferences-analysis.json',result)
if __name__=='__main__':main()
