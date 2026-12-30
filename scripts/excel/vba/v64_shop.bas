Sub ShopTotal()
    ' Works out the amount in each row and adds a total
    Dim ws As Worksheet
    Dim lastRow As Long
    Dim total As Double

    Set ws = ActiveWorkbook.Worksheets("6.4 Shop")
    lastRow = ws.Cells(ws.Rows.Count, 1).End(xlUp).Row

    ws.Range("D1").Value = "Amount"
    ws.Range("D2:D" & lastRow).Formula = "=B2*C2"
    total = Application.WorksheetFunction.Sum(ws.Range("D2:D" & lastRow))

    With ws.Range("F1")
        .Value = total
        .NumberFormat = "#,##0"
        .Font.Bold = True
    End With
    MsgBox "Total: " & Format(total, "#,##0")
End Sub
