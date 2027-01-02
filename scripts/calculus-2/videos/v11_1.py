from common import *
import math
NAME="11.1 Sequences"; OUT="11-1-sequences"
a=lambda n:(2*n+1)/(n+3)
SCENES=[
(*title("11.1","Sequences",unit=11),["In this lesson, you will learn what the limit of a sequence is, and three good ways to find it."]),
(False,h2("A list that never ends")+eq(r"10,\;6,\;3.6,\;2.16,\;1.296,\;\ldots",0,84,40)+good(1,"The numbers go to 0",90),
 ["Drop a ball from ten metres. After each bounce, it rises to three fifths of its last height. Ten, six, three point six, and so on.","The list never ends, but the numbers clearly go somewhere. They go to zero. We say: the sequence converges to zero."]),
(False,h2("What is a limit?",10)+plot((0,31),(0,2.5),[("h",2,G,0),("dots",[(n,a(n)) for n in range(1,31)],B,0),("fill",[(0,1.75),(31,1.75),(31,2.25),(0,2.25)],G,1),("text",(1.2,2.33,"a thin band around L = 2"),G,1)],ticks=(5,10,15,20,25,30),yt=(1,2)),
 ["Here is the picture. Each point is one term. The points settle on the line at height two. So the limit is two.","The exact idea is this. Draw a band around the line, as thin as you like. From some place on, all points lie inside the band."]),
(False,h2("Way 1: divide by the highest power")+eq(r"\lim_{n\to\infty}\frac{5n^2-1}{2n^2+n}",0,70)+eq(r"=\lim_{n\to\infty}\frac{5-\frac{1}{n^2}}{2+\frac1n}",1,70,30)+eq(r"=\frac52",2,80,30),
 ["Now let's find limits. First way: for a fraction, look at the highest power of n. Here it is n squared.","Divide the top and the bottom by n squared. The small fractions go to zero.","What is left is five over two. That is the limit."]),
(False,h2("Way 2: change to a function")+eq(r"a_n=\frac{\ln n}{\sqrt n}\;\longrightarrow\;f(x)=\frac{\ln x}{\sqrt x}",0,66)+eq(r"\lim_{x\to\infty}\frac{1/x}{1/(2\sqrt x)}=\lim_{x\to\infty}\frac{2}{\sqrt x}=0",1,66,70),
 ["Second way. Here both the top and the bottom grow. You want to use L'Hospital's Rule, but n jumps from one whole number to the next. So first change to a function of x.","Now differentiate the top and the bottom. You get two over the square root of x, and this goes to zero. So the sequence goes to zero too."]),
(False,h2("Way 3: squeeze")+eq(r"\frac2n\;\le\;\frac{3+\cos n}{n}\;\le\;\frac4n",0,84,30)+good(1,"Both sides go to 0, so the middle goes to 0",80),
 ["Third way. The cosine of n jumps up and down, but it always stays between minus one and one. So our term lies between two over n, and four over n.","Both sides go to zero. The term in the middle has no other choice: it goes to zero as well."]),
(False,h2("Be careful",10)+plot((0,21),(-1.4,1.4),[("h",1,G,1),("h",-1,G,1),("dots",[(n,(-1)**n*n/(n+1)) for n in range(1,21)],B,0)],h=520,ticks=(5,10,15,20),yt=(-1,1))+bad(2,"Two heights, no single limit: diverges",6),
 [("Look at this sequence. Its terms are never larger than one. Does it converge?",3),"The even terms go to one. The odd terms go to minus one.","The terms do not settle at one single number. So the sequence diverges. Bounded is not enough."]),
(False,h2("Bounded and monotonic")+li([(0,"It only goes up (or only down): <b>monotonic</b>"),(1,"It can never pass a fixed number: <b>bounded</b>")])+good(2,"Both together: it converges",50),
 ["But there is a theorem that helps. Suppose that a sequence only goes up.","And suppose that it can never pass a certain ceiling.","Then it must settle somewhere at or below the ceiling. A sequence that is bounded and monotonic always converges."]),
(False,h2("A sequence with a rule")+eq(r"a_1=1,\qquad a_{n+1}=\sqrt{6+a_n}",0,66,10)+eq(r"1,\;2.646,\;2.940,\;2.990,\ldots",1,62,40)+eq(r"L=\sqrt{6+L}\;\Rightarrow\;L=3",2,72,50),
 ["Here is an example. Each term is made from the term before: add six, and take the square root.","The terms go up, but they never pass three. So the sequence is bounded and monotonic, and it has a limit, L.","Now the rule must also be true for the limit. L equals the square root of six plus L. This gives three, or minus two. The terms are positive, so the limit is three."]),
(True,remember(["The terms settle at one number: the sequence converges","Divide, change to a function, or squeeze","Bounded <b>and</b> monotonic: it converges"]),
 ["Remember three things. A sequence converges if its terms settle at one number.","To find the limit, divide by the highest power, change to a function, or squeeze.","And a bounded and monotonic sequence always converges."]),
(True,turn(r"a_n=\frac{4-7n}{2n+9}",["Does it converge?","What is the limit?"]),
 ["Now it is your turn. Look at four minus seven n, over two n plus nine.","Does this sequence converge?",("And what is the limit? Try it, and then go to the practice worksheet.",1.5)]),
]
INFO={"objective":"Say what the limit of a sequence is, and find it in three ways.","practice":"Does (4 − 7n)/(2n + 9) converge? What is the limit?","answer":"It converges to −7/2: divide the top and the bottom by n.",
"scenes":[("Title","Section number and title on navy"),("Question","10, 6, 3.6, 2.16, 1.296, … goes to 0"),("Limit","Graph: points of (2n+1)/(n+3) settle on the line y = 2; then a thin band around the line"),("Way 1","(5n² − 1)/(2n² + n), divided by n², limit 5/2"),("Way 2","ln n/√n becomes f(x) = ln x/√x; L'Hospital's Rule gives 0"),("Way 3","2/n ≤ (3 + cos n)/n ≤ 4/n"),("Common mistake","Graph: (−1)ⁿ n/(n+1) jumps between heights near 1 and −1. Diverges"),("Theorem","Monotonic and bounded together mean convergent"),('Example', 'a₁ = 1, aₙ₊₁ = √(6 + aₙ): bounded, monotonic, limit 3'),("Remember","Three short rules"),("Your turn","(4 − 7n)/(2n + 9)")]}
