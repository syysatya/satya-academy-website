# Numbers for lesson texts: write {{name}} in a lesson. Always work them out from the dataset here, never type a result by hand.
import data, labs
money = lambda x: f"₹{int(x + .5):,}"  # .5 goes up, as in Power BI
FACTS = {"sales": money(labs.net(data.SALES)), "cost": money(labs.cost(data.SALES)), "profit": money(labs.profit(data.SALES))}
# units 4 and 5
n = lambda x: f"{x:,}"
S = data.SALES; pick = labs.pick; lamp = pick(product="Desk Lamp"); JULY = data.dt.date(2025, 7, 1); FREE = {data.dt.date(2025, 1, 26), data.dt.date(2025, 8, 15), data.dt.date(2025, 10, 2)}
days25 = [data.dt.date(2025, 1, 1) + data.dt.timedelta(i) for i in range(365)]; club, news = {1001, 1002}, {1002, 1003}
FACTS |= {
    "lines": n(len(S)), "orders": n(labs.orders(S)), "customers": n(len(data.CUSTOMERS)), "targetrows": n(len(data.TARGETS)), "store1lines": n(len(pick(store=1))), "days": n(731), "openlines": n(sum(s["ship"] is None for s in S)),
    "weekdays25": n(sum(d.weekday() < 5 for d in days25)), "workdays25": n(sum(d.weekday() < 5 and d not in FREE for d in days25)),
    "sales_elec": money(labs.net(pick(cat="Electronics"))), "sales_furn": money(labs.net(pick(cat="Furniture"))), "sales_app": money(labs.net(pick(cat="Appliances"))), "sales_stat": money(labs.net(pick(cat="Stationery"))),
    "club": money(labs.net(pick(cust=club))), "news": money(labs.net(pick(cust=news))), "clubnews": money(labs.net(pick(cust=club | news))), "clubplusnews": money(labs.net(pick(cust=club)) + labs.net(pick(cust=news))), "cust1002": money(labs.net(pick(cust=1002))),
    "jan24_order": money(labs.net(pick(y=2024, m=1))), "jan24_ship": money(labs.net([s for s in S if s["ship"] and (s["ship"].year, s["ship"].month) == (2024, 1)])),
    "furn_now": money(labs.net(pick(cat="Furniture")) - labs.net(lamp)), "furn_then": money(labs.net(pick(cat="Furniture")) - labs.net([s for s in lamp if s["date"] >= JULY])),
    "elec_now": money(labs.net(pick(cat="Electronics")) + labs.net(lamp)), "elec_then": money(labs.net(pick(cat="Electronics")) + labs.net([s for s in lamp if s["date"] >= JULY])),
    "buyers": n(len(labs.custs(S))), "products": n(len({s["prod"] for s in S})), "prodprice": n(len({(s["prod"], s["price"]) for s in S})),
    "aggrows": n(len({(s["y"], s["m"], s["cat"], s["region"]) for s in S})),
}
# units 6 and 7
pct = lambda x: f"{100 * x:.1f}%"; net, prof, share = labs.net, labs.profit, lambda a, b: f"{100 * a / b:.1f}%"
units = lambda rows: sum(s["qty"] for s in rows); gross = sum(s["qty"] * s["price"] for s in S); stores = {k: net(v) for k, v in labs.by(S, "storename").items()}; std = {p[0]: p[4] for p in data.PRODUCTS}
FACTS |= {
    "margin": share(prof(S), net(S)), "margin_avg": pct(sum((s["net"] - s["costs"]) / s["net"] for s in S) / len(S)),
    "units": n(units(S)), "shippedlines": n(sum(s["ship"] is not None for s in S)), "price_avg": money(sum(s["price"] for s in S) / len(S)), "price_real": money(gross / units(S)),
    **{f"orders_{k}": n(labs.orders(pick(cat=c))) for k, c in dict(app="Appliances", elec="Electronics", furn="Furniture", stat="Stationery").items()}, "orders_sum": n(sum(labs.orders(pick(cat=c)) for c in labs.CATS)),
    **{f"buyers_{k}": n(len(labs.custs(pick(cat=c)))) for k, c in dict(app="Appliances", elec="Electronics", furn="Furniture", stat="Stationery").items()}, "buyers_sum": n(sum(len(labs.custs(pick(cat=c))) for c in labs.CATS)),
    "percust": money(net(S) / len(labs.custs(S))), "percust_all": money(net(S) / len(data.CUSTOMERS)), "gross": money(gross), "sumtimessum": money(units(S) * sum(s["price"] for s in S)), "avgmonth": money(net(S) / 24), "avgstore": money(net(S) / 8), "avgline": money(net(S) / len(S)),
    "strong": n(sum(v >= 14e6 for v in stores.values())), "solid": n(sum(10e6 <= v < 14e6 for v in stores.values())), "small": n(sum(v < 10e6 for v in stores.values())),
    "sales24": money(net(pick(y=2024))), "sales25": money(net(pick(y=2025))), "growth": share(net(pick(y=2025)) - net(pick(y=2024)), net(pick(y=2024))), "lakh": f"₹{net(S) / 1e5:,.1f} lakh", "lastday": f"{max(s['date'] for s in S):%d %B %Y}",
    "furn24": money(net(pick(cat="Furniture", y=2024))), "furn25": money(net(pick(cat="Furniture", y=2025))), "units_laptop": n(units(pick(product="Laptop 14"))), "units_pen": n(units(pick(product="Pen Set"))),
    "north": money(net(pick(region="North"))), "east": money(net(pick(region="East"))), "south": money(net(pick(region="South"))), "west": money(net(pick(region="West"))), "northeast": money(net(pick(region=("North", "East")))), "north_all": share(net(pick(region="North")), net(S)), "north_sel": share(net(pick(region="North")), net(pick(region=("North", "East")))),
    "elecfurn": money(net(pick(cat=("Electronics", "Furniture")))), "pricey": money(net([s for s in S if s["list"] >= 10000])), "bigcust": n(sum(net(v) > 1e6 for v in labs.by(S, "cust").values())), "bigcust_sales": money(sum(net(v) for v in labs.by(S, "cust").values() if net(v) > 1e6)),
    "fy2425": money(net(labs.between(data.dt.date(2024, 4, 1), data.dt.date(2025, 3, 31)))), "never": n(len(data.CUSTOMERS) - len(labs.custs(S))), "stdcost": money(sum(s["qty"] * std[s["prod"]] for s in S)), "costgap": money(labs.cost(S) - sum(s["qty"] * std[s["prod"]] for s in S)),
}
# units 8 and 9
D = data.dt.date; span = lambda a, b, **k: money(net(labs.between(D(*a), D(*b), **k))); raw = lambda a, b: net(labs.between(D(*a), D(*b)))
c24, c25 = labs.custs(pick(y=2024)), labs.custs(pick(y=2025)); first = {}; [first.setdefault(s["cust"], s["date"]) for s in S]; last = {s["cust"]: s["date"] for s in S}
top = sorted(((net(v), k) for k, v in labs.by(S, "product").items()), reverse=True); run = [sum(v for v, _ in top[:i + 1]) / net(S) for i in range(20)]; cls = ["A" if x <= .8 else "B" if x <= .95 else "C" for x in run]
REG = ("East", "North", "South", "West")
aim = lambda f: sum(t for d, g, t in data.TARGETS if f(d, g)); aim25 = lambda g: aim(lambda d, x: x == g and d.year == 2025)
openat = lambda d, rows=S: sum(s["date"] <= d and (s["ship"] is None or s["ship"] > d) for s in rows); ends = {"sep": D(2025, 9, 30), "oct": D(2025, 10, 31), "nov": D(2025, 11, 30), "dec": D(2025, 12, 31)}
FACTS |= {
    **{f"top{i + 1}": money(top[i][0]) for i in range(6)}, **{f"run{i + 1}": pct(run[i]) for i in range(20)}, "top5sum": money(sum(v for v, _ in top[:5])), 
    **{f"n{k}": n(cls.count(k)) for k in "ABC"}, **{f"abc{k}": money(sum(v for (v, _), c in zip(top, cls) if c == k)) for k in "ABC"}, **{f"abcp{k}": share(sum(v for (v, _), c in zip(top, cls) if c == k), net(S)) for k in "ABC"},
    "buy24": n(len(c24)), "buy25": n(len(c25)), "new25": n(len(c25 - c24)), "ret25": n(len(c25 & c24)), "lost25": n(len(c24 - c25)), "newsales25": money(net(pick(y=2025, cust=c25 - c24))), "retsales25": money(net(pick(y=2025, cust=c25 & c24))), "newshare25": share(net(pick(y=2025, cust=c25 - c24)), net(pick(y=2025))), "lostsales24": money(net(pick(y=2024, cust=c24 - c25))), "retention": share(len(c24 & c25), len(c24)),
    **{f"newq{q}": n(sum(d.year == 2025 and (d.month + 2) // 3 == q for d in first.values())) for q in (1, 2, 3, 4)}, "quiet90": n(sum(d < D(2025, 12, 31) - data.dt.timedelta(90) for d in last.values())),
    **{f"{g.lower()}25": money(net(pick(region=g, y=2025))) for g in REG}, **{f"aim_{g.lower()}": money(aim25(g)) for g in REG}, **{f"ach_{g.lower()}": share(net(pick(region=g, y=2025)), aim25(g)) for g in REG},
    "aim25": money(aim(lambda d, g: d.year == 2025)), "ach25": share(net(pick(y=2025)), aim(lambda d, g: d.year == 2025)), "gap25": money(net(pick(y=2025)) - aim(lambda d, g: d.year == 2025)), "gap_north": money(aim25("North") - net(pick(region="North", y=2025))),
    **{f"open_{k}": n(openat(d)) for k, d in ends.items()}, "open_sum": n(sum(openat(ends[k]) for k in ("oct", "nov", "dec"))),
    **{f"m{y % 100}_{m}": money(net(pick(y=y, m=m))) for y in (2024, 2025) for m in range(1, 13)}, **{f"ytd_{m}": money(net([s for s in pick(y=2025) if s["m"] <= m])) for m in (2, 3, 6)}, **{f"ytd24_{m}": money(net([s for s in pick(y=2024) if s["m"] <= m])) for m in (3, 6)}, "qtd_5": span((2025, 4, 1), (2025, 5, 31)), "qtd_6": span((2025, 4, 1), (2025, 6, 30)),
    "half": span((2025, 11, 1), (2025, 11, 15)), "half24": span((2024, 11, 1), (2024, 11, 15)), "unfair": share(raw((2025, 11, 1), (2025, 11, 15)) - raw((2024, 11, 1), (2024, 11, 30)), raw((2024, 11, 1), (2024, 11, 30))), "fair": share(raw((2025, 11, 1), (2025, 11, 15)) - raw((2024, 11, 1), (2024, 11, 15)), raw((2024, 11, 1), (2024, 11, 15))),
    "mar_yoy": share(net(pick(y=2025, m=3)) - net(pick(y=2024, m=3)), net(pick(y=2024, m=3))), "oct_yoy": share(net(pick(y=2025, m=10)) - net(pick(y=2024, m=10)), net(pick(y=2024, m=10))), "nov_mom": share(net(pick(y=2025, m=11)) - net(pick(y=2025, m=10)), net(pick(y=2025, m=10))), "nov_yoy": share(net(pick(y=2025, m=11)) - net(pick(y=2024, m=11)), net(pick(y=2024, m=11))),
    "roll_sep": span((2025, 7, 1), (2025, 9, 30)), "roll_oct": span((2025, 8, 1), (2025, 10, 31)), "roll_nov": span((2025, 9, 1), (2025, 11, 30)), "roll_dec": span((2025, 10, 1), (2025, 12, 31)), **{f"avg_{k}": money(raw(a, b) / 3) for k, a, b in (("sep", (2025, 7, 1), (2025, 9, 30)), ("oct", (2025, 8, 1), (2025, 10, 31)), ("nov", (2025, 9, 1), (2025, 11, 30)), ("dec", (2025, 10, 1), (2025, 12, 31)))}, "roll12_jun": span((2024, 7, 1), (2025, 6, 30)), "roll12_dec": money(net(pick(y=2025))), "roll_feb24": span((2024, 1, 1), (2024, 2, 29)),
    "fy2324": span((2024, 1, 1), (2024, 3, 31)), "fy2526": span((2025, 4, 1), (2025, 12, 31)), "fy2425_9": span((2024, 4, 1), (2024, 12, 31)), "fy_growth": share(raw((2025, 4, 1), (2025, 12, 31)) - raw((2024, 4, 1), (2024, 12, 31)), raw((2024, 4, 1), (2024, 12, 31))), "fytd_jun": span((2025, 4, 1), (2025, 6, 30)),
    "w51": span((2025, 12, 15), (2025, 12, 21)), "w52": span((2025, 12, 22), (2025, 12, 28)), "w52_24": span((2024, 12, 23), (2024, 12, 29)), "w1": span((2025, 12, 29), (2025, 12, 31)), "w_wed": span((2025, 12, 22), (2025, 12, 24)), "margin24": share(prof(pick(y=2024)), net(pick(y=2024))), "margin25": share(prof(pick(y=2025)), net(pick(y=2025))), "sw_sales": money(net(pick(region=("South", "West"), y=2025))), "sw_orders": n(labs.orders(pick(region=("South", "West"), y=2025))),
    "ord25": n(labs.orders(pick(y=2025))), "profit25": money(prof(pick(y=2025))), "profit24": money(prof(pick(y=2024))), "profit_growth": share(prof(pick(y=2025)) - prof(pick(y=2024)), prof(pick(y=2024))), "orders25_growth": share(labs.orders(pick(y=2025)) - labs.orders(pick(y=2024)), labs.orders(pick(y=2024))), "margin_gap": f"{100 * (prof(pick(y=2025)) / net(pick(y=2025)) - prof(pick(y=2024)) / net(pick(y=2024))):.1f}",
    "jun_diff": "-" + money(net(pick(y=2024, m=6)) - net(pick(y=2025, m=6))), "jun_yoy": share(net(pick(y=2025, m=6)) - net(pick(y=2024, m=6)), net(pick(y=2024, m=6))), "sw_aim": money(aim25("South") + aim25("West")), "sw_ach": share(net(pick(region=("South", "West"), y=2025)), aim25("South") + aim25("West")), "sw_growth": share(net(pick(region=("South", "West"), y=2025)) - net(pick(region=("South", "West"), y=2024)), net(pick(region=("South", "West"), y=2024))),
    "sw_top3": money(sum(sorted((net(v) for v in labs.by(pick(region=("South", "West"), y=2025), "product").values()), reverse=True)[:3])), "sw_new": n(sum(d.year == 2025 for d in {s["cust"]: s["date"] for s in reversed(pick(region=("South", "West")))}.values())),
}
