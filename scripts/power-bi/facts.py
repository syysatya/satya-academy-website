# Numbers for lesson texts: write {{name}} in a lesson. Always work them out from the dataset here, never type a result by hand.
import data, labs
money = lambda x: f"₹{x:,.0f}"
FACTS = {"sales": money(labs.net(data.SALES)), "cost": money(labs.cost(data.SALES)), "profit": money(labs.profit(data.SALES))}
