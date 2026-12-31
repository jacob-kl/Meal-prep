"""Open the desktop planner or collect household planning information privately."""
import argparse
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from urllib import request
from urllib.error import HTTPError
import webbrowser

PLANNER = 'https://shire-meal-feedback.jacob-kl.workers.dev/manage'
KEYS = Path.home() / '.config/shire-table/planner.json'
EXPORTS = Path.home() / 'Documents/ChatGPT/meal prep/Households'


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, req, *args):
        raise ValueError('Planner address changed. Check the Worker configuration.')


def planner_key(path):
    if not path.exists():
        raise ValueError('Publish the household release from this computer first or restore the planner credentials.')
    if path.is_symlink() or not path.is_file() or path.stat().st_mode & 0o077 or path.stat().st_uid != os.getuid():
        raise ValueError('Use a private, owner-only planner credential file (chmod 600).')
    token = json.loads(path.read_text())['SHIRE_ADMIN']
    if not re.fullmatch(r'[A-Za-z0-9_-]{64}', token):
        raise ValueError('Check the planner credential file.')
    return token


def open_planner(key):
    copied = False
    if os.getenv('WAYLAND_DISPLAY') and shutil.which('wl-copy'):
        copied = subprocess.run(['wl-copy', '--paste-once'], input=key.encode()).returncode == 0
    elif os.getenv('DISPLAY') and shutil.which('xclip'):
        copied = subprocess.run(['xclip', '-selection', 'clipboard', '-loops', '1'], input=key.encode()).returncode == 0
    if copied:
        print('Paste the planner key into the private planner. The clipboard may retain a history.')
    else:
        print('Use --planner-key in a private terminal to display only the planner sign-in key.')
    print(PLANNER)
    webbrowser.open(PLANNER)


def get(key, path):
    req = request.Request(PLANNER + '/' + path, headers={'Authorization': 'Bearer ' + key})
    with request.build_opener(NoRedirect).open(req, timeout=45) as response:
        return json.load(response)


def private_folder(folder):
    folder.mkdir(mode=0o700, parents=True, exist_ok=True)
    if (folder.is_symlink() or folder.stat().st_uid != os.getuid()
            or folder.stat().st_mode & 0o077 or not folder.is_dir()):
        raise ValueError('Choose an owner-only household folder (chmod 700).')


def save(path, data):
    if path.is_symlink():
        raise ValueError('Refusing to write through a symbolic link.')
    tmp = None
    try:
        with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=path.parent, delete=False) as stream:
            tmp = Path(stream.name)
            json.dump(data, stream, indent=2, ensure_ascii=False)
            stream.write('\n')
        tmp.replace(path)
    finally:
        if tmp:
            tmp.unlink(missing_ok=True)


def editable(plan, home):
    plan['home'] = home
    plan.pop('dates', None)
    plan.pop('approval', None)
    for meal in [*plan['meals'], *plan.get('mealPrep', [])]:
        for option in meal['methods']:
            for method in (option, option.get('parallel')):
                if method and 'timing' in method:
                    method.update(method.pop('timing'))
    return plan


def trends(review):
    summary = {m['id']: {'name': m['name'], 'starred': [], 'highRatings': [], 'lowRatings': []}
               for m in review['members']}
    for row in review['records']:
        r = row['record']
        if row.get('area') == 'family' and r.get('child') in summary:
            summary[r['child']].setdefault('familyFeedback', []).append(r)
        if r.get('kind') == 'favorite' and r.get('starred'):
            summary[r['person']]['starred'].append(r['name'])
        if r.get('rating') is not None and (r['rating'] >= 8 or r['rating'] <= 4):
            group = 'highRatings' if r['rating'] >= 8 else 'lowRatings'
            summary[r['rater']][group].append({k: r[k] for k in ('meal', 'week', 'rating', 'notes')})
    return summary


def pull(fetch, root):
    homes = fetch('homes')['homes']
    private_folder(root)
    count = 0
    for h in homes:
        if h['original'] or not h['enabled']:
            continue
        home = h['home']
        if not re.fullmatch('[a-f0-9]{32}', home):
            raise ValueError('Invalid household identifier.')
        slug = re.sub(r'[^a-z0-9]+', '-', h['surname'].lower()).strip('-') or 'family'
        folder = root / (slug + '-' + home)
        private_folder(folder)
        private_folder(folder / 'published')
        private_folder(folder / 'drafts')
        review = fetch(home + '/review')
        if review['home'] != home:
            raise ValueError('Unexpected household in planner response.')
        review['byMember'] = trends(review)
        # Mirror only the newest published week. Working drafts are never replaced.
        for w in review['weeks'][:1]:
            week = w['week']
            if not re.fullmatch(r'[0-9]{4}-W[0-9]{2}', week):
                raise ValueError('Invalid week.')
            result = fetch(home + '/week/' + week)
            if result['revision'] != w['revision'] or result['week']['id'] != week:
                raise ValueError('The published menu changed while collecting it. Run the pull again.')
            save(folder / 'published' / (week + '.json'), editable(result['week'], home))
        save(folder / 'planning.json', review)
        count += 1
    print(f'Updated {count} active customer households in {root}. Working drafts were left unchanged.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['open', 'pull', 'planner-key'])
    args = parser.parse_args()
    os.umask(0o077)
    key = planner_key(KEYS)
    if args.action == 'open':
        open_planner(key)
    elif args.action == 'planner-key':
        print(key)
    else:
        pull(lambda path: get(key, path), EXPORTS)


if __name__ == '__main__':
    try:
        main()
    except HTTPError as exc:
        raise SystemExit(f'Planner returned HTTP {exc.code}. Check the published release and planner key.') from None
    except (OSError, ValueError, KeyError, TypeError, webbrowser.Error) as exc:
        raise SystemExit(f'Planner stopped. {exc}') from None
