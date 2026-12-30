Function WithGST(price As Double, Optional rate As Double = 0.18) As Double
    WithGST = Round(price * (1 + rate), 2)
End Function
