Sub AddUpMarks()
    Dim r As Long, total As Double
    For r = 2 To 10
        total = total + Cells(r, 2).Value
    Next r
    MsgBox total
End Sub
