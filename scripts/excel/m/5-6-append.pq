// 5.6: two months under each other. The heading Amt is corrected first.
let
    January = Excel.CurrentWorkbook(){[Name = "January"]}[Content],
    February = Excel.CurrentWorkbook(){[Name = "February"]}[Content],
    Renamed = Table.RenameColumns(February, {{"Amt", "Amount"}}),
    Combined = Table.Combine({January, Renamed}),
    ChangedType = Table.TransformColumnTypes(Combined, {{"Date", type date}, {"Product", type text}, {"Amount", type number}})
in
    ChangedType
