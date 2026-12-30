// 5.10: the start date and the smallest quantity come from the sheet 5.10 Settings.
let
    Settings = Excel.CurrentWorkbook(){[Name = "Settings"]}[Content],
    ReadSetting = (name as text) => Settings{[Name = name]}[Value],
    StartDate = Date.From(ReadSetting("StartDate")),
    MinimumUnits = Number.From(ReadSetting("MinimumUnits")),
    Orders = Excel.CurrentWorkbook(){[Name = "Orders"]}[Content],
    ChangedType = Table.TransformColumnTypes(Orders, {{"Date", type date}, {"CustomerID", type text}, {"Units", Int64.Type}}),
    Filtered = Table.SelectRows(ChangedType, each [Date] >= StartDate and [Units] >= MinimumUnits)
in
    Filtered
