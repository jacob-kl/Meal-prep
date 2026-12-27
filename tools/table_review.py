"""Printable review of planned defaults. Text and quantities come from the draft."""
from datetime import date
from math import ceil
if __package__:
    from .servings import render, fmt, label
    from .weekly_planner import tex
else:
    from servings import render, fmt, label
    from weekly_planner import tex

HEAD=r"""
\documentclass[10pt,letterpaper]{article}
\usepackage[left=.65in,right=.65in,top=.78in,bottom=.73in,headheight=16pt,headsep=13pt,footskip=24pt]{geometry}
\usepackage[T1]{fontenc}
\usepackage{mathpazo,tikz,fancyhdr,tabularx,array,xcolor,colortbl,enumitem}
\usepackage[hidelinks]{hyperref}
\definecolor{fir}{HTML}{24483D}
\definecolor{ink}{HTML}{293C36}
\definecolor{honey}{HTML}{835326}
\definecolor{tan}{HTML}{F6EDDA}
\definecolor{sage}{HTML}{E9F0E7}
\definecolor{rulegreen}{HTML}{C9D5C9}
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\sffamily\bfseries\color{fir}\small THE SHIRE TABLE\hspace{7pt}\textcolor{honey}{/}\hspace{7pt}WEEKLABEL}
\fancyhead[R]{\small\color{fir}RANGELABEL}
\fancyfoot[L]{\sffamily\small\color{honey}Jake \& Laine \hspace{6pt}/\hspace{6pt} FOOTLABEL}
\fancyfoot[R]{\sffamily\color{fir}\thepage}
\setlength{\parindent}{0pt}\setlength{\parskip}{0pt}
\setlength{\tabcolsep}{4pt}\arrayrulecolor{rulegreen}
\setlist[enumerate]{leftmargin=14pt,label=\textcolor{honey}{\bfseries\arabic*.},topsep=2pt,partopsep=0pt,itemsep=3pt,parsep=0pt}
\newcommand{\clk}{\tikz[baseline=-2pt,x=1pt,y=1pt,line width=.9pt,draw=fir]{\draw (6,6) circle (5.5);\draw (6,10)--(6,6)--(9,4);}}
\newcommand{\chefhat}{\tikz[baseline=-2pt,x=1pt,y=1pt,line width=.9pt,draw=fir]{\draw (2,0)--(2,5) .. controls (-2,5) and (-1,12) .. (3,10) .. controls (4,15) and (10,15) .. (11,10) .. controls (15,12) and (16,5) .. (12,5)--(12,0)--cycle;\draw (2,3)--(12,3);}}
\newcommand{\eyebrow}[1]{{\sffamily\bfseries\small\color{honey}#1}\par}
\newcommand{\pagetitle}[1]{{\color{fir}\fontsize{25}{28}\selectfont\bfseries #1\par}\vspace{6pt}}
\newcommand{\subtitle}[1]{{\color{fir}\fontsize{15}{18}\selectfont\bfseries #1\par}\vspace{4pt}}
\newcommand{\little}[1]{{\color{fir}\sffamily\bfseries\small #1}\par\vspace{3pt}}
\newcommand{\panel}[2]{\begingroup\setlength{\fboxsep}{6pt}\noindent\colorbox{#1}{\parbox{\dimexpr\linewidth-12pt\relax}{\raggedright #2}}\par\endgroup}
\newcommand{\sep}{\par\vspace{6pt}{\color{rulegreen}\hrule height .6pt}\vspace{7pt}}
\newcolumntype{Y}{>{\raggedright\arraybackslash}X}
\newcolumntype{L}[1]{>{\raggedright\arraybackslash}p{#1}}
\begin{document}\raggedbottom\raggedright\color{ink}
"""
END=r"\end{document}"
def t(text):
    return tex(text.replace('•','·')).replace('°',r'\textdegree{}')

def header(w,foot):
    return HEAD.replace("RANGELABEL",t(w["label"])).replace("WEEKLABEL",w['id']).replace("FOOTLABEL",foot)

def title(s):
    return r"\pagetitle{"+t(s)+"}\n"

def sub(s):
    return r"\subtitle{"+t(s)+"}\n"

def box(s,color="sage"):
    return r"\panel{"+color+"}{"+s+"}\n"

def day(w,i):
    return date.fromisoformat(w["dayDates"][i]).strftime("%a, %b %-d")

def money(n):
    return r"\$"+f"{n:.2f}"

def when(r):
    info=r['timing']
    def duration(m):
        h,rest=divmod(m,60)
        return ' '.join(([f'{h} hr'] if h else [])+([f'{rest} min'] if rest else []))
    s=r"\sffamily\small\color{fir}\chefhat\hspace{5pt}Working \textbf{"+duration(info['workingMinutes'])+r"}\hspace{16pt}\clk\hspace{5pt}Total \textbf{"+duration(info['totalMinutes'])+"}"
    s+=r"\hspace{16pt}"+str(r['yieldCount'])+(" portions" if r['yieldCount']!=1 else " portion")
    if r['guests']:s+=r"\hspace{6pt}\textbullet\ "+str(r['guests'])+" guests included"
    if info.get("advancePrep"):
        s+=r"\par\vspace{3pt}\textcolor{honey}{\bfseries Plan ahead}\quad "+t(info['advancePrep'])
    return box(s,"tan")

def macros(m):
    return rf"{m['cal']:.0f} kcal\quad {m['protein']:.1f} g protein\quad {m['totalCarbs']:.1f} g total carbs\quad {m['carbs']:.1f} g net\quad {m['fat']:.1f} g fat"

def recipe(r,tag=None):
    a=render(r)
    out=r"\noindent\begin{minipage}{\linewidth}\raggedright"+"\n"
    if a['id'].startswith('snack-'):
        out+=r"{\color{honey}\small\sffamily\bfseries "+t(a['day']).upper()+r"}\quad {\color{fir}\large\bfseries "+t(a['name'])+r"}\par\vspace{4pt}"
    else:
        out+=r"\eyebrow{"+t(tag or a.get('day',a['recipeCategory'])).upper()+"}"+sub(a['name'])
    out+=when(a)+r"\vspace{5pt}"
    if 'parts' in a['guestPlan']:
        out+=r"\fontsize{11}{13.2}\selectfont "
    out+=r"\begin{minipage}[t]{.34\linewidth}\raggedright\little{INGREDIENTS}"
    for i in a['ingredients']:
        out+=r"{\small\textbf{"+t(label(i['displayQuantity'],i['displayUnit']))+r"}\enspace "+t(i['itemName'])+r"\par}\vspace{2pt}"+"\n"
    out+=r"\end{minipage}\hfill\begin{minipage}[t]{.635\linewidth}\raggedright\little{METHOD}\begin{enumerate}"
    out+=''.join(r"\item "+t(s)+'\n' for s in a['steps'])
    out+=r"\end{enumerate}\end{minipage}\par\vspace{6pt}"
    if 'parts' in a['guestPlan']:
        cue=a['serving']
        headline=cue.get('comparison') or cue['shares']
        out+=box(r"\small\textbf{Serving}\quad "+r"\textbf{"+t(headline)+r"}\par "+t(cue['instructions']))
        people=[('Jake',r['jake']),('Laine',r['laine'])]
        if a['guests']:people.append(('Each guest',a['guestPlan']['macros']))
    else:
        people=[('Per portion',r['macros'])]
    out+=r"\vspace{4pt}{\sffamily\footnotesize "
    for name,m in people:
        out+=r"\makebox[55pt][l]{\textbf{"+name+"}}"+macros(m)+r"\par "
    return out+r"}\end{minipage}\par"+"\n"

def menu_day(w,i):
    d=w['dinners'][i]
    return [r for r in w['weekendMeals'] if r['date']==w['dayDates'][i]]+[d]+d.get('desserts',[])

def overview(w):
    s=title(w.get("menuTitle","At the Shire table"))+t(w['subtitle'])+r"\par\vspace{10pt}"
    if w.get("jakeLunchDays"):
        names=", ".join(w["plannedDays"][d][:3] for d in w["jakeLunchDays"])
        s+=box(r"\textbf{"+t(names)+r"}\quad "+t(w['jakeLunch']['name'])+r". "+str(w["jakeLunch"]["batchDays"])+" containers for Jake. "+t(w.get("laineDaytimeNote","Laine chooses one dish from each of four daytime menus.")))
    for i in range(7):
        meals=menu_day(w,i)
        s+=r"\vspace{12pt}\begin{minipage}[t]{.20\linewidth}\textcolor{fir}{\bfseries "+t(day(w,i))+r"}\par\sffamily\small\color{honey}"
        sizes=[r['guestPlan']['baseCount']+r['guestPlan']['defaultCount'] for r in meals]
        s+=("Supper for "+str(sizes[-1]) if i in w['jakeLunchDays'] else "Table for "+str(sizes[0]) if len(set(sizes))==1 else str(sizes[0])+" until supper"+r"\par "+str(sizes[-1])+" from supper")
        s+=r"\end{minipage}\begin{minipage}[t]{.8\linewidth}"
        for r in meals:
            s+=r"{\makebox[61pt][l]{\small\sffamily\color{honey}"+r['recipeCategory']+r"}\parbox[t]{\dimexpr\linewidth-62pt\relax}{\raggedright "+t(r['name'])+r"}\par}\vspace{2pt}"
        s+=r"\end{minipage}\par\vspace{5pt}{\color{rulegreen}\hrule}"
    b=w['budget']
    s+=r"\vspace{10pt}"+sub("Grocery estimate")
    s+=box(r"\textbf{"+money(b['packageCart'])+r"} for the cart\qquad "+money(b['buffer'])+r" buffer\qquad \textbf{"+money(b['workingEstimate'])+r"} to allow","tan")
    s+=r"\vspace{5pt}"+t("The same menu for two would cost about ")+money(b['baseForTwo'])+". The extra portions add about "+money(b['packageCart']-b['baseForTwo'])+r" in whole packages. "+t(b['basis'])
    s+=r"\par\vspace{8pt}"+t(b['packageSavings'])
    return s

def guide(w):
    s=title('Daily portions & preparation')+t(w['nutritionNote'])+r"\par\vspace{7pt}"
    s+=r"""{\renewcommand{\arraystretch}{1.18}\sffamily\small
\begin{tabularx}{\linewidth}{@{}Yrrr@{}}
\rowcolor{sage}\textbf{Date} & \textbf{Jake} & \textbf{Laine} & \textbf{Each guest}\\
"""
    def totals(ms):
        return " / ".join([str(round(sum(a['cal'] for a in ms)))]+[f"{sum(a[k] for a in ms):.1f}" for k in ("protein","totalCarbs","carbs")])
    for i in range(7):
        cells=[totals([a['macros'] for a in w['nutritionDays'][p][i]['meals']]) for p in ('jake','laine')]
        if w["nutritionDays"]["laine"][i].get("leftoversExcluded"):
            cells[1]=r"\textbf{Supper} "+cells[1]
        gm=[r['guestPlan']['macros'] for r in menu_day(w,i) if r['guestPlan']['defaultCount']]
        s+=day(w,i)+' & '+' & '.join(cells+[totals(gm) if gm else '---'])+r"\\\hline"+"\n"
    s+=r"""\end{tabularx}}\par\vspace{4pt}
{\small\textbf{Read across each entry}\quad kcal / protein (g) / total carbs (g) / net carbs (g). Estimates use the project database. Check labels, particularly sweetener blends, sausage and sauces.}\par\vspace{8pt}"""
    if w.get('guestNote'):s+=r'\vspace{5pt}'+box(t(w['guestNote']),'tan')
    if w['samplePicks']:
        s+=r'\vspace{8pt}'+sub('Laine’s sample rotation')
    for i,picks in enumerate(w['samplePicks']):
        s+=r"\textbf{"+day(w,w["laineChoiceDays"][i])+r"}\quad "+r"\quad / \quad ".join(map(t,picks.values()))+r"\par "
    s+=r"\vspace{5pt}"+box(("Pick each code once. " if w["samplePicks"] else "")+"On home days, breakfast, lunch and supper leave room for snacks. All meat and bacon quantities are raw. Serving shares are approximate.")
    s+=r"\vspace{9pt}"+sub('Prep & storage')
    for step in w['prepPlan']:
        a,b=step.split(' • ',1) if ' • ' in step else ('Prep',step)
        s+=r"\textbf{"+t(a)+r"}\quad "+t(b)+r"\par\vspace{4pt}"
    s+=r"""{\footnotesize FoodSafety.gov \quad \href{https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures}{\underline{Cooking temperatures}}\quad \href{https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts}{\underline{Cold storage}}\quad \href{https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety}{\underline{Cooling and handling}}}"""
    return s


def shop_group(group,items):
    out=r"\vspace{6pt}"+sub(group)
    out+=r"""{\renewcommand{\arraystretch}{1.24}\sffamily\small
\begin{tabularx}{\linewidth}{@{}l L{143pt}L{124pt}Yr@{}}
\rowcolor{sage}&\textbf{Item}&\textbf{Total needed}&\textbf{Package guide}&\textbf{Est.}\\
"""
    for i in items:
        s=i['packSpec']
        price=money(i['allowance']) if i['allowance'] else '---'
        q=i['recipeQuantity']
        mass=fmt(i['grams'])+" g / "+f"{i['lbs']:.3f} lb" if i['grams'] else ''
        if i["unit"]=="egg":
            mass=label(ceil(q-1e-9),"egg")+", edible weight "+mass
        elif i['unit']!='g':
            mass=label(q,i['unit'])+(" / "+mass if mass else "")
        guide=i['package'].replace('Check stock, ','').replace(' if out','').replace(" x "," × ")
        if group=='On hand' and i['onHand']:guide="Use stock" if s['stock'] else "Check supply"
        out+=r"\raisebox{.1ex}{\fbox{\rule{0pt}{4pt}\hspace{4pt}}} & "+t(i['itemName'])+" & "+t(mass)+" & "+t(guide)+" & "+price+r"\\[1.7pt]\hline"+"\n"
    return out+r"\end{tabularx}}\par "

def shopping(w):
    b=w['budget']
    s=header(w,"Shopping list")+title("Provisions for the week")
    s+=box(r"\textbf{"+money(b['packageCart'])+r"} estimated cart\qquad "+money(b['buffer'])+r" buffer\qquad \textbf{"+money(b['workingEstimate'])+"} to allow","tan")
    s+=r"\vspace{5pt}"+t(b['basis'])+r"\par "
    groups=w['shopping']
    for group in ('Meat & seafood','Dairy & eggs','Dry goods & jars','On hand'):
        if group in groups:s+=shop_group(group,groups[group])
    s+=r"\vspace{9pt}"+box(t(b['packageSavings'])+" Meat and bacon weights are raw. Check usable weight after trimming or thawing. Buy enough to cover the total shown.")
    s+=r"\clearpage "+title("Produce & pantry")
    for group,items in groups.items():
        if group not in ('Meat & seafood','Dairy & eggs','Dry goods & jars','On hand'):
            s+=shop_group(group,items)
    s+=r"\vspace{8pt}"+box(t(w['shoppingSeasonings'])+r" Pantry package sizes apply only if you are out. Monk fruit is measured by sweetness equivalent. Follow the label on your blend.","tan")
    return s+END

def documents(w):
    pages=[overview(w),guide(w)]
    if w.get('jakeLunchDays'):
        pages.append(title('Jake’s workdays')+recipe(w['jakeLunch'],'Full batch  /  '+', '.join(day(w,i) for i in w['jakeLunchDays'])))
    if w['jakePlannedExtras']:
        snacks=r"\sep ".join(recipe(r) for r in w['jakePlannedExtras'])
        if w.get('jakeLunchDays') and len(w['jakePlannedExtras'])<=3:
            pages[-1]+=r"\sep "+snacks
        else:
            pages.append(title('Jake’s afternoon plates')+snacks)
    all_dishes=[r for d in w['dinners'] if not d.get('unplanned') for r in [d]+d.get('desserts',[])]
    for group in [all_dishes,w['weekendMeals']]:
        for index in range(0,len(group),2):
            pages.append(r"\sep ".join(recipe(r) for r in group[index:index+2]))
    for slot in w['laineChoices']:
        for idx in range(0,len(slot['options']),3):
            pages.append(title("Laine’s "+slot['label'].lower())+r"\sep ".join(recipe(r,"Choice "+r['id']) for r in slot['options'][idx:idx+3]))
    return header(w,'Menu review')+"\n\\clearpage\n".join(pages)+END,shopping(w)
