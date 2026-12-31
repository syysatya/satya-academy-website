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
