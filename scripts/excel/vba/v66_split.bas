Sub SplitByBranch()
    ' Makes one sheet for each branch, with a total
    Dim src As Worksheet, ws As Worksheet
    Dim branch As Variant
    Dim r As Long, lastRow As Long, nextRow As Long

    Set src = ActiveWorkbook.Worksheets("6.6 Orders")
    lastRow = src.Cells(src.Rows.Count, 1).End(xlUp).Row
    Application.ScreenUpdating = False

    For Each branch In Array("Chennai", "Guntur", "Pune", "Vizag")
        If Not SheetExists(CStr(branch)) Then
            Set ws = ActiveWorkbook.Worksheets.Add(After:=src)
            ws.Name = branch
        End If
        Set ws = ActiveWorkbook.Worksheets(branch)
        ws.Cells.Clear
        ws.Range("A1:D1").Value = src.Range("A1:D1").Value
        ws.Range("A1:D1").Font.Bold = True

        nextRow = 2
        For r = 2 To lastRow
            If src.Cells(r, 3).Value = branch Then
                ws.Cells(nextRow, 1).Resize(1, 4).Value = src.Cells(r, 1).Resize(1, 4).Value
                nextRow = nextRow + 1
            End If
        Next r

        ws.Cells(nextRow, 1).Value = "Total"
        ws.Cells(nextRow, 4).Formula = "=SUM(D2:D" & nextRow - 1 & ")"
        ws.Columns("B").NumberFormat = "dd-mmm-yyyy"
        ws.Columns("D").NumberFormat = "#,##0"
        ws.Columns("A:D").AutoFit
    Next branch
    Application.ScreenUpdating = True
End Sub

Function SheetExists(sheetName As String) As Boolean
    Dim ws As Worksheet
    For Each ws In ActiveWorkbook.Worksheets
        If ws.Name = sheetName Then SheetExists = True
    Next ws
End Function
