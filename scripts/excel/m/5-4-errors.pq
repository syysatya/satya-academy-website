// 5.4: errors become null, and a second column says what happened.
let
    Source = Excel.CurrentWorkbook(){[Name = "Errors"]}[Content],
    WithStatus = Table.AddColumn(Source, "Status", each
        if (try [Amount])[HasError] then "Error in the cell"
        else if [Amount] = null then "Empty"
        else if (try Number.From([Amount]))[HasError] then "Not a number"
        else "OK", type text),
    ChangedType = Table.TransformColumnTypes(WithStatus, {{"Order", type text}, {"Amount", type number}}),
    ReplacedErrors = Table.ReplaceErrorValues(ChangedType, {{"Amount", null}})
in
    ReplacedErrors
