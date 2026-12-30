// 5.3: a report made for people becomes a list made for Excel.
// Replace the path in the first step by the place of your own file.
let
    Source = Excel.Workbook(File.Contents("C:\Excel\unit-5-practice.xlsx"), null, true),
    Report = Source{[Item = "5.3 Report", Kind = "Sheet"]}[Data],
    RemovedTopRows = Table.Skip(Report, 3),
    PromotedHeaders = Table.PromoteHeaders(RemovedTopRows, [PromoteAllScalars = true]),
    FilledDown = Table.FillDown(PromotedHeaders, {"Region"}),
    OnlyCities = Table.SelectRows(FilledDown, each [City] <> null and [City] <> ""),
    RemovedTotal = Table.RemoveColumns(OnlyCities, {"Total"}),
    Unpivoted = Table.UnpivotOtherColumns(RemovedTotal, {"Region", "City"}, "Month", "Sales"),
    ChangedType = Table.TransformColumnTypes(Unpivoted, {{"Region", type text}, {"City", type text}, {"Sales", Int64.Type}})
in
    ChangedType
