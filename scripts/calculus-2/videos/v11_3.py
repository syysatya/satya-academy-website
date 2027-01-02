from common import *
NAME="11.3 The Integral Test and Estimates of Sums"; OUT="11-3-integral-test"
f=lambda x:1/x**2 if x>0 else 99
def pic(under,sA=1):
    it=[("fn",(f,.85,7.6),B,0)]
    for i in range(1,7):
        x=i-1 if under else i
        it.append(("fill",[(x,0),(x,f(i)),(x+1,f(i)),(x+1,0)],"#8696ad" if under and i==1 else (G if under else O),sA))
    return plot((0,7.8),(0,1.25),it,h=500,ticks=range(1,8),yt=(1,))
SCENES=[
(*title("11.3","The Integral Test",unit=11),["In this lesson, you will compare a series with an area under a curve. This gives you a strong test, and a way to estimate the sum."]),
(False,h2("Does it converge?")+eq(r"\sum_{n=1}^{\infty}\frac1{n^2}=1+\frac14+\frac19+\frac1{16}+\cdots",0,70,20)+say(1,"There is no simple formula for the partial sums",48,70),
 ["Look at the sum of one over n squared. One, plus a quarter, plus a ninth, and so on. Does it have a sum?","We have no simple formula for its partial sums. We need another idea."]),
(False,h2("Draw each term as a rectangle",6)+pic(True)+good(2,"Orange-free area ≤ area under the curve".replace("Orange-free area","Green area"),4),
 ["Here is the curve one over x squared.","Draw each term as a rectangle with width one. Its area is then exactly the term. Put the right corner on the curve.","All green rectangles lie under the curve. The area under the curve, from one to infinity, is finite. So the sum of the terms is finite too. The series converges."]),
(False,h2("The Integral Test")+li([(0,"f is positive, continuous and decreasing"),(1,m(r"f(n)=a_n"))])+eq(r"\sum_{n=1}^{\infty}a_n\quad\text{and}\quad\int_1^{\infty}f(x)\,dx",2,66,20)+good(2,"both converge, or both diverge",20),
 ["This is the Integral Test. The function must be positive, continuous, and decreasing.","Its values at the whole numbers are the terms of the series.","Then the series and the integral do the same. Both converge, or both diverge."]),
(False,h2("Example 1")+eq(r"\sum_{n=1}^{\infty}\frac{n}{n^2+1}",0,62)+eq(r"\int_1^{\infty}\frac{x}{x^2+1}\,dx=\lim_{t\to\infty}\frac12\Big[\ln(x^2+1)\Big]_1^t=\infty",1,58,40)+bad(2,"The series diverges",50),
 ["Example one. The function x over x squared plus one is positive and continuous. For x larger than one, it decreases.","Its integral is one half of the natural logarithm of x squared plus one. This grows without limit.","So the integral is infinite, and the series diverges."]),
(False,h2("p-series")+eq(r"\sum_{n=1}^{\infty}\frac1{n^p}",0,84)+'<div style="margin-top:40px">'+cards([(1,"p &gt; 1","converges","1"),(2,"p ≤ 1","diverges","2")],190,54)+'</div>',
 ["The test also gives a rule that you will use very often. A p series is the sum of one over n to the power p.","If p is larger than one, it converges.","If p is one or smaller, it diverges. For p equals one, this is the harmonic series."]),
(False,h2("Example 2: which ones converge?")+rows([(0,"<span style='font-size:54px'>"+m(r"\displaystyle\sum\frac{1}{n^{1.2}}")+"</span>","p = 1.2: converges",0),(1,"<span style='font-size:54px'>"+m(r"\displaystyle\sum\frac{1}{\sqrt n}")+"</span>","p = 1/2: diverges",1)]),
 ["Let's use this rule. One over n to the one point two: here p is a little larger than one, so the series converges.","One over the square root of n: here p is one half, so the series diverges."]),
(False,h2("How large is the error?")+eq(r"R_n=s-s_n\;\le\;\int_n^{\infty}f(x)\,dx",0,72)+eq(r"\sum\frac1{n^4}:\quad R_n\le\frac1{3n^3}<\frac{1}{10\,000}",1,62,50)+good(2,"n = 15 terms are enough",50),
 ["You can also say how good a partial sum is. The terms that you leave out are smaller than the area under the rest of the curve.","Take one over n to the fourth. The rest of the area is one over three n cubed. We want this to be less than one ten thousandth.","So n cubed must be larger than three thousand, three hundred and thirty three. Fifteen terms are enough."]),
(False,h2("Be careful")+eq(r"\int_1^{\infty}\frac{dx}{x^2}=1",0,70)+eq(r"\sum_{n=1}^{\infty}\frac1{n^2}\approx1.645",1,70,50)+bad(2,"The sum is not equal to the integral",50),
 [("The integral of one over x squared, from one to infinity, is one. Is the sum of the series also one?",3),"No. The first term alone is already one. The sum is about one point six four five.","The test only tells you that both are finite. They are different numbers."]),
(True,remember(["Positive, continuous, decreasing: series and integral do the same","p-series: converges only for p &gt; 1","The sum and the integral are different numbers"]),
 ["Remember three things. For a positive, continuous and decreasing function, the series and the integral do the same.","A p series converges only if p is larger than one.","And the sum is not equal to the integral."]),
(True,turn(r"\sum_{n=1}^{\infty}\frac{1}{(3n+1)^2}",["What is the integral from 1 to ∞?","Does the series converge?"]),
 ["Your turn. One over three n plus one, squared.","What is the integral from one to infinity?",("And does the series converge? Try it, and then go to the practice worksheet.",1.5)]),
]
INFO={"objective":"Decide with an integral if a series converges, and estimate the error of a partial sum.","practice":"Does Σ 1/(3n + 1)² converge? What is the integral from 1 to ∞?","answer":"The integral is 1/12, which is finite, so the series converges.",
"scenes":[("Title","Section number and title on navy"),("Question","Σ 1/n² has no simple formula for its partial sums"),("Picture","Graph of 1/x² with a rectangle for each term under the curve"),("The test","Three conditions; series and integral do the same"),("Example 1","Σ n/(n² + 1): the integral is infinite, diverges"),("p-series","Converges for p > 1, diverges for p ≤ 1"),('Example 2', 'Σ 1/n^1.2 converges, Σ 1/√n diverges'),("Error","Rₙ ≤ ∫ₙ^∞ f dx; for 1/n⁴ and 0.0001: n = 15"),("Common mistake","∫ 1/x² dx = 1, but Σ 1/n² ≈ 1.645"),("Remember","Three short rules"),("Your turn","Σ 1/(3n + 1)²")]}
