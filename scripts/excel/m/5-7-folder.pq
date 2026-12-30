// 5.7: all CSV files of a folder in one table, with the name of the file.
// Replace the path by the place of your own folder.
let
    Source = Folder.Files("C:\Excel\Monthly"),
    OnlyCsv = Table.SelectRows(Source, each Text.Lower([Extension]) = ".csv" and Text.StartsWith([Name], "sales-")),
    ReadFile = (file as binary) as table =>
        Table.PromoteHeaders(Csv.Document(file, [Delimiter = ",", Encoding = 65001]), [PromoteAllScalars = true]),
    AddedData = Table.AddColumn(OnlyCsv, "Data", each ReadFile([Content])),
    KeptColumns = Table.SelectColumns(AddedData, {"Name", "Data"}),
    Expanded = Table.ExpandTableColumn(KeptColumns, "Data", {"OrderNo", "Date", "CustomerID", "Code", "Units"}),
    ChangedType = Table.TransformColumnTypes(Expanded, {{"OrderNo", type text}, {"Date", type date}, {"CustomerID", type text}, {"Code", type text}, {"Units", Int64.Type}}, "en-IN")
in
    ChangedType
