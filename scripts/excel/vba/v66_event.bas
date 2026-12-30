Private Sub Worksheet_Change(ByVal Target As Range)
    ' Belongs in the code window of the sheet, not in a module
    If Target.Cells.Count > 1 Then Exit Sub
    If Target.Column = 4 And Target.Row > 1 Then
        Application.EnableEvents = False
        Target.Offset(0, 1).Value = Now
        Application.EnableEvents = True
    End If
End Sub
