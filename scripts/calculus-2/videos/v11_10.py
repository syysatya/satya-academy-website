from common import *
import math
NAME="11.10 Taylor and Maclaurin Series"; OUT="11-10-taylor-maclaurin-series"
T=lambda n:(lambda x:sum((-1)**k*x**(2*k+1)/math.factorial(2*k+1) for k in range(n)))
SCENES=[
(*title("11.10","Taylor and Maclaurin Series",unit=11),["In this lesson, you will learn one short formula that turns a function into a power series."]),
(False,h2("Can sine be a polynomial?",6)+plot((-7,7),(-2.2,2.2),[("fn",(math.sin,-7,7),B,0),("fn",(T(1),-7,7),"#8696ad",1),("fn",(T(2),-7,7),O,2),("fn",(T(5),-7,7),G,3)],h=560,ticks=(-6,-4,-2,2,4,6),yt=(-1,1)),
 ["This is the sine curve. Can we copy it with a polynomial?","One term, x, is good only near zero.","Two terms are good for longer.","With five terms, the green curve follows a large part of the sine. With infinitely many terms, it fits everywhere. How do we find these terms?"]),
(False,h2("One derivative for each coefficient")+eq(r"f(x)=c_0+c_1(x-a)+c_2(x-a)^2+\cdots",0,62,10)+eq(r"f(a)=c_0\qquad f'(a)=c_1\qquad f''(a)=2c_2",1,62,50)+eq(r"c_n=\frac{f^{(n)}(a)}{n!}",2,84,40),
 ["Suppose that our function is a power series. We want to find the coefficients.","Put in x equals a. Only c zero is left. Differentiate once, and put in a again: this gives c one. Differentiate again: two times c two.","Every step brings down a new factor. So c n is the n-th derivative at a, over n factorial.".replace("c n is","each coefficient is")]),
(False,h2("The Taylor series")+eq(r"f(x)=\sum_{n=0}^{\infty}\frac{f^{(n)}(a)}{n!}(x-a)^n",0,88,20)+say(1,"Centre a = 0: Maclaurin series",52,70),
 ["Put everything together. This is the Taylor series of f at a.","If the centre is zero, we call it a Maclaurin series."]),
(False,h2("Example: e to the x")+eq(r"f(x)=e^x,\quad f'(x)=e^x,\quad f''(x)=e^x,\ldots",0,60,10)+eq(r"f^{(n)}(0)=1",1,66,40)+eq(r"e^x=1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\cdots",2,76,40),
 ["Let's try e to the x. Every derivative is again e to the x.","At zero, all of them are one.","So each coefficient is one over n factorial. This series is true for every x."]),
(False,h2("Learn these by heart")+eq(r"e^x=1+x+\frac{x^2}{2!}+\frac{x^3}{3!}+\cdots",0,60)+eq(r"\sin x=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\cdots",1,60,40)+eq(r"\cos x=1-\frac{x^2}{2!}+\frac{x^4}{4!}-\cdots",2,60,40),
 ["Three series are so important that you should know them by heart. E to the x has all powers.","The sine has only odd powers, and the signs change.","The cosine has only even powers, and the signs change too."]),
(False,h2("The fast way: change a known series")+eq(r"x\cos(3x)=x\left(1-\frac{(3x)^2}{2!}+\frac{(3x)^4}{4!}-\cdots\right)",0,60,10)+eq(r"=x-\frac{9x^3}{2}+\frac{27x^5}{8}-\cdots",1,68,60),
 [("Now a small trick. You need the series of x times cosine of three x. Do you need many derivatives?",2),"No. Put three x into the cosine series, and multiply by x. But be careful: three x, squared, is nine x squared, not three x squared."]),
(False,h2("Limits become easy")+eq(r"\lim_{x\to0}\frac{e^x-1-x}{x^2}",0,66)+eq(r"=\lim_{x\to0}\frac{\frac{x^2}{2}+\frac{x^3}{6}+\cdots}{x^2}=\frac12",1,68,50),
 ["Here is one use. This limit has the form zero over zero.","Write e to the x as its series. One and x cancel. Divide by x squared, and the answer is one half. You can read it off."]),
(False,h2("Hard integrals become easy")+eq(r"e^{-x^2}=1-x^2+\frac{x^4}{2!}-\frac{x^6}{3!}+\cdots",0,64,10)+eq(r"\int_0^1e^{-x^2}dx=1-\frac13+\frac1{10}-\frac1{42}+\cdots",1,64,50)+good(2,"≈ 0.743, error below 0.005",50),
 ["And here is a second use. The function e to the minus x squared is very important in statistics. But its integral has no simple formula. So write it as a series. Put minus x squared into the series of e to the x.","Now integrate from zero to one, term by term. You only need powers of x. One, minus one third, plus one tenth, minus one over forty two.","These four terms give about zero point seven four three. The series is alternating, so the error is at most the next term. It is less than zero point zero zero five."]),
(True,remember(["Coefficient: derivative at a, divided by n!","Know e<sup>x</sup>, sin x and cos x by heart","Change a known series when you can"]),
 ["Remember three things. The coefficient is the n-th derivative at a, over n factorial.","Know the series of e to the x, sine, and cosine by heart.","And when you can, change a known series. It is much faster."]),
(True,turn(r"f(x)=\sin(x^2)",["What are the first three terms?","Did you need any derivative?"],90),
 ["Your turn. Sine of x squared.","What are the first three terms of its Maclaurin series?",("Did you need any derivative? Try it, and then go to the practice worksheet.",1.5)]),
]
INFO={"objective":"Find the Taylor series of a function, and use the known series of eˣ, sin x and cos x.","practice":"What are the first three terms of the Maclaurin series of sin(x²)?","answer":"x² − x⁶/3! + x¹⁰/5!. No derivative is needed: put x² into the sine series.",
"scenes":[("Title","Section number and title on navy"),("Question","Graph: sin x with polynomials of 1, 2 and 5 terms"),("Coefficients","cₙ = f⁽ⁿ⁾(a)/n!"),("Taylor series","f(x) = Σ f⁽ⁿ⁾(a)/n! (x − a)ⁿ"),("Example","eˣ = 1 + x + x²/2! + x³/3! + ⋯"),("By heart","The series of eˣ, sin x, cos x"),("Fast way","x cos(3x) from the cosine series"),("Limits","lim (eˣ − 1 − x)/x² = 1/2"),('Integrals', '∫ from 0 to 1 of e^(−x²) ≈ 0.743'),("Remember","Three short rules"),("Your turn","sin(x²)")]}
