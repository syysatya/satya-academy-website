Function GradeOf(marks As Double) As String
    Select Case marks
        Case Is >= 75: GradeOf = "A"
        Case Is >= 60: GradeOf = "B"
        Case Is >= 35: GradeOf = "C"
        Case Else: GradeOf = "Fail"
    End Select
End Function

Sub GradeAll()
    Dim ws As Worksheet, r As Long, lastRow As Long, fails As Long
    Set ws = ActiveWorkbook.Worksheets("6.5 Marks")
    lastRow = ws.Cells(ws.Rows.Count, 1).End(xlUp).Row

    For r = 2 To lastRow
        If IsEmpty(ws.Cells(r, 2).Value) Or Not IsNumeric(ws.Cells(r, 2).Value) Then
            ws.Cells(r, 3).Value = "Absent"
        Else
            ws.Cells(r, 3).Value = GradeOf(ws.Cells(r, 2).Value)
            If ws.Cells(r, 3).Value = "Fail" Then fails = fails + 1
        End If
    Next r
    MsgBox fails & " students failed."
End Sub
