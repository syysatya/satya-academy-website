// 5.5: every order gets product, category, price and amount.
let
    Orders = Excel.CurrentWorkbook(){[Name = "Orders"]}[Content],
    Products = Excel.CurrentWorkbook(){[Name = "Products"]}[Content],
    OrdersTyped = Table.TransformColumnTypes(Orders, {{"OrderNo", type text}, {"Date", type date}, {"CustomerID", type text}, {"Code", type text}, {"Units", Int64.Type}}),
    Merged = Table.NestedJoin(OrdersTyped, {"Code"}, Products, {"Code"}, "Product", JoinKind.LeftOuter),
    Expanded = Table.ExpandTableColumn(Merged, "Product", {"Product", "Category", "Price"}, {"Product", "Category", "Price"}),
    AddedAmount = Table.AddColumn(Expanded, "Amount", each [Units] * [Price], type number)
in
    AddedAmount
