Sub SaveAsPdf()
    Dim file As String
    If ActiveWorkbook.Path = "" Then
        MsgBox "Save the workbook first."
        Exit Sub
    End If
    file = ActiveSheet.Name & "-" & Format(Date, "yyyy-mm-dd") & ".pdf"
    file = ActiveWorkbook.Path & Application.PathSeparator & file
    ActiveSheet.ExportAsFixedFormat Type:=xlTypePDF, Filename:=file
    MsgBox "Saved: " & file
End Sub
