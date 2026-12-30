// 5.8: a small query written by hand.
let
    Names = {"  ravi kumar", "PRIYA NAIR ", "arjun das"},
    AsTable = Table.FromList(Names, Splitter.SplitByNothing(), {"Name"}),
    Cleaned = Table.TransformColumns(AsTable, {{"Name", each Text.Proper(Text.Trim(_)), type text}}),
    AddedLength = Table.AddColumn(Cleaned, "Length", each Text.Length([Name]), Int64.Type),
    AddedSize = Table.AddColumn(AddedLength, "Size", each if [Length] >= 10 then "long" else "short", type text)
in
    AddedSize
