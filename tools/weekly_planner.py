"""Local draft, audit, PDF review and exact-byte install for modern Shire weeks."""
import argparse
from collections import defaultdict
from datetime import date, timedelta, datetime, timezone
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory

if __package__:
    from . import servings
else:
    import servings

ROOT = Path(__file__).resolve().parents[1]
DAYS = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")
ARTIFACTS = ("week.json", "menu.pdf", "shopping.pdf")
PEOPLE = ("jake", "laine")


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def week_dates(week_id):
    if not re.fullmatch(r"\d{4}-W\d{2}", week_id):
        raise ValueError("Use ISO week YYYY-Www")
    year, week = map(int, week_id.split("-W"))
    monday = date.fromisocalendar(year, week, 1)
    return [(monday + timedelta(days=i)).isoformat() for i in range(7)]


def draft_dir(week_id, root=ROOT):
    week_dates(week_id)
    return root / ".meal-planner" / week_id


def close(a, b, tol=1e-6):
    return math.isclose(a, b, abs_tol=tol, rel_tol=0)


def positive(x):
    return type(x) in (int, float) and math.isfinite(x) and x > 0


def recipe_entries(w):
    """Unique recipes and shopping multipliers; displayed office lunch is full batch."""
    for i, dinner in enumerate(w["dinners"]):
        if not dinner.get("unplanned"):
            yield dinner, 1, i
            for dessert in dinner.get("desserts", []):
                yield dessert, 1, i
    for recipe in w["weekendMeals"]:
        yield recipe, 1, w["dayDates"].index(recipe["date"])
    for slot in w["laineChoices"]:
        for recipe in slot["options"]:
            yield recipe, 1, None
    if w.get("jakeLunchDays"):
        yield w["jakeLunch"], 1, None
    for recipe in w.get("jakePlannedExtras", []):
        yield recipe, len(recipe["days"]), None


def audit(w, db, week_id):
    errors = []

    def check(ok, msg):
        if not ok:
            errors.append(msg)

    dates = week_dates(week_id)
    check(w["id"] == week_id and w["dayDates"] == dates, "ISO week/date mismatch")
    indexes = {}
    for key in ("laineChoiceDays", "laineSharedDays", "jakeLunchDays", "unplannedDays", "unplannedSupperDays"):
        values = w.get(key, [])
        check(all(type(x) is int and 0 <= x < 7 for x in values)
              and len(set(values)) == len(values), f"Invalid {key}")
        indexes[key] = set(values)
    leftover_days = set(w.get("laineLeftoverDays", []))
    check(all(type(i) is int and 0 <= i < 7 for i in leftover_days)
          and not leftover_days.intersection(indexes["laineChoiceDays"] | indexes["laineSharedDays"] | indexes["unplannedDays"]),
          "Invalid or overlapping leftover days")
    blank = indexes["unplannedDays"]
    shared = indexes["laineSharedDays"]
    choice = indexes["laineChoiceDays"]
    lunch = indexes["jakeLunchDays"]
    check(not (shared & choice or lunch & shared or blank & (shared | choice | lunch)),
          "Overlapping shared, choice, lunch or completely blank days")
    check(not (w.get("thursdayTeamLunch") and 3 in lunch), "Thursday team lunch cannot have a packed lunch")
    check(len(w["dinners"]) == 7, "Expected seven chronological supper slots")
    for i, dinner in enumerate(w["dinners"][:7]):
        check(dinner.get("date") == dates[i], "Supper date mismatch")
        if w.get("guestServingVersion"):
            for dessert in dinner.get("desserts",[]):
                check(dessert.get("recipeCategory")=="Dessert", f"{DAYS[i]}: mark the dessert for equal portions")
        if i in blank | indexes["unplannedSupperDays"]:
            check(dinner.get("unplanned") and not dinner.get("ingredients") and not dinner.get("desserts"),
                  f"{DAYS[i]} must remain blank")
        else:
            check(not dinner.get("unplanned"), f"{DAYS[i]} supper is unexpectedly blank")
    for slot in w["laineChoices"]:
        check(len(slot["options"]) == len(choice), f"Choice count for {slot['label']} must match choice days")
        check(len({x["id"] for x in slot["options"]}) == len(slot["options"]), f"Duplicate option in {slot['label']}")
    check(not w.get("weekendMiniMeals"), "Legacy weekend mini-meals are unsupported; use modern shared days")
    for d in shared:
        cats = [r.get("recipeCategory") for r in w["weekendMeals"] if r.get("date") == dates[d]]
        check(sorted(cats) == ["Breakfast", "Lunch"], f"{DAYS[d]}: shared breakfast and lunch required")
    for r in w["weekendMeals"]:
        check(dates.index(r["date"]) in shared, f"{r['name']}: shared recipe on non-shared day")
    if lunch:
        check(w["jakeLunch"]["batchDays"] == len(lunch) and set(w["jakeLunch"]["servingDays"]) == lunch,
              "Lunch batch/serving day mismatch")
    for recipe in w.get("jakePlannedExtras", []):
        days = recipe["days"]
        check(bool(days) and len(days) == len(set(days)) and set(days) <= set(range(7)) - blank,
              f"{recipe['name']}: invalid/repeated/blank extra days")

    needs = defaultdict(float)
    by_id = {}
    keys = set()
    for r, mult, _ in recipe_entries(w):
        if w.get("guestServingVersion"):
            servings.audit_plan(r,check)
            key = r["guestPlan"]["key"]
            check(key not in keys and re.fullmatch(r"\d{4}-W\d{2}/[a-zA-Z0-9_-]{1,100}", key), "Duplicate or invalid serving key")
            keys.add(key)
        name = r["name"]
        check(r["id"] not in by_id, f"{name}: duplicate recipe id")
        by_id[r["id"]] = r
        check(bool(r.get("ingredients")) and bool(r.get("steps")), f"{name}: missing ingredients or steps")
        t = r.get("timing", {})
        active, total = t.get("workingMinutes"), t.get("totalMinutes")
        check(type(active) is int and type(total) is int and 0 < active <= total, f"{name}: invalid timing")
        is_shared = all(p in r for p in PEOPLE)
        check(("jake" in r) == ("laine" in r), f"{name}: missing shared person")
        if is_shared:
            check(bool(r.get("serving", {}).get("instructions")), f"{name}: missing serving instructions")
        pct = r.get("serving", {}).get("jakePercent")
        if pct is not None:
            check(positive(pct) and pct < 100 and is_shared, f"{name}: invalid serving split")
        div = r.get("batchDays", 1) if not is_shared else 1
        check(positive(div), f"{name}: invalid batch size")
        if not positive(div):
            continue
        sums = {p: defaultdict(float) for p in PEOPLE if is_shared} if is_shared else {"macros": defaultdict(float)}
        displayed = {p: defaultdict(float) for p in sums}
        batch = defaultdict(float)
        for i in r.get("ingredients", []):
            key, canonical, display = i["foodKey"], i["quantity"], i["displayQuantity"]
            check(positive(canonical) and positive(display), f"{name}: invalid amount for {key}")
            if not positive(canonical) or not positive(display):
                continue
            needs[key] += display * mult * servings.factor(r)
            batch[key] += display
            n = db.get(i["nutritionKey"])
            if not n or n.get("serving_unit") != i["unit"] or not positive(n.get("serving_qty")):
                errors.append(f"{name}: unknown nutrition key/unit {i['nutritionKey']}/{i['unit']}")
                continue
            alloc = i.get("personQuantities", {}) if is_shared else {"macros": canonical / div}
            if is_shared:
                check(not re.search(r"\bcinnamon\b", i["itemName"], re.I), f"{name}: cinnamon in shared recipe")
                check(set(alloc) == set(PEOPLE) and close(sum(alloc.values()), canonical, 1e-5)
                      and all(v >= 0 for v in alloc.values()), f"{name}: allocations do not sum for {key}")
                if pct is not None and week_id != "2026-W52":
                    check(close(alloc.get("jake", 0), canonical * pct / 100, 1e-5),
                          f"{name}: mixed split differs for {key}")
                check(not re.search(r"\b(?:Jake|Laine)\b", i["item"], re.I), f"{name}: split ingredients in display text")
            for p in sums:
                q = alloc.get(p, 0)
                displayed[p][key] += q / canonical * display
                f = q / n["serving_qty"]
                for k in ("cal", "protein", "fat", "fiber"):
                    sums[p][k] += f * n.get(k, 0)
                sums[p]["totalCarbs"] += f * n["carbs"]
                sums[p]["carbs"] += f * (n["carbs"] - n.get("fiber", 0) if w.get("carbBasis") == "net" else n["carbs"])
        for p, totals in sums.items():
            for k, expected in totals.items():
                actual = r.get(p, {}).get(k)
                check(type(actual) in (int, float) and close(actual, expected, .11),
                      f"{name}: {p} {k} mismatch ({actual} vs {expected:.3f})")
            fq = r["foodQuantities"][p] if is_shared else r["foodQuantities"]
            check(set(fq) == set(displayed[p]) and all(close(fq.get(k, -1), v, 1e-5) for k, v in displayed[p].items()),
                  f"{name}: {p} display food quantities do not match typed ingredients")
        if div != 1 or r is w.get("jakeLunch"):
            check(r.get("batchQuantities") is not None and set(batch) == set(r["batchQuantities"])
                  and all(close(v, r["batchQuantities"][k], 1e-5) for k, v in batch.items()),
                  f"{name}: lunch batch quantities mismatch")
    for r in w.get("extras", []):
        check(by_id.get(r["id"]) == r, f"{r['name']}: duplicate extra card differs or is not scheduled")
    rows = w["shoppingItems"]
    check([i for items in w["shopping"].values() for i in items] == rows, "Shopping views differ")
    indexed = {i["id"]: i for i in rows}
    check(len(indexed) == len(rows) and set(indexed) == set(needs), "Missing, extra or duplicate shopping items")
    for key, need in needs.items():
        if key in indexed:
            item = indexed[key]
            check(close(need, item["recipeQuantity"], 1e-5), f"Shopping quantity mismatch: {key}")
            if w.get("guestServingVersion"):
                expected=servings.cart_row(key,item["itemName"],item["unit"],need,item["packSpec"],item["uses"])
                check(item["package"]==expected["package"] and item["allowance"]==expected["allowance"],f"Package mismatch: {key}")
            if item.get("grams") is not None:
                check(positive(item["grams"]) and close(item["grams"] / 453.59237, item["lbs"], .01),
                      f"Grams/lbs mismatch: {key}")
    b = w["budget"]
    check(close(sum(i["allowance"] for i in rows), b["packageCart"], .01), "Checkout cart does not reconcile")
    check(close(b["packageCart"] + b["buffer"], b["workingEstimate"], .01), "Buffer/working estimate mismatch")
    for p in PEOPLE:
        check(len(w["nutritionDays"][p]) == 7, f"{p}: expected seven nutrition rows")
        for idx, row in enumerate(w["nutritionDays"][p][:7]):
            check(row["date"] == dates[idx], f"{p}: nutrition date mismatch")
            if idx in blank:
                check(not row["meals"], f"{p}: nutrition present on blank day")
            if p=="laine" and idx in leftover_days:
                supper=w["dinners"][idx]
                expected=[r["id"] for r in [supper]+supper.get("desserts",[]) if not r.get("unplanned")]
                check(row.get("leftoversExcluded") and row.get("complete") is False and
                      [m["id"] for m in row["meals"]]==expected, "Leftover days count only planned supper")
            listed = sum(m["macros"]["cal"] for m in row["meals"] if m.get("kind") == "food")
            actual = row.get("plannedCalories")
            if actual is not None:
                check(close(actual, listed, .11), f"{p}: daily listed calorie total mismatch on {DAYS[idx]}")
            for m in row["meals"]:
                if m.get("kind") == "food":
                    recipe = by_id.get(m["id"])
                    check(recipe is not None and m["macros"] == recipe.get(p, recipe.get("macros")),
                          f"{p}: daily macros differ from recipe {m['id']}")
    if errors:
        raise ValueError("Draft audit failed:\n- " + "\n- ".join(errors))
    return len(by_id), len(rows)


def context(week_id, root=ROOT):
    p = read(root / "data/preferences.json")
    stamp = max((r.get("updated_at") or "" for r in p["feedback"]), default="")
    receipts = p.get("receipts", [])
    last = max((str(r.get("purchase_date") or r.get("date") or "") for r in receipts), default="")
    exceptions = root / "config/week-exceptions.json"
    return {"week": week_id, "dates": week_dates(week_id), "feedbackRecords": len(p["feedback"]),
            "schedule": read(exceptions).get(week_id, {}) if exceptions.exists() else {},
            "latestRecordedFeedback": stamp or None, "latestRecordedReceiptDate": last or None,
            "notice": "Local evidence only; this command does not sync or verify current prices.",
            "inputs": ["data/planning-brief.json", "data/preferences.json", "data/nutrition.json",
                       "data/grocery-prices.json", "config/planning_policy.json", "docs/Meal-Flavor-Profile.md",
                       "docs/GROCERY-PRICES.md"], "draft": str(draft_dir(week_id, root) / "week.json")}


def tex(s):
    s = str(s).translate(str.maketrans({"—": "-", "–": "-", "’": "'", "‘": "'", "“": '"', "”": '"',
                                       "½": "1/2", "¼": "1/4", "¾": "3/4", "⅓": "1/3", "⅔": "2/3",
                                       "\u00a0": " ", "\u202f": " "}))
    replacements = {"\\": r"\textbackslash{}", "&": r"\&", "%": r"\%", "$": r"\$", "#": r"\#",
                    "_": r"\_", "{": r"\{", "}": r"\}", "~": r"\textasciitilde{}", "^": r"\textasciicircum{}"}
    return "".join(replacements.get(c, c) for c in s)


PREAMBLE = r"""
\documentclass[11pt,letterpaper]{article}
\usepackage[margin=0.72in,headheight=15pt]{geometry}
\usepackage[T1]{fontenc}
\usepackage{mathpazo}
\usepackage{xcolor,longtable,enumitem,fancyhdr}
\definecolor{shire}{HTML}{354E3B}
\definecolor{gold}{HTML}{7B602C}
\pagestyle{fancy}
\fancyhf{}
\fancyhead[L]{\small\textcolor{shire}{THE SHIRE TABLE}}
\fancyhead[R]{\small\textcolor{gold}{WEEKLY MENU}}
\fancyfoot[C]{\small\thepage}
\renewcommand{\headrulewidth}{0.4pt}
\setlength{\parindent}{0pt}
\setlength{\parskip}{5pt}
\setlist{nosep,leftmargin=*}
\raggedbottom
\raggedright
\begin{document}
"""


def heading(s):
    return r"\section*{\textcolor{shire}{" + tex(s) + "}}\n"


def para(s):
    return tex(s) + "\n\n"


def items(values, ordered=False):
    env = "enumerate" if ordered else "itemize"
    return "\\begin{" + env + "}\n" + "".join("\\item " + tex(v) + "\n" for v in values) + "\\end{" + env + "}\n"


def recipe_text(r):
    t = r["timing"]
    out = r"\noindent\begin{minipage}{\linewidth}" + "\n" + heading(r["name"])
    if r.get("day"):
        out += para(r["day"])
    out += para(f"Working: {t['workingMinutes']} min   |   Total: {t['totalMinutes']} min")
    if t.get("advancePrep"):
        out += para("Plan ahead: " + t["advancePrep"])
    if r.get("batchDays"):
        out += para(f"Full batch: {r['batchDays']} portions")
    if r.get("description"):
        out += para(r["description"])
    out += r"\textbf{Ingredients}" + "\n" + items([i["item"] for i in r["ingredients"]])
    out += r"\textbf{Method}" + "\n" + items(r["steps"], ordered=True)
    if r.get("serving"):
        out += r"\textbf{Serving (approximate)} " + para(r["serving"]["instructions"])
    labels = [(p.title(), r[p]) for p in PEOPLE if p in r] or [("Per portion", r["macros"])]
    for label, m in labels:
        out += para(f"{label}: {m['cal']:.0f} kcal | Protein {m['protein']:.1f} g | Carbs {m['carbs']:.1f} g | Fat {m['fat']:.1f} g (estimated)")
    return out + "\\end{minipage}\n\n"


def shopping_text(w):
    out = heading("Shopping list")
    for category, rows in w["shopping"].items():
        out += r"\subsection*{\textcolor{gold}{" + tex(category) + "}}\n"
        lines = []
        for i in rows:
            q, unit = i["recipeQuantity"], i["unit"]
            amount = f"{q:g} {unit}"
            if i.get("grams") and unit in ("g", "g_raw"):
                amount = f"{i['grams']:g} g ({i['lbs']:.3f} lb)"
            elif i.get("grams") and unit == "egg":
                amount += f" (approx. {i['grams']:g} g edible / {i['lbs']:.3f} lb)"
            elif i.get("grams"):
                amount += f" / approx. {i['grams']:g} g ({i['lbs']:.3f} lb)"
            if i.get("package"):
                amount += " - " + i["package"]
            if i.get("onHand"):
                amount += " (check stock)"
            lines.append(i["itemName"] + " - " + amount)
        out += items(lines)
    if w.get("shoppingSeasonings"):
        out += heading("Check seasonings and pantry") + para(w["shoppingSeasonings"].split(".")[0])
    return out


def documents(w):
    if w.get("guestServingVersion"):
        if __package__:
            from .table_review import documents as guest_documents
        else:
            from table_review import documents as guest_documents
        return guest_documents(w)
    title = w["label"]
    menu = PREAMBLE + heading(title) + para(w.get("subtitle", ""))
    menu += heading("At a glance")
    for i, day in enumerate(DAYS):
        if i in w.get("unplannedDays", []):
            menu += para(day + ": Unplanned")
            continue
        names = [r["name"] for r in w["weekendMeals"] if r["date"] == w["dayDates"][i]]
        if i in w.get("jakeLunchDays", []):
            names.append("Jake: " + w["jakeLunch"]["name"])
        if i in w.get("laineChoiceDays", []):
            names.append("Laine: rotating daytime choices")
        if i == 3 and w.get("thursdayTeamLunch"):
            names.append("Jake: team lunch (not prepped)")
        d = w["dinners"][i]
        names.append(d["name"])
        names += [r["name"] for r in d.get("desserts", [])]
        menu += r"\textbf{" + tex(day) + "} " + para("; ".join(names))
    b = w["budget"]
    menu += heading("Budget estimate") + para(f"Cart: ${b['packageCart']:.2f} | Buffer: ${b['buffer']:.2f} | Working estimate: ${b['workingEstimate']:.2f}")
    menu += para(b.get("basis", "")) + para(b.get("packageSavings", ""))
    menu += para(w.get("nutritionNote", "Nutrition values estimate listed portions; unplanned items are not included."))
    menu += "\\clearpage\n" + heading("Prep plan") + items(w.get("prepPlan", []))
    menu += heading("Listed food nutrition - estimated")
    menu += para("Daily food totals only; extra shakes, snacks, beverages and unplanned meals are not included. Laine's rotating choices use the illustrative sample where provided.")
    for i, day in enumerate(DAYS):
        values = []
        for p in PEOPLE:
            row = w["nutritionDays"][p][i]
            values.append(p.title() + ": " + ("unplanned" if row.get("unplanned") else f"{row['plannedCalories']:.0f} kcal listed" if row.get("plannedCalories") is not None else "not fully planned"))
        menu += para(day + " - " + " | ".join(values))
    menu += "\\clearpage\n" + heading("Recipes")
    for i, d in enumerate(w["dinners"]):
        if not d.get("unplanned"):
            menu += recipe_text(d)
            for r in d.get("desserts", []):
                menu += recipe_text(r)
    if w["weekendMeals"]:
        menu += "\\clearpage\n" + heading("Shared breakfasts and luncheons")
        for r in w["weekendMeals"]:
            menu += recipe_text(r)
    if w["laineChoices"]:
        menu += "\\clearpage\n" + heading("Laine's rotating daytime choices")
        for slot in w["laineChoices"]:
            menu += heading(slot["label"])
            for r in slot["options"]:
                menu += recipe_text(r)
    if w.get("jakeLunchDays"):
        menu += "\\clearpage\n" + heading("Jake's work lunches")
        menu += recipe_text(w["jakeLunch"])
    for r in w.get("jakePlannedExtras", []):
        menu += recipe_text(r)
    return menu + "\\end{document}\n", PREAMBLE + heading(title) + shopping_text(w) + "\\end{document}\n"


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def snapshot(folder):
    return {name: digest(folder / name) for name in ARTIFACTS}


def token(hashes):
    return sha256(json.dumps(hashes, sort_keys=True).encode()).hexdigest()[:16]


def verify(folder):
    m = read(folder / "review.json")
    hashes = snapshot(folder)
    if hashes != m["sha256"] or token(hashes) != m["token"]:
        raise ValueError("Draft or PDFs changed: regenerate the preview and request approval again")
    return m


def render_pdf(source, output):
    engine = shutil.which("pdflatex")
    if not engine:
        raise ValueError("pdfLaTeX required; install TeX Live with packages listed in docs/WEEKLY-PLANNER.md")
    with TemporaryDirectory(dir=output.parent) as temp:
        tmp = Path(temp)
        (tmp / "preview.tex").write_text(source, encoding="utf-8")
        result = subprocess.run([engine, "-no-shell-escape", "-interaction=nonstopmode", "-halt-on-error",
                                 "preview.tex"], cwd=tmp, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                text=True, timeout=90)
        if result.returncode or not (tmp / "preview.pdf").exists():
            raise ValueError("PDF generation failed:\n" + result.stdout[-3500:])
        if re.search(r"Overfull \\[hv]box", result.stdout):
            raise ValueError("PDF has an overfull layout; shorten long unbreakable text or adjust the template")
        shutil.copyfile(tmp / "preview.pdf", output)


def preview(week_id, root=ROOT):
    folder = draft_dir(week_id, root)
    (folder / "approval.json").unlink(missing_ok=True)
    (folder / "review.json").unlink(missing_ok=True)
    draft_bytes = (folder / "week.json").read_bytes()
    w = json.loads(draft_bytes)
    n_recipes, n_items = audit(w, read(root / "data/nutrition.json"), week_id)
    for name, source in zip(("menu.pdf", "shopping.pdf"), documents(w)):
        render_pdf(source, folder / name)
    hashes = snapshot(folder)
    if hashes["week.json"] != sha256(draft_bytes).hexdigest():
        raise ValueError("Draft changed while rendering: rerun preview")
    m = {"week": week_id, "sha256": hashes, "token": token(hashes)}
    write_json(folder / "review.json", m)
    return {"recipes": n_recipes, "shoppingItems": n_items, "token": m["token"],
            "menuPdf": str(folder / "menu.pdf"), "shoppingPdf": str(folder / "shopping.pdf")}


def approve(week_id, supplied, root=ROOT):
    folder = draft_dir(week_id, root)
    m = verify(folder)
    if supplied != m["token"]:
        raise ValueError("Token does not match current review")
    write_json(folder / "approval.json", {**m, "approvedAt": datetime.now(timezone.utc).isoformat()})


def install(week_id, root=ROOT):
    folder = draft_dir(week_id, root)
    m = verify(folder)
    a = read(folder / "approval.json")
    if any(a.get(k) != v for k, v in m.items()):
        raise ValueError("Approval is for a different revision")
    source = folder / "week.json"
    data = source.read_bytes()
    if sha256(data).hexdigest() != m["sha256"]["week.json"]:
        raise ValueError("Draft changed after approval")
    audit(json.loads(data), read(root / "data/nutrition.json"), week_id)
    dest = root / "weeks" / week_id / "week.json"
    if dest.exists():
        if dest.read_bytes() != data:
            raise ValueError("Refusing to overwrite an existing different week")
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    with dest.open("xb") as f:
        f.write(data)
    return dest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    for action in ("context", "preview", "approve", "install"):
        p = sub.add_parser(action)
        p.add_argument("week")
        if action == "approve":
            p.add_argument("--token", required=True)
    args = parser.parse_args()
    try:
        if args.action == "context":
            result = context(args.week)
        elif args.action == "preview":
            result = preview(args.week)
        elif args.action == "approve":
            approve(args.week, args.token)
            result = {"recordedApproval": args.week}
        else:
            result = {"installed": str(install(args.week)), "next": "Register, build, test, review and commit locally; never push."}
        print(json.dumps(result, indent=2))
    except (ValueError, KeyError, TypeError, OSError, subprocess.SubprocessError) as exc:
        parser.exit(1, f"Planner stopped: {exc}\n")


if __name__ == "__main__":
    main()
