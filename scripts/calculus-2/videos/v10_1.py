from common import *
from math import sin,cos,pi
NAME="10.1 Curves Defined by Parametric Equations"; OUT="10-1-parametric-equations"
SQ=dict(w=900,h=640)
def side(svg,right): return f'<div style="display:flex;gap:50px;align-items:center"><div style="flex:none">{svg}</div><div style="flex:1">{right}</div></div>'
def arrow(p,q,c,s,xr,yr,w=900,h=640):
    "arrow head at p, pointing towards q (graph coordinates)"
    X=lambda x:70+(w-110)*(x-xr[0])/(xr[1]-xr[0]); Y=lambda y:h-50-(h-80)*(y-yr[0])/(yr[1]-yr[0])
    import math; a=math.degrees(math.atan2(Y(q[1])-Y(p[1]),X(q[0])-X(p[0])))
    return f'<polygon data-s="{s}" points="-22,-20 26,0 -22,20" fill="{c}" transform="translate({X(p[0]):.1f},{Y(p[1]):.1f}) rotate({a:.1f})"/>'
def curve(f,a,b,n=200): return [f(a+(b-a)*i/n) for i in range(n+1)]
def g(xr,yr,items,arrows=(),w=900,h=640,**k): return plot(xr,yr,items,w=w,h=h,**k).replace('</svg>',"".join(arrow(p,q,c,s,xr,yr,w,h) for p,q,c,s in arrows)+'</svg>')
def car():
    f=lambda t:(t*t-4,t**3-4*t); c=curve(f,-2.45,2.45); xr,yr=(-5.2,3.2),(-5.2,5.2)
    return h2("One curve, two formulas",20)+side(g(xr,yr,[("line",c,B,0),("dots",[f(-1),f(1.2),f(2.3)],O,1)],[(f(1.5),f(1.6),O,1),(f(-1.6),f(-1.5),O,1)]),eq(r"y=f(x)\;?",0,64)+bad(0,"One x, several y",10)+eq(r"x=f(t)",1,70,50)+eq(r"y=g(t)",1,70,16)+say(1,"t is the parameter"))
def para():
    f=lambda t:(3-t*t,2*t); xr,yr=(-2.5,4.2),(-5,5); P=[f(t) for t in(-2,-1,0,1,2)]
    it=[("line",curve(f,-2,2),B,2),("dots",P[:1],O,1)]+[("dots",P[1:],O,1)]+[("text",(p[0]+(.18 if t>-2 else -1.35),p[1]-(.75 if t<0 else -.35 if t>0 else -.45),f"t = {t}".replace("-","−")),K,1) for t,p in zip((-2,-1,0,1,2),P)]
    T=lambda a:"".join(f'<td style="padding:9px 24px;text-align:center;border:2px solid #c9d8ef">{x}</td>' for x in a)
    tab='<table style="border-collapse:collapse;font-size:44px;margin:34px auto 0;background:#fff" data-s=1>'+"".join(f"<tr>{T(r)}</tr>" for r in(("<b>t</b>","<b>x</b>","<b>y</b>"),("−2","−1","−4"),("−1","2","−2"),("0","3","0"),("1","2","2"),("2","−1","4")))+'</table>'
    return h2("Example 1: make a table",20)+side(g(xr,yr,it,[(f(-1.5),f(-1.45),B,2),(f(1.45),f(1.5),B,2)]),eq(r"x=3-t^2,\quad y=2t",0,58)+tab)
def ell(cw):
    f=(lambda t:(3*cos(t),-2*sin(t))) if cw else (lambda t:(3*cos(t),2*sin(t))); xr,yr=(-4,4),(-2.85,2.85); c=O if cw else B
    it=[("line",curve(f,0,2*pi),c,0 if cw else 2),("dots",[(3,0)],G,1),("text",(2.02,.25,"start"),G,1)]
    return g(xr,yr,it,[(f(t),f(t+.03),c,2) for t in(.9,2.6,4.2)])
def roll():
    f=lambda t:(t-sin(t),1-cos(t)); xr,yr=(-1.3,8.2),(-.3,2.3); t=2.2; W,H=1680,510
    k=(W-110)/(xr[1]-xr[0]); X=lambda x:70+(W-110)*(x-xr[0])/(xr[1]-xr[0]); Y=lambda y:H-50-(H-80)*(y-yr[0])/(yr[1]-yr[0]); ky=(H-80)/(yr[1]-yr[0])
    ring=lambda c:[(c+cos(a*pi/40),1+sin(a*pi/40)) for a in range(81)]
    return h2("A rolling wheel: the cycloid",14)+plot(xr,yr,[("line",ring(0),"#8fa5c6",0),("dots",[(0,0)],O,0),("line",ring(t),"#53657f",1),("line",[(t,1),f(t)],"#53657f",1),("dots",[(t,1),f(t)],O,1),("line",curve(f,0,2*pi),B,2),("dots",[(2*pi,0)],O,2)],w=W,h=H)+eq(r"x=r(\theta-\sin\theta)\qquad y=r(1-\cos\theta)",3,62,0)
SCENES=[
(*title("10.1","Curves Defined by Parametric Equations",unit=10),["In this lesson, you will learn to describe a curve with two formulas and a clock. You will also turn them back into an equation in x and y."]),
(False,car(),["Look at this path. It turns back, and it crosses itself. For one value of x there are several values of y. So no single function can describe it.","Instead, we say where the point is at each time t. One formula gives x, and another formula gives y. These are parametric equations, and t is called the parameter."]),
(False,para(),["Let's draw one. X is three minus t squared, and y is two t.","Choose some values of t, and work out x and y. Each row of the table gives one point. T is not on an axis. It is only a label.","Now join the points in the order of t. The arrows show the direction in which t increases. Here the point moves up."]),
(False,h2("Eliminate the parameter")+eq(r"x=3-t^2,\qquad y=2t",0,66)+eq(r"y=2t\;\Rightarrow\;t=\frac y2",1,66,36)+eq(r"x=3-\left(\frac y2\right)^2=3-\frac{y^2}{4}",2,72,36)+good(3,"A parabola that opens left, from y = −4 to y = 4"),
 ["Which curve is it? Let's remove t.","The second equation is easier. T is y over two.","Put this into the first equation. X is three minus y squared over four.","That is a parabola that opens to the left. But t stops at two, so we have only the part from y equals negative four to y equals four."]),
(False,h2("Example 2: use an identity",16)+side(ell(False),eq(r"x=3\cos t,\;\; y=2\sin t",0,54)+say(0,"0 ≤ t ≤ 2π",46,14)+eq(r"\frac{x^2}{9}+\frac{y^2}{4}=1",1,72,44)+good(2,"An ellipse, anticlockwise")),
 ["Next, x is three cosine t, and y is two sine t.","Here we use an identity. Cosine squared plus sine squared is one. So x squared over nine, plus y squared over four, equals one. The start is at three, zero.","This is an ellipse. As t grows, the point first goes up, so it moves anticlockwise, once around."]),
(False,h2("Same road, different trip",16)+side(ell(True),eq(r"x=3\cos 2t,\;\; y=-2\sin 2t",0,50)+say(0,"0 ≤ t ≤ 2π",46,14)+eq(r"\frac{x^2}{9}+\frac{y^2}{4}=1",1,66,40)+bad(2,"Clockwise, and twice around")),
 ["Now change the equations a little.","The identity gives the same ellipse, with the same starting point.","But this time the point goes down first. It moves clockwise, and it goes around twice. So parametric equations also tell you how the point travels."]),
(False,h2("Be careful")+eq(r"x=e^t,\qquad y=e^{2t}+1",0,62)+eq(r"y=x^2+1",1,70,30)+f'<div data-s=1 style="text-align:center;margin-top:24px">{plot((-2.4,2.4),(-.3,5),[("fn",(lambda x:x*x+1,-1.95,1.95),"#a9bedf",1),("fn",(lambda x:x*x+1,0.03,1.95),B,2),("text",(1.25,1.3,"only x > 0"),G,2)],w=1100,h=430)}</div>',
 ["Here is a common mistake. X is e to the t, and y is e to the two t, plus one.","A student removes t, gets y equals x squared plus one, and draws the whole parabola.","But e to the t is always positive. So only the right half is traced. Always ask which values x and y can really take."]),
(False,roll(),["One famous curve comes from a rolling wheel. Put a dot of paint on the rim, at the bottom.","The wheel turns through an angle theta, and its centre moves forward. The dot goes up with the rim.","After one full turn, the dot is on the ground again. Its path is called a cycloid.","These are its equations. R is the radius, and theta is the parameter."]),
(True,remember(["Parametric equations give x and y separately, from t","Remove t by substitution, or with sin² t + cos² t = 1","Check the start, the direction, and which part is traced"]),
 ["Remember three things. Parametric equations give x and y separately, from t.","To remove t, substitute, or use an identity.","Then check the start, the direction, and which part of the curve is traced."]),
(True,turn(r"x=4\sin t,\qquad y=4\cos t,\qquad 0\le t\le\pi",["What is the equation in x and y?","Where does the point start, and which way does it go?"],66),
 ["Now it is your turn. X is four sine t, and y is four cosine t, for t from zero to pi.","First: what is the equation in x and y?",("Second: where does the point start, and which way does it go? Try it, and then go to the practice worksheet.",1.5)]),
]
INFO={"objective":"Draw a parametric curve with its direction, and eliminate the parameter.","practice":"x = 4 sin t, y = 4 cos t, 0 ≤ t ≤ π. What is the equation in x and y? Where does the point start, and which way does it go?","answer":"x² + y² = 16. It starts at (0, 4) and goes clockwise through (4, 0) to (0, −4): the right half of the circle.",
"scenes":[("Title","Section number and title on navy, with the logo"),("Two formulas","Graph: a path that crosses itself, with moving points. y = f(x) fails; x = f(t), y = g(t)"),("Example 1: table","x = 3 − t², y = 2t. Table for t = −2 to 2, points on the graph, then the curve with arrows"),("Eliminate the parameter","t = y/2, so x = 3 − y²/4. A parabola that opens left, from y = −4 to y = 4"),("Example 2: identity","x = 3 cos t, y = 2 sin t. Graph of the ellipse x²/9 + y²/4 = 1, anticlockwise from (3, 0)"),("Same road, different trip","x = 3 cos 2t, y = −2 sin 2t. The same ellipse, clockwise, twice around"),("Common mistake","x = e^t, y = e^(2t) + 1. Graph: only the right half of y = x² + 1 is traced"),("Cycloid","Graph: a wheel rolls and a dot on the rim draws an arch. x = r(θ − sin θ), y = r(1 − cos θ)"),("Remember","Three short rules on navy"),("Your turn","x = 4 sin t, y = 4 cos t, 0 ≤ t ≤ π. Equation in x and y? Start and direction?")]}
