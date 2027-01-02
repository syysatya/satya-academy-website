from common import *
NAME="11.9 Representations of Functions as Power Series"; OUT="11-9-functions-as-power-series"
f=lambda x:1/(1+x*x); T=lambda n:(lambda x:sum((-1)**k*x**(2*k) for k in range(n)))
SCENES=[
(True,'<div><img src="file:///tmp/v/f/logo.webp" style="width:120px;height:120px;object-fit:contain;margin-bottom:40px;display:block"><p style="font-size:40px;margin:0 0 18px;color:#dbe7fb">Chapter 11 · Section 11.9</p><h1 style="font-size:96px;max-width:1650px">Representations of Functions as Power Series</h1></div>',["In this lesson, you will start with one simple series, and use it to write many other functions as power series."]),
(False,h2("One series is enough")+eq(r"\frac1{1-u}=1+u+u^2+u^3+\cdots\qquad|u|<1",0,68,20)+'<div style="margin-top:60px">'+cards([(1,"1. Substitute","","1"),(1,"2. Differentiate","","1"),(1,"3. Integrate","","1")],120,48)+'</div>',
 ["You know this line already. It is the geometric series. On the left is a function. On the right is a power series.","From this single line, we will make new series. We need only three tools: substitute, differentiate, and integrate."]),
(False,h2("Tool 1: substitute")+eq(r"\frac{1}{1+x^2}=\frac1{1-(-x^2)}\qquad u=-x^2",0,62)+eq(r"=1-x^2+x^4-x^6+\cdots",1,72,50)+say(2,"for |x| &lt; 1",50,40),
 ["Tool one. We want one over one plus x squared. Write the bottom as one minus something. So u is minus x squared.","Now put it into the series. The signs change from term to term.","This is true if u is smaller than one in size. So x must lie between minus one and one."]),
(False,h2("How good is the fit?",6)+plot((-2,2),(-.6,1.9),[("fill",[(-1,-.6),(-1,1.9),(1,1.9),(1,-.6)],"#7fb59a",1),("fn",(f,-2,2),B,0),("fn",(T(3),-2,2),O,1),("fn",(T(8),-2,2),R,2),("text",(1.08,.72,"1/(1 + x²)"),B,0)],h=560,ticks=(-2,-1,1,2),yt=(1,)),
 ["Here is the function in blue.","The orange curve is the sum of the first three terms. Between minus one and one, it is close to the function.","With eight terms, the red curve fits even better inside. But outside, it runs away. So always write for which x your series is true."]),
(False,h2("Make the 1 first")+eq(r"\frac{1}{3-x}=\frac13\cdot\frac{1}{1-\frac x3}",0,74)+eq(r"=\sum_{n=0}^{\infty}\frac{x^n}{3^{n+1}}\qquad|x|<3",1,74,50),
 [("What about one over three minus x? The bottom does not start with one. What can you do?",3),"Take the three out. Then the bottom is one minus x over three, and you can use the series. It is true for x between minus three and three."]),
(False,h2("Tool 2: differentiate")+eq(r"\frac{d}{dx}\,\frac1{1-x}=\frac{1}{(1-x)^2}",0,66)+eq(r"\frac1{(1-x)^2}=1+2x+3x^2+4x^3+\cdots",1,72,60)+say(2,"The radius stays the same",48,40),
 ["Tool two. The derivative of one over one minus x is one over one minus x, squared.","So differentiate the series too, term by term. One, plus two x, plus three x squared, and so on.","And the radius of convergence does not change."]),
(False,h2("Tool 3: integrate")+eq(r"\int\frac{dx}{1+x^2}=\arctan x+C",0,64)+eq(r"\arctan x=x-\frac{x^3}{3}+\frac{x^5}{5}-\cdots",1,76,50)+say(2,"x = 0 gives C = 0",48,40),
 ["Tool three. The integral of one over one plus x squared is the arc tangent.","So integrate the series from before, term by term. X, minus x cubed over three, plus x to the fifth over five.","Do not forget the constant. Put in x equals zero. Here, the constant is zero."]),
(False,h2("Another function: ln(1 + x)")+eq(r"\ln(1+x)=\int\frac{dx}{1+x}",0,64,10)+eq(r"=x-\frac{x^2}{2}+\frac{x^3}{3}-\cdots",1,76,50),
 [("How about the natural logarithm of one plus x? It is not a fraction. Which tool do we need?",2),"Its derivative is one over one plus x. So write this fraction as a series, one, minus x, plus x squared, and integrate it. Again, the constant is zero."]),
(False,h2("Why is this useful?")+eq(r"\int_0^{0.5}\frac{dx}{1+x^4}=0.5-\frac{0.5^5}{5}+\frac{0.5^9}{9}-\cdots",0,62,20)+good(1,"≈ 0.49397",60)+say(2,"error below 0.00001",46,20),
 ["Here is an integral that is hard to do by hand. With a series, it is easy. You integrate only powers of x.","Three terms give zero point four nine three nine seven.","The series is alternating. So the error is at most the next term, and this is less than one hundred thousandth."]),
(True,remember(["Start from 1/(1 − u)","Substitute, differentiate, integrate","Say for which x it is true"]),
 ["Remember three things. Start from one over one minus u.","Use the three tools: substitute, differentiate, integrate.","And always say for which x your series is true."]),
(True,turn(r"\frac{1}{1-4x}",["What is the power series?","For which x is it true?"],90),
 ["Your turn. One over one minus four x.","What is its power series?",("And for which x is it true? Try it, and then go to the practice worksheet.",1.5)]),
]
INFO={"objective":"Write functions as power series, starting from the geometric series.","practice":"Write 1/(1 − 4x) as a power series. For which x is it true?","answer":"Σ 4ⁿxⁿ, for |x| < 1/4.",
"scenes":[("Title","Section number and title on navy"),("Idea","1/(1 − u) = 1 + u + u² + ⋯ and three tools"),("Tool 1","1/(1 + x²) = 1 − x² + x⁴ − ⋯ with u = −x²"),("Picture","Graph: 1/(1 + x²) with the sums of 3 and 8 terms; good only for |x| < 1"),("Make the 1","1/(3 − x) = Σ xⁿ/3ⁿ⁺¹"),("Tool 2","1/(1 − x)² = 1 + 2x + 3x² + ⋯"),("Tool 3","arctan x = x − x³/3 + x⁵/5 − ⋯"),('Another function', 'ln(1 + x) = x − x²/2 + x³/3 − ⋯'),("Use","∫ from 0 to 0.5 of 1/(1 + x⁴) ≈ 0.49397"),("Remember","Three short rules"),("Your turn","1/(1 − 4x)")]}
