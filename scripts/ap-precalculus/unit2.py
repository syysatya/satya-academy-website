# AP Precalculus Unit 2 course pack. See unit1.py for the format. ck(...) lines recompute the quoted answers.
from lib import *
from math import *
import numpy as np
from scipy.optimize import brentq
G = lambda n, alt: "¶![" + alt + "](/course-img/ap-precalc/u2-" + n + ".svg)¶"
def expreg(x, y): b, a = np.polyfit(x, np.log(y), 1); return e**a, e**b
def lnreg(x, y): b, a = np.polyfit(np.log(x), y, 1); return a, b

topic("2.1 Change in Arithmetic and Geometric Sequences", "M0 M0 L0 L0 M0", r"""## AP exam focus: start from any term
You do not need the first term. From a known term $k$:
$$a_n = a_k + d(n - k) \qquad g_n = g_k \cdot r^{\,n-k}$$

:::example Two terms of a geometric sequence
$g_2 = 20$ and $g_5 = 160$. Find $g_n$.
:::solution
$r^3 = \dfrac{160}{20} = 8$, so $r = 2$ and $g_n = 20 \cdot 2^{\,n-2}$.
:::
:::

:::warning
A sequence is a function whose domain is whole numbers, so its graph is a set of **separate points**, not a joined curve.
:::
""")
Q("L",0,r"An arithmetic sequence has $a_0 = 4$ and common difference $3$. What is $a_{10}$?",r"$34$",[r"$31$",r"$37$",r"$43$"],r"$a_n = 4 + 3n$, so $a_{10} = 34$.")
Q("M",0,r"A geometric sequence has $g_2 = 12$ and $g_5 = 96$. Which gives $g_n$?",r"$12 \cdot 2^{\,n-2}$",[r"$12 \cdot 2^{\,n}$",r"$12 \cdot 8^{\,n-2}$",r"$12 + 28(n - 2)$"],r"$r^3 = \dfrac{96}{12} = 8$, so $r = 2$. Start from the known term $g_2$.")
Q("M",0,r"An arithmetic sequence has $a_3 = 10$ and $a_8 = -5$. Which gives $a_n$?",r"$10 - 3(n - 3)$",[r"$10 - 3n$",r"$10 - 15(n - 3)$",r"$-5 + 3(n - 8)$"],r"$d = \dfrac{-5 - 10}{8 - 3} = -3$.")
Q("M",0,"The table shows terms of a sequence.¶"+T("n",[0,1,2,3],"g_n",[81,54,36,24])+"¶What is $g_4$?",r"$16$",[r"$12$",r"$18$",r"$6$"],r"Each ratio is $\dfrac{2}{3}$, so $g_4 = 24 \cdot \dfrac{2}{3} = 16$.")
Q("H",0,r"An arithmetic sequence and a geometric sequence both have first term $2$ and second term $6$. How much greater is the fifth term of the geometric sequence than the fifth term of the arithmetic sequence?",r"$144$",[r"$162$",r"$36$",r"$468$"],r"Arithmetic: $2 + 4(4) = 18$. Geometric: $2 \cdot 3^4 = 162$. The difference is $144$.")
ck((2*3**4-18,144))
Q("H",0,r"The numbers $4,\ x,\ 25$ are consecutive terms of a geometric sequence with positive terms. The numbers $4,\ y,\ 25$ are consecutive terms of an arithmetic sequence. What is $y - x$?",r"$4.5$",[r"$0$",r"$10$",r"$-4.5$"],r"$x^2 = 100$, so $x = 10$. $y = \dfrac{4 + 25}{2} = 14.5$. The difference is $4.5$.")
Q("M",0,r"Which describes the graph of the sequence $a_n = 2n + 1$ for $n = 0, 1, 2, \dots$?",r"Separate points that lie on a line with slope $2$",[r"A solid line with slope $2$",r"Separate points that lie on a line with slope $1$",r"A solid curve that is concave up"],r"Inputs are whole numbers only, so the graph is discrete points on the line $y = 2x + 1$.")
Q("M",1,r"A geometric sequence is $g_n = 250(1.08)^n$. What is the least whole number $n$ for which $g_n > 1000$?",r"$19$",[r"$18$",r"$38$",r"$4$"],r"$1.08^n > 4$ gives $n > \dfrac{\ln 4}{\ln 1.08} \approx 18.013$, so $n = 19$. At $n = 18$ the term is still just under $1000$.")
ck((log(4)/log(1.08),18.013))
Q("H",1,r"Plan A pays $1500 + 120n$ dollars in month $n$. Plan B pays $1000(1.09)^n$ dollars in month $n$. In which month does Plan B first pay more than Plan A?",r"$n = 13$",[r"$n = 12$",r"$n = 5$",r"$n = 25$"],r"Compare tables. At $n = 12$: A pays $2940$ and B about $2812.66$. At $n = 13$: A pays $3060$ and B about $3065.80$.")
Q("H",0,r"For a geometric sequence, $\dfrac{g_7}{g_4} = \dfrac{27}{8}$. What is $\dfrac{g_6}{g_4}$?",r"$\dfrac{9}{4}$",[r"$\dfrac{3}{2}$",r"$\dfrac{9}{8}$",r"$\dfrac{27}{16}$"],r"$r^3 = \dfrac{27}{8}$, so $r = \dfrac{3}{2}$ and $\dfrac{g_6}{g_4} = r^2 = \dfrac{9}{4}$.")
F("Function Concepts",0,"M",r"""An arithmetic sequence $a_n$ has $a_2 = 13$ and $a_6 = 29$. A geometric sequence $g_n$ has $g_1 = 6$ and $g_4 = 48$.

**Part A**
(i) Find the common difference and write an expression for $a_n$.
(ii) Find the common ratio and write an expression for $g_n$.

**Part B**
(i) Find $a_0$ and $g_0$.
(ii) Which sequence has the greater value at $n = 5$? Show the values.

**Part C**
(i) Describe how each sequence changes from one term to the next.
(ii) Explain why $g_n > a_n$ for all large enough $n$.""",
["A(i): d = 4 and a_n = 13 + 4(n - 2) or 5 + 4n","A(ii): r = 2 and g_n = 6 * 2^(n - 1) or 3 * 2^n","B(i): a_0 = 5 and g_0 = 3","B(ii): g_5 = 96 is greater than a_5 = 25","C(i): the arithmetic sequence adds 4 each time and the geometric sequence is multiplied by 2 each time","C(ii): the geometric terms grow by larger and larger amounts (doubling) while the arithmetic terms always grow by 4"],
r"""**A** (i) $d = \dfrac{29 - 13}{4} = 4$, so $a_n = 13 + 4(n - 2) = 5 + 4n$. (ii) $r^3 = 8$, so $r = 2$ and $g_n = 6 \cdot 2^{\,n-1} = 3 \cdot 2^n$.

**B** (i) $a_0 = 5$, $g_0 = 3$. (ii) $a_5 = 25$ and $g_5 = 96$, so the geometric sequence is greater.

**C** (i) $a_n$ increases by $4$ each time; $g_n$ is multiplied by $2$ each time. (ii) Each increase in $g_n$ is twice the one before, while each increase in $a_n$ stays $4$. The geometric sequence must eventually pass the arithmetic one and stay ahead.""")

topic("2.2 Change in Linear and Exponential Functions", "M0 M0 M0 M0 M0", r"""## AP exam focus: add or multiply?
Over **equal-length** input intervals:

| Function | Outputs change by |
|---|---|
| linear $f(x) = b + mx$ | a constant **difference** |
| exponential $f(x) = ab^x$ | a constant **ratio** |

:::example From two points
An exponential function passes through $(2, 12)$ and $(5, 96)$. Find $f(x)$.
:::solution
$b^3 = 8$, so $b = 2$. Using the point $(2, 12)$: $f(x) = 12 \cdot 2^{x-2} = 3 \cdot 2^x$.
:::
:::
""")
Q("L",0,"Which type of function fits the data?¶"+T("x",[0,3,6,9],"f(x)",[5,11,17,23]),r"Linear, because equal steps in $x$ add $6$ each time",[r"Exponential, because the outputs increase",r"Linear, because equal steps in $x$ multiply by the same number",r"Exponential, because equal steps in $x$ add $6$ each time"],r"The differences are all $6$, so the function is linear.")
Q("M",0,r"The function $f(x) = ab^x$ passes through $(1, 6)$ and $(3, 54)$, with $b > 0$. What is $a$?",r"$2$",[r"$3$",r"$6$",r"$18$"],r"$b^2 = 9$, so $b = 3$. Then $3a = 6$ gives $a = 2$.")
Q("M",0,r"A linear function $L$ and an exponential function $E$ both pass through $(0, 8)$ and $(2, 2)$. What is $L(4) - E(4)$?",r"$-4.5$",[r"$4.5$",r"$-4$",r"$0$"],r"$L(4) = 8 - 3(4) = -4$. $E(4) = 2 \cdot \dfrac{2}{8} = 0.5$. The difference is $-4.5$.")
Q("M",0,r"For $f(x) = ab^x$, the output is multiplied by $16$ when $x$ increases by $4$. By what is it multiplied when $x$ increases by $1$? Assume $b > 0$.",r"$2$",[r"$4$",r"$12$",r"$\dfrac{1}{4}$"],r"$b^4 = 16$, so $b = 2$.")
Q("H",0,"Selected values of an exponential function are shown.¶"+T("x",[-1,0,1,2],"f(x)",["k",12,"m",3])+r"¶If $f$ is decreasing, what is $k + m$?",r"$30$",[r"$24$",r"$18$",r"$21$"],r"$b^2 = \dfrac{3}{12} = \dfrac{1}{4}$, so $b = \dfrac{1}{2}$. Then $k = 24$, $m = 6$ and $k + m = 30$.")
Q("H",0,r"The function $f$ satisfies $f(x + 2) = 9f(x)$ for all real $x$, and $f(0) = 4$. Which could be $f(x)$?",r"$4 \cdot 3^x$",[r"$4 \cdot 9^x$",r"$4 + 9x$",r"$4 \cdot 4.5^x$"],r"$b^2 = 9$ gives $b = 3$, and $f(0) = a = 4$.")
Q("M",0,r"A tank holds $200$ liters. Model A removes $20$ liters each hour. Model B removes $20\%$ of the remaining water each hour. Which is true after $2$ hours?",r"Model A leaves $160$ L and Model B leaves $128$ L.",[r"Model A leaves $160$ L and Model B leaves $120$ L.",r"Both models leave $160$ L.",r"Model A leaves $128$ L and Model B leaves $160$ L."],r"A: $200 - 40 = 160$. B: $200(0.8)^2 = 128$.")
Q("M",1,r"The exponential function $f(x) = ab^x$ passes through $(2, 7.5)$ and $(7, 31)$. What is $f(10)$?",r"$72.634$",[r"$45.100$",r"$128.133$",r"$41.110$"],r"$b = \left(\dfrac{31}{7.5}\right)^{1/5} \approx 1.328$ and $f(10) = 31b^3 \approx 72.634$. Keep all the digits of $b$ in the calculator.")
ck((31*(31/7.5)**.6,72.634))
Q("H",1,r"Let $f(x) = 50 + 12x$ and $g(x) = 20(1.15)^x$. For $x > 0$, at about what value of $x$ do the graphs meet?",r"$x \approx 18.755$",[r"$x \approx 275.063$",r"$x \approx 6.556$",r"$x \approx 2.500$"],r"Use intersect on the graph with $x > 0$. The value $275.063$ is the output at that point, not the input.")
ck((brentq(lambda x:50+12*x-20*1.15**x,5,40),18.755),(50+12*18.7552,275.063),tol=.002)
Q("H",0,r"Which statement about $f(x) = 6 \cdot 2^x$ and $h(x) = 6 + 2x$ is true for every real number $c$?",r"$\dfrac{f(c + 3)}{f(c)} = 8$ and $h(c + 3) - h(c) = 6$",[r"$f(c + 3) - f(c) = 8$ and $\dfrac{h(c + 3)}{h(c)} = 6$",r"$\dfrac{f(c + 3)}{f(c)} = 6$ and $h(c + 3) - h(c) = 8$",r"$\dfrac{f(c + 3)}{f(c)} = 48$ and $h(c + 3) - h(c) = 12$"],r"Exponential: ratio $2^3 = 8$. Linear: difference $2 \times 3 = 6$.")
F("Function Concepts",0,"M","Values of two functions are shown.¶"+"| $x$ | $0$ | $2$ | $4$ | $6$ |\n|---|---|---|---|---|\n| $f(x)$ | $4$ | $12$ | $36$ | $108$ |\n| $h(x)$ | $4$ | $12$ | $20$ | $28$ |"+r"""

**Part A**
(i) Decide whether $f$ is linear or exponential. Give a reason based on the table.
(ii) Decide whether $h$ is linear or exponential. Give a reason based on the table.

**Part B**
(i) Write an expression for $f(x)$.
(ii) Write an expression for $h(x)$.

**Part C**
(i) Find the value of $f(3)$.
(ii) A student says "both functions triple when $x$ goes from $0$ to $2$, so both are exponential." Explain the error.""",
["A(i): exponential, because equal steps in x multiply the output by 3 each time","A(ii): linear, because equal steps in x add 8 each time","B(i): f(x) = 4 * 3^(x/2) or 4 * (sqrt 3)^x","B(ii): h(x) = 4 + 4x","C(i): 12 sqrt(3), about 20.785","C(ii): the ratio must be the same over every equal-length interval; for h the next ratios are 20/12 and 28/20, not 3"],
r"""**A** (i) Exponential: each step of $2$ in $x$ multiplies the output by $3$. (ii) Linear: each step of $2$ in $x$ adds $8$.

**B** (i) $b^2 = 3$, so $f(x) = 4(\sqrt{3})^x = 4 \cdot 3^{x/2}$. (ii) $h(x) = 4 + 4x$.

**C** (i) $f(3) = 4 \cdot 3^{3/2} = 12\sqrt{3}$. (ii) One interval is not enough. For $h$ the next ratios are $\dfrac{20}{12}$ and $\dfrac{28}{20}$, which are not $3$. The differences are constant, so $h$ is linear.""")

topic("2.3 Exponential Functions", "M0 M0 L0 L0 M0", r"""## AP exam focus: describing an exponential graph
For $f(x) = ab^x$ with $a \ne 0$, $b > 0$, $b \ne 1$: the graph never changes direction or concavity. It has **no extrema** (unless the domain is a closed interval) and **no points of inflection**.

| | $b > 1$ | $0 < b < 1$ |
|---|---|---|
| $a > 0$ | increasing, concave up | decreasing, concave up |
| $a < 0$ | decreasing, concave down | increasing, concave down |

:::example End behavior with a shift
For $g(x) = 5 - 2(0.3)^x$, find both end limits.
:::solution
$0.3^x \to 0$ as $x \to \infty$, so $\lim\limits_{x \to \infty} g(x) = 5$. As $x \to -\infty$, $0.3^x \to \infty$, so $\lim\limits_{x \to -\infty} g(x) = -\infty$.
:::
:::
""")
Q("L",0,r"What is the $y$-intercept of $f(x) = 7(0.5)^x$?",r"$(0, 7)$",[r"$(0, 3.5)$",r"$(0, 0.5)$",r"$(0, 0)$"],r"$f(0) = 7 \cdot 1 = 7$.")
Q("M",0,"The graph of $f(x) = ab^x$ is shown."+G("exp","Graph of f")+r"What are $a$ and $b$?",r"$a = 3,\ b = 2$",[r"$a = 2,\ b = 3$",r"$a = 3,\ b = 6$",r"$a = 6,\ b = 2$"],r"$f(0) = 3 = a$ and $f(1) = 6$, so $b = \dfrac{6}{3} = 2$.")
Q("M",0,r"Which describes $g(x) = -4(0.6)^x$?",r"Increasing and concave down",[r"Decreasing and concave down",r"Increasing and concave up",r"Decreasing and concave up"],r"$4(0.6)^x$ is decreasing and concave up. The negative sign reflects it over the $x$-axis.")
Q("M",0,r"What is $\displaystyle\lim_{x \to \infty}\left(8 - 5(0.9)^x\right)$?",r"$8$",[r"$3$",r"$-\infty$",r"$\infty$"],r"$(0.9)^x \to 0$, so the expression approaches $8$.")
Q("H",0,r"The function $g(x) = f(x) + k$ is an additive transformation of an exponential function $f$. Values of $g$ are $g(0) = 7$, $g(1) = 11$, $g(2) = 23$. What is $k$?",r"$5$",[r"$3$",r"$2$",r"$7$"],r"The differences $4$ and $12$ have ratio $3$, so $b = 3$. Then $a(3 - 1) = 4$ gives $a = 2$, and $k = 7 - 2 = 5$.")
Q("H",0,r"Which statement is true for $f(x) = ab^x$ with $a < 0$ and $b > 1$?",r"$\displaystyle\lim_{x \to -\infty} f(x) = 0$ and $\displaystyle\lim_{x \to \infty} f(x) = -\infty$",[r"$\displaystyle\lim_{x \to -\infty} f(x) = -\infty$ and $\displaystyle\lim_{x \to \infty} f(x) = 0$",r"$\displaystyle\lim_{x \to -\infty} f(x) = 0$ and $\displaystyle\lim_{x \to \infty} f(x) = \infty$",r"$\displaystyle\lim_{x \to -\infty} f(x) = \infty$ and $\displaystyle\lim_{x \to \infty} f(x) = -\infty$"],r"$b^x \to 0$ on the left and grows without bound on the right. The negative $a$ makes the right side go to $-\infty$.")
Q("M",0,r"How many points of inflection does the graph of $f(x) = 3(1.7)^x - 10$ have?",r"$0$",[r"$1$",r"$2$",r"Infinitely many"],r"The graph is concave up everywhere, so its concavity never changes.")
Q("M",1,r"Let $f(x) = 12(0.85)^x$. For what value of $x$ is $f(x) = 5$?",r"$5.387$",[r"$2.564$",r"$0.417$",r"$8.250$"],r"Graph $f$ with $y = 5$ and use intersect: $x \approx 5.387$.")
ck((log(5/12)/log(.85),5.387))
Q("H",1,r"Let $h(x) = 2^x - 5x$. What is the minimum value of $h$?",r"$-7.040$",[r"$2.851$",r"$-7.000$",r"$0.235$"],r"The graph has its lowest point at about $(2.851, -7.040)$. The minimum **value** is the output.")
x0=log(5/log(2),2); ck((x0,2.851),(2**x0-5*x0,-7.040))
Q("H",0,r"The function $f(x) = 4 \cdot 3^x$ is restricted to $-1 \le x \le 2$. What is its range?",r"$\left[\dfrac{4}{3}, 36\right]$",[r"$[-12, 24]$",r"$(0, \infty)$",r"$[4, 36]$"],r"$f$ is increasing, so the endpoints give the extremes: $f(-1) = \dfrac{4}{3}$ and $f(2) = 36$.")
F("Function Concepts",0,"H",r"""Let $f(x) = 2 \cdot 3^x$ and $g(x) = 10 - f(x)$.

**Part A**
(i) Is $f$ increasing or decreasing? Is its graph concave up or concave down?
(ii) Find $\displaystyle\lim_{x \to -\infty} f(x)$ and $\displaystyle\lim_{x \to \infty} f(x)$.

**Part B**
(i) Write the equation of the horizontal asymptote of the graph of $g$.
(ii) Describe $g$: is it increasing or decreasing, and concave up or concave down?

**Part C** Selected values of another function are $h(0) = 9$, $h(1) = 12$, $h(2) = 18$ and $h(3) = 30$.
(i) Show that $h$ is not of the form $ab^x$.
(ii) $h(x)$ can be written as $f_1(x) + k$, where $f_1$ is exponential. Find $k$.""",
["A(i): increasing and concave up","A(ii): 0 and infinity","B(i): y = 10","B(ii): decreasing and concave down","C(i): the ratios 12/9, 18/12 and 30/18 are not equal","C(ii): k = 6 (h(x) = 3 * 2^x + 6)"],
r"""**A** (i) Increasing and concave up. (ii) $0$ and $\infty$.

**B** (i) $y = 10$. (ii) $g$ is a reflection of $f$ over the $x$-axis, moved up $10$. It is decreasing and concave down.

**C** (i) $\dfrac{12}{9} = \dfrac{4}{3}$ but $\dfrac{18}{12} = \dfrac{3}{2}$, so the ratios are not constant. (ii) The differences $3, 6, 12$ double, so $b = 2$. $a(2 - 1) = 3$ gives $a = 3$, and $k = 9 - 3 = 6$.""")

topic("2.4 Exponential Function Manipulation", "L0 M0 M0 M0 M0", r"""## AP exam focus: every rule is a transformation
- $b^{x+k} = b^k \cdot b^x$: a horizontal shift is the same as a **vertical dilation**.
- $b^{cx} = (b^c)^x$: a horizontal dilation is the same as a **change of base**.
- $b^{-x} = \left(\dfrac{1}{b}\right)^x$: a reflection over the $y$-axis turns growth into decay.
- $b^{1/k} = \sqrt[k]{b}$

:::example Writing in the form $ab^x$
Write $5 \cdot 2^{3x-1}$ in the form $ab^x$.
:::solution
$5 \cdot 2^{-1} \cdot (2^3)^x = \dfrac{5}{2} \cdot 8^x$.
:::
:::
""")
Q("L",0,r"Which is equivalent to $5^{2x}$?",r"$25^x$",[r"$10^x$",r"$2 \cdot 5^x$",r"$25 \cdot 5^x$"],r"$5^{2x} = (5^2)^x = 25^x$.")
Q("M",0,r"Written in the form $ab^x$, what is $4 \cdot 3^{2x+1}$?",r"$12 \cdot 9^x$",[r"$12 \cdot 6^x$",r"$4 \cdot 27^x$",r"$36 \cdot 3^x$"],r"$4 \cdot 3 \cdot (3^2)^x = 12 \cdot 9^x$.")
Q("M",0,r"The graph of $g(x) = 2^{x+4}$ is a horizontal translation of the graph of $f(x) = 2^x$. It is also a vertical dilation of the graph of $f$ by what factor?",r"$16$",[r"$4$",r"$8$",r"$\dfrac{1}{16}$"],r"$2^{x+4} = 2^4 \cdot 2^x = 16f(x)$.")
Q("M",0,r"Which is equivalent to $\left(\dfrac{1}{8}\right)^{x/3}$?",r"$2^{-x}$",[r"$2^{x}$",r"$8^{-x}$",r"$2^{-3x}$"],r"$\dfrac{1}{8} = 2^{-3}$, so the expression is $2^{-3 \cdot x/3} = 2^{-x}$.")
Q("H",0,r"If $27^{x} = 9^{x+2}$, what is $x$?",r"$4$",[r"$2$",r"$\dfrac{4}{5}$",r"$-4$"],r"$3^{3x} = 3^{2x+4}$, so $x = 4$.")
Q("H",0,r"The function $f(x) = 6 \cdot 4^{x/2} \cdot 2^{x-1}$ can be written as $ab^x$. What are $a$ and $b$?",r"$a = 3,\ b = 4$",[r"$a = 3,\ b = 8$",r"$a = 6,\ b = 4$",r"$a = 12,\ b = 2$"],r"$4^{x/2} = 2^x$. So $f(x) = 6 \cdot 2^x \cdot 2^x \cdot \dfrac{1}{2} = 3 \cdot 4^x$.")
Q("M",0,r"What is the exact value of $16^{-3/4}$?",r"$\dfrac{1}{8}$",[r"$-8$",r"$-12$",r"$\dfrac{1}{64}$"],r"$16^{1/4} = 2$, so $16^{-3/4} = 2^{-3} = \dfrac{1}{8}$.")
Q("M",1,r"The function $f(x) = 40 \cdot 2^{x/5.3}$ is written as $40b^x$. What is $b$?",r"$1.140$",[r"$0.377$",r"$10.600$",r"$1.189$"],r"$b = 2^{1/5.3} \approx 1.140$.")
ck((2**(1/5.3),1.140))
Q("H",1,r"The function $f(x) = 100e^{-0.12x}$ decreases by what percent each time $x$ increases by $1$?",r"About $11.308\%$",[r"About $12.000\%$",r"About $88.692\%$",r"About $1.128\%$"],r"$e^{-0.12} \approx 0.88692$, so each step keeps $88.692\%$ and loses $11.308\%$.")
ck((100*(1-exp(-.12)),11.308))
Q("H",0,r"Which functions have the same graph as $y = 9^{-x}$?¶I. $y = \left(\dfrac{1}{3}\right)^{2x}$¶II. $y = \dfrac{1}{9^x}$¶III. $y = -9^x$",r"I and II only",[r"I only",r"II and III only",r"I, II and III"],r"I: $(3^{-1})^{2x} = 9^{-x}$. II is the definition of a negative exponent. III is a reflection over the $x$-axis, which is different.")
F("Symbolic Manipulations",0,"M",r"""**Part A** Let $f(x) = 3 \cdot 2^{2x+3}$.
(i) Write $f(x)$ in the form $ab^x$.
(ii) The graph of $f$ is a vertical dilation of the graph of $y = 4^x$. State the factor.

**Part B**
(i) Solve $8^{x-1} = 4^{x+2}$.
(ii) Rewrite $\dfrac{(5^x)^3}{5^{x-2}}$ as a single power of $5$.

**Part C** Let $g(x) = 6\left(\dfrac{1}{2}\right)^x$.
(i) Write $g(x)$ with a base greater than $1$.
(ii) Explain what this new form shows about the graphs of $g$ and $y = 6 \cdot 2^x$.""",
["A(i): 24 * 4^x","A(ii): 24","B(i): x = 7","B(ii): 5^(2x + 2)","C(i): 6 * 2^(-x)","C(ii): the graphs are reflections of each other over the y-axis"],
r"""**A** (i) $3 \cdot 2^3 \cdot (2^2)^x = 24 \cdot 4^x$. (ii) $24$.

**B** (i) $2^{3x-3} = 2^{2x+4}$, so $x = 7$. (ii) $5^{3x - (x - 2)} = 5^{2x+2}$.

**C** (i) $g(x) = 6 \cdot 2^{-x}$. (ii) $x$ has been replaced with $-x$, so the graph of $g$ is the reflection of $y = 6 \cdot 2^x$ over the $y$-axis.""")

topic("2.5 Exponential Function Context and Data Modeling", "L0 L0 M0 M0 M0", r"""## AP exam focus: changing the time unit
If a quantity is multiplied by $b$ every $k$ units of time, then
$$f(t) = a \cdot b^{\,t/k}$$

:::example Per day or per week
A culture grows $4\%$ per day. By what percent does it grow per week?
:::solution
$1.04^7 \approx 1.316$, so it grows by about $31.6\%$ per week, not $28\%$.
:::
:::

:::tip Calculator skill
Enter the data in lists and use **exponential regression** for $y = ab^x$. Store the equation, so that later parts use the unrounded values.
:::
""")
Q("L",0,r"A car worth $24{,}000$ dollars loses $15\%$ of its value each year. Which gives its value after $t$ years?",r"$24000(0.85)^t$",[r"$24000(0.15)^t$",r"$24000(1.15)^t$",r"$24000 - 0.15t$"],r"Losing $15\%$ leaves $85\%$, so the growth factor is $0.85$.")
Q("M",0,r"A population doubles every $6$ hours. It starts at $50$. Which gives the population after $t$ hours?",r"$50 \cdot 2^{t/6}$",[r"$50 \cdot 2^{6t}$",r"$50 \cdot 6^{t/2}$",r"$50 \cdot 2^t$"],r"There are $\dfrac{t}{6}$ doublings in $t$ hours.")
Q("M",0,r"The model $V(t) = 80(1.5)^{t/3}$ gives a quantity after $t$ days. Which is the best interpretation of $1.5$?",r"The quantity is multiplied by $1.5$ every $3$ days.",[r"The quantity is multiplied by $1.5$ every day.",r"The quantity increases by $1.5$ every $3$ days.",r"The quantity increases by $150\%$ every $3$ days."],r"When $t$ increases by $3$, the exponent increases by $1$. This is a $50\%$ increase.")
Q("H",0,r"A substance has a half-life of $8$ days. What fraction of it remains after $12$ days?",r"$\dfrac{\sqrt{2}}{4}$",[r"$\dfrac{1}{4}$",r"$\dfrac{3}{8}$",r"$\dfrac{\sqrt{2}}{2}$"],r"$\left(\dfrac{1}{2}\right)^{12/8} = 2^{-3/2} = \dfrac{1}{2\sqrt{2}} = \dfrac{\sqrt{2}}{4}$.")
ck((2**-1.5,sqrt(2)/4))
Q("H",0,r"$P(t) = 300(1.21)^t$ gives a population after $t$ years. Which form shows the growth factor for each **half-year**?",r"$300(1.1)^{2t}$",[r"$300(1.105)^{2t}$",r"$300(1.4641)^{t/2}$",r"$300(1.1)^{t/2}$"],r"$1.21^t = (1.21^{1/2})^{2t} = 1.1^{2t}$. In $t$ years there are $2t$ half-years. $300(1.4641)^{t/2}$ is also equivalent, but it shows the factor for two years.")
Q("M",0,r"Coffee cools in a $20°$C room. Its temperature is $T(t) = 20 + 65(0.94)^t$ after $t$ minutes. What does $65$ represent?",r"How many degrees hotter than the room the coffee was at $t = 0$",[r"The temperature of the coffee at $t = 0$",r"The temperature the coffee approaches",r"The number of degrees lost each minute"],r"$T(0) = 85$, which is $65$ degrees above the room temperature of $20$.")
X,Y=[0,1,2,3,4,5],[12.0,15.1,18.6,23.4,29.0,36.2]; A,B=expreg(X,Y); 
Q("M",1,"Exponential regression is used on the data.¶"+T("x",X,"y",Y)+r"¶What does the model $y = ab^x$ predict at $x = 7$?",r"About $%.3f$"%(A*B**7),[r"About $50.600$",r"About $45.127$",r"About $43.400$"],r"The regression is about $y = %.3f(%.3f)^x$. At $x = 7$ it gives about $%.3f$."%(A,B,A*B**7))
Q("M",1,r"$5000$ dollars is invested at $4.2\%$ per year, compounded continuously, so $A(t) = 5000e^{0.042t}$. After how many years is the balance $8000$ dollars?",r"$11.191$",[r"$14.286$",r"$26.647$",r"$1.600$"],r"Use intersect with $y = 8000$, or $t = \dfrac{\ln 1.6}{0.042} \approx 11.191$.")
ck((log(1.6)/.042,11.191))
Q("H",1,r"A drug decreases by $18\%$ each hour. What is its half-life, in hours?",r"$3.493$",[r"$2.778$",r"$4.188$",r"$0.404$"],r"$0.82^t = 0.5$ gives $t = \dfrac{\ln 0.5}{\ln 0.82} \approx 3.493$.")
ck((log(.5)/log(.82),3.493),(.5/.18,2.778),(log(.5)/log(.18),.404),tol=.001)
Q("H",0,r"Sales are $f(0) = 40$ and $f(4) = 90$ thousand units, where $t$ is in months, and grow exponentially. What are the sales at $t = 2$, in thousands?",r"$60$",[r"$65$",r"$45$",r"$62.5$"],r"$b^4 = \dfrac{9}{4}$, so $b^2 = \dfrac{3}{2}$ and $f(2) = 40 \cdot \dfrac{3}{2} = 60$. ($65$ would be right for a linear model.)")
F("Modeling a Non-Periodic Context",1,"H",r"""A lake is stocked with fish. There are $320$ fish at time $t = 0$ years and $500$ fish at time $t = 2$ years. The number of fish is modeled by $N(t) = ab^t$.

**Part A**
(i) Write two equations that can be used to find $a$ and $b$.
(ii) Find $a$ and $b$.

**Part B**
(i) Find the average rate of change of $N$ from $t = 0$ to $t = 2$, with units.
(ii) Interpret your answer to (i) in context.

**Part C**
(i) Use the average rate of change from part B to estimate $N(5)$, starting from $N(2)$. Is the estimate greater than or less than $N(5)$ given by the model? Show both values.
(ii) Explain, using the shape of the graph of $N$, why this happens for all $t > 2$.""",
["A(i): 320 = a b^0 and 500 = a b^2","A(ii): a = 320 and b = 1.25","B(i): 90 fish per year, with units","B(ii): from year 0 to year 2 the number of fish increased by 90 per year on average","C(i): estimate 770 is less than N(5), about 976.563","C(ii): N is concave up, so its rate of change keeps increasing and the graph lies above the secant line for t > 2"],
r"""**A** (i) $320 = ab^0$ and $500 = ab^2$. (ii) $a = 320$; $b^2 = 1.5625$, so $b = 1.25$.

**B** (i) $\dfrac{500 - 320}{2} = 90$ fish per year. (ii) From year $0$ to year $2$, the number of fish increased at an average rate of $90$ fish per year.

**C** (i) $500 + 3(90) = 770$. The model gives $N(5) = 320(1.25)^5 \approx 976.563$, so the estimate is less. (ii) The graph of $N$ is concave up. Outside the interval $[0, 2]$ it lies above the secant line, so the linear estimate is too small for all $t > 2$.""")
ck((320*1.25**5,976.563))

topic("2.6 Competing Function Model Validation", "L0 M0 M0 L0 M0", r"""## AP exam focus: arguing from a residual plot
:::key What to write
- "The model **is** appropriate because the residual plot shows **no clear pattern**."
- "The model is **not** appropriate because the residual plot shows a **pattern** (for example, a curve)."
:::

:::example Overestimate or underestimate
At $x = 6$ a model gives $41$ and the residual is $-3$. What is the actual value?
:::solution
$-3 = \text{actual} - 41$, so the actual value is $38$. The model **overestimates**.
:::
:::

:::tip Which error matters?
Sometimes one direction of error is worse. A model for the load on a bridge should not underestimate. Choose the model that errs on the safe side.
:::
""")
Q("L",0,r"The actual value at a point is $27$ and the residual is $4$. What did the model predict?",r"$23$",[r"$31$",r"$27$",r"$6.75$"],r"$4 = 27 - \text{predicted}$, so the prediction was $23$.")
Q("M",0,"The residual plot of an exponential regression is shown."+G("residuals","Residual plot")+r"Which conclusion is best supported?",r"The exponential model is appropriate, because the residuals show no clear pattern.",[r"The exponential model is not appropriate, because some residuals are negative.",r"The exponential model is not appropriate, because the residuals are not all $0$.",r"The data are linear, because the points are scattered about a horizontal line."],r"Residuals scattered on both sides of $0$ with no pattern support the model.")
Q("M",0,r"The point $(12, -5)$ is on the residual plot of a model that predicts price, in dollars, from age, in years. What does it mean?",r"At age $12$, the model predicts $5$ dollars more than the actual price.",[r"At age $12$, the model predicts $5$ dollars less than the actual price.",r"At age $12$, the actual price is $-5$ dollars.",r"The price falls by $5$ dollars when the age reaches $12$."],r"A negative residual means that the actual value is below the prediction, so the model overestimates.")
Q("M",0,"Data values are shown.¶"+T("x",[0,1,2,3,4],"y",["2.0","5.1","10.0","16.9","26.1"])+r"¶Which model is most appropriate?",r"Quadratic, because the second differences are roughly constant",[r"Linear, because the inputs are equally spaced",r"Exponential, because the ratios are roughly constant",r"Exponential, because the outputs grow faster and faster"],r"1st differences: $3.1, 4.9, 6.9, 9.2$. 2nd: $1.8, 2.0, 2.3$, roughly constant. The ratios $2.55, 1.96, 1.69, 1.54$ are not.")
Q("H",0,r"A city uses a model to predict the greatest flood height, so that it can build a wall high enough. Which kind of error is it most important to avoid?",r"Underestimating the flood height (positive residuals)",[r"Overestimating the flood height (positive residuals)",r"Underestimating the flood height (negative residuals)",r"Both are equally serious."],r"An underestimate would make the wall too low. When the actual height is above the prediction, the residual is positive.")
Q("H",0,r"Linear, quadratic and exponential models are fitted to a data set. The residual plots of the linear and quadratic models are curved. The exponential residuals are scattered, but one of them is larger than any quadratic residual. Which model is best supported?",r"Exponential, because its residual plot has no pattern",[r"Quadratic, because its largest residual is smaller",r"Linear, because it is the simplest",r"None, because each model has some error"],r"A pattern shows that the model has the wrong shape. One larger residual does not.")
X,Y=[1,2,3,4,5,6],[3.2,4.1,5.6,7.1,9.6,12.4]; A,B=expreg(X,Y); m_,b_=np.polyfit(X,Y,1)
Q("M",1,"Exponential regression $y = ab^x$ is used on the data.¶"+T("x",X,"y",Y)+r"¶What is the residual at $x = 5$?",r"$%.3f$"%(9.6-A*B**5),[r"$%.3f$"%(A*B**5-9.6),r"$%.3f$"%(A*B**5),r"$%.3f$"%(9.6-m_*5-b_)],r"The model is about $y = %.3f(%.3f)^x$, which gives about $%.3f$ at $x = 5$. Residual $= 9.6 - %.3f$."%(A,B,A*B**5,A*B**5))
Q("M",1,"A linear model and an exponential model are fitted to the data.¶"+T("x",X,"y",Y)+r"¶Which model gives the closer prediction to the actual value at $x = 6$?",r"Exponential: its residual is about $%.3f$, compared with about $%.3f$ for linear."%(12.4-A*B**6,12.4-6*m_-b_),[r"Linear: its residual is about $%.3f$, compared with about $%.3f$ for exponential."%(12.4-A*B**6,12.4-6*m_-b_),r"They are equally close.",r"Linear, because its residual is positive."],r"Compare the **sizes** of the residuals. The smaller size is the closer prediction.")
Q("H",0,r"For the same data, Model A has residuals $1, 1, 1, 1, 1$ and Model B has residuals $-2, 1, 2, 1, -2$. Which statement is true?",r"Adding $1$ to every prediction of Model A would fit the data exactly.",[r"Model A overestimates every value.",r"Model B is the better model because its residuals add to $0$.",r"The residual plot of Model B shows no pattern."],r"Every actual value is $1$ above Model A's prediction, so raising the model by $1$ makes all residuals $0$. Model B's residuals form an arch.")
Q("M",0,r"Two students model the number of downloads of an app, starting from the same data. The exponential model fits the first $10$ days well. Why might it fail for day $300$?",r"Growth cannot stay exponential, because the number of possible users is limited.",[r"Exponential functions decrease after a while.",r"Residuals are always positive for large inputs.",r"Exponential models can only be used for populations."],r"The context limits the output, so the domain of the model should be restricted.")
F("Modeling a Non-Periodic Context",1,"H","The number of followers of a page, in thousands, is recorded $t$ weeks after it starts.¶"+T("t",X,"F(t)",Y)+r"""

**Part A**
(i) Find the exponential regression $F(t) = ab^t$. Give $a$ and $b$ to three decimal places.
(ii) Find the linear regression $L(t) = mt + c$. Give $m$ and $c$ to three decimal places.

**Part B**
(i) Find the residual of the exponential model at $t = 3$.
(ii) Does the exponential model overestimate or underestimate at $t = 3$? Give a reason.

**Part C**
(i) Use the ratios of consecutive outputs to explain why an exponential model is reasonable.
(ii) The residual plot of the linear model is U-shaped. What does this tell you about the linear model?""",
["A(i): F(t) = %.3f(%.3f)^t"%(A,B),"A(ii): L(t) = %.3ft + %.3f (sign as given)"%(m_,b_),"B(i): about %.3f"%(5.6-A*B**3),"B(ii): %s, because the residual (actual minus predicted) is %s"%(("underestimates","positive") if 5.6>A*B**3 else ("overestimates","negative")),"C(i): the ratios are about 1.28, 1.37, 1.27, 1.35 and 1.29, which are roughly constant","C(ii): the linear model is not appropriate, because the residuals show a clear pattern"],
r"""**A** (i) $F(t) \approx %.3f(%.3f)^t$. (ii) $L(t) \approx %.3ft + (%.3f)$.

**B** (i) $5.6 - F(3) \approx %.3f$. (ii) It %s, because the residual is %s.

**C** (i) The ratios are about $1.28, 1.37, 1.27, 1.35, 1.29$. They are roughly constant, as they are for an exponential function. (ii) The pattern shows that a linear model is not appropriate."""%(A,B,m_,b_,5.6-A*B**3,"underestimates" if 5.6>A*B**3 else "overestimates","positive" if 5.6>A*B**3 else "negative"))

topic("2.7 Composition of Functions", "L0 M0 M0 M0 L0", r"""## AP exam focus: order, domain and "no change"
In $f(g(x))$, work from the **inside** out. The output of $g$ becomes the input of $f$.

:::key Domain of $f(g(x))$
$x$ must be in the domain of $g$, **and** $g(x)$ must be in the domain of $f$.
:::

:::example A hidden restriction
$f(x) = x^4$ and $g(x) = \sqrt{5 - x}$. Find $f(g(x))$ and its domain.
:::solution
$f(g(x)) = (5 - x)^2$, but only for $x \le 5$, because $g(x)$ must exist first.
:::
:::

:::tip Identity function
If $i(x) = x$, then $f(i(x)) = i(f(x)) = f(x)$. It works like multiplying by $1$.
:::
""")
Q("L",0,r"Let $f(x) = 3x$ and $g(x) = x + 4$. What is $g(f(5))$?",r"$19$",[r"$27$",r"$24$",r"$135$"],r"$f(5) = 15$, then $g(15) = 19$.")
Q("M",0,"The graphs of $f$ and $g$ are shown."+G("fg","Graphs of f and g")+r"What is $f(g(2))$?",r"$3$",[r"$1$",r"$4$",r"$5$"],r"$g(2) = 4$ and $f(4) = 3$. ($g(f(2)) = 1$ is the other order.)")
Q("M",0,r"Let $f(x) = \dfrac{1}{x}$ and $g(x) = x - 6$. What is the domain of $f(g(x))$?",r"All real numbers except $x = 6$",[r"All real numbers except $x = 0$",r"All real numbers except $x = 0$ and $x = 6$",r"All real numbers"],r"$f(g(x)) = \dfrac{1}{x - 6}$, so $g(x)$ must not be $0$.")
Q("M",0,r"Let $f(x) = 2^x$ and $g(x) = 3x + 1$. Which is $f(g(x))$?",r"$2 \cdot 8^x$",[r"$3 \cdot 2^x + 1$",r"$2 \cdot 6^x$",r"$8^x + 2$"],r"$2^{3x+1} = 2 \cdot (2^3)^x = 2 \cdot 8^x$.")
Q("H",0,r"Let $f(x) = x^2$ and $g(x) = \sqrt{x - 3}$. What are $f(g(x))$ and its domain?",r"$x - 3$, for $x \ge 3$",[r"$x - 3$, for all real $x$",r"$\sqrt{x^2 - 3}$, for $x \ge \sqrt{3}$",r"$x - 3$, for $x \ge 0$"],r"The square root must exist first, so $x \ge 3$, even though $x - 3$ is defined for every $x$.")
Q("H",0,r"The functions $f(x) = ax + 5$ and $g(x) = 2x + b$ satisfy $f(g(x)) = 6x + 17$. What is $b$?",r"$4$",[r"$12$",r"$6$",r"$3$"],r"$a(2x + b) + 5 = 2ax + ab + 5$. So $a = 3$, and $3b + 5 = 17$ gives $b = 4$.")
Q("M",0,r"The function $h(x) = (2x - 7)^3 + 4$ is written as $f(g(x))$ with $g(x) = 2x - 7$. What is $f(x)$?",r"$x^3 + 4$",[r"$(x + 4)^3$",r"$x^3$",r"$8x^3 + 4$"],r"Replace the inside expression with $x$: $f(x) = x^3 + 4$.")
Q("M",1,r"The radius of an oil spill is $r(t) = 1.8t^{0.6}$ meters after $t$ minutes, and its area is $A(r) = \pi r^2$. What is the area at $t = 10$, in square meters?",r"$161.322$",[r"$7.166$",r"$22.512$",r"$1017.876$"],r"$r(10) \approx 7.166$, and $\pi(7.166)^2 \approx 161.322$. Use the unrounded radius.")
r_=1.8*10**.6; ck((r_,7.166),(pi*r_*r_,161.322),(pi*r_,22.512),tol=.002)
Q("H",1,r"Let $f(x) = \ln x$ and $g(x) = x^2 - 4x + 5$. What is the minimum value of $f(g(x))$?",r"$0$",[r"$1$",r"$2$",r"$0.693$"],r"$g(x) = (x - 2)^2 + 1$ has its least value $1$, and $\ln$ is increasing, so the minimum is $\ln 1 = 0$. The graph confirms it at $x = 2$.")
Q("M",0,r"$N(T)$ is the number of bacteria at temperature $T$, and $T(h)$ is the temperature after $h$ hours. What does $N(T(3))$ represent?",r"The number of bacteria after $3$ hours",[r"The temperature when there are $3$ bacteria",r"The number of bacteria at $3$ degrees",r"The number of hours needed to reach $3$ bacteria"],r"$T(3)$ is the temperature after $3$ hours. $N$ turns that temperature into a number of bacteria.")
F("Function Concepts",0,"M","Values of $f$ are in the table, and $g(x) = \\sqrt{x + 5}$.¶"+T("x",[0,1,2,3,4],"f(x)",[4,-1,11,2,-6])+r"""

**Part A**
(i) Find $g(f(0))$.
(ii) Find $f(g(4))$.

**Part B**
(i) Explain why $g(f(4))$ is not a real number.
(ii) Let $k(x) = x^2 - 5$. Find $g(k(x))$ in simplest form for all real $x$.

**Part C** Let $h(x) = 3 \cdot 2^{x+5}$.
(i) Write $h(x)$ as a composition $p(q(x))$, where $q(x) = x + 5$.
(ii) A student says "$p(q(x))$ and $q(p(x))$ are always the same." Use your functions to show that this is false.""",
["A(i): 3","A(ii): 2","B(i): f(4) = -6, and g(-6) is the square root of -1, so -6 is not in the domain of g","B(ii): |x| (absolute value of x)","C(i): p(x) = 3 * 2^x","C(ii): q(p(x)) = 3 * 2^x + 5, which is not equal to 3 * 2^(x + 5) (or a numerical counterexample)"],
r"""**A** (i) $f(0) = 4$, $g(4) = 3$. (ii) $g(4) = 3$, $f(3) = 2$.

**B** (i) $f(4) = -6$ and $g(-6) = \sqrt{-1}$. The number $-6$ is not in the domain of $g$. (ii) $\sqrt{x^2 - 5 + 5} = \sqrt{x^2} = |x|$.

**C** (i) $p(x) = 3 \cdot 2^x$. (ii) $q(p(x)) = 3 \cdot 2^x + 5$. At $x = 0$, $p(q(0)) = 96$ but $q(p(0)) = 8$.""")

topic("2.8 Inverse Functions", "M0 L0 M0 H0 H0", r"""## AP exam focus: swap everything
If $f(a) = b$, then $f^{-1}(b) = a$. So:
- the **domain** of $f$ is the **range** of $f^{-1}$, and the other way round
- the graphs are reflections of each other over the line $y = x$
- $f(f^{-1}(x)) = f^{-1}(f(x)) = x$ on the right domains

:::example Making a function invertible
$f(x) = x^2 - 6x + 10$. Restrict the domain so that $f$ has an inverse.
:::solution
$f(x) = (x - 3)^2 + 1$ turns at $x = 3$. On $x \ge 3$ it is increasing, so it has an inverse: $f^{-1}(x) = 3 + \sqrt{x - 1}$.
:::
:::

:::warning
$f^{-1}(x)$ is **not** $\dfrac{1}{f(x)}$.
:::
""")
Q("L",0,"Values of an invertible function $f$ are shown.¶"+T("x",[1,2,3,4],"f(x)",[3,5,8,2])+r"¶What is $f^{-1}(3)$?",r"$1$",[r"$8$",r"$\dfrac{1}{8}$",r"$2$"],r"$f(1) = 3$, so $f^{-1}(3) = 1$.")
Q("M",0,r"The function $f$ has domain $[0, 6]$ and range $[-2, 10]$, and has an inverse. What are the domain and range of $f^{-1}$?",r"Domain $[-2, 10]$, range $[0, 6]$",[r"Domain $[0, 6]$, range $[-2, 10]$",r"Domain $[-10, 2]$, range $[-6, 0]$",r"Domain $\left[\dfrac{1}{10}, -\dfrac{1}{2}\right]$, range $\left[0, \dfrac{1}{6}\right]$"],r"Inputs and outputs change places.")
Q("M",0,"Values of an invertible function $f$ are shown.¶"+T("x",[1,2,3,4],"f(x)",[3,5,8,2])+r"¶What is $f^{-1}(f^{-1}(2) - 1)$?",r"$1$",[r"$8$",r"$4$",r"$3$"],r"$f^{-1}(2) = 4$, then $4 - 1 = 3$ and $f^{-1}(3) = 1$.")
Q("M",0,r"What is the inverse of $f(x) = 4 - \sqrt[3]{x}$?",r"$f^{-1}(x) = (4 - x)^3$",[r"$f^{-1}(x) = 4 - x^3$",r"$f^{-1}(x) = (x - 4)^3$",r"$f^{-1}(x) = \dfrac{1}{4 - \sqrt[3]{x}}$"],r"$x = 4 - \sqrt[3]{y}$ gives $\sqrt[3]{y} = 4 - x$, so $y = (4 - x)^3$.")
Q("H",0,r"Which is the greatest interval that contains $x = 0$ on which $f(x) = (x - 2)^2 + 3$ has an inverse?",r"$(-\infty, 2]$",[r"$[2, \infty)$",r"$(-\infty, 0]$",r"$(-\infty, \infty)$"],r"$f$ is decreasing on $(-\infty, 2]$, which contains $0$. Beyond $x = 2$ it repeats outputs.")
Q("H",0,r"The function $f$ is increasing and concave up on its whole domain, and has an inverse. Which describes $f^{-1}$?",r"Increasing and concave down",[r"Increasing and concave up",r"Decreasing and concave up",r"Decreasing and concave down"],r"Reflecting over $y = x$ keeps the graph increasing but swaps the bend, as with $2^x$ and $\log_2 x$.")
Q("M",0,r"$C(n)$ is the cost, in dollars, of printing $n$ posters. What does $C^{-1}(90) = 25$ mean?",r"$90$ dollars is the cost of printing $25$ posters.",[r"$25$ dollars is the cost of printing $90$ posters.",r"Each poster costs $\dfrac{90}{25}$ dollars.",r"The cost of $90$ posters is $\dfrac{1}{25}$ dollars."],r"$C^{-1}(90) = 25$ means $C(25) = 90$.")
Q("M",1,r"Let $f(x) = x^3 + 2x - 1$, which has an inverse. What is $f^{-1}(4)$?",r"$1.328$",[r"$71.000$",r"$0.453$",r"$0.014$"],r"Solve $x^3 + 2x - 1 = 4$ by intersect: $x \approx 1.328$.")
ck((brentq(lambda x:x**3+2*x-5,0,3),1.328),(brentq(lambda x:x**3+2*x-1,0,3),.453))
Q("H",1,r"Let $f(x) = 0.5x + 2^{x} - 3$, which is increasing. For $x > 0$, at what point does the graph of $f$ meet the graph of $f^{-1}$?",r"About $(2, 2)$",[r"About $(1.248, 0)$",r"About $(0, -2)$",r"The graphs do not meet for $x > 0$."],r"An increasing function meets its inverse on the line $y = x$. Solve $0.5x + 2^x - 3 = x$ for $x > 0$ to get $x = 2$.")
ck((brentq(lambda x:-.5*x+2**x-3,0,5),2),(brentq(lambda x:.5*x+2**x-3,0,5),1.248))
Q("H",0,r"Functions $f$ and $g$ are inverses. $f(2) = 7$ and $f(7) = 11$. What is $g(7) + f(g(11))$?",r"$13$",[r"$9$",r"$18$",r"$14$"],r"$g(7) = 2$ and $f(g(11)) = 11$. The sum is $13$.")
F("Symbolic Manipulations",0,"M",r"""Let $f(x) = \dfrac{x + 5}{2x - 1}$ and $g(x) = (x + 1)^2 - 4$ for $x \ge -1$.

**Part A**
(i) Find $f^{-1}(x)$.
(ii) State the domain of $f^{-1}$.

**Part B**
(i) Find $g^{-1}(x)$.
(ii) State the domain and range of $g^{-1}$.

**Part C**
(i) Show that $g(g^{-1}(5)) = 5$ by evaluating each step.
(ii) Explain why $g$ would not have an inverse if its domain were all real numbers.""",
["A(i): f^-1(x) = (x + 5)/(2x - 1) (f is its own inverse)","A(ii): all real numbers except x = 1/2","B(i): g^-1(x) = -1 + sqrt(x + 4)","B(ii): domain x >= -4 and range y >= -1","C(i): g^-1(5) = 2 and g(2) = 9 - 4 = 5","C(ii): different inputs would share an output, for example g(0) = g(-2) = -3, so g would not be one-to-one"],
r"""**A** (i) $x(2y - 1) = y + 5$ gives $y(2x - 1) = x + 5$, so $f^{-1}(x) = \dfrac{x + 5}{2x - 1}$. The function is its own inverse. (ii) $x \ne \dfrac{1}{2}$.

**B** (i) $g^{-1}(x) = -1 + \sqrt{x + 4}$. (ii) Domain $x \ge -4$; range $y \ge -1$.

**C** (i) $g^{-1}(5) = -1 + 3 = 2$ and $g(2) = 3^2 - 4 = 5$. (ii) It would not be one-to-one. For example $g(0) = g(-2) = -3$, so $-3$ would need two outputs.""")

topic("2.9 Logarithmic Expressions", "L0 L0 L0 M0 M0", r"""## AP exam focus: a logarithm is an exponent
$$\log_b c = a \quad\text{means}\quad b^a = c \qquad (b > 0,\ b \ne 1,\ c > 0)$$

:::example Three quick values
Find $\log_4 8$, $\ln\dfrac{1}{e^2}$ and $\log_5 1$.
:::solution
$4^{3/2} = 8$, so $\log_4 8 = \dfrac{3}{2}$. $\ln e^{-2} = -2$. $5^0 = 1$, so $\log_5 1 = 0$.
:::
:::

:::tip Logarithmic scale
On a base $10$ logarithmic scale, each step of $1$ multiplies the quantity by $10$. Equal spaces mean equal **ratios**, not equal differences.
:::
""")
Q("L",0,r"Which equation is equivalent to $\log_4 64 = 3$?",r"$4^3 = 64$",[r"$3^4 = 64$",r"$64^3 = 4$",r"$4 \cdot 3 = 64$"],r"The logarithm is the exponent on the base.")
Q("M",0,r"What is the value of $\log_9 27$?",r"$\dfrac{3}{2}$",[r"$3$",r"$\dfrac{2}{3}$",r"$18$"],r"$9^a = 27$ is $3^{2a} = 3^3$, so $a = \dfrac{3}{2}$.")
Q("M",0,r"What is the value of $\ln\sqrt{e}$?",r"$\dfrac{1}{2}$",[r"$2$",r"$\sqrt{e}$",r"$1$"],r"$\sqrt{e} = e^{1/2}$.")
Q("M",0,r"Which list is in order from least to greatest?",r"$\log_2 \dfrac{1}{4},\ \log_5 1,\ \log 50,\ \log_3 9$",[r"$\log_5 1,\ \log_2 \dfrac{1}{4},\ \log 50,\ \log_3 9$",r"$\log_2 \dfrac{1}{4},\ \log_5 1,\ \log_3 9,\ \log 50$",r"$\log_3 9,\ \log 50,\ \log_5 1,\ \log_2 \dfrac{1}{4}$"],r"The values are $-2$, $0$, between $1$ and $2$, and $2$.")
Q("H",0,r"If $\log_b 5 = 0.8$, what is $\log_b 25$?",r"$1.6$",[r"$0.64$",r"$4$",r"$5.8$"],r"$b^{0.8} = 5$, so $b^{1.6} = 25$.")
Q("H",0,r"What is the value of $4^{\log_2 5}$?",r"$25$",[r"$10$",r"$20$",r"$5$"],r"$4^{\log_2 5} = (2^{\log_2 5})^2 = 5^2 = 25$.")
Q("M",0,r"On a base $10$ logarithmic scale, the point for quantity $A$ is $2.5$ units to the right of the point for quantity $B$. Which is true?",r"$A = 10^{2.5}B$",[r"$A = 2.5B$",r"$A = B + 2.5$",r"$A = 25B$"],r"Each unit multiplies by $10$, so $2.5$ units multiply by $10^{2.5} \approx 316$.")
Q("M",1,r"What is the value of $\log_7 200$?",r"$2.723$",[r"$1.456$",r"$28.571$",r"$2.301$"],r"$\dfrac{\ln 200}{\ln 7} \approx 2.723$.")
ck((log(200)/log(7),2.723),(log10(200),2.301))
Q("H",1,r"For how many integers $n$ is $2 < \log_3 n < 3.5$?",r"$37$",[r"$38$",r"$36$",r"$46$"],r"$9 < n < 3^{3.5} \approx 46.765$, so $n = 10, 11, \dots, 46$. That is $37$ integers.")
ck((3**3.5,46.765))
Q("H",0,r"For which value of $x$ is $\log_x 8 = -\dfrac{3}{2}$?",r"$\dfrac{1}{4}$",[r"$4$",r"$-4$",r"$\dfrac{1}{16}$"],r"$x^{-3/2} = 8$ gives $x = 8^{-2/3} = \dfrac{1}{4}$.")
F("Symbolic Manipulations",0,"M",r"""**Part A**
(i) Find the exact value of $\log_8 \dfrac{1}{4}$.
(ii) Find the exact value of $e^{2\ln 3}$.

**Part B**
(i) Write $\log_b(c + 1) = 4$ as an exponential equation.
(ii) If $b = 2$, find $c$.

**Part C**
(i) Without a calculator, find two consecutive integers between which $\log_2 50$ lies. Justify your answer.
(ii) Explain why $\log_3(-9)$ is not a real number.""",
["A(i): -2/3","A(ii): 9","B(i): b^4 = c + 1","B(ii): c = 15","C(i): 5 and 6, because 2^5 = 32 < 50 < 64 = 2^6","C(ii): no real power of 3 is negative (3^a > 0 for all real a)"],
r"""**A** (i) $2^{3a} = 2^{-2}$, so $a = -\dfrac{2}{3}$. (ii) $\left(e^{\ln 3}\right)^2 = 9$.

**B** (i) $b^4 = c + 1$. (ii) $16 = c + 1$, so $c = 15$.

**C** (i) $2^5 = 32$ and $2^6 = 64$, and $32 < 50 < 64$, so it is between $5$ and $6$. (ii) It would need $3^a = -9$, but $3^a$ is positive for every real $a$.""")

topic("2.10 Inverses of Exponential Functions", "M0 L0 M0 M0 L0", r"""## AP exam focus: how a logarithm grows
For $g(x) = \log_b x$, inputs that are **multiplied** by a constant give outputs that **increase by a constant**. This is the exponential pattern with inputs and outputs swapped.

| $f(x) = 2^x$ | | $f^{-1}(x) = \log_2 x$ | |
|---|---|---|---|
| $x$ | $f(x)$ | $x$ | $f^{-1}(x)$ |
| $0$ | $1$ | $1$ | $0$ |
| $1$ | $2$ | $2$ | $1$ |
| $2$ | $4$ | $4$ | $2$ |

:::example Undo in reverse order
Find the inverse of $f(x) = 4 \cdot 3^x - 1$.
:::solution
$x = 4 \cdot 3^y - 1$ gives $3^y = \dfrac{x + 1}{4}$, so $f^{-1}(x) = \log_3\dfrac{x + 1}{4}$.
:::
:::
""")
Q("L",0,r"What is the inverse of $f(x) = 10^x$?",r"$f^{-1}(x) = \log x$",[r"$f^{-1}(x) = \dfrac{1}{10^x}$",r"$f^{-1}(x) = \ln x$",r"$f^{-1}(x) = x^{10}$"],r"The inverse of $b^x$ is $\log_b x$, and $\log$ means base $10$.")
Q("M",0,r"The point $(3, k)$ is on the graph of $f(x) = 4^x$. Which point must be on the graph of $g(x) = \log_4 x$?",r"$(64, 3)$",[r"$(3, 64)$",r"$(12, 3)$",r"$(3, 12)$"],r"$k = 64$. The inverse swaps the coordinates.")
Q("M",0,r"What is the inverse of $f(x) = \log_5(x - 2)$?",r"$f^{-1}(x) = 5^x + 2$",[r"$f^{-1}(x) = 5^{x+2}$",r"$f^{-1}(x) = 5^{x-2}$",r"$f^{-1}(x) = 5^x - 2$"],r"$x = \log_5(y - 2)$ gives $y - 2 = 5^x$.")
Q("M",0,"Values of a logarithmic function $g(x) = \\log_b x$ are shown.¶"+T("x",[1,3,9,27],"g(x)",[0,"0.5",1,"1.5"])+r"¶What is $b$?",r"$9$",[r"$3$",r"$\dfrac{1}{2}$",r"$\sqrt{3}$"],r"$g(9) = 1$, and $\log_b b = 1$, so $b = 9$.")
Q("H",0,r"The function $f(x) = \log_b x$ satisfies $f(6a) - f(2a) = 1$ for all $a > 0$. What is $b$?",r"$3$",[r"$4$",r"$12$",r"$\dfrac{1}{3}$"],r"Multiplying the input by $3$ raises the output by $1$, so $\log_b 3 = 1$ and $b = 3$.")
Q("H",0,r"Let $f(x) = 2^{x} + 3$. What are the domain and vertical asymptote of $f^{-1}$?",r"Domain $x > 3$, asymptote $x = 3$",[r"Domain $x > 0$, asymptote $x = 0$",r"Domain all reals, asymptote $y = 3$",r"Domain $x > -3$, asymptote $x = -3$"],r"$f$ has range $y > 3$ and horizontal asymptote $y = 3$. For the inverse these become the domain and a vertical asymptote.")
Q("M",0,r"For $g(x) = \log_2 x$, the inputs $5, 10, 20, 40$ give outputs that",r"increase by $1$ each time",[r"double each time",r"increase by $5$ each time",r"increase by $2$ each time"],r"Doubling the input adds $\log_2 2 = 1$ to the output.")
Q("M",1,r"Let $f(x) = 3(1.4)^x$. What is $f^{-1}(20)$?",r"$5.638$",[r"$2509.600$",r"$8.903$",r"$0.177$"],r"Solve $3(1.4)^x = 20$: $x = \dfrac{\ln(20/3)}{\ln 1.4} \approx 5.638$.")
ck((log(20/3)/log(1.4),5.638),(log(20)/log(1.4),8.903))
Q("H",1,r"The graphs of $f(x) = 1.3^x$ and $f^{-1}(x) = \log_{1.3} x$ meet at two points. What is the smaller $x$-coordinate?",r"$1.471$",[r"$7.857$",r"$1.000$",r"$2.602$"],r"They meet on $y = x$. Solve $1.3^x = x$: $x \approx 1.471$ and $x \approx 7.857$.")
ck((brentq(lambda x:1.3**x-x,1,3),1.471),(brentq(lambda x:1.3**x-x,4,12),7.857))
Q("H",0,r"Which is the inverse of $f(x) = 5 - 2e^{3x}$?",r"$f^{-1}(x) = \dfrac{1}{3}\ln\left(\dfrac{5 - x}{2}\right)$",[r"$f^{-1}(x) = \dfrac{1}{3}\ln\left(\dfrac{x - 5}{2}\right)$",r"$f^{-1}(x) = 3\ln\left(\dfrac{5 - x}{2}\right)$",r"$f^{-1}(x) = \dfrac{1}{3}\ln(5 - x) - 2$"],r"$2e^{3y} = 5 - x$, so $3y = \ln\dfrac{5 - x}{2}$.")
F("Function Concepts",0,"M",r"""Let $f(x) = 3 \cdot 2^{x} - 6$.

**Part A**
(i) Find $f^{-1}(x)$.
(ii) State the domain and range of $f^{-1}$.

**Part B**
(i) Find the zero of $f$ and use it to state the $y$-intercept of the graph of $f^{-1}$.
(ii) Find $f(3)$ and write the corresponding point on the graph of $f^{-1}$.

**Part C** Let $g(x) = \log_2 x$.
(i) Describe what happens to $g(x)$ each time $x$ is multiplied by $4$.
(ii) Describe the relationship between the graphs of $y = 2^x$ and $y = g(x)$, and state how their asymptotes are related.""",
["A(i): f^-1(x) = log base 2 of ((x + 6)/3)","A(ii): domain x > -6 and range all real numbers","B(i): zero x = 1, so the y-intercept of f^-1 is (0, 1)","B(ii): f(3) = 18, so (18, 3) is on the graph of f^-1","C(i): g(x) increases by 2 each time","C(ii): reflections over y = x; the horizontal asymptote y = 0 becomes the vertical asymptote x = 0"],
r"""**A** (i) $2^y = \dfrac{x + 6}{3}$, so $f^{-1}(x) = \log_2\dfrac{x + 6}{3}$. (ii) Domain $x > -6$; range all real numbers.

**B** (i) $3 \cdot 2^x = 6$ gives $x = 1$. The point $(1, 0)$ becomes $(0, 1)$. (ii) $f(3) = 18$, so $(18, 3)$.

**C** (i) $\log_2(4x) = \log_2 x + 2$, so it increases by $2$. (ii) They are reflections over $y = x$. The horizontal asymptote $y = 0$ becomes the vertical asymptote $x = 0$.""")

topic("2.11 Logarithmic Functions", "L0 M0 M0 M0 M0", r"""## AP exam focus: the mirror of 2.3
For $f(x) = a\log_b x$ with $b > 1$ and $a > 0$: domain $x > 0$, range all real numbers, increasing, **concave down**, vertical asymptote $x = 0$, no extrema, no points of inflection.

$$\lim_{x \to 0^+} f(x) = -\infty \qquad \lim_{x \to \infty} f(x) = \infty$$

:::example Domain first
Find the domain and vertical asymptote of $g(x) = \log(10 - 2x)$.
:::solution
$10 - 2x > 0$ gives $x < 5$. The asymptote is $x = 5$, and the graph lies to its **left**.
:::
:::
""")
Q("L",0,r"What is the $x$-intercept of $f(x) = \log_7 x$?",r"$(1, 0)$",[r"$(0, 1)$",r"$(7, 0)$",r"$(0, 0)$"],r"$\log_b 1 = 0$ for every base.")
Q("M",0,"The graph of a logarithmic function $f$ is shown with its asymptote (dashed)."+G("log","Graph of f")+r"Which could be $f(x)$?",r"$\log_2(x + 2)$",[r"$\log_2(x - 2)$",r"$\log_2 x + 2$",r"$2^{x} - 2$"],r"The asymptote is $x = -2$, and the graph passes through $(0, 1)$ and $(2, 2)$: $\log_2 2 = 1$ and $\log_2 4 = 2$.")
Q("M",0,r"What are the domain and vertical asymptote of $f(x) = \ln(12 - 3x)$?",r"Domain $x < 4$, asymptote $x = 4$",[r"Domain $x > 4$, asymptote $x = 4$",r"Domain $x < 12$, asymptote $x = 12$",r"Domain $x > 0$, asymptote $x = 0$"],r"$12 - 3x > 0$ gives $x < 4$.")
Q("M",0,r"What is $\displaystyle\lim_{x \to 2^+} -3\log(x - 2)$?",r"$\infty$",[r"$-\infty$",r"$0$",r"$-3$"],r"$\log(x - 2) \to -\infty$ as $x \to 2^+$. Multiplying by $-3$ gives $\infty$.")
Q("H",0,r"On which interval is the graph of $f(x) = -2\ln x$ concave up?",r"$(0, \infty)$",[r"$(-\infty, 0)$",r"$(1, \infty)$ only",r"It is never concave up."],r"$\ln x$ is concave down on its whole domain, so $-2\ln x$ is concave up there.")
Q("H",0,r"Which is the domain of $f(x) = \log(x^2 - 9)$?",r"$x < -3$ or $x > 3$",[r"$-3 < x < 3$",r"$x > 3$",r"$x > 9$"],r"Solve $x^2 - 9 > 0$.")
Q("M",0,"Values of $f(x) = a\\log_2 x$ are shown.¶"+T("x",[2,4,8,16],"f(x)",[-3,-6,-9,-12])+r"¶What is $a$?",r"$-3$",[r"$3$",r"$-1$",r"$-\dfrac{1}{3}$"],r"$f(2) = a \cdot 1 = -3$.")
Q("M",1,r"Let $f(x) = 2\ln x + 1$. What is the average rate of change of $f$ over $[3, 8]$?",r"$0.392$",[r"$1.962$",r"$0.200$",r"$2.548$"],r"$\dfrac{2\ln 8 - 2\ln 3}{5} \approx 0.392$. The value $1.962$ is the change in output.")
ck(((2*log(8/3))/5,.392),(2*log(8/3),1.962))
Q("H",1,r"For how many real values of $x$ is $\ln x = 0.3x$?",r"$2$",[r"$0$",r"$1$",r"$3$"],r"The graphs cross at $x \approx 1.631$ and $x \approx 5.938$. The logarithm is above the line between them, then the line stays ahead.")
ck((brentq(lambda x:log(x)-.3*x,1,3),1.631),(brentq(lambda x:log(x)-.3*x,4,9),5.938))
Q("H",0,r"The function $f(x) = \log_3 x$ is restricted to $\dfrac{1}{9} \le x \le 81$. What is its range?",r"$[-2, 4]$",[r"$[0, 4]$",r"$[-3, 27]$",r"$[2, 4]$"],r"$f$ is increasing: $f\left(\dfrac{1}{9}\right) = -2$ and $f(81) = 4$.")
F("Function Concepts",0,"M",r"""Let $f(x) = 3\log_2(x - 1)$.

**Part A**
(i) State the domain of $f$ and the equation of its vertical asymptote.
(ii) Find $\displaystyle\lim_{x \to 1^+} f(x)$ and $\displaystyle\lim_{x \to \infty} f(x)$.

**Part B**
(i) Find the zero of $f$.
(ii) Find the value of $x$ for which $f(x) = 9$.

**Part C**
(i) Is $f$ increasing or decreasing, and is its graph concave up or concave down?
(ii) The rate of change of $f$ gets closer and closer to $0$ as $x$ increases. A student concludes that $f$ has a horizontal asymptote. Explain the error.""",
["A(i): domain x > 1 and asymptote x = 1","A(ii): negative infinity and infinity","B(i): x = 2","B(ii): x = 9","C(i): increasing and concave down","C(ii): f still increases without bound (its limit is infinity), so it does not approach a finite value"],
r"""**A** (i) Domain $x > 1$; asymptote $x = 1$. (ii) $-\infty$ and $\infty$.

**B** (i) $x - 1 = 1$, so $x = 2$. (ii) $\log_2(x - 1) = 3$, so $x = 9$.

**C** (i) Increasing and concave down. (ii) Growing slowly is not the same as levelling off. $\lim\limits_{x \to \infty} f(x) = \infty$, so $f$ passes every horizontal line.""")

topic("2.12 Logarithmic Function Manipulation", "L0 M0 M0 M0 M0", r"""## AP exam focus: properties are transformations
- $\log_b(kx) = \log_b k + \log_b x$: a horizontal dilation is the same as a **vertical translation**.
- $\log_b(x^n) = n\log_b x$: a power inside is a **vertical dilation**.
- $\log_b x = \dfrac{\log_a x}{\log_a b}$: all logarithmic functions are vertical dilations of each other.

:::example Condense to one logarithm
Write $2\log x - \dfrac{1}{2}\log y + \log 3$ as one logarithm.
:::solution
$\log\dfrac{3x^2}{\sqrt{y}}$, for $x, y > 0$.
:::
:::

:::warning
$\log(a + b)$ is **not** $\log a + \log b$, and $\dfrac{\log a}{\log b}$ is **not** $\log\dfrac{a}{b}$.
:::
""")
Q("L",0,r"Which is equivalent to $\log 5 + \log 7$?",r"$\log 35$",[r"$\log 12$",r"$\log 5 \cdot \log 7$",r"$12\log 1$"],r"The sum of logarithms is the logarithm of the product.")
Q("M",0,r"Which is equivalent to $3\ln x - \dfrac{1}{2}\ln y$ for $x, y > 0$?",r"$\ln\dfrac{x^3}{\sqrt{y}}$",[r"$\ln\left(x^3 - \sqrt{y}\right)$",r"$\ln\dfrac{3x}{2y}$",r"$\dfrac{\ln x^3}{\ln\sqrt{y}}$"],r"Move the coefficients to exponents, then subtract as a quotient.")
Q("M",0,r"If $\log_b 2 = p$ and $\log_b 3 = q$, what is $\log_b 24$?",r"$3p + q$",[r"$p^3q$",r"$3p + 3q$",r"$p + 3q$"],r"$24 = 2^3 \cdot 3$.")
Q("M",0,r"The graph of $g(x) = \log_2(x^5)$, for $x > 0$, is a vertical dilation of the graph of $f(x) = \log_2 x$. By what factor?",r"$5$",[r"$32$",r"$\dfrac{1}{5}$",r"$\log_2 5$"],r"$\log_2 x^5 = 5\log_2 x$.")
Q("H",0,r"What is the exact value of $\log_4 9 \cdot \log_3 8$?",r"$3$",[r"$\dfrac{3}{2}$",r"$6$",r"$\log_{12} 72$"],r"$\dfrac{2\ln 3}{2\ln 2} \cdot \dfrac{3\ln 2}{\ln 3} = 3$.")
ck((log(9)/log(4)*log(8)/log(3),3))
Q("H",0,r"Which is equivalent to $\log_9 x$ for $x > 0$?",r"$\dfrac{1}{2}\log_3 x$",[r"$2\log_3 x$",r"$\log_3 x - 3$",r"$\log_3 x^2$"],r"$\log_9 x = \dfrac{\log_3 x}{\log_3 9} = \dfrac{\log_3 x}{2}$.")
Q("M",0,r"What is the value of $\log_6 72 - \log_6 2$?",r"$2$",[r"$\log_6 70$",r"$36$",r"$6$"],r"$\log_6 36 = 2$.")
Q("M",1,r"The graph of $y = \ln(kx)$ is the graph of $y = \ln x$ translated up $1.5$ units. What is $k$?",r"$4.482$",[r"$1.500$",r"$0.405$",r"$31.623$"],r"$\ln k = 1.5$, so $k = e^{1.5} \approx 4.482$.")
ck((exp(1.5),4.482),(log(1.5),.405))
Q("H",1,r"Which value of $x > 0$ satisfies $\log_2 x + \log_5 x = 4$?",r"$6.945$",[r"$16.000$",r"$2.639$",r"$10.079$"],r"By change of base, $\ln x\left(\dfrac{1}{\ln 2} + \dfrac{1}{\ln 5}\right) = 4$, so $x \approx 6.945$. Check with intersect.")
ck((exp(4/(1/log(2)+1/log(5))),6.945))
Q("H",0,r"Which statement is true for all $x > 1$?",r"$\ln(x^2 - 1) = \ln(x - 1) + \ln(x + 1)$",[r"$\ln(x^2 - 1) = 2\ln x - 1$",r"$\ln(x^2 - 1) = \ln x^2 - \ln 1$",r"$\ln(x^2 - 1) = \left(\ln(x - 1)\right)\left(\ln(x + 1)\right)$"],r"Factor $x^2 - 1 = (x - 1)(x + 1)$ and use the product property. There is no rule for the logarithm of a difference.")
F("Symbolic Manipulations",0,"H",r"""Let $g(x) = 2\log_3 x + \log_3(x + 2) - 1$ and $h(x) = \ln(8x^3)$, both for $x > 0$.

**Part A**
(i) Write $g(x)$ as a single logarithm base $3$.
(ii) Write $h(x)$ in the form $a + b\ln x$, where $a$ and $b$ are exact.

**Part B**
(i) Find the exact value of $\log_2 12 - \log_2 3 + \log_2 8$.
(ii) Write $\log_8 x$ in terms of $\log_2 x$.

**Part C** Let $k(x) = \log_2(16x)$.
(i) Describe the graph of $k$ as a **horizontal** transformation of the graph of $y = \log_2 x$.
(ii) Describe the graph of $k$ as a **vertical** transformation of the graph of $y = \log_2 x$, and show why both descriptions are correct.""",
["A(i): log base 3 of (x^2 (x + 2) / 3)","A(ii): 3 ln 2 + 3 ln x (or ln 8 + 3 ln x)","B(i): 5","B(ii): (1/3) log base 2 of x","C(i): horizontal dilation by a factor of 1/16","C(ii): vertical translation up 4, because log2(16x) = log2 16 + log2 x = 4 + log2 x"],
r"""**A** (i) $\log_3 x^2 + \log_3(x + 2) - \log_3 3 = \log_3\dfrac{x^2(x + 2)}{3}$. (ii) $\ln 8 + 3\ln x$.

**B** (i) $\log_2\dfrac{12 \cdot 8}{3} = \log_2 32 = 5$. (ii) $\dfrac{\log_2 x}{\log_2 8} = \dfrac{1}{3}\log_2 x$.

**C** (i) A horizontal dilation by a factor of $\dfrac{1}{16}$. (ii) A vertical translation up $4$, because $\log_2(16x) = \log_2 16 + \log_2 x = 4 + \log_2 x$.""")

topic("2.13 Exponential and Logarithmic Equations and Inequalities", "L0 M0 M0 M0 M0", r"""## AP exam focus: check every logarithm
:::key Method
1. Isolate the exponential or combine the logarithms.
2. Rewrite in the other form.
3. **Check** that each logarithm in the original equation has a positive input. Reject solutions that fail.
:::

:::example An equation in disguise
Solve $e^{2x} - 5e^x + 6 = 0$.
:::solution
Let $u = e^x$: $u^2 - 5u + 6 = 0$ gives $u = 2$ or $u = 3$. So $x = \ln 2$ or $x = \ln 3$.
:::
:::

:::warning Inequalities with a small base
If $0 < b < 1$, then $\log_b x$ and $b^x$ are decreasing, so the inequality **reverses**.
:::
""")
Q("L",0,r"What is the solution of $\log_3(x + 1) = 2$?",r"$x = 8$",[r"$x = 5$",r"$x = 7$",r"$x = 9$"],r"$x + 1 = 3^2 = 9$.")
Q("M",0,r"What are all solutions of $\log_6 x + \log_6(x - 5) = 2$?",r"$x = 9$ only",[r"$x = 9$ and $x = -4$",r"$x = -4$ only",r"$x = \dfrac{17}{2}$ only"],r"$x(x - 5) = 36$ gives $x = 9$ or $x = -4$. The logarithms are not defined at $-4$.")
Q("M",0,r"What is the exact solution of $4 \cdot 5^{x} = 28$?",r"$x = \log_5 7$",[r"$x = \log_{20} 28$",r"$x = \dfrac{7}{5}$",r"$x = \log_7 5$"],r"$5^x = 7$.")
Q("M",0,r"What is the inverse of $f(x) = 2 \cdot 3^{x-1} + 4$?",r"$f^{-1}(x) = \log_3\left(\dfrac{x - 4}{2}\right) + 1$",[r"$f^{-1}(x) = \log_3\left(\dfrac{x - 4}{2}\right) - 1$",r"$f^{-1}(x) = \log_3\left(\dfrac{x}{2} - 4\right) + 1$",r"$f^{-1}(x) = \dfrac{\log_3(x - 4)}{2} + 1$"],r"Subtract $4$, divide by $2$, take $\log_3$, then add $1$.")
Q("H",0,r"What are all real solutions of $e^{2x} - 3e^x - 4 = 0$?",r"$x = \ln 4$ only",[r"$x = \ln 4$ and $x = 0$",r"$x = 4$ and $x = -1$",r"There are no real solutions."],r"$(e^x - 4)(e^x + 1) = 0$. $e^x = -1$ has no real solution.")
Q("H",0,r"What is the solution set of $\log_2(x - 3) \le 4$?",r"$3 < x \le 19$",[r"$x \le 19$",r"$0 < x \le 19$",r"$3 < x \le 11$"],r"$x - 3 \le 16$ gives $x \le 19$, and the logarithm needs $x > 3$.")
Q("H",0,r"What is the solution set of $\left(\dfrac{1}{2}\right)^x > 8$?",r"$x < -3$",[r"$x > -3$",r"$x > 3$",r"$x < 3$"],r"$2^{-x} > 2^3$ gives $-x > 3$, so $x < -3$.")
Q("M",1,r"What is the solution of $3(1.25)^{x} = 2^{x} + 1$ with $x > 0$?",r"$1.800$",[r"$1.000$",r"$4.772$",r"$2.340$"],r"Graph both sides and use intersect: $x \approx 1.800$.")
Q("M",1,r"What is the solution of $\ln(x + 4) = 6 - x$?",r"$3.929$",[r"$2.071$",r"$6.000$",r"$1.386$"],r"The graphs meet once, at about $(3.929, 2.071)$. The solution is the $x$-coordinate.")
Q("H",1,r"For which values of $x$ is $5 - 2^{x} > \ln(x + 3)$?",r"$-3 < x < 1.781$",[r"$x < 1.781$",r"$x > 1.781$",r"$-3 < x < 2.322$"],r"The graphs meet at $x \approx 1.781$. The logarithm is defined only for $x > -3$.")
F("Symbolic Manipulations",0,"H",r"""**Part A**
(i) Solve $\log_2(x + 6) - \log_2(x - 1) = 3$.
(ii) Solve $9^{x} - 4 \cdot 3^{x} + 3 = 0$.

**Part B**
(i) Solve $\ln(2x - 1) < 0$.
(ii) Give the exact solution of $6e^{0.5x} = 42$.

**Part C** Let $f(x) = 4\log_3(x + 2) - 8$.
(i) Find $f^{-1}(x)$.
(ii) Solving $\log x + \log(x + 3) = 1$ gives $x = 2$ and $x = -5$ in the algebra. Explain which must be rejected and why.""",
["A(i): x = 2","A(ii): x = 0 and x = 1","B(i): 1/2 < x < 1","B(ii): x = 2 ln 7","C(i): f^-1(x) = 3^((x + 8)/4) - 2","C(ii): reject x = -5, because log(-5) (a negative input) is not defined"],
r"""**A** (i) $\dfrac{x + 6}{x - 1} = 8$ gives $7x = 14$, so $x = 2$. Both logarithms are defined. (ii) Let $u = 3^x$: $(u - 1)(u - 3) = 0$, so $x = 0$ or $x = 1$.

**B** (i) $0 < 2x - 1 < 1$, so $\dfrac{1}{2} < x < 1$. (ii) $e^{0.5x} = 7$, so $x = 2\ln 7$.

**C** (i) $\log_3(y + 2) = \dfrac{x + 8}{4}$, so $f^{-1}(x) = 3^{(x+8)/4} - 2$. (ii) Reject $x = -5$. The inputs $x$ and $x + 3$ would be negative, and logarithms of negative numbers are not real.""")
s1=brentq(lambda x:3*1.25**x-2**x-1,.5,6); s2=brentq(lambda x:log(x+4)-6+x,0,6); s3=brentq(lambda x:5-2**x-log(x+3),0,3); ck((s1,1.800),(s2,3.929),(log(s2+4),2.071),(s3,1.781))

topic("2.14 Logarithmic Function Context and Data Modeling", "M0 L0 M0 L0 M0", r"""## AP exam focus: when is a model logarithmic?
Look for inputs that change by a constant **ratio** while outputs change by a constant **amount**.

:::example Building the model
$f(x) = a + b\ln x$, with $f(1) = 20$ and $f(e) = 26$. Find $f(x)$.
:::solution
$f(1) = a = 20$, and $f(e) = a + b = 26$, so $b = 6$: $f(x) = 20 + 6\ln x$.
:::
:::

:::tip Calculator skill
**LnReg** gives $y = a + b\ln x$. All inputs must be positive.
:::

:::warning
Logarithmic models keep increasing, but more and more slowly. The rate of change is positive and decreasing.
:::
""")
Q("L",0,r"The model $h(t) = 12 + 5\log_2 t$ gives the height of a plant, in cm, after $t$ weeks, $t \ge 1$. What is the height at $t = 8$?",r"$27$ cm",[r"$52$ cm",r"$22$ cm",r"$17$ cm"],r"$12 + 5(3) = 27$.")
Q("M",0,"Which model fits the data?¶"+T("x",[1,3,9,27],"y",[4,10,16,22]),r"$y = 4 + 6\log_3 x$",[r"$y = 4 \cdot 6^x$",r"$y = 4 + 3x$",r"$y = 6 + 4\log_3 x$"],r"Each time $x$ is multiplied by $3$, $y$ increases by $6$, and $y = 4$ when $x = 1$.")
Q("M",0,r"For the model $S(n) = 40 + 15\log n$, what happens to $S$ when $n$ is multiplied by $100$?",r"It increases by $30$.",[r"It is multiplied by $30$.",r"It increases by $15$.",r"It increases by $1500$."],r"$15\log 100 = 30$.")
Q("H",0,r"A logarithmic model $f(x) = a + b\log_2 x$ has $f(2) = 11$ and $f(16) = 5$. What is $f(1)$?",r"$13$",[r"$9$",r"$17$",r"$11$"],r"$a + b = 11$ and $a + 4b = 5$, so $b = -2$ and $a = 13 = f(1)$.")
Q("H",0,r"The number of new words a student remembers is modeled by $W(d) = 10 + 8\ln d$ after $d$ days, $d \ge 1$. Which describes the rate of change of $W$?",r"Positive and decreasing",[r"Positive and increasing",r"Negative and decreasing",r"Constant"],r"The graph is increasing and concave down.")
Q("M",0,r"The time to reach a population $P$ is $t(P) = 5\log_2\left(\dfrac{P}{100}\right)$ hours. Which gives the population at time $t$?",r"$P = 100 \cdot 2^{t/5}$",[r"$P = 100 \cdot 2^{5t}$",r"$P = 100 \cdot 5^{t/2}$",r"$P = 2^{t/5} + 100$"],r"$\dfrac{t}{5} = \log_2\dfrac{P}{100}$, so $\dfrac{P}{100} = 2^{t/5}$.")
X,Y=[1,2,4,7,10,15],[5.1,8.4,12.2,14.9,16.7,18.9]; A,B=lnreg(X,Y)
Q("M",1,"Logarithmic regression $y = a + b\\ln x$ is used on the data.¶"+T("x",X,"y",Y)+r"¶What does the model predict at $x = 20$?",r"About $%.3f$"%(A+B*log(20)),[r"About $%.3f$"%(18.9+5*(18.9-16.7)/5),r"About $25.200$",r"About $%.3f$"%(A+B*log10(20))],r"The regression is about $y = %.3f + %.3f\ln x$. At $x = 20$ it gives about $%.3f$."%(A,B,A+B*log(20)))
Q("M",1,r"The model $T(x) = 3.2 + 4.5\ln x$ gives a time in seconds for $x$ items. For how many items is the time $15$ seconds?",r"About $13.766$",[r"About $15.386$",r"About $28.032$",r"About $2.622$"],r"$\ln x = \dfrac{11.8}{4.5}$, so $x = e^{2.622} \approx 13.766$.")
ck((exp(11.8/4.5),13.766),(3.2+4.5*log(15),15.386),(exp(15/4.5),28.032))
Q("H",1,r"A model is $f(x) = 6 + 2.4\ln x$ for $x \ge 1$. What is the average rate of change of $f$ over $[1, 10]$ compared with over $[10, 100]$?",r"$10$ times as large",[r"The same",r"$2.4$ times as large",r"$100$ times as large"],r"Both changes in output are $2.4\ln 10 \approx 5.526$, but the intervals have lengths $9$ and $90$: $0.614$ and $0.0614$.")
ck((2.4*log(10)/9,.614))
Q("H",0,r"Why must the domain of the model $f(x) = 30 - 7\ln x$, for the price of a used item after $x$ years, be restricted for large $x$?",r"The model eventually gives negative prices.",[r"The model eventually starts to increase.",r"The logarithm is not defined for large $x$.",r"The model approaches a horizontal asymptote at $30$."],r"$-7\ln x$ decreases without bound, so the output becomes negative after about $e^{30/7} \approx 73$ years.")
ck((exp(30/7),72.7),tol=.1)
F("Modeling a Non-Periodic Context",1,"H",r"""A student learns vocabulary. After $1$ hour of study the student knows $24$ words, and after $4$ hours the student knows $45$ words. The number of words known is modeled by $W(t) = a + b\ln t$ for $t \ge 1$.

**Part A**
(i) Write two equations that can be used to find $a$ and $b$.
(ii) Find $a$ and $b$ as decimal approximations.

**Part B**
(i) Find the average rate of change of $W$ from $t = 1$ to $t = 4$, with units.
(ii) Interpret your answer to (i) in context.

**Part C**
(i) Use the average rate of change from part B to estimate $W(8)$, starting from $W(4)$. Compare it with $W(8)$ from the model.
(ii) Explain, using the shape of the graph of $W$, why the estimate is greater than the model for all $t > 4$.""",
["A(i): 24 = a + b ln 1 and 45 = a + b ln 4","A(ii): a = 24 and b is about 15.148","B(i): 7 words per hour, with units","B(ii): from 1 hour to 4 hours of study the student learned 7 words per hour on average","C(i): estimate 73, which is greater than W(8), about 55.5","C(ii): W is concave down, so its rate of change decreases and the graph lies below the secant line for t > 4"],
r"""**A** (i) $24 = a + b\ln 1$ and $45 = a + b\ln 4$. (ii) $a = 24$ and $b = \dfrac{21}{\ln 4} \approx 15.148$.

**B** (i) $\dfrac{45 - 24}{3} = 7$ words per hour. (ii) From $1$ to $4$ hours of study, the student learned an average of $7$ words per hour.

**C** (i) The estimate is $45 + 4(7) = 73$. The model gives $W(8) = 24 + 15.148\ln 8 \approx 55.5$, so the estimate is greater. (ii) $W$ is concave down. Its rate of change keeps decreasing, so for $t > 4$ the graph lies below the secant line.""")
ck((21/log(4),15.148),(24+21/log(4)*log(8),55.5))

topic("2.15 Semi-log Plots", "M0 M0 M0 M0 H0", r"""## AP exam focus: reading a semi-log plot
On a semi-log plot the **vertical** axis is logarithmic. Exponential data then look **linear**.

$$y = ab^x \quad\Longrightarrow\quad \log_n y = (\log_n b)\,x + \log_n a$$

So the slope is $\log_n b$ and the intercept is $\log_n a$.

:::example From line to model
A semi-log plot shows the line $\log y = 0.301x + 1$. Find the model.
:::solution
$b = 10^{0.301} \approx 2$ and $a = 10^1 = 10$, so $y \approx 10 \cdot 2^x$.
:::
:::

:::tip Why use one?
Data that range from tiny to huge can be read on one graph, and it is easy to **see** whether growth is exponential.
:::
""")
Q("L",0,r"The vertical axis of a semi-log plot is marked $1, 10, 100, 1000$ at equal spaces. What is the value halfway (in distance) between $10$ and $100$?",r"$10\sqrt{10} \approx 31.6$",[r"$55$",r"$50$",r"$45$"],r"Halfway on the logarithmic scale is $\log y = 1.5$, so $y = 10^{1.5}$.")
ck((10**1.5,31.62),tol=.01)
Q("M",0,"Data are graphed on a semi-log plot, as shown."+G("semilog","Semi-log plot")+r"Which model fits the data?",r"$y = 10 \cdot 10^{x/2}$",[r"$y = 10 \cdot 10^{2x}$",r"$y = 10 + 990x$",r"$y = 10 \cdot 100^{x}$"],r"The points $(0, 10)$ and $(4, 1000)$ are on the line. $\log y$ goes from $1$ to $3$ in $4$ units, so the slope is $\dfrac{1}{2}$.")
Q("M",0,r"The function $y = 5 \cdot 100^x$ is graphed on a semi-log plot with $\log y$ on the vertical axis. What are the slope and intercept of the line?",r"Slope $2$, intercept $\log 5$",[r"Slope $100$, intercept $5$",r"Slope $2$, intercept $5$",r"Slope $\log 5$, intercept $2$"],r"$\log y = \log 5 + x\log 100 = 2x + \log 5$.")
Q("M",0,r"On a semi-log plot, data points lie close to a line with **negative** slope. Which describes the data?",r"Exponential decay",[r"Linear decrease",r"Exponential growth",r"Negative outputs"],r"A negative slope means $\log b < 0$, so $0 < b < 1$. The outputs are still positive.")
Q("H",0,r"Two data sets appear as parallel lines on the same semi-log plot. Which must be true about their models $y = a_1b_1^x$ and $y = a_2b_2^x$?",r"$b_1 = b_2$ and $a_1 \ne a_2$",[r"$a_1 = a_2$ and $b_1 \ne b_2$",r"$a_1 = b_1$ and $a_2 = b_2$",r"$a_1 - a_2 = b_1 - b_2$"],r"Equal slopes mean $\log b_1 = \log b_2$. Different lines have different intercepts.")
Q("H",0,r"A semi-log plot uses $\log_2 y$ on the vertical axis. The line passes through $(0, 3)$ and $(2, 7)$, where the second coordinate is $\log_2 y$. What is $y$ in terms of $x$?",r"$y = 8 \cdot 4^x$",[r"$y = 3 + 2x$",r"$y = 3 \cdot 2^x$",r"$y = 8 \cdot 2^x$"],r"$\log_2 y = 2x + 3$, so $y = 2^3 \cdot (2^2)^x = 8 \cdot 4^x$.")
Q("M",0,"Values are shown.¶"+T("x",[0,1,2,3],r"\log y",["0.5","0.8","1.1","1.4"])+r"¶Which must be true about $y$ as a function of $x$?",r"It is exponential, because $\log y$ is linear in $x$.",[r"It is linear, because $\log y$ is linear in $x$.",r"It is logarithmic, because logarithms are used.",r"It is quadratic, because the differences are $0.3$."],r"A constant difference of $0.3$ in $\log y$ means $y$ is multiplied by $10^{0.3} \approx 2$ each time.")
Q("M",1,r"A line on a semi-log plot has equation $\log y = 0.176x + 0.845$. Which exponential model is it?",r"$y \approx 6.998(1.500)^x$",[r"$y \approx 0.845(0.176)^x$",r"$y \approx 1.500(6.998)^x$",r"$y \approx 2.328(1.192)^x$"],r"$a = 10^{0.845} \approx 6.998$ and $b = 10^{0.176} \approx 1.500$. The last option uses $e$ instead of $10$.")
ck((10**.845,6.998),(10**.176,1.500),(exp(.845),2.328),(exp(.176),1.192))
X,Y=[0,1,2,3,4],[3.1,7.9,20.5,51.0,130.2]; sl,ic=np.polyfit(X,np.log10(Y),1)
Q("M",1,"The data are graphed on a semi-log plot with $\\log y$ on the vertical axis.¶"+T("x",X,"y",Y)+r"¶What is the slope of the linear regression for $\log y$ against $x$?",r"About $%.3f$"%sl,[r"About $%.3f$"%np.polyfit(X,Y,1)[0],r"About $%.3f$"%10**sl,r"About $%.3f$"%ic],r"Put $\log y$ in a list and find the linear regression: $\log y \approx %.3fx + %.3f$. So $b \approx 10^{%.3f} \approx %.3f$."%(sl,ic,sl,10**sl))
Q("H",1,r"On a semi-log plot with $\ln P$ on the vertical axis, a population is the line $\ln P = 0.035t + 4.6$, with $t$ in years. What is the doubling time?",r"$19.804$ years",[r"$28.571$ years",r"$8.601$ years",r"$57.143$ years"],r"$P = e^{4.6}e^{0.035t}$. Solve $e^{0.035t} = 2$: $t = \dfrac{\ln 2}{0.035} \approx 19.804$.")
ck((log(2)/.035,19.804),(log10(2)/.035,8.601))
F("Function Concepts",1,"H","The number of cases of an illness is recorded.¶"+T("d",[0,2,4,6],"C(d)",[20,45,101,228])+r"""

**Part A**
(i) Find $\log C$ for each value of $d$, to three decimal places.
(ii) Explain why a semi-log plot of these data is nearly linear.

**Part B** The line of best fit on the semi-log plot is $\log C = 0.176d + 1.301$.
(i) Write $C$ as an exponential function of $d$.
(ii) Interpret the base of your function in context, if $d$ is in days.

**Part C**
(i) Use the model to predict the number of cases on day $10$.
(ii) Explain one advantage of a semi-log plot over an ordinary plot for these data.""",
["A(i): 1.301, 1.653, 2.004 and 2.358","A(ii): log C increases by a nearly constant amount (about 0.352) for each equal step of 2 in d","B(i): C = 10^1.301 * (10^0.176)^d, about 20(1.5)^d","B(ii): the number of cases is multiplied by about 1.5 (grows about 50 percent) each day","C(i): about 1150 (accept 1140 to 1160)","C(ii): it shows small and large values clearly on one graph, or it makes exponential growth easy to recognize as a line"],
r"""**A** (i) $1.301,\ 1.653,\ 2.004,\ 2.358$. (ii) For each step of $2$ in $d$, $\log C$ increases by about $0.352$, which is nearly constant.

**B** (i) $C(d) = 10^{1.301}\left(10^{0.176}\right)^d \approx 20(1.5)^d$. (ii) The number of cases is multiplied by about $1.5$ each day, a growth of about $50\%$ per day.

**C** (i) $10^{0.176(10) + 1.301} = 10^{3.061} \approx 1151$ cases. (ii) Values from $20$ to more than $1000$ can be read on one graph, and exponential growth is easy to recognize because it appears as a line.""")
ck((log10(45),1.653),(log10(101),2.004),(log10(228),2.358)); ck((10**3.061,1151),tol=1)
