from common import *
NAME="11.2 Series"; OUT="11-2-series"
def wall():
    o='<svg viewBox="0 0 1680 330" width="1680" height="330" font-family="F" font-size="36" font-weight="700"><rect x="1590" y="40" width="40" height="230" fill="#0c1d3a"/><text x="1610" y="315" text-anchor="middle">wall</text>'; x=90; w=1500
    for i,(t,c) in enumerate([("½",B),("¼",G),("⅛",O),("",B),("",G),("",O)]):
        w/=2; o+=f'<g data-s="{min(i,3)}"><rect x="{x:.0f}" y="110" width="{w:.0f}" height="100" fill="{c}" fill-opacity=".85" stroke="#fff" stroke-width="3"/>'+(f'<text x="{x+w/2:.0f}" y="175" fill="#fff" text-anchor="middle" font-size="46">{t}</text>' if t else '')+'</g>'; x+=w
    return o+'</svg>'
SCENES=[
(*title("11.2","Series",unit=11),["In this lesson, you will learn how we can add infinitely many numbers, and when such a sum exists."]),
(False,h2("Can you add numbers for ever?")+wall()+eq(r"\frac12+\frac14+\frac18+\cdots=1",3,76,20),
 ["Walk half of the way to a wall.","Then walk half of what is left: a quarter.","Then an eighth.","And so on. You never stop adding, but you never pass the wall. So it makes sense to say that the sum is one."]),
(False,h2("The sum is a limit")+eq(r"s_n=a_1+a_2+\cdots+a_n",0,76,20)+eq(r"\sum_{n=1}^{\infty}a_n=\lim_{n\to\infty}s_n",1,84,50)+say(2,"No limit: the series diverges",50,50),
 ["Here is the exact meaning. First add only n terms. This is called a partial sum.","Now let n grow. If the partial sums have a limit, this limit is the sum of the series.","If they have no limit, the series diverges, and it has no sum."]),
(False,h2("Geometric series")+eq(r"a+ar+ar^2+ar^3+\cdots",0,76)+eq(r"=\frac{a}{1-r}\qquad\text{if }|r|<1",1,90,50),
 ["The most important example is the geometric series. Every term is r times the term before.","If the ratio r lies between minus one and one, the sum is the first term, over one minus the ratio. For every other ratio, the series diverges."]),
(False,h2("Example 1")+eq(r"\sum_{n=1}^{\infty}\frac{3^{n+1}}{5^n}=\frac95+\frac{27}{25}+\cdots",0,64)+eq(r"a=\frac95\qquad r=\frac35",1,66,40)+eq(r"\frac{9/5}{1-3/5}=\frac92",2,72,40),
 ["Let's find this sum. Do not guess a and r from the formula. Write down the first terms. For n equals one, we get nine fifths.","The next term is three fifths of it. So a is nine fifths, and r is three fifths.","Now use the formula. Nine fifths, over two fifths, is nine over two."]),
(False,h2("Do the terms go to 0?")+eq(r"\sum_{n=1}^{\infty}\frac{n^2}{3n^2+4}\qquad a_n\to\frac13",0,70)+bad(1,"Terms do not go to 0: the series diverges",70)+say(2,"Test for Divergence",46,30),
 ["Here is a quick test that you should always do first. Look at the terms. In this series, they go to one third.","If you add about one third again and again, the sum grows without limit. So the series diverges.","This is called the Test for Divergence."]),
(False,h2("The famous trap",10)+plot((0,62),(0,5.4),[("dots",[(n,1/n) for n in range(1,61,2)],B,0),("dots",[(n,sum(1/k for k in range(1,n+1))) for n in range(1,61,2)],O,1),("text",(24,.45,"terms 1/n go to 0"),B,0),("text",(24,3.1,"partial sums keep growing"),O,1)],h=520,ticks=(20,40,60),yt=(2,4))+bad(2,"1 + 1/2 + 1/3 + 1/4 + ⋯ diverges",6),
 [("But be careful with the other direction. In the harmonic series, the terms one over n go to zero. Does the series converge?",3),"Look at the partial sums. They grow slowly, but they never stop growing.","The harmonic series diverges. So terms that go to zero prove nothing."]),
(False,h2("Example 2: nearly everything cancels")+eq(r"\sum_{n=1}^{\infty}\left(\frac1n-\frac1{n+1}\right)",0,60)+eq(r"s_n=1-\frac12+\frac12-\frac13+\cdots-\frac1{n+1}",1,60,40)+eq(r"s_n=1-\frac1{n+1}\;\to\;1",2,70,40),
 ["One more type. Each term here is a difference.","Write out the partial sum. Minus a half, plus a half. Minus a third, plus a third. Nearly everything cancels.","Only one, minus one over n plus one, is left. The limit is one, so the sum is one. This is a telescoping series."]),
(False,h2("Example 3: a decimal as a fraction")+eq(r"0.272727\ldots=\frac{27}{100}+\frac{27}{100^2}+\cdots",0,62,10)+eq(r"=\frac{27/100}{1-1/100}=\frac{27}{99}=\frac{3}{11}",1,70,60),
 ["And here is a nice use. Take the decimal zero point two seven, two seven, two seven, for ever. It is a geometric series. The first term is twenty seven hundredths, and the ratio is one hundredth.","So use the formula. You get twenty seven over ninety nine, and this is three elevenths. Every repeating decimal is a fraction."]),
(True,remember(["The sum is the limit of the partial sums","Geometric: first term over (1 − ratio), if |r| &lt; 1","Terms not to 0: it diverges. Terms to 0: you don't know yet"]),
 ["Remember three things. The sum of a series is the limit of its partial sums.","A geometric series has the sum: first term, over one minus the ratio.","If the terms do not go to zero, the series diverges. If they do, you do not know yet."]),
(True,turn(r"6-4+\frac83-\frac{16}{9}+\cdots",["What is the ratio?","What is the sum?"]),
 ["Your turn. Six, minus four, plus eight thirds, and so on.","What is the ratio?",("And what is the sum? Try it, and then go to the practice worksheet.",1.5)]),
]
INFO={"objective":"Say what the sum of a series is, and find it for geometric and telescoping series.","practice":"What is the ratio and the sum of 6 − 4 + 8/3 − 16/9 + ⋯?","answer":"The ratio is −2/3. The sum is 6/(1 + 2/3) = 18/5.",
"scenes":[("Title","Section number and title on navy"),("Question","Picture: 1/2, 1/4, 1/8 … of the way to a wall. The sum is 1"),("Meaning","Partial sum sₙ; the sum is the limit of sₙ"),("Geometric series","a + ar + ar² + ⋯ = a/(1 − r) if |r| < 1"),("Example 1","Σ 3^(n+1)/5ⁿ: a = 9/5, r = 3/5, sum 9/2"),("Test for Divergence","Σ n²/(3n² + 4): terms go to 1/3, diverges"),("Common mistake","Graph: 1/n goes to 0, but the partial sums keep growing"),("Example 2","Telescoping: Σ (1/n − 1/(n+1)) = 1"),('Example 3', '0.272727… = 27/99 = 3/11'),("Remember","Three short rules"),("Your turn","6 − 4 + 8/3 − 16/9 + ⋯")]}
