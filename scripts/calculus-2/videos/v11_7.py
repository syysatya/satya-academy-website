from common import *
NAME="11.7 Strategy for Testing Series"; OUT="11-7-strategy-testing-series"
def ask(t,hint,ans): return h2("Which test?")+eq(t,0,90,20)+say(1,hint,50,60)+good(2,ans,40)
SCENES=[
(*title("11.7","Strategy for Testing Series",unit=11),["You know many tests now. In this lesson, you will learn how to choose the right one, within a few seconds."]),
(False,h2("Look first, then test")+li([(0,"Divergence, geometric, p-series"),(0,"Comparison, limit comparison, integral"),(0,"Alternating, ratio, root")])+good(1,"The form of the series tells you which one",50),
 ["Here are the tests from the last lessons. Nine of them. You don't want to try them all, one after the other.","So do not start to calculate at once. Look at the form of the series first. The form gives you a strong hint."]),
(False,h2("The checklist, part 1")+li([(0,"Do the terms go to 0? If not: diverges, finished"),(1,"Is it a p-series or a geometric series?"),(2,"Is it almost one of these? Compare")]),
 ["Always begin with the terms. If you see that they do not go to zero, the series diverges, and you are finished.","Next: is it a p series, or a geometric series? Then you know the answer at once.","Is it almost one of these? Fractions with powers and roots belong here. Use a comparison."]),
(False,h2("The checklist, part 2")+li([(0,m(r"(-1)^n")+" &nbsp; alternating series test"),(1,m(r"n!")+" or "+m(r"c^n")+" &nbsp; ratio test"),(2,"everything to the power n &nbsp; root test"),(3,"easy to integrate &nbsp; integral test")]),
 ["Now look for special signs. Minus one to the n: try the alternating series test.","A factorial, or a number to the power n: use the ratio test.","Everything to the power n: use the root test.","And if you can integrate the function easily, use the integral test."]),
(False,ask(r"\sum\frac{2n-3}{5n+1}","Look at the terms","Terms go to 2/5: diverges"),
 [("Let's practise. Two n minus three, over five n plus one. Which test?",3),"Look at the terms first. They go to two fifths, not to zero.","So the series diverges. No other test is needed."]),
(False,ask(r"\sum\frac{\sqrt{n^3+2}}{4n^3+n}","Strongest parts: like "+m(r"\tfrac{1}{n^{3/2}}"),"Limit comparison: converges"),
 [("Next one. A root on top, and powers of n at the bottom. Which test?",3),"Keep the strongest parts. The top is like n to the three halves. The bottom is like n cubed. So the terms are like one over n to the three halves.","Use the limit comparison test. Three halves is larger than one, so the series converges."]),
(False,ask(r"\sum\frac{3^n}{n!}","A factorial","Ratio test: L = 0, converges"),
 [("Three to the n, over n factorial. Which test?",3),"There is a factorial. So use the ratio test.","The ratio is three over n plus one. It goes to zero, and the series converges."]),
(False,ask(r"\sum(-1)^n\frac{1}{\sqrt{n+2}}","The signs change","Alternating series test: converges"),
 [("And this one. Minus one to the n, over the square root of n plus two. Which test?",3),"The signs change at every step. So try the alternating series test. The sizes get smaller and smaller, and they go to zero.","Both conditions are true, so the series converges. Without its signs, it behaves like a p series with p equals one half, and that one diverges. So it is only conditionally convergent."]),
(False,h2("Be careful")+eq(r"\sum\frac{1}{n^3}\qquad\qquad\sum\frac1{3^n}",0,90,20)+'<div style="margin-top:50px">'+cards([(1,"p-series","n is at the bottom, with a fixed power","1"),(2,"geometric","n is the power","2")],210,46)+'</div>',
 ["These two look alike, but they are very different. Many students mix them up.","In the first one, n is the base, and the power is fixed. This is a p series, with p equals three.","In the second one, n is the power. This is a geometric series, with ratio one third."]),
(True,remember(["First look at the terms","Powers of n: compare. Factorials: ratio. Power n: root","A test does not decide? Take the next one"]),
 ["Remember three things. First, look at the terms.","Powers of n: compare. Factorials: ratio test. Everything to the power n: root test.","And if a test does not decide, don't worry. Take the next one."]),
(True,turn(r"\sum\left(\frac{n}{3n+2}\right)^n\qquad\sum\frac{1}{5+2^n}",["Choose a test for each series","Do they converge?"]),
 ["Your turn. Here are two series.","Choose a test for each one.",("And decide: do they converge? Try it, and then go to the practice worksheet.",1.5)]),
]
INFO={"objective":"Choose a good test for a series by looking at its form.","practice":"Which tests fit Σ (n/(3n+2))ⁿ and Σ 1/(5 + 2ⁿ)? Do they converge?","answer":"Root test, L = 1/3: converges. Comparison with (1/2)ⁿ: converges.",
"scenes":[("Title","Section number and title on navy"),("Idea","Nine tests; the form of the series tells you which one"),("Checklist 1","Terms to 0? p-series or geometric? Almost one of these?"),("Checklist 2","(−1)ⁿ, factorials, power n, easy integral"),("Practice 1","Σ (2n−3)/(5n+1): terms go to 2/5"),("Practice 2","Σ √(n³+2)/(4n³+n): limit comparison with 1/n^(3/2)"),("Practice 3","Σ 3ⁿ/n!: ratio test"),('Practice 4', 'Σ (−1)ⁿ/√(n+2): alternating series test, conditionally convergent'),("Common mistake","1/n³ is a p-series, 1/3ⁿ is geometric"),("Remember","Three short rules"),("Your turn","Σ (n/(3n+2))ⁿ and Σ 1/(5+2ⁿ)")]}
