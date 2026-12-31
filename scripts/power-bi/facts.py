# Numbers for lesson texts: write {{name}} in a lesson. Always work them out from the dataset here, never type a result by hand.
import data, labs
money = lambda x: f"₹{x:,.0f}"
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
