"""Kitchen quantities for the guest-aware weekly review and package estimates."""
from fractions import Fraction
from math import ceil
import re

def fmt(n):
    return f"{round(n, 3):.3f}".rstrip("0").rstrip(".")

def egg_parts(q):
    # One large egg contributes 50 g without its shell in the planner.
    whole = int(round(q, 8))
    return whole, round((q-whole)*50, 6)

def label(q, unit):
    if unit == "egg":
        whole, extra = egg_parts(q)
        if extra:
            return f"{label(whole,'egg')} + {fmt(extra)} g beaten egg"
    if unit in ("egg","clove","cube") and q != 1:
        unit += "s"
    return f"{fmt(q)} {unit}"

def plating(j, l, example):
    """Compare one plate with another. The visitor count never enters this ratio."""
    ratio = Fraction(str(l)) / Fraction(str(j))
    small, full = ratio.numerator, ratio.denominator
    words = {(1,2):"half", (1,3):"one-third", (2,3):"two-thirds", (1,4):"one-quarter",
             (3,4):"three-quarters", (2,5):"two-fifths", (3,5):"three-fifths", (4,5):"four-fifths"}
    size = words.get((small,full), f"{small}/{full}")
    comparison = ("Everyone gets the same amount." if small==full else
                  f"Laine’s portion is {size} the size of Jake’s.")
    def share(n):
        fraction = Fraction(n, full + small)
        percent = 100 * fraction
        if percent.denominator != 1 and fraction.denominator <= 8:
            return str(fraction)
        return fmt(round(float(percent), 1)) + "%"
    pair = f"Jake {share(full)} · Laine {share(small)}"
    return dict(pair=pair,comparison=comparison,example=example.format(small=small,full=full))

def shared_guest_plan(recipe, household, example=""):
    """Generate the same serving cues for the browser and the printed menu."""
    j, l = household
    if recipe.get("recipeCategory")=="Dessert" and j!=l:
        raise ValueError("Use two equal full portions for the household dessert.")
    return dict(parts=[j,l,j],perGuest=j/(j+l),macros=recipe["jake"].copy(),
                plating=plating(j,l,example))

def factor(recipe, count=None):
    plan = recipe.get("guestPlan")
    if not plan:
        return 1
    return 1 + (plan["defaultCount"] if count is None else count) * plan["perGuest"]

def render(recipe, count=None):
    plan = recipe["guestPlan"]
    if count is None:
        count = plan["defaultCount"]
    scale = factor(recipe, count)
    size = plan["baseCount"] + count
    amounts = {"count": str(size), "trays": str(ceil(size/3))}
    pans = ceil(size/3)
    amounts.update(sheets="one sheet pan" if pans==1 else f"{pans} sheet pans",
                   skillets="one shallow ovenproof skillet" if pans==1 else f"{pans} shallow ovenproof skillets")
    ing = []
    for i in recipe["ingredients"]:
        q = i["displayQuantity"] * scale
        amounts[i["foodKey"]] = fmt(q)
        if i["displayUnit"]=="egg":
            whole, extra = egg_parts(q)
            amounts["separateEggs"] = f"Separate {label(whole,'egg')}."
            if extra:
                amounts["separateEggs"] += f" Beat one more egg separately and stir {fmt(extra)} g of it into the yolks."
        ing.append({**i,"displayQuantity":q,"quantity":i["quantity"]*scale,
                    "item":i["itemName"]+" — "+label(q,i["displayUnit"])})
    if plan.get("water"):
        amounts["water"] = fmt(plan["water"]*scale)
    steps = [s.format(**amounts) for s in plan["method"]]
    if size > 4:
        steps.insert(0,"Use extra pans or cook in waves so the food fits in one layer. Allow extra time. Keep the same temperature and check each batch separately.")
    serving = {"instructions":plan["divide"].format(**amounts)}
    if "parts" in plan:
        cue = plan["plating"]
        if len(set(plan["parts"]))==1:
            serving["comparison"] = f"{size} equal portions"
        elif count:
            company = {1:"the guest",2:"both guests"}.get(count,f"the {count} guests")
            serving["comparison"] = cue["comparison"]
            tip = cue["example"] or serving["instructions"]
            serving["instructions"] = f"Jake and {company} get equal portions. {tip}"
        else:
            serving["shares"] = cue["pair"]
    return {**recipe,"ingredients":ing,"steps":steps,"serving":serving,"yieldCount":size,"guests":count}

def quantity(q, unit, grams):
    if unit == "egg":
        return f"{label(ceil(q-1e-9),unit)} (about {fmt(grams)} g used / {grams/453.59237:.2f} lb)"
    mass = f"{fmt(grams)} g ({grams/453.59237:.3f} lb)"
    if unit == "g":
        return mass
    if unit == "tbsp equivalent":
        return label(q, unit)
    return f"{label(q,unit)} / {mass}"

def cart_row(key, name, unit, q, spec, uses):
    grams = q * spec["gramsPerUnit"]
    packs = ceil(max(0, q-spec["stock"]) / spec["packQty"]-1e-9)
    cost = round(packs*spec["price"],2)
    pantry = spec["pantry"]
    package = (str(packs) + " x " + spec["packName"]) if packs else "Use stock"
    if spec["stock"]:
        package = label(min(q,spec["stock"]),unit)+" from stock"+(" + "+package if packs else "")
    if pantry and packs:
        package = "Check stock, "+package+" if out"
    return dict(id=key,itemName=name,display=name+" — "+quantity(q,unit,grams)+". "+package,
                recipeQuantity=q,grams=grams or None,lbs=grams/453.59237 if grams else None,unit=unit,package=package,
                allowance=0 if pantry else cost,restockAllowance=cost if pantry else 0,
                onHand=pantry or packs==0,uses=uses,mealUses=uses,packSpec=spec)

def audit_plan(recipe, check):
    plan=recipe["guestPlan"]
    name=recipe["name"]
    check(type(plan["defaultCount"]) is int and 0 <= plan["defaultCount"] <= 12, name+" guest count")
    if recipe.get("recipeCategory")=="Dessert":
        check("jake" in recipe and "laine" in recipe and recipe["jake"]==recipe["laine"]
              and len(set(plan.get("parts",[])))==1 and plan["perGuest"]==0.5,
              name+" must give everyone an equal dessert")
    if "jake" in recipe:
        j,l,g=plan["parts"]
        cue=plan.get("plating",{})
        expected=plating(j,l,"")
        check(all(cue.get(k)==expected[k] for k in ("pair","comparison")),name+" inconsistent plate comparison")
        check(g==j and plan["macros"]==recipe["jake"],name+" must match Jake’s portion")
        check(min(j,l,g)>0 and plan["baseCount"]==2 and abs(plan["perGuest"]-g/(j+l))<1e-8,name+" portion math")
        for i in recipe["ingredients"]:
            check(abs(i["quantity"]*j/(j+l)-i["personQuantities"]["jake"])<1e-5,name+" inconsistent portion")
        for k in ("cal","protein","fat","carbs","totalCarbs","fiber"):
            check(abs(plan["macros"][k]-(recipe["jake"][k]+recipe["laine"][k])*plan["perGuest"])<.01,name+" guest "+k)
    else:
        check(plan["baseCount"]==recipe.get("batchDays",1) and abs(plan["perGuest"]*plan["baseCount"]-1)<1e-8,name+" per portion")
        check(recipe["macros"]==plan["macros"],name+" single portion")
    for count in range(13):
        result=render(recipe,count)
        if count and "parts" in plan:
            check("%" not in str(result["serving"]) and result["serving"].get("comparison"),
                  name+" guest instructions must compare individual portions")
        for i in result["ingredients"]:
            if i["displayUnit"]=="egg":
                whole, extra = egg_parts(i["displayQuantity"])
                if extra:
                    check(whole>=1 and "{separateEggs}" in " ".join(plan["method"]) and
                          f"{fmt(extra)} g of it" in " ".join(result["steps"]),name+" missing weighed egg instructions")
        check(not re.search(r"[{}]",str(result["steps"])+result["serving"]["instructions"]),name+" token")
