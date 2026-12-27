"""Private planning inbox. Never run in the public feedback/export workflow."""
import argparse
from datetime import date, timedelta
import json
import math
import os
from pathlib import Path
import re
from tempfile import mkdtemp
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPRedirectHandler, Request


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def private_reader(url, key):
    parsed = urlsplit(url)
    if (parsed.scheme != "https" or not parsed.hostname or parsed.username is not None
            or parsed.password is not None or parsed.query or parsed.fragment or not key):
        raise ValueError("Check private inbox settings")
    client = build_opener(NoRedirect)

    def get(path, image=False):
        req = Request(url.rstrip("/") + path, headers={"Authorization": "Bearer " + key})
        with client.open(req, timeout=30) as response:
            limit = 1200000 if image else 4000000
            data = response.read(limit + 1)
            if len(data) > limit or response.headers.get_content_type() != ("image/jpeg" if image else "application/json"):
                raise ValueError("Unexpected response")
            if image:
                if not data.startswith(b"\xff\xd8\xff") or not data.endswith(b"\xff\xd9"):
                    raise ValueError("Invalid receipt photo")
                return data
            obj = json.loads(data)
            if obj.get("person") != "review":
                raise ValueError("Private review access required")
            return obj

    return get


def write_private(path, data):
    with path.open("xb") as f:
        os.chmod(path, 0o600)
        f.write(data)


def collect(week, get, photos=False, parent=None):
    """The photos belong to the shopping week. Stock is for the following week."""
    if not re.fullmatch(r"[0-9]{4}-W[0-9]{2}", week):
        raise ValueError("Expected YYYY-Www")
    monday = date.fromisocalendar(*map(int, week.split("-W")), 1)
    year, number, _ = (monday + timedelta(days=7)).isocalendar()
    target = f"{year:04d}-W{number:02d}"
    info = {"cooking_notes": [], "calendar": [], "plans": {}, "prices": [], "checkouts": [], "substitutions": [], "jake_protein_g": 203,
            "shopping_week": week, "planning_week": target, "stock": [], "favorites": {"Jake": [], "Laine": []}}
    for row in get("/household")["rows"]:
        if row["kind"] == "plan" and row["id"].startswith("plan/" + target + "/"):
            form = dict(row["form"])
            form["other_days_off"] = [(monday + timedelta(days=7 + d)).isoformat() for d in form["off"]]
            if form.get("guests"):
                for edge in ("start", "end"):
                    d, meal = divmod(form[edge], 3)
                    form[edge + "_meal"] = (monday + timedelta(days=7 + d)).isoformat() + " " + ("Breakfast", "Lunch", "Dinner")[meal]
            info["plans"][row["person"]] = form
        elif row["kind"] == "protein" and row["id"] == "protein/Jake":
            info["jake_protein_g"] = row["grams"]
        elif row["kind"] in ("price", "checkout") and row.get("paid") is not None and row["id"].split("/")[1] <= week:
            fields = ("id", "name", "paid", "size", "unit", "regular", "reward", "storeSavings", "rewards", "cart", "guestCost")
            info[row["kind"]+"s"].append({k: row[k] for k in fields if k in row})
        elif row["kind"] == "cooked" and row["id"].split("/")[1] <= week and row.get("result"):
            fields = ("id", "person", "day", "name", "recipe", "source", "option", "result",
                      "notes", "repeat", "reheat", "minutes", "guests", "portions", "updated_at")
            info["cooking_notes"].append({k: row[k] for k in fields if k in row})
        elif row["kind"] == "schedule" and row["id"] == "schedule/" + week:
            info["calendar"] = row["entries"]
        elif row["kind"] == "swap" and row["id"].startswith("swap/"+week+"/") and row.get("option"):
            info["substitutions"].append({k: row[k] for k in ("id", "source", "option")})
        elif row["kind"] == "favorite" and row.get("starred") is True:
            info["favorites"][row["person"]].append(row["name"])
        elif row["kind"] == "stock" and row["id"].startswith("stock/" + target + "/"):
            if math.isfinite(row["qty"]) and 0 < row["qty"] <= 100000:
                info["stock"].append({k: row[k] for k in ("id", "name", "qty", "unit", "updated_at")})
    route = "/receipts/" + week
    ids = [r["id"] for r in get(route)["receipts"]]
    if len(ids) != len(set(ids)) or not all(re.fullmatch("[0-9a-f]{32}", i) for i in ids):
        raise ValueError("Unexpected receipt index")
    info["available_photos"] = len(ids)
    # Fresh owner-only directory outside the static server, never an existing file.
    folder = Path(mkdtemp(prefix="shire-private-", dir=parent)).resolve()
    if folder.is_relative_to(Path(__file__).resolve().parents[1]):
        folder.rmdir()
        raise ValueError("Use a temporary directory outside the checkout")
    try:
        write_private(folder / "planning.json", json.dumps(info, ensure_ascii=False, indent=2).encode())
        if photos:
            for n, photo_id in enumerate(ids, 1):
                write_private(folder / f"receipt-{n}.jpg", get(route + "/" + photo_id, image=True))
    except BaseException:
        for file in folder.iterdir():
            file.unlink()
        folder.rmdir()
        raise
    return folder, len(ids)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("week", help="Shopping week, e.g. 2026-W53")
    parser.add_argument("--photos", action="store_true", help="Include JPEGs in a new private temporary directory")
    args = parser.parse_args()
    try:
        get = private_reader(os.environ["FEEDBACK_SYNC_URL"], os.environ["HOUSEHOLD_REVIEW_CODE"])
        folder, count = collect(args.week, get, args.photos)
    except (KeyError, OSError, ValueError, TypeError, AttributeError):
        raise SystemExit("Private inbox unavailable. Check the week, connection and local reviewer settings.") from None
    print(f"Private planning folder {folder} ({count} photos {'downloaded' if args.photos else 'available'}).")
    print("Remove the temporary files after review. Never commit or share these files.")


if __name__ == "__main__":
    main()
