Sub FormatReport()
    ' Makes the export ready to read. Shortcut: Ctrl+Shift+R
    Range("A1:D1").Select
    Selection.Font.Bold = True
    Selection.Interior.Color = 15921906
    Columns("D:D").Select
    Selection.NumberFormat = "#,##0"
    Columns("A:D").EntireColumn.AutoFit
    Range("A1").Select
End Sub
