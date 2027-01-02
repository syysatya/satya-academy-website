from common import *
NAME="11.8 Power Series"; OUT="11-8-power-series"
def line(a,b,c,la,lb,lc,left,right):
    X=lambda x:840+(x-c)*150
    o=f'<svg viewBox="0 0 1680 300" width="1680" height="300" font-family="F" font-size="44" font-weight="700"><line x1="90" x2="1590" y1="130" y2="130" stroke="#0c1d3a" stroke-width="4"/>'
    o+=f'<g data-s=0><circle cx="{X(c)}" cy="130" r="14" fill="{K}"/><text x="{X(c)}" y="205" text-anchor="middle">{lc}</text></g>'
    o+=f'<g data-s=1><line x1="{X(a)}" x2="{X(b)}" y1="130" y2="130" stroke="{G}" stroke-width="16"/><text x="{X(c)}" y="85" text-anchor="middle" fill="{G}">converges</text></g><g data-s=2 fill="{R}"><text x="{X(a)-190}" y="85" text-anchor="middle">diverges</text><text x="{X(b)+190}" y="85" text-anchor="middle">diverges</text></g>'
    for x,l,full in ((a,la,left),(b,lb,right)): o+=f'<g data-s=3><circle cx="{X(x)}" cy="130" r="18" fill="{G if full else "#fff"}" stroke="{G}" stroke-width="7"/><text x="{X(x)}" y="205" text-anchor="middle">{l}</text></g>'
    return o+'</svg>'
SCENES=[
(*title("11.8","Power Series",unit=11),["In this lesson, you will meet series that contain a variable, and you will find all numbers x for which they converge."]),
(False,h2("A series with a variable")+eq(r"1+x+x^2+x^3+\cdots",0,84)+'<div style="margin-top:50px">'+cards([(1,"x = 0.5","converges","1"),(2,"x = 2","diverges","2")],180,50)+'</div>',
 ["Look at this series. It contains a variable, so it is like a polynomial that never ends.","Put in x equals one half. You get a geometric series that converges.","Put in x equals two. Now it diverges. So the big question is: for which x does the series converge?"]),
(False,h2("Power series")+eq(r"\sum_{n=0}^{\infty}c_n(x-a)^n",0,88)+say(1,"c₀, c₁, c₂, … are the coefficients, a is the centre",50,60),
 ["This is the general form. We call it a power series.","The numbers c are the coefficients. The number a is the centre. At the centre, the series always converges, because every other term is zero."]),
(False,h2("Around the centre")+line(-2.2,2.2,0,"a − R","a + R","a",True,False)+say(3,"At the two ends, anything can happen",50,20),
 ["Here is the picture. Start at the centre, a.","Around the centre, there is an interval where the series converges. Its half width is called R, the radius of convergence.","Outside this interval, the series diverges.","And at the two ends, anything can happen. You have to test them one by one."]),
(False,h2("Step 1: the Ratio Test")+eq(r"\sum_{n=1}^{\infty}\frac{(x-2)^n}{n\,3^n}",0,64)+eq(r"\left|\frac{(x-2)^{n+1}}{(n+1)3^{n+1}}\cdot\frac{n3^n}{(x-2)^n}\right|=\frac{|x-2|}{3}\cdot\frac{n}{n+1}\;\to\;\frac{|x-2|}{3}",1,56,50),
 ["Let's do an example. There are three steps. Step one: use the ratio test.","Divide the next term by this one. Nearly everything cancels. The limit is the size of x minus two, over three."]),
(False,h2("Step 2: solve L &lt; 1")+eq(r"\frac{|x-2|}{3}<1",0,72)+eq(r"|x-2|<3",1,76,40)+good(2,"R = 3, from x = −1 to x = 5",50),
 ["Step two. The series converges if this limit is less than one.","So the distance from x to two must be less than three.","The radius is three. The interval goes from minus one to five."]),
(False,h2("Step 3: test both ends")+eq(r"x=5:\quad\sum\frac1n\;\text{ diverges}",0,68,20)+eq(r"x=-1:\quad\sum\frac{(-1)^n}{n}\;\text{ converges}",1,68,50)+eq(r"[-1,\,5)",2,92,50),
 ["Step three, and many students forget it. Put in x equals five. You get the harmonic series, and it diverges.","Put in x equals minus one. You get the alternating harmonic series, and it converges.","So minus one belongs to the interval, and five does not. This is the interval of convergence."]),
(False,h2("Two special cases")+rows([(0,"<span style='font-size:58px'>"+m(r"\displaystyle\sum\frac{x^n}{n!}")+"</span>","converges for all x: R = ∞",1),(2,"<span style='font-size:58px'>"+m(r"\displaystyle\sum n!\,x^n")+"</span>","converges only at x = 0: R = 0",3)]),
 ["There are two special cases. Look at x to the n, over n factorial.","The ratio test always gives zero. So this series converges for every x. The radius is infinite.","Now put the factorial on top.","The ratio test gives infinity for every x, except zero. So this series converges only at its centre. The radius is zero."]),
(False,h2("One more example")+eq(r"\sum_{n=0}^{\infty}\frac{x^{2n}}{9^n}",0,66)+eq(r"\frac{x^2}{9}<1\;\Rightarrow\;|x|<3",1,70,40)+eq(r"(-3,\,3)",2,84,50),
 ["One more example. Here we have x to the two n, over nine to the n.","The ratio test gives x squared over nine. This must be less than one. So x squared is less than nine, and x lies between minus three and three. The radius is three, not nine.","Now the ends. For x equals three, or minus three, every term is one. So the series diverges at both ends."]),
(True,remember(["Ratio Test, then solve L &lt; 1: this gives R","Test both ends with another test","R can be 0, a number, or infinity"]),
 ["Remember three things. Use the ratio test, and solve L less than one. This gives you the radius.","Then test both ends with another test.","And the radius can be zero, a positive number, or infinity."]),
(True,turn(r"\sum_{n=1}^{\infty}\frac{x^n}{n^2}",["What is the radius R?","Which ends belong to the interval?"]),
 ["Your turn. X to the n, over n squared.","What is the radius?",("And which ends belong to the interval? Try it, and then go to the practice worksheet.",1.5)]),
]
INFO={"objective":"Find the radius and the interval of convergence of a power series.","practice":"Find the radius and interval of convergence of Σ xⁿ/n².","answer":"R = 1. Both ends converge, so the interval is [−1, 1].",
"scenes":[("Title","Section number and title on navy"),("Question","1 + x + x² + ⋯ converges for x = 0.5, diverges for x = 2"),("Form","Σ cₙ(x − a)ⁿ with coefficients and centre"),("Picture","Number line: converges between a − R and a + R, diverges outside, ends open"),("Step 1","Ratio Test for Σ (x−2)ⁿ/(n·3ⁿ): L = |x−2|/3"),("Step 2","|x − 2| < 3, R = 3"),("Step 3","x = 5 diverges, x = −1 converges: [−1, 5)"),("Special cases","Σ xⁿ/n! has R = ∞, Σ n! xⁿ has R = 0"),('Second example', 'Σ x²ⁿ/9ⁿ: R = 3, interval (−3, 3)'),("Remember","Three short rules"),("Your turn","Σ xⁿ/n²")]}
