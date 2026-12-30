Sub ExpenseSummary()
    ' Approved expenses for each department, on the sheet Summary
    Dim src As Worksheet, out As Worksheet, ws As Worksheet
    Dim department As Variant
    Dim r As Long, lastRow As Long, outRow As Long, total As Double

    Set src = ActiveWorkbook.Worksheets("6.13 Expenses")
    lastRow = src.Cells(src.Rows.Count, 1).End(xlUp).Row

    For Each ws In ActiveWorkbook.Worksheets
        If ws.Name = "Summary" Then Set out = ws
    Next ws
    If out Is Nothing Then
        Set out = ActiveWorkbook.Worksheets.Add(After:=src)
        out.Name = "Summary"
    End If
    out.Cells.Clear
    out.Range("A1").Value = "Department"
    out.Range("B1").Value = "Approved"
    outRow = 2

    For Each department In Array("Admin", "Marketing", "Sales", "Training")
        total = 0
        For r = 2 To lastRow
            If src.Cells(r, 3).Value = department And src.Cells(r, 6).Value = "Approved" Then
                total = total + src.Cells(r, 5).Value
            End If
        Next r
        out.Cells(outRow, 1).Value = department
        out.Cells(outRow, 2).Value = total
        outRow = outRow + 1
    Next department

    out.Cells(outRow, 1).Value = "Total"
    out.Cells(outRow, 2).Formula = "=SUM(B2:B" & outRow - 1 & ")"
    out.Range("A1:B1").Font.Bold = True
    out.Columns("B").NumberFormat = "#,##0"
    out.Columns("A:B").AutoFit
    MsgBox "The summary is ready."
End Sub
