# AP Precalculus Unit 1 course pack: source for content/ap-precalculus/packs/unit-1.json. Build: python3 scripts/ap-precalculus/build.py
# Q(difficulty L/M/H, calculator 0/1, stem, correct, [three wrong], explanation). "¶" = new paragraph.
from lib import *
IMG = "/course-img/ap-precalc/"
CUBIC = "¶![Graph of f](" + IMG + "u1-cubic.svg)¶"
QUART = "¶![Graph of p](" + IMG + "u1-quartic.svg)¶"
RAT1 = "¶![Graph of r](" + IMG + "u1-rational-a.svg)¶"
RAT2 = "¶![Graph of r](" + IMG + "u1-rational-b.svg)¶"
HOLE = "¶![Graph of r](" + IMG + "u1-hole.svg)¶"
PIECE = "¶![Graph of f](" + IMG + "u1-piecewise.svg)¶"
RES = "¶![Residual plot](" + IMG + "u1-residuals.svg)¶"

topic("1.1 Change in Tandem", tags="M0 L0 M0 H0 M0",
focus=r"""## AP exam focus: reading change from a graph
Two separate questions are always being asked. **Which way** is the output moving (increasing or decreasing)? And **how is the rate itself changing** (concave up or concave down)?

| | Concave up (rate increasing) | Concave down (rate decreasing) |
|---|---|---|
| **Increasing** | rises, getting steeper | rises, levelling off |
| **Decreasing** | falls, levelling off | falls, getting steeper |

:::example Four behaviours in one sentence each
A tank's depth is increasing and concave down. What does that say in words?
:::solution
The depth is going up, but it goes up by **less and less** in each equal time interval. The rate of change is positive and decreasing.
:::
:::

:::warning
"Decreasing at a decreasing rate" is easy to misread. On the exam, say it precisely: "the function is decreasing **and its rate of change is increasing**" (the rate goes from very negative towards zero).
:::
""")
Q("L",0,"The graph of $f$ on $0 \\le x \\le 8$ is shown."+CUBIC+"On which interval is $f$ decreasing?","$2 < x < 6$",["$0 < x < 4$","$4 < x < 8$","$1 < x < 5$"],"The outputs fall as $x$ goes from $2$ to $6$. The interval is always given with **input** values; $1$ and $5$ are output values.")
Q("M",0,"The graph of $f$ on $0 \\le x \\le 8$ is shown."+CUBIC+"On which interval is $f$ both decreasing and concave up?","$4 < x < 6$",["$2 < x < 4$","$6 < x < 8$","$2 < x < 6$"],"$f$ decreases on $(2, 6)$ and is concave up on $(4, 8)$. Both are true only on $(4, 6)$.")
Q("M",0,"The graph of $f$ on $0 \\le x \\le 8$ is shown."+CUBIC+"Which statement about the rate of change of $f$ on $0 < x < 2$ is true?","It is positive and decreasing.",["It is positive and increasing.","It is negative and decreasing.","It is negative and increasing."],"$f$ is increasing there, so its rate is positive. The graph is concave down, so the rate is decreasing.")
Q("H",0,"The rate of change of a function $g$ is negative and increasing on the interval $1 < x < 5$. Which describes the graph of $g$ on that interval?","Decreasing and concave up",["Decreasing and concave down","Increasing and concave up","Increasing and concave down"],"A negative rate means $g$ decreases. An increasing rate means the graph is concave up.")
Q("M",0,"A vase is wide at the bottom and narrows steadily to the top. Water is poured in at a constant rate. Which describes the depth of the water as a function of time?","Increasing, with an increasing rate of change",["Increasing, with a decreasing rate of change","Increasing, with a constant rate of change","Decreasing, with an increasing rate of change"],"As the vase narrows, the same volume raises the water by more each second, so the depth rises faster and faster.")
Q("H",0,"The function $f$ is increasing on its whole domain and $f(2) = 7$. Which **must** be true?","If $f(a) < 7$, then $a < 2$.",["If $a > 2$, then $f(a) = 7$.","If $f(a) > 0$, then $a > 2$.","The graph of $f$ is concave up."],"For an increasing function, a smaller output can only come from a smaller input. Increasing says nothing about concavity.")
Q("M",0,"Selected values of a function $h$ are shown. $h$ does not change its direction or concavity on $0 \\le x \\le 4$.¶"+T("x",[0,1,2,3,4],"h(x)",[40,31,24,19,16])+"¶Which describes $h$ on this interval?","Decreasing and concave up",["Decreasing and concave down","Increasing and concave up","Increasing and concave down"],"The changes are $-9, -7, -5, -3$. They are negative (decreasing) and increasing (concave up).")
Q("M",1,"**(Use a graphing calculator.)** Let $f(x) = 0.2x^3 - 1.1x^2 + 0.4x + 3$. On which interval is $f$ decreasing?","$0.192 < x < 3.475$",["$x < 0.192$ only","$-1.443 < x < 2.303$","$x > 3.475$ only"],"Graph $f$ and find its local maximum ($x \\approx 0.192$) and local minimum ($x \\approx 3.475$). $f$ falls between them.")
Q("H",1,"**(Use a graphing calculator.)** For $0 \\le t \\le 10$, a pond's depth is $D(t) = 6 + 0.9t - 0.12t^2 + 0.004t^3$ meters. At what time $t$ does the depth reach its maximum on this interval?","$t = 5$",["$t = 10$","$t = 8.036$","$t = 15$"],"The graph has a local maximum at $t = 5$, where $D = 8$. The other turning point, $t = 15$, is outside the interval, and $D(10) = 7$ is smaller.")
Q("H",0,"A car travels along a straight road. Its distance from home, $s(t)$, is increasing and concave down for $0 < t < 3$. Which describes the car?","Moving away from home and slowing down",["Moving away from home and speeding up","Moving towards home and slowing down","Moving towards home and speeding up"],"Increasing distance means it moves away. Concave down means the rate of change of distance (its speed) is decreasing.")
F("Function Concepts",0,"H","The graph of the function $f$ is shown for $0 \\le x \\le 8$."+CUBIC+"""**Part A**
(i) Find the interval on which $f$ is decreasing.
(ii) Find the interval on which the graph of $f$ is concave down.

**Part B**
(i) Describe the behavior of $f$ on $4 < x < 6$. State whether $f$ is increasing or decreasing, and whether the rate of change of $f$ is increasing or decreasing.
(ii) Explain how the graph shows what the rate of change is doing on $4 < x < 6$.

**Part C**
(i) How many solutions does $f(x) = 3$ have on $0 \\le x \\le 8$? Justify using the graph.
(ii) Is the rate of change of $f$ increasing or decreasing at $x = 3$? Give a reason.""",
["A(i): states 2 < x < 6 (open or closed interval accepted)","A(ii): states 0 < x < 4 (open or closed interval accepted)","B(i): f is decreasing AND the rate of change of f is increasing","B(ii): reason refers to the graph being concave up on this interval","C(i): 3 solutions, with a reason such as the graph meeting the line y = 3 three times","C(ii): decreasing, because the graph is concave down at x = 3"],
"""**A** (i) $2 < x < 6$. (ii) $0 < x < 4$.

**B** (i) $f$ is decreasing and its rate of change is increasing. (ii) The graph is concave up on $4 < x < 6$, which means the rate of change is increasing (from negative values towards $0$).

**C** (i) Three. The horizontal line $y = 3$ meets the graph once on $(0, 2)$, once at $x = 4$ and once on $(6, 8)$. (ii) Decreasing, because the graph is concave down at $x = 3$.""")

topic("1.2 Rates of Change", tags="L0 M0 M0 M0 H0",
focus=r"""## AP exam focus: comparing rates at two points
To compare the rates of change **at** $x = a$ and $x = b$, compare average rates over **small intervals of the same size** around each point.

:::example Which point is changing faster?
For $f(x) = x^2$, compare the rates of change at $x = 1$ and $x = 4$.
:::solution
On $[1, 1.01]$ the average rate is $\dfrac{1.0201 - 1}{0.01} = 2.01$. On $[4, 4.01]$ it is $\dfrac{16.0801 - 16}{0.01} = 8.01$. So $f$ is changing faster at $x = 4$.
:::
:::

:::tip Calculator skill
Store the function as $Y_1$, then type `(Y1(4.01)-Y1(4))/0.01`. Keep full accuracy until the last step, then give **three decimal places**.
:::

:::tip Sentence frame for interpretations
"From $t = a$ to $t = b$, the [quantity] [increased/decreased] at an **average** rate of [number] [output units] per [input unit]."
:::
""")
Q("L",0,"The graph of $f$ is shown. It passes through $(0,1)$, $(2,5)$, $(4,3)$, $(6,1)$ and $(8,5)$."+CUBIC+"What is the average rate of change of $f$ over $[2, 6]$?","$-1$",["$1$","$-4$","$-\\dfrac{1}{4}$"],"$\\dfrac{f(6) - f(2)}{6 - 2} = \\dfrac{1 - 5}{4} = -1$.")
Q("M",0,"The graph of $f$ is shown. It passes through $(0,1)$, $(2,5)$, $(4,3)$, $(6,1)$ and $(8,5)$."+CUBIC+"Over which interval is the average rate of change of $f$ greatest?","$[0, 2]$",["$[0, 8]$","$[2, 4]$","$[4, 8]$"],"The average rates are $2$ on $[0, 2]$, $0.5$ on $[0, 8]$, $-1$ on $[2, 4]$ and $0.5$ on $[4, 8]$.")
Q("M",0,"The average rate of change of $g$ over $[3, 7]$ is $-2.5$, and $g(3) = 14$. What is $g(7)$?","$4$",["$24$","$11.5$","$-3.5$"],"The change is $-2.5 \\times 4 = -10$, so $g(7) = 14 - 10 = 4$.")
Q("M",0,"Let $f(x) = \\dfrac{6}{x}$. What is the average rate of change of $f$ over $[a, 2a]$, where $a > 0$?","$-\\dfrac{3}{a^2}$",["$-\\dfrac{3}{a}$","$\\dfrac{3}{a^2}$","$-\\dfrac{6}{a^2}$"],"$\\dfrac{\\frac{6}{2a} - \\frac{6}{a}}{2a - a} = \\dfrac{-\\frac{3}{a}}{a} = -\\dfrac{3}{a^2}$.")
Q("H",0,"Values of a function $f$ are shown.¶"+T("x",["1.99","2","2.01","4.99","5","5.01"],"f(x)",["6.98","7","7.02","9.97","10","10.03"])+"¶Which is the best comparison of the rates of change of $f$ at $x = 2$ and $x = 5$?","The rate at $x = 5$ is greater: about $3$ compared with about $2$.",["The rate at $x = 5$ is greater: about $10$ compared with about $7$.","The rate at $x = 2$ is greater: about $3$ compared with about $2$.","The rates are equal because the intervals have equal length."],"Near $x = 2$: $\\dfrac{0.02}{0.01} = 2$. Near $x = 5$: $\\dfrac{0.03}{0.01} = 3$. Outputs $7$ and $10$ are not rates.")
Q("M",1,"**(Use a graphing calculator.)** What is the average rate of change of $f(x) = \\sqrt{x^3 + 2}$ over $[1.5, 4.2]$?","$2.372$",["$6.404$","$0.422$","$4.055$"],"$\\dfrac{f(4.2) - f(1.5)}{2.7} \\approx \\dfrac{6.404}{2.7} \\approx 2.372$. The value $6.404$ is only the change in output.")
Q("M",1,"**(Use a graphing calculator.)** Let $g(x) = \\dfrac{5x}{x^2 + 1}$. Which is the best estimate of the rate of change of $g$ at $x = 2$?","$-0.6$",["$2$","$0.6$","$-0.25$"],"Use a small interval: $\\dfrac{g(2.001) - g(1.999)}{0.002} \\approx -0.600$. Note that $g(2) = 2$ is the output, not the rate.")
Q("H",1,"**(Use a graphing calculator.)** The mass of a sample is $M(t) = 80 - 3t^{1.4}$ grams after $t$ hours, $0 \\le t \\le 8$. Which statement is true?","The average rate of change of $M$ over $[0, 8]$ is about $-6.892$ grams per hour.",["The average rate of change of $M$ over $[0, 8]$ is about $-55.138$ grams per hour.","The sample loses mass at a constant rate of about $6.892$ grams per hour.","The mass at $t = 8$ is about $6.892$ grams."],"$M(8) \\approx 24.862$, so $\\dfrac{24.862 - 80}{8} \\approx -6.892$ grams per hour. The rate is not constant because $M$ is not linear.")
Q("H",0,"The graph of $f$ is concave up everywhere, and the average rate of change of $f$ over $[1, 3]$ is $4$. Which could be the average rate of change of $f$ over $[3, 5]$?","$6$",["$4$","$2$","$-4$"],"When a graph is concave up, average rates over consecutive equal-length intervals increase, so the next one must be greater than $4$.")
Q("H",0,"$P(d)$ is the water pressure, in kilopascals, at a depth of $d$ meters. Which are the units of the rate of change of $P$, and what does a rate of $9.8$ mean?","Kilopascals per meter; pressure rises by about $9.8$ kPa for each extra meter of depth.",["Meters per kilopascal; depth rises by about $9.8$ m for each extra kPa.","Kilopascals; the pressure is $9.8$ kPa at that depth.","Kilopascals per second; pressure rises by about $9.8$ kPa each second."],"The units are output units per input unit: kilopascals per meter.")
F("Modeling a Non-Periodic Context",1,"H","""**(Graphing calculator required.)** The concentration of a medicine in a patient's blood is modeled by $C(t) = \\dfrac{40t + 15}{t^2 + 9}$ milligrams per liter, where $t$ is the time in hours after the dose, $0 \\le t \\le 12$.

**Part A**
(i) Find $C(2)$ and $C(6)$.
(ii) Find the average rate of change of $C$ from $t = 2$ to $t = 6$, with units.

**Part B**
(i) Use the average rate of change from part A to estimate $C(8)$, starting from $C(6)$.
(ii) Is this estimate greater than or less than the value given by the model? Show the values you compare.

**Part C**
(i) Estimate the rate of change of $C$ at $t = 2$ using a small interval.
(ii) Interpret your answer to (i) in context, with units.""",
["A(i): C(2) is about 7.308 and C(6) is about 5.667","A(ii): about -0.410 with units of mg per liter per hour","B(i): about 4.846 (5.667 + 2 x -0.410); accept 4.846 to 4.847","B(ii): greater, comparing with C(8), about 4.589","C(i): about 0.828 (accept 0.81 to 0.85), with a small interval around t = 2 shown","C(ii): at 2 hours after the dose the concentration is increasing at about 0.828 mg per liter per hour"],
"""**A** (i) $C(2) = \\dfrac{95}{13} \\approx 7.308$ and $C(6) = \\dfrac{255}{45} \\approx 5.667$. (ii) $\\dfrac{5.667 - 7.308}{4} \\approx -0.410$ mg/L per hour.

**B** (i) $5.667 + 2(-0.410) \\approx 4.846$ mg/L. (ii) The model gives $C(8) = \\dfrac{335}{73} \\approx 4.589$, so the estimate is **greater**.

**C** (i) $\\dfrac{C(2.001) - C(1.999)}{0.002} \\approx 0.828$. (ii) Two hours after the dose, the concentration is increasing at a rate of about $0.828$ milligrams per liter per hour.""")

topic("1.3 Rates of Change in Linear and Quadratic Functions", tags="M0 M0 L0 M0 M0",
focus=r"""## AP exam focus: the "rate of the rate"
For **equal-length** input intervals:

- **Linear**: average rates of change are constant, so the rate of the rate is $0$.
- **Quadratic** $ax^2 + bx + c$: average rates change by a constant amount. For intervals of length $1$, that amount is $2a$.

:::example Finding $a$ from average rates
Over consecutive intervals of length $1$, a quadratic has average rates $3, 9, 15$. Find $a$.
:::solution
They go up by $6$ each time, so $2a = 6$ and $a = 3$.
:::
:::

:::key Secant lines and concavity
On $[a, b]$, a concave **up** graph lies **below** its secant line, so the line overestimates between the endpoints. A concave **down** graph lies **above** its secant line, so the line underestimates.
:::

:::warning Check the spacing
Always check that the input values are equally spaced before you compare changes in the output.
:::
""")
Q("L",0,"What is the average rate of change of $f(x) = 7 - 3x$ over the interval $[2, 100]$?","$-3$",["$7$","$-294$","$-\\dfrac{1}{3}$"],"For a linear function, the average rate of change is the slope on every interval.")
Q("M",0,"For $f(x) = 3x^2 - 2x + 1$, the average rates of change over consecutive intervals of length $1$ change by what amount each time?","$6$",["$3$","$-2$","$4$"],"For $ax^2 + bx + c$ and intervals of length $1$, the amount is $2a = 6$.")
Q("M",0,"Selected values of a function $f$ are shown.¶"+T("x",[0,2,4,6,8],"f(x)",[1,9,25,49,81])+"¶Which function type fits the data, and why?","Quadratic, because the average rates over equal intervals change by a constant amount",["Linear, because the inputs change by a constant amount","Quadratic, because the outputs are all perfect squares","Cubic, because the outputs increase faster and faster"],"The average rates are $4, 8, 12, 16$. They go up by $4$ each time, so the function is quadratic: $f(x) = (x+1)^2$.")
Q("M",0,"The secant line of $f(x) = x^2 - 4x$ through the points where $x = 1$ and $x = 5$ has which equation?","$y = 2x - 5$",["$y = 2x - 3$","$y = 4x - 7$","$y = -2x - 1$"],"$f(1) = -3$ and $f(5) = 5$, so the slope is $\\dfrac{8}{4} = 2$. Then $y = -3 + 2(x - 1) = 2x - 5$.")
Q("H",0,"The graph of a quadratic function $f$ opens downward. $L$ is the secant line through $(1, f(1))$ and $(4, f(4))$. Which must be true for $1 < x < 4$?","$f(x) > L(x)$",["$f(x) < L(x)$","$f(x) = L(x)$ at exactly one point","$f$ is increasing"],"A graph that is concave down lies above its secant line between the two points.")
Q("H",0,"A quadratic function $f$ has average rate of change $5$ on $[0, 2]$ and $-3$ on $[2, 4]$. What is the average rate of change of $f$ on $[1, 3]$?","$1$",["$2$","$-1$","$0$"],"For a quadratic, average rates over equal-length intervals change linearly. $[1, 3]$ is midway between the other two, so its rate is $\\dfrac{5 + (-3)}{2} = 1$.")
Q("M",1,"**(Use a graphing calculator.)** Let $f(x) = -0.35x^2 + 4.1x + 2.6$. What is the average rate of change of $f$ over $[3.2, 7.5]$?","$0.355$",["$1.527$","$-0.700$","$4.100$"],"$\\dfrac{f(7.5) - f(3.2)}{4.3} = \\dfrac{13.6625 - 12.136}{4.3} \\approx 0.355$.")
Q("H",1,"**(Use a graphing calculator.)** A ball's height is $h(t) = -4.9t^2 + 18.3t + 1.6$ meters after $t$ seconds. Over which interval is the average rate of change of $h$ closest to $0$?","$[1, 2.7]$",["$[0, 1]$","$[2, 3]$","$[0, 3]$"],"For this quadratic, the average rate on $[a, b]$ is $18.3 - 4.9(a + b)$: $13.4$ on $[0, 1]$, about $0.17$ on $[1, 2.7]$, $-6.2$ on $[2, 3]$ and $3.6$ on $[0, 3]$.")
Q("M",0,"Over consecutive intervals of length $1$, the average rates of change of $g$ are $8, 8, 8, 8$. Over the same intervals, those of $h$ are $8, 6, 4, 2$. Which is true?","$g$ is consistent with a linear function and $h$ with a quadratic function.",["Both are consistent with linear functions.","$g$ is consistent with a quadratic function and $h$ with a linear function.","$h$ is decreasing on all four intervals."],"Constant rates suggest linear; rates that change by a constant amount suggest quadratic. $h$ is still increasing because its rates are positive.")
Q("H",0,"The average rate of change of $f(x) = x^2 + bx$ over $[k, k + 4]$ is $0$. In terms of $k$, what is $b$?","$-2k - 4$",["$2k + 4$","$-2k$","$-k - 4$"],"The average rate is $\\dfrac{(k+4)^2 - k^2 + 4b}{4} = 2k + 4 + b$. Setting this equal to $0$ gives $b = -2k - 4$.")
F("Function Concepts",0,"M","A drone's height $H(t)$, in meters, is recorded at selected times $t$, in seconds.¶"+T("t",[0,1,2,3,4],"H(t)",[5,12,17,20,21])+"""

**Part A**
(i) Find the average rate of change of $H$ over each of the intervals $[0,1]$, $[1,2]$, $[2,3]$ and $[3,4]$.
(ii) Explain why a quadratic model is appropriate for these data.

**Part B**
(i) Find a quadratic function $H(t) = at^2 + bt + c$ that fits all the data.
(ii) Use the pattern in the average rates to predict the average rate of change over $[4, 5]$.

**Part C**
(i) Write an equation of the secant line through $(1, H(1))$ and $(4, H(4))$.
(ii) For $1 < t < 4$, does the secant line overestimate or underestimate $H(t)$? Give a reason.""",
["A(i): 7, 5, 3 and 1 (meters per second)","A(ii): over equal-length intervals the average rates change by a constant amount (-2)","B(i): H(t) = -t^2 + 8t + 5","B(ii): -1 meter per second","C(i): y = 3t + 9 or an equivalent form","C(ii): underestimates, because the graph of H is concave down (or rates are decreasing)"],
"""**A** (i) $7, 5, 3, 1$ meters per second. (ii) The time intervals have equal length and the average rates change by a constant $-2$.

**B** (i) $c = 5$ and $2a = -2$, so $a = -1$. From $H(1) = 12$: $-1 + b + 5 = 12$, so $b = 8$ and $H(t) = -t^2 + 8t + 5$. (ii) $1 - 2 = -1$ meter per second.

**C** (i) Slope $\\dfrac{21 - 12}{3} = 3$, so $y = 12 + 3(t - 1) = 3t + 9$. (ii) It **underestimates**: $H$ is concave down, so its graph lies above the secant line between the two points.""")

topic("1.4 Polynomial Functions and Rates of Change", tags="M0 M0 M0 H0 L0",
focus=r"""## AP exam focus: what must be true?
:::key Facts used again and again
- A polynomial has a **local extremum** where it switches between increasing and decreasing. An endpoint that is included in a restricted domain can also be one.
- Between **two distinct real zeros** of a nonconstant polynomial there is at least one local extremum.
- An **even-degree** polynomial always has a global maximum or a global minimum.
- A **point of inflection** is where the graph changes concavity, which is where the rate of change switches between increasing and decreasing.
:::

:::example Counting from a description
A polynomial $p$ has real zeros at $-1$, $2$ and $6$ only. What is the least number of local extrema?
:::solution
There is at least one between $-1$ and $2$ and one between $2$ and $6$, so at least **two**.
:::
:::

:::tip Calculator skill
Use the **maximum** and **minimum** tools on the graph for extrema. Zoom out first, so that you do not miss one outside the standard window.
:::
""")
Q("L",0,"What is the degree of $p(x) = 5 - 2x + 7x^3 - x^4$ and what is its leading coefficient?","Degree $4$, leading coefficient $-1$",["Degree $4$, leading coefficient $5$","Degree $3$, leading coefficient $7$","Degree $4$, leading coefficient $1$"],"The leading term is the one with the highest power, $-x^4$, wherever it is written.")
Q("M",0,"The graph of a polynomial $p$ is shown. Assume all extrema are visible."+QUART+"How many local extrema and how many points of inflection does the graph have?","$3$ local extrema and $2$ points of inflection",["$3$ local extrema and $3$ points of inflection","$2$ local extrema and $2$ points of inflection","$4$ local extrema and $2$ points of inflection"],"The graph turns three times. Its concavity goes up, down, up, which changes twice.")
Q("M",0,"A polynomial $p$ has exactly four distinct real zeros. What is the least number of local extrema that $p$ can have?","$3$",["$4$","$2$","$1$"],"There is at least one local extremum between each pair of neighboring zeros, and four zeros make three such gaps.")
Q("H",0,"The rate of change of a polynomial $p$ is negative and decreasing for $x < 3$, and negative and increasing for $x > 3$. What does the graph of $p$ have at $x = 3$?","A point of inflection, but no local extremum",["A local minimum","A local maximum","A local minimum and a point of inflection"],"The rate changes from decreasing to increasing, so concavity changes. The rate stays negative, so $p$ keeps decreasing and does not turn.")
Q("M",0,"Which polynomial **must** have a global maximum?","$p(x) = -3x^6 + x^5 - 8$",["$p(x) = 3x^6 - x^5 - 8$","$p(x) = -3x^5 + x^4 - 8$","$p(x) = 3x^5 - x^4 + 8$"],"An even degree with a negative leading coefficient means both ends go down, so there is a highest point.")
Q("H",0,"The function $f(x) = x^3 - 12x$ is restricted to the domain $-3 \\le x \\le 5$. Where does the restricted function reach its global maximum?","$x = 5$",["$x = -2$","$x = 2$","$x = -3$"],"$f(-2) = 16$ is a local maximum, but the endpoint gives $f(5) = 125 - 60 = 65$, which is greater.")
Q("M",1,"**(Use a graphing calculator.)** What is the global minimum value of $p(x) = x^4 - 5x^3 + 3x^2 + 6x - 2$?","$-11.176$",["$3.114$","$-3.596$","$3.041$"],"The lowest point is about $(3.114, -11.176)$. The minimum **value** is the output; $-3.596$ is only a local minimum.")
Q("M",1,"**(Use a graphing calculator.)** How many local extrema does $f(x) = 0.1x^5 - x^3 + 2x + 1$ have?","$4$",["$2$","$3$","$5$"],"The graph turns at $x \\approx \\pm 0.874$ and $x \\approx \\pm 2.288$, so there are four.")
Q("H",1,"**(Use a graphing calculator.)** The profit from selling $x$ hundred items is $P(x) = -0.5x^3 + 4x^2 - 3x - 6$ thousand dollars, for $0 \\le x \\le 7$. What is the greatest profit, to the nearest dollar?","$16{,}518$ dollars",["$4{,}927$ dollars","$16{,}000$ dollars","$6{,}000$ dollars"],"The local maximum is about $(4.927, 16.518)$. The output is in thousands of dollars, so the profit is about $16{,}518$ dollars. The value $4.927$ is the input.")
Q("H",0,"A polynomial $p$ of degree $3$ has a local maximum at $x = -1$ and a local minimum at $x = 5$. Where is its point of inflection?","$x = 2$",["$x = 0$","$x = 4$","It cannot be determined."],"A cubic is symmetric about its point of inflection, so the point is midway between the two extrema: $\\dfrac{-1 + 5}{2} = 2$.")
F("Function Concepts",1,"H","""**(Graphing calculator required.)** Let $p(x) = x^4 - 5x^3 + 3x^2 + 6x - 2$.

**Part A**
(i) Find the $x$-coordinates of all local extrema of $p$.
(ii) Find the global minimum value of $p$. Explain how the degree and leading coefficient show that $p$ has a global minimum.

**Part B**
(i) Find all intervals on which $p$ is decreasing.
(ii) State the number of points of inflection of the graph of $p$. Justify your answer by describing the concavity.

**Part C**
(i) Find the average rate of change of $p$ over $[1, 3]$.
(ii) Explain why there must be a local extremum between any two distinct real zeros of a polynomial."""
,
["A(i): about -0.445, 1.082 and 3.114","A(ii): about -11.176, with the reason that the degree is even and the leading coefficient is positive","B(i): x < -0.445 and 1.082 < x < 3.114","B(ii): 2 points of inflection, because concavity changes from up to down to up","C(i): -7","C(ii): the output starts at 0, moves away from 0 and must return to 0, so the function must switch between increasing and decreasing"],
"""**A** (i) $x \\approx -0.445,\\ 1.082,\\ 3.114$. (ii) About $-11.176$. The degree ($4$) is even and the leading coefficient ($1$) is positive, so both ends rise and there is a lowest point.

**B** (i) $x < -0.445$ and $1.082 < x < 3.114$. (ii) Two. The graph is concave up, then concave down, then concave up, so concavity changes twice.

**C** (i) $\\dfrac{p(3) - p(1)}{3 - 1} = \\dfrac{-11 - 3}{2} = -7$. (ii) The polynomial is $0$ at both zeros and is not constant between them. It must leave $0$ and come back, so it switches between increasing and decreasing at least once, which gives a local extremum.""")

topic("1.5 Polynomial Functions and Complex Zeros", tags="M0 M0 L0 M0 L0",
focus=r"""## AP exam focus: zeros, factors and finite differences
:::key Finding the degree from a table
If the inputs are equally spaced, the degree of a polynomial is the least $n$ for which the **$n$th differences** of the outputs are constant.
:::

:::example Degree from differences
Outputs at $x = 0, 1, 2, 3, 4$ are $1, 2, 9, 28, 65$. What is the least possible degree?
:::solution
1st differences: $1, 7, 19, 37$. 2nd: $6, 12, 18$. 3rd: $6, 6$. These are constant, so the degree is **3**.
:::
:::

:::key Solving inequalities with zeros
At a real zero of **odd** multiplicity the sign of $p$ changes. At a real zero of **even** multiplicity it stays the same. Mark the zeros on a number line, find one sign, then move along.
:::

:::warning Count carefully
A polynomial of degree $n$ has exactly $n$ complex zeros **counting multiplicity**. Real zeros are complex numbers too. Non-real zeros of polynomials with real coefficients come in conjugate pairs $a \pm bi$.
:::
""")
Q("L",0,"What are the zeros of $p(x) = (x + 4)(x - 1)^2$, with their multiplicities?","$x = -4$ (multiplicity $1$) and $x = 1$ (multiplicity $2$)",["$x = 4$ (multiplicity $1$) and $x = -1$ (multiplicity $2$)","$x = -4$ (multiplicity $2$) and $x = 1$ (multiplicity $1$)","$x = -4$ and $x = 1$, both with multiplicity $1$"],"Set each factor equal to $0$. The exponent on each factor is the multiplicity.")
Q("M",0,"The graph of a polynomial $p$ is shown."+QUART+"Which could be an expression for $p(x)$?","$0.5(x + 2)^2(x - 1)(x - 3)$",["$0.5(x + 2)(x - 1)(x - 3)$","$0.5(x - 2)^2(x + 1)(x + 3)$","$-0.5(x + 2)^2(x - 1)(x - 3)$"],"The graph touches the axis at $x = -2$ (even multiplicity) and crosses at $x = 1$ and $x = 3$. Both ends go up, so the leading coefficient is positive.")
Q("M",0,"What is the solution set of $(x + 3)(x - 2)^2(x - 5) < 0$?","$-3 < x < 2$ or $2 < x < 5$",["$-3 < x < 5$","$x < -3$ or $x > 5$","$2 < x < 5$"],"The factor $(x - 2)^2$ is never negative, so the sign is negative between $-3$ and $5$. At $x = 2$ the product is $0$, so $x = 2$ is left out.")
Q("M",0,"Values of a polynomial $p$ are shown.¶"+T("x",[0,1,2,3,4,5],"p(x)",[2,3,10,29,66,127])+"¶What is the least possible degree of $p$?","$3$",["$2$","$4$","$5$"],"1st differences: $1, 7, 19, 37, 61$. 2nd: $6, 12, 18, 24$. 3rd: $6, 6, 6$, constant, so the degree is $3$.")
Q("H",0,"A polynomial $p$ with real coefficients has degree $5$. Its zeros include $2i$, $1 - i$ and $4$. Which is true?","$p$ has exactly one real zero.",["$p$ has exactly three real zeros.","$p$ could have $x = -4$ as another zero.","The graph of $p$ never crosses the $x$-axis."],"The conjugates $-2i$ and $1 + i$ are also zeros. That makes five zeros, of which only $4$ is real.")
Q("H",0,"The function $f$ is odd and $g$ is even. Both are polynomials. Which statement about $h(x) = f(x) \\cdot g(x)$ is true?","$h(-x) = -h(x)$, so $h$ is odd.",["$h(-x) = h(x)$, so $h$ is even.","$h$ is neither odd nor even.","$h(-x) = -h(x)$, so $h$ is even."],"$h(-x) = f(-x)g(-x) = -f(x) \\cdot g(x) = -h(x)$.")
Q("M",1,"**(Use a graphing calculator.)** What are the real zeros of $p(x) = x^3 - 4x^2 + x + 3$?","$-0.700,\\ 1.239,\\ 3.461$",["$0.132,\\ 2.535$","$-3.461,\\ -1.239,\\ 0.700$","$1.239$ only"],"Use the zero tool on the graph three times. The values $0.132$ and $2.535$ are where the graph turns.")
Q("H",1,"**(Use a graphing calculator.)** The polynomial $p(x) = x^4 - 2x^3 - 3x^2 + 5x - 4$ has how many non-real zeros?","$2$",["$0$","$1$","$4$"],"The graph crosses the $x$-axis twice, near $-1.820$ and $2.637$, and neither is repeated. The degree is $4$, so the other $4 - 2 = 2$ zeros are non-real.")
Q("M",1,"**(Use a graphing calculator.)** For which values of $x$ is $2x^3 - 3x^2 - 6x + 4 > 0$?","$-1.469 < x < 0.567$ or $x > 2.402$",["$x < -1.469$ or $0.567 < x < 2.402$","$x > 2.402$ only","$-0.618 < x < 1.618$"],"The zeros are about $-1.469$, $0.567$ and $2.402$. The graph is above the axis between the first two and after the third.")
Q("H",0,"A polynomial $p$ of degree $4$ with real coefficients has zeros $1 + 2i$ and $3$, where $3$ has multiplicity $2$. If $p(0) = 90$, what is the leading coefficient of $p$?","$2$",["$5$","$18$","$-2$"],"$p(x) = a(x^2 - 2x + 5)(x - 3)^2$, so $p(0) = 45a = 90$ and $a = 2$.")
F("Symbolic Manipulations",0,"M","""**(No calculator.)** Let $p(x) = x^3 - 4x^2 + x + 26$.

**Part A**
(i) Show that $x = -2$ is a zero of $p$.
(ii) Write $p(x)$ as the product of a linear factor and a quadratic factor.

**Part B**
(i) Find all the zeros of $p$, including non-real zeros.
(ii) Write $p(x)$ as a product of three linear factors.

**Part C** A polynomial $q$ of degree $4$ has real coefficients. Its zeros are $x = 1$, with multiplicity $2$, and $x = 2i$ and its conjugate. The graph of $q$ passes through $(0, 12)$.
(i) Find an expression for $q(x)$.
(ii) Describe the graph of $q$ at $x = 1$ and give a reason.""",
["A(i): shows p(-2) = -8 - 16 - 2 + 26 = 0 (or a division with remainder 0)","A(ii): (x + 2)(x^2 - 6x + 13)","B(i): -2, 3 + 2i and 3 - 2i","B(ii): (x + 2)(x - (3 + 2i))(x - (3 - 2i)), consistent with the zeros found","C(i): q(x) = 3(x - 1)^2(x^2 + 4) or equivalent","C(ii): the graph touches (is tangent to) the x-axis without crossing, because the multiplicity is even"],
"""**A** (i) $p(-2) = -8 - 16 - 2 + 26 = 0$. (ii) $p(x) = (x + 2)(x^2 - 6x + 13)$.

**B** (i) $x^2 - 6x + 13 = 0$ gives $x = \\dfrac{6 \\pm \\sqrt{-16}}{2} = 3 \\pm 2i$. The zeros are $-2$, $3 + 2i$ and $3 - 2i$. (ii) $p(x) = (x + 2)(x - 3 - 2i)(x - 3 + 2i)$.

**C** (i) $q(x) = a(x - 1)^2(x^2 + 4)$ and $q(0) = 4a = 12$, so $a = 3$: $q(x) = 3(x - 1)^2(x^2 + 4)$. (ii) The graph touches the $x$-axis at $x = 1$ but does not cross it, because the zero has even multiplicity.""")

topic("1.6 Polynomial Functions and End Behavior", tags="M0 M0 L0 M0 L0",
focus=r"""## AP exam focus: writing limits correctly
End behavior is always about the **leading term** $a_nx^n$, because for inputs of large size it dominates all the other terms.

| | $a_n > 0$ | $a_n < 0$ |
|---|---|---|
| **$n$ even** | up on both sides | down on both sides |
| **$n$ odd** | down left, up right | up left, down right |

:::example Full notation
Describe the end behavior of $p(x) = 7x^2 - 4x^5$.
:::solution
The leading term is $-4x^5$. So $\lim\limits_{x \to -\infty} p(x) = \infty$ and $\lim\limits_{x \to \infty} p(x) = -\infty$.
:::
:::

:::warning Common lost point
Write the whole statement: the limit symbol, $x \to \infty$ or $x \to -\infty$, the function name, and the value. "It goes up" does not earn the point.
:::
""")
Q("L",0,"What is $\\displaystyle\\lim_{x \\to \\infty} \\left(5 + 2x^3 - x^4\\right)$?","$-\\infty$",["$\\infty$","$5$","$2$"],"The leading term is $-x^4$, which decreases without bound as $x \\to \\infty$.")
Q("M",0,"The polynomial $p$ satisfies $\\displaystyle\\lim_{x \\to -\\infty} p(x) = -\\infty$ and $\\displaystyle\\lim_{x \\to \\infty} p(x) = \\infty$. Which could be $p(x)$?","$2x^3 - 9x^2 + 1$",["$-2x^3 + 9x^2 + 1$","$2x^4 - 9x^2 + 1$","$-2x^4 + 9x^3 + 1$"],"Down on the left and up on the right means odd degree with a positive leading coefficient.")
Q("M",0,"The graph of a polynomial $p$ is shown. The graph continues in the same way outside the window."+QUART+"Which must be true about the leading term $a_nx^n$ of $p$?","$a_n > 0$ and $n$ is even",["$a_n > 0$ and $n$ is odd","$a_n < 0$ and $n$ is even","$a_n < 0$ and $n$ is odd"],"Both ends go up, so the degree is even and the leading coefficient is positive.")
Q("M",0,"What are the degree and end behavior of $p(x) = -(2x - 1)^3(x + 5)^2$?","Degree $5$; $p(x) \\to \\infty$ as $x \\to -\\infty$ and $p(x) \\to -\\infty$ as $x \\to \\infty$",["Degree $5$; $p(x) \\to -\\infty$ as $x \\to -\\infty$ and $p(x) \\to \\infty$ as $x \\to \\infty$","Degree $6$; $p(x) \\to -\\infty$ on both sides","Degree $5$; $p(x) \\to -\\infty$ on both sides"],"The leading term is $-(2x)^3 \\cdot x^2 = -8x^5$: odd degree and negative.")
Q("H",0,"Let $p$ be a polynomial of even degree with $\\displaystyle\\lim_{x \\to \\infty} p(x) = -\\infty$, and let $q(x) = x \\cdot p(x)$. What is $\\displaystyle\\lim_{x \\to -\\infty} q(x)$?","$\\infty$",["$-\\infty$","$0$","It cannot be determined."],"$p$ has a negative leading coefficient, so $q$ has odd degree and a negative leading coefficient. As $x \\to -\\infty$, $q(x) \\to \\infty$.")
Q("H",0,"For which value of $k$ does $p(x) = (k - 3)x^4 + 2x^3 - x$ have $\\displaystyle\\lim_{x \\to -\\infty} p(x) = -\\infty$ and $\\displaystyle\\lim_{x \\to \\infty} p(x) = \\infty$?","$k = 3$",["$k = 4$","$k = 2$","$k = 0$"],"Opposite end behavior needs an odd degree, so the $x^4$ term must vanish. Then the leading term is $2x^3$, which gives the required limits.")
Q("M",0,"Which statement explains why $p(x) = x^5 - 1000x^4$ has the same end behavior as $y = x^5$?","For $x$ of large enough size, $x^5$ is much greater in size than $1000x^4$.",["$1000x^4$ is never greater in size than $x^5$.","The coefficient $1000$ is positive.","Both functions have a zero at $x = 0$."],"$\\dfrac{1000x^4}{x^5} = \\dfrac{1000}{x} \\to 0$. For smaller inputs, such as $x = 10$, the term $1000x^4$ is actually the greater one.")
Q("H",1,"**(Use a graphing calculator.)** Let $p(x) = 0.01x^4 - x^3 + 5x$. In the window $-10 \\le x \\le 10$ the graph appears to fall on the right. What is $\\displaystyle\\lim_{x \\to \\infty} p(x)$, and about where does $p$ begin to increase for good?","$\\infty$; near $x = 74.978$",["$-\\infty$; it never increases again","$\\infty$; near $x = 1.302$","$-\\infty$; near $x = 74.978$"],"The leading term $0.01x^4$ makes the limit $\\infty$. Widening the window shows the last local minimum near $x = 74.978$.")
Q("M",1,"**(Use a graphing calculator.)** Let $p(x) = 2x^3 - 50x^2 + 7$. What is the least positive integer $x$ for which $p(x) > 0$ and stays positive for all greater inputs?","$25$",["$17$","$1$","$26$"],"The greatest zero of $p$ is about $24.994$, so $p(x) > 0$ for every $x \\ge 25$. Near $x = 17$ the graph has its local minimum.")
Q("H",0,"A polynomial $p$ is even and is not constant. If $\\displaystyle\\lim_{x \\to \\infty} p(x) = -\\infty$, which must be true?","$\\displaystyle\\lim_{x \\to -\\infty} p(x) = -\\infty$ and $p$ has a global maximum.",["$\\displaystyle\\lim_{x \\to -\\infty} p(x) = \\infty$ and $p$ has a global minimum.","$\\displaystyle\\lim_{x \\to -\\infty} p(x) = -\\infty$ and $p$ has no real zeros.","$\\displaystyle\\lim_{x \\to -\\infty} p(x) = \\infty$ and $p$ has a global maximum."],"Since $p(-x) = p(x)$, both ends behave alike. Both ends go down, so there is a highest point.")
F("Function Concepts",0,"M","""**(No calculator.)** Let $p(x) = -2x(x - 3)^2(x + 1)$.

**Part A**
(i) State the degree and the leading coefficient of $p$.
(ii) Describe the end behavior of $p$ using limit notation, as $x$ decreases without bound and as $x$ increases without bound.

**Part B**
(i) A polynomial $q$ satisfies $\\displaystyle\\lim_{x \\to -\\infty} q(x) = \\infty$ and $\\displaystyle\\lim_{x \\to \\infty} q(x) = -\\infty$. What can you conclude about the degree and the leading coefficient of $q$?
(ii) Let $h(x) = p(x) + 5x^5$. Find $\\displaystyle\\lim_{x \\to -\\infty} h(x)$ and give a reason.

**Part C**
(i) Does $p$ have a global maximum, a global minimum, or neither? Give a reason.
(ii) Explain why the end behavior of $p$ depends only on its leading term.""",
["A(i): degree 4 and leading coefficient -2","A(ii): both limits written correctly and equal to negative infinity","B(i): the degree is odd and the leading coefficient is negative","B(ii): negative infinity, because the leading term of h is 5x^5 (odd degree, positive coefficient)","C(i): global maximum, because the degree is even and the leading coefficient is negative (both ends go down)","C(ii): for x of large size, the leading term is much greater in size than the other terms, so it dominates"],
"""**A** (i) Degree $4$, leading coefficient $-2$. (ii) $\\lim\\limits_{x \\to -\\infty} p(x) = -\\infty$ and $\\lim\\limits_{x \\to \\infty} p(x) = -\\infty$.

**B** (i) The degree is odd and the leading coefficient is negative. (ii) $h$ has leading term $5x^5$, with odd degree and a positive coefficient, so $\\lim\\limits_{x \\to -\\infty} h(x) = -\\infty$.

**C** (i) A global maximum. The degree is even and the leading coefficient is negative, so both ends go down. (ii) As the size of $x$ grows without bound, the highest power grows much faster than the lower powers. The leading term dominates and decides the sign and size of $p(x)$.""")

topic("1.7 Rational Functions and End Behavior", tags="L0 M0 M0 M0 M0",
focus=r"""## AP exam focus: compare leading terms
For $r(x) = \dfrac{p(x)}{q(x)}$, look at the **quotient of the leading terms**.

| Compare degrees | End behavior |
|---|---|
| top smaller | horizontal asymptote $y = 0$ |
| equal | horizontal asymptote $y = \dfrac{a}{b}$ (ratio of leading coefficients) |
| top bigger by 1 | slant asymptote, parallel to the quotient line |
| top bigger by more | behaves like the quotient polynomial |

:::example Above or below?
Is $r(x) = \dfrac{3x^2 + 5x + 1}{x + 2}$ above or below its slant asymptote for large $x$?
:::solution
Division gives $r(x) = 3x - 1 + \dfrac{3}{x + 2}$. For large positive $x$, $\dfrac{3}{x + 2}$ is a small positive number, so the graph is just **above** $y = 3x - 1$.
:::
:::

:::warning
A graph **can** cross its horizontal asymptote. An asymptote describes the ends of the graph, not the middle.
:::
""")
Q("L",0,"What is the horizontal asymptote of the graph of $r(x) = \\dfrac{4x + 1}{2x^3 - 5}$?","$y = 0$",["$y = 2$","$y = -\\dfrac{1}{5}$","There is none."],"The denominator has the greater degree, so $r(x) \\to 0$.")
Q("M",0,"The graph of a rational function $r$ is shown with its asymptotes (dashed)."+RAT1+"Which is true?","$\\displaystyle\\lim_{x \\to \\infty} r(x) = 3$",["$\\displaystyle\\lim_{x \\to \\infty} r(x) = -2$","$\\displaystyle\\lim_{x \\to 3} r(x) = \\infty$","$\\displaystyle\\lim_{x \\to -\\infty} r(x) = -\\infty$"],"The horizontal asymptote is $y = 3$, so $r(x)$ gets arbitrarily close to $3$ as $x$ increases without bound.")
Q("M",0,"What is $\\displaystyle\\lim_{x \\to -\\infty} \\dfrac{(3x - 1)(x + 2)}{(1 - x)(2x + 5)}$?","$-\\dfrac{3}{2}$",["$\\dfrac{3}{2}$","$-\\dfrac{2}{5}$","$-\\infty$"],"The leading terms are $3x^2$ on top and $-2x^2$ below, so the limit is $-\\dfrac{3}{2}$.")
Q("M",0,"The graph of $r(x) = \\dfrac{cx^2 + 1}{3x^2 - x}$ has the horizontal asymptote $y = 4$. What is $c$?","$12$",["$4$","$\\dfrac{4}{3}$","$7$"],"$\\dfrac{c}{3} = 4$, so $c = 12$.")
Q("H",0,"What is the slant asymptote of the graph of $r(x) = \\dfrac{2x^2 - 5x + 4}{x - 1}$?","$y = 2x - 3$",["$y = 2x - 5$","$y = 2x - 7$","$y = 2x$"],"Division gives $2x - 3 + \\dfrac{1}{x - 1}$. As $x \\to \\pm\\infty$ the fraction approaches $0$.")
Q("H",0,"Let $r(x) = \\dfrac{x^4 + 3x}{x^2 - 1}$. For inputs of large size, the graph of $r$ behaves most like which function?","$y = x^2$",["$y = x^4$","$y = 2x$","$y = 1$"],"The quotient of the leading terms is $\\dfrac{x^4}{x^2} = x^2$.")
Q("H",0,"The graph of $r(x) = \\dfrac{2x^2 + x - 6}{x^2 + 1}$ has the horizontal asymptote $y = 2$. At what value of $x$ does the graph cross this asymptote?","$x = 8$",["$x = -8$","$x = 4$","It never crosses it."],"Solve $2x^2 + x - 6 = 2(x^2 + 1)$. This gives $x - 6 = 2$, so $x = 8$.")
Q("M",1,"**(Use a graphing calculator.)** A population of fish, in thousands, is modeled by $C(t) = \\dfrac{8t + 3}{2t + 5}$, where $t \\ge 0$ is in years. After how many years does the population first reach $3.8$ thousand?","$40$",["$4$","$16.5$","It never reaches $3.8$ thousand."],"Find where the graph meets $y = 3.8$: $t = 40$. The limiting value is $4$ thousand, so $3.8$ is reached.")
Q("M",1,"**(Use a graphing calculator.)** Let $r(x) = \\dfrac{5x^2 - 3}{2x^2 + x + 4}$. Which value is closest to $r(1000)$?","$2.499$",["$2.501$","$2.500$ exactly","$1.250$"],"$r(1000) \\approx 2.49874$. The horizontal asymptote is $y = 2.5$, but the function does not equal $2.5$ here.")
Q("H",1,"**(Use a graphing calculator.)** The average cost per item, in dollars, of making $x$ items is $A(x) = \\dfrac{0.02x^2 + 6x + 1500}{x}$. Which statement is true?","$A$ has a least value of about $16.95$ dollars, and for large $x$ it behaves like $y = 0.02x + 6$.",["$A$ approaches $6$ dollars as $x$ increases without bound.","$A$ has a least value of about $273.86$ dollars.","$A$ decreases for all $x > 0$."],"$A(x) = 0.02x + 6 + \\dfrac{1500}{x}$. The minimum is about $(273.861, 16.954)$, and the ends follow the slant line $y = 0.02x + 6$.")
F("Symbolic Manipulations",0,"H","""**(No calculator.)** Let $r(x) = \\dfrac{2x^2 + 3x - 5}{x^2 - 4}$, $s(x) = \\dfrac{2x^2 + 7x - 1}{x + 3}$ and $t(x) = \\dfrac{5x + 1}{x^2 + 2}$.

**Part A**
(i) Find $\\displaystyle\\lim_{x \\to \\infty} r(x)$.
(ii) Write an equation of the horizontal asymptote of the graph of $r$ and explain how the leading terms determine it.

**Part B**
(i) Find the slant asymptote of the graph of $s$.
(ii) For large positive $x$, is the graph of $s$ above or below its slant asymptote? Give a reason.

**Part C**
(i) Find $\\displaystyle\\lim_{x \\to -\\infty} t(x)$ and give a reason.
(ii) The graph of $u(x) = \\dfrac{cx^2 + 1}{3x^2 - x}$ has the same horizontal asymptote as the graph of $r$. Find $c$.""",
["A(i): 2","A(ii): y = 2, because the degrees are equal and the ratio of the leading coefficients is 2/1","B(i): y = 2x + 1","B(ii): below, because the remainder term -4/(x + 3) is negative for large positive x","C(i): 0, because the denominator has the greater degree (it dominates)","C(ii): c = 6"],
"""**A** (i) $2$. (ii) $y = 2$. The numerator and denominator have the same degree, so for inputs of large size $r(x) \\approx \\dfrac{2x^2}{x^2} = 2$.

**B** (i) $2x^2 + 7x - 1 = (x + 3)(2x + 1) - 4$, so $s(x) = 2x + 1 - \\dfrac{4}{x + 3}$ and the slant asymptote is $y = 2x + 1$. (ii) Below, because $-\\dfrac{4}{x + 3} < 0$ for large positive $x$.

**C** (i) $0$, because the degree of the denominator is greater than the degree of the numerator. (ii) $\\dfrac{c}{3} = 2$, so $c = 6$.""")

topic("1.8 Rational Functions and Zeros", tags="M0 M0 M0 L0 L0",
focus=r"""## AP exam focus: rational inequalities step by step
:::key Method
1. Get $0$ on one side and a **single fraction** on the other.
2. Factor. Mark the zeros of the top **and** of the bottom on a number line.
3. Test one input in each interval.
4. Include zeros of the numerator when the sign is $\le$ or $\ge$. **Never** include zeros of the denominator.
:::

:::example An inequality that does not start with zero
Solve $\dfrac{x + 7}{x - 2} \ge 4$.
:::solution
$\dfrac{x + 7 - 4(x - 2)}{x - 2} = \dfrac{15 - 3x}{x - 2} \ge 0$. The critical values are $5$ and $2$. The fraction is positive for $2 < x < 5$ and zero at $5$, so $2 < x \le 5$.
:::
:::

:::warning
Do not multiply both sides by $(x - 2)$. It may be negative, and that would reverse the inequality.
:::
""")
Q("L",0,"What are the zeros of $r(x) = \\dfrac{x^2 - 5x}{x + 2}$?","$x = 0$ and $x = 5$",["$x = 5$ only","$x = 0$, $x = 5$ and $x = -2$","$x = -2$ only"],"The numerator $x(x - 5)$ is $0$ at $x = 0$ and $x = 5$, and the denominator is not $0$ there.")
Q("M",0,"The graph of a rational function $r$ is shown."+RAT2+"What is the solution set of $r(x) > 0$?","$x < -1$ or $x > 3$",["$-1 < x < 3$","$-1 < x < 1$ or $1 < x < 3$","$x < 1$ or $x > 3$"],"The graph is above the $x$-axis to the left of the zero at $-1$ and to the right of the zero at $3$.")
Q("M",0,"What are the zeros of $r(x) = \\dfrac{x^2 - 9}{x^2 - 5x + 6}$?","$x = -3$ only",["$x = 3$ and $x = -3$","$x = 2$ and $x = 3$","$x = 3$ only"],"$r(x) = \\dfrac{(x - 3)(x + 3)}{(x - 2)(x - 3)}$. At $x = 3$ the denominator is $0$ too, so $3$ is not in the domain.")
Q("M",0,"What is the solution set of $\\dfrac{x^2 - 4}{x^2 + 1} \\le 0$?","$-2 \\le x \\le 2$",["$x \\le -2$ or $x \\ge 2$","$-2 < x < 2$","$-1 \\le x \\le 1$"],"The denominator is always positive, so the sign is the sign of $x^2 - 4$, and the zeros are included.")
Q("H",0,"What is the solution set of $\\dfrac{x + 5}{x - 1} \\ge 3$?","$1 < x \\le 4$",["$x \\le 4$","$x < 1$ or $x \\ge 4$","$1 \\le x \\le 4$"],"$\\dfrac{x + 5}{x - 1} - 3 = \\dfrac{8 - 2x}{x - 1} \\ge 0$, which holds for $1 < x \\le 4$. $x = 1$ is not in the domain.")
Q("H",0,"What is the solution set of $\\dfrac{(x - 2)^2(x + 1)}{x - 6} < 0$?","$-1 < x < 2$ or $2 < x < 6$",["$-1 < x < 6$","$x < -1$ or $x > 6$","$2 < x < 6$"],"The sign changes at $-1$ and $6$ but not at $2$. The expression equals $0$ at $x = 2$, so $2$ must be left out.")
Q("M",1,"**(Use a graphing calculator.)** For which values of $x$ is $\\dfrac{x^2 - 3x - 1}{x + 2} = 1$?","$x \\approx -0.646$ and $x \\approx 4.646$",["$x \\approx -0.303$ and $x \\approx 3.303$","$x \\approx 4.646$ only","$x \\approx -4.646$ and $x \\approx 0.646$"],"Find where the graph meets $y = 1$. The values $-0.303$ and $3.303$ are the zeros, where the output is $0$.")
Q("H",1,"**(Use a graphing calculator.)** Let $r(x) = \\dfrac{x^3 - 5x + 1}{x^2 + 4}$. For which values of $x$ is $r(x) < 0$?","$x < -2.330$ or $0.202 < x < 2.128$",["$-2.330 < x < 0.202$ or $x > 2.128$","$x < 0.202$","$0.202 < x < 2.128$ only"],"The zeros are about $-2.330$, $0.202$ and $2.128$. The denominator is always positive, so the graph is below the axis before the first zero and between the other two.")
Q("M",0,"Let $r(x) = \\dfrac{(x + 3)(x - 1)}{(x - 4)(x + 3)}$. How many $x$-intercepts does the graph of $r$ have?","One, at $(1, 0)$",["Two, at $(1, 0)$ and $(-3, 0)$","None","One, at $(-3, 0)$"],"$x = -3$ makes both the top and the bottom $0$, so there is a hole there, not a zero.")
Q("H",0,"The rational function $r(x) = \\dfrac{p(x)}{q(x)}$ satisfies $r(x) > 0$ exactly when $x < -2$ or $1 < x < 5$, and its only zero is $x = 1$. Which could be $r(x)$?","$\\dfrac{-(x - 1)}{(x + 2)(x - 5)}$",["$\\dfrac{x - 1}{(x + 2)(x - 5)}$","$\\dfrac{(x + 2)(x - 5)}{x - 1}$","$\\dfrac{-(x - 1)^2}{(x + 2)(x - 5)}$"],"The sign must change at $-2$, $1$ and $5$, and be positive on the far left. At $x = -3$: $\\dfrac{4}{(-1)(-8)} > 0$, as needed.")
F("Symbolic Manipulations",0,"H","""**(No calculator.)** Let $r(x) = \\dfrac{x^2 - x - 6}{x^2 - 1}$.

**Part A**
(i) Find all the zeros of $r$.
(ii) Find all values of $x$ for which $r$ is undefined.

**Part B**
(i) Solve the inequality $r(x) \\ge 0$.
(ii) Explain why some boundary values are included in your solution and others are not.

**Part C** Let $s(x) = \\dfrac{x^2 - 9}{x^2 - 5x + 6}$.
(i) Find all the zeros of $s$.
(ii) A student says, "$x = 3$ is a zero of $s$ because it makes the numerator $0$." Explain the student's error.""",
["A(i): x = -2 and x = 3","A(ii): x = -1 and x = 1","B(i): x <= -2 or -1 < x < 1 or x >= 3 (all three pieces)","B(ii): -2 and 3 are included because r equals 0 there; -1 and 1 are excluded because r is undefined there","C(i): x = -3 only","C(ii): x = 3 also makes the denominator 0, so 3 is not in the domain (the graph has a hole there)"],
"""**A** (i) $x^2 - x - 6 = (x - 3)(x + 2)$, so $x = 3$ and $x = -2$. (ii) $x = 1$ and $x = -1$.

**B** (i) Testing the intervals gives $x \\le -2$, or $-1 < x < 1$, or $x \\ge 3$. (ii) $x = -2$ and $x = 3$ are included because $r(x) = 0$ there and the inequality allows $0$. $x = -1$ and $x = 1$ are not included because $r$ is undefined there.

**C** (i) $s(x) = \\dfrac{(x - 3)(x + 3)}{(x - 2)(x - 3)}$, so the only zero is $x = -3$. (ii) $x = 3$ also makes the denominator $0$. It is not in the domain of $s$, so it cannot be a zero. The graph has a hole there.""")

topic("1.9 Rational Functions and Vertical Asymptotes", tags="L0 M0 M0 M0 H0",
focus=r"""## AP exam focus: one-sided limits without a graph
To find $\lim\limits_{x \to a^+} r(x)$ at a vertical asymptote, you only need the **sign** of $r$ just to the right of $a$.

:::example Signs of the factors
Find both one-sided limits of $r(x) = \dfrac{x - 5}{(x - 1)^2(x + 3)}$ at $x = -3$.
:::solution
Near $x = -3$: $x - 5 \approx -8 < 0$ and $(x - 1)^2 \approx 16 > 0$. The factor $x + 3$ is negative on the left and positive on the right. So $\lim\limits_{x \to -3^-} r(x) = \infty$ and $\lim\limits_{x \to -3^+} r(x) = -\infty$.
:::
:::

:::key Compare multiplicities
There is a vertical asymptote at $x = a$ when the multiplicity of $a$ as a zero of the **denominator** is **greater** than its multiplicity in the numerator. If the difference is odd, the two sides go opposite ways. If it is even, they go the same way.
:::
""")
Q("L",0,"What are the vertical asymptotes of the graph of $r(x) = \\dfrac{x - 5}{x(x + 7)}$?","$x = 0$ and $x = -7$",["$x = -7$ only","$x = 5$","$x = 0$ and $x = 7$"],"The denominator is $0$ at $x = 0$ and $x = -7$, and the numerator is not $0$ at either.")
Q("M",0,"The graph of a rational function $r$ is shown."+RAT2+"Which describes $r$ near $x = 1$?","$\\displaystyle\\lim_{x \\to 1^-} r(x) = -\\infty$ and $\\displaystyle\\lim_{x \\to 1^+} r(x) = -\\infty$",["$\\displaystyle\\lim_{x \\to 1^-} r(x) = -\\infty$ and $\\displaystyle\\lim_{x \\to 1^+} r(x) = \\infty$","$\\displaystyle\\lim_{x \\to 1^-} r(x) = \\infty$ and $\\displaystyle\\lim_{x \\to 1^+} r(x) = \\infty$","$\\displaystyle\\lim_{x \\to 1} r(x) = 1$"],"The graph falls without bound on both sides of the line $x = 1$.")
Q("M",0,"What is $\\displaystyle\\lim_{x \\to 3^-} \\dfrac{x - 5}{x - 3}$?","$\\infty$",["$-\\infty$","$0$","$\\dfrac{5}{3}$"],"Just to the left of $3$ the numerator is near $-2$ and the denominator is a small negative number. Negative divided by negative is positive.")
Q("M",0,"For which function does the graph have a vertical asymptote at $x = 2$?","$\\dfrac{x - 2}{(x - 2)^3}$",["$\\dfrac{(x - 2)^3}{x - 2}$","$\\dfrac{x - 2}{x + 2}$","$\\dfrac{(x - 2)^2}{(x - 2)^2(x + 1)}$"],"The multiplicity of $2$ in the denominator ($3$) is greater than in the numerator ($1$), so an asymptote remains: $\\dfrac{1}{(x - 2)^2}$.")
Q("H",0,"The function $r(x) = \\dfrac{ax + 1}{(x - 4)^2}$ satisfies $\\displaystyle\\lim_{x \\to 4} r(x) = -\\infty$. Which could be the value of $a$?","$-1$",["$0$","$1$","$\\dfrac{1}{4}$"],"The denominator is positive on both sides, so the numerator must be negative at $x = 4$: $4a + 1 < 0$, so $a < -\\dfrac{1}{4}$.")
Q("H",0,"The graph of $r(x) = \\dfrac{x + b}{x^2 - 9}$ has exactly one vertical asymptote. Which could be the value of $b$?","$3$",["$0$","$9$","$-9$"],"One factor must cancel: $b = 3$ cancels $(x + 3)$ and $b = -3$ cancels $(x - 3)$. Then only one asymptote is left.")
Q("M",1,"**(Use a graphing calculator.)** What are the vertical asymptotes of the graph of $r(x) = \\dfrac{x + 2}{x^3 - 3x^2 + 1}$?","$x \\approx -0.532,\\ x \\approx 0.653,\\ x \\approx 2.879$",["$x \\approx 2.879$ only","$x = -2$","$x = 0$ and $x = 2$"],"Find the zeros of the denominator with a graph. The numerator is not $0$ at any of them. ($x = 0$ and $x = 2$ are where the denominator's graph turns.)")
Q("H",1,"**(Use a graphing calculator.)** Let $r(x) = \\dfrac{1}{x^3 + 2x^2 - 5}$. The graph has one vertical asymptote, $x = a$. Which is true?","$a \\approx 1.242$ and $\\displaystyle\\lim_{x \\to a^+} r(x) = \\infty$",["$a \\approx 1.242$ and $\\displaystyle\\lim_{x \\to a^+} r(x) = -\\infty$","$a \\approx -1.621$ and $\\displaystyle\\lim_{x \\to a^+} r(x) = \\infty$","$a \\approx -0.200$ and $\\displaystyle\\lim_{x \\to a^-} r(x) = -\\infty$"],"The only real zero of the denominator is about $1.242$. Just to its right the denominator is a small positive number, so $r(x) \\to \\infty$.")
Q("M",0,"The table shows values of a rational function $r$ near $x = 5$.¶"+T("x",["4.9","4.99","4.999","5.001","5.01","5.1"],"r(x)",["-20","-200","-2000","2000","200","20"])+"¶Which could be $r(x)$?","$\\dfrac{2}{x - 5}$",["$\\dfrac{2}{(x - 5)^2}$","$\\dfrac{-2}{x - 5}$","$\\dfrac{x - 5}{2}$"],"Outputs are negative on the left and positive on the right, and $\\dfrac{2}{0.1} = 20$.")
Q("H",0,"The rational function $r$ has a zero at $x = -1$, a vertical asymptote at $x = 2$ with $r(x) \\to \\infty$ on **both** sides, and the horizontal asymptote $y = 0$. Which could be $r(x)$?","$\\dfrac{x + 1}{(x - 2)^2}$",["$\\dfrac{x + 1}{x - 2}$","$\\dfrac{-(x + 1)}{(x - 2)^2}$","$\\dfrac{(x + 1)^2}{(x - 2)^2}$"],"The same behavior on both sides needs even multiplicity. The numerator is positive at $x = 2$, and the smaller degree on top gives $y = 0$.")
F("Function Concepts",0,"H","""**(No calculator.)** Let $r(x) = \\dfrac{x + 4}{(x - 2)^2(x + 1)}$.

**Part A**
(i) Write the equations of all vertical asymptotes of the graph of $r$.
(ii) Find $\\displaystyle\\lim_{x \\to -1^-} r(x)$ and $\\displaystyle\\lim_{x \\to -1^+} r(x)$.

**Part B**
(i) Find $\\displaystyle\\lim_{x \\to 2^-} r(x)$ and $\\displaystyle\\lim_{x \\to 2^+} r(x)$.
(ii) Use multiplicity to explain why the graph behaves differently at its two vertical asymptotes.

**Part C** Let $s(x) = \\dfrac{(x - 2)(x + 5)}{(x - 2)^2(x + 1)}$.
(i) Does the graph of $s$ have a vertical asymptote or a hole at $x = 2$?
(ii) Justify your answer to (i).""",
["A(i): x = 2 and x = -1","A(ii): negative infinity from the left and positive infinity from the right","B(i): both limits are positive infinity","B(ii): (x + 1) has odd multiplicity so the sign changes there, while (x - 2) has even multiplicity so the sign does not change","C(i): a vertical asymptote","C(ii): 2 is a zero of the denominator with multiplicity 2, greater than its multiplicity 1 in the numerator (a factor of x - 2 remains in the denominator)"],
"""**A** (i) $x = 2$ and $x = -1$. (ii) $\\lim\\limits_{x \\to -1^-} r(x) = -\\infty$ and $\\lim\\limits_{x \\to -1^+} r(x) = \\infty$.

**B** (i) Both are $\\infty$: near $x = 2$ the numerator is about $6$, $(x - 2)^2$ is positive and $x + 1$ is about $3$. (ii) $x = -1$ has multiplicity $1$ (odd), so $r$ changes sign there. $x = 2$ has multiplicity $2$ (even), so $r$ keeps the same sign on both sides.

**C** (i) A vertical asymptote. (ii) The multiplicity of $2$ in the denominator ($2$) is greater than in the numerator ($1$). After simplifying, $s(x) = \\dfrac{x + 5}{(x - 2)(x + 1)}$ still has $(x - 2)$ in the denominator.""")

topic("1.10 Rational Functions and Holes", tags="L0 M0 M0 M0 H0",
focus=r"""## AP exam focus: hole or asymptote?
Factor the top and the bottom, then compare multiplicities at $x = c$:

| Multiplicity at $c$ | Feature at $x = c$ |
|---|---|
| numerator $\ge$ denominator | **hole** at $(c, L)$, where $L = \lim\limits_{x \to c} r(x)$ |
| numerator $<$ denominator | **vertical asymptote** |

:::example Finding an unknown
For what $k$ does the graph of $r(x) = \dfrac{x^2 + kx - 6}{x - 1}$ have a hole?
:::solution
The numerator must be $0$ at $x = 1$: $1 + k - 6 = 0$, so $k = 5$. Then $r(x) = x + 6$ for $x \ne 1$, with a hole at $(1, 7)$.
:::
:::

:::tip Saying it with limits
A hole at $(c, L)$ means $\lim\limits_{x \to c^-} r(x) = \lim\limits_{x \to c^+} r(x) = \lim\limits_{x \to c} r(x) = L$, even though $r(c)$ is undefined.
:::
""")
Q("L",0,"At which value of $x$ does the graph of $r(x) = \\dfrac{(x - 1)(x + 6)}{(x + 6)(x + 2)}$ have a hole?","$x = -6$",["$x = -2$","$x = 1$","$x = 6$"],"The factor $(x + 6)$ appears once on the top and once on the bottom. $x = -2$ gives a vertical asymptote.")
Q("M",0,"The graph of a rational function $r$ is shown."+HOLE+"Which is true?","$r(2)$ is undefined and $\\displaystyle\\lim_{x \\to 2} r(x) = -2$.",["$r(2) = -2$","$\\displaystyle\\lim_{x \\to 2} r(x)$ does not exist because $r(2)$ is undefined.","$\\displaystyle\\lim_{x \\to 2} r(x) = \\infty$"],"The open circle at $(2, -2)$ is a hole. The outputs still approach $-2$ from both sides.")
Q("M",0,"The graph of a rational function $r$ is shown."+HOLE+"Which could be $r(x)$?","$\\dfrac{(x - 2)(x + 2)}{(x - 2)(x - 4)}$",["$\\dfrac{x + 2}{x - 4}$","$\\dfrac{(x - 2)(x - 4)}{(x - 2)(x + 2)}$","$\\dfrac{(x - 4)(x + 2)}{(x - 4)(x - 2)}$"],"The graph has a hole at $x = 2$, a vertical asymptote at $x = 4$ and a zero at $x = -2$. Without the common factor $(x - 2)$ there would be no hole.")
Q("M",0,"What are the coordinates of the hole in the graph of $r(x) = \\dfrac{2x^2 - 8x}{x^2 - 16}$?","$(4, 1)$",["$(4, 0)$","$(-4, 1)$","$\\left(4, \\dfrac{1}{2}\\right)$"],"$r(x) = \\dfrac{2x(x - 4)}{(x - 4)(x + 4)} = \\dfrac{2x}{x + 4}$ for $x \\ne 4$. At $x = 4$ this approaches $\\dfrac{8}{8} = 1$.")
Q("H",0,"For what value of $k$ does the graph of $r(x) = \\dfrac{x^2 + kx - 12}{x - 3}$ have a hole at $x = 3$?","$1$",["$-1$","$4$","$-4$"],"The numerator must be $0$ at $x = 3$: $9 + 3k - 12 = 0$, so $k = 1$.")
Q("H",0,"Let $r(x) = \\dfrac{(x - 1)^3(x + 2)}{(x - 1)^2(x + 2)^2}$. Which describes the graph of $r$?","A hole at $x = 1$ and a vertical asymptote at $x = -2$",["Holes at $x = 1$ and $x = -2$","A vertical asymptote at $x = 1$ and a hole at $x = -2$","Vertical asymptotes at $x = 1$ and $x = -2$"],"At $1$ the numerator has the greater multiplicity ($3 > 2$), which gives a hole. At $-2$ the denominator does ($2 > 1$), which gives an asymptote.")
Q("M",0,"The table shows values of a rational function $r$ near $x = 3$. $r(3)$ is undefined.¶"+T("x",["2.9","2.99","2.999","3.001","3.01","3.1"],"r(x)",["4.90","4.99","4.999","5.001","5.01","5.10"])+"¶What does the graph of $r$ have at $x = 3$?","A hole at $(3, 5)$",["A vertical asymptote $x = 3$","A zero at $x = 3$","A hole at $(5, 3)$"],"The outputs approach $5$ from both sides although $r(3)$ is undefined.")
Q("M",1,"**(Use a graphing calculator.)** Let $r(x) = \\dfrac{x^3 - 6.25x}{2x^2 - 5x}$. What are the coordinates of the hole with $x > 0$?","$(2.5, 2.5)$",["$(2.5, 0)$","$(2.5, 1.25)$","There is a vertical asymptote at $x = 2.5$, not a hole."],"Trace or use a table near $x = 2.5$: the outputs approach $2.5$. In fact $r(x) = \\dfrac{x + 2.5}{2}$ for $x \\ne 0, 2.5$.")
Q("H",1,"**(Use a graphing calculator.)** Let $r(x) = \\dfrac{x^3 - 2x^2 - x + 2}{x^3 - 4x^2 + x + 6}$. How many holes and how many vertical asymptotes does the graph have?","$2$ holes and $1$ vertical asymptote",["$1$ hole and $2$ vertical asymptotes","$0$ holes and $3$ vertical asymptotes","$3$ holes and $0$ vertical asymptotes"],"The zeros of the top are $-1, 1, 2$ and of the bottom are $-1, 2, 3$. The shared zeros $-1$ and $2$ give holes, and $x = 3$ gives an asymptote. A graph window may hide holes, so compare the zeros.")
Q("H",0,"The graph of a rational function $r$ has a hole at $(-1, 2)$. Which **must** be true?","$\\displaystyle\\lim_{x \\to -1^-} r(x) = \\lim_{x \\to -1^+} r(x) = 2$",["$r(-1) = 2$","$\\displaystyle\\lim_{x \\to -1} r(x) = 0$","$x = -1$ is a zero of $r$."],"At a hole both one-sided limits equal the same real number, here $2$, and $r(-1)$ is undefined.")
F("Symbolic Manipulations",0,"M","""**(No calculator.)** Let $r(x) = \\dfrac{x^2 + x - 12}{x^2 - 9}$.

**Part A**
(i) Find the value of $x$ at which the graph of $r$ has a hole and the value of $x$ at which it has a vertical asymptote.
(ii) Find the coordinates of the hole.

**Part B**
(i) Use limit notation to describe the behavior of $r$ at the hole.
(ii) Find the zero and the $y$-intercept of the graph of $r$.

**Part C** Let $s(x) = \\dfrac{x^2 + kx - 10}{x - 2}$, where $k$ is a constant.
(i) Find the value of $k$ for which the graph of $s$ has a hole.
(ii) Find the coordinates of that hole.""",
["A(i): hole at x = 3 and vertical asymptote at x = -3","A(ii): (3, 7/6)","B(i): the limit of r(x) as x approaches 3 equals 7/6 (one-sided limits also accepted), in correct notation","B(ii): zero x = -4 and y-intercept 4/3 (or (0, 4/3))","C(i): k = 3","C(ii): (2, 7)"],
"""**A** (i) $r(x) = \\dfrac{(x + 4)(x - 3)}{(x + 3)(x - 3)}$: hole at $x = 3$, vertical asymptote at $x = -3$. (ii) $\\dfrac{3 + 4}{3 + 3} = \\dfrac{7}{6}$, so the hole is $\\left(3, \\dfrac{7}{6}\\right)$.

**B** (i) $\\lim\\limits_{x \\to 3} r(x) = \\dfrac{7}{6}$. (ii) The zero is $x = -4$ and the $y$-intercept is $\\left(0, \\dfrac{4}{3}\\right)$.

**C** (i) $4 + 2k - 10 = 0$, so $k = 3$. (ii) $s(x) = \\dfrac{(x + 5)(x - 2)}{x - 2} = x + 5$ for $x \\ne 2$, so the hole is $(2, 7)$.""")

topic("1.11 Equivalent Representations of Polynomial and Rational Expressions", tags="M0 M0 M0 L0 M0",
focus=r"""## AP exam focus: choose the form that answers the question
| You need | Use |
|---|---|
| zeros, holes, domain, vertical asymptotes | **factored** form |
| end behavior, $y$-intercept | **standard** form |
| slant asymptote | **quotient + remainder** form |

:::example Long division with a quadratic divisor
Rewrite $\dfrac{x^3 + 4x^2 - x + 1}{x^2 + 2}$ as quotient plus remainder.
:::solution
$x^3 \div x^2 = x$; subtract $x^3 + 2x$ to leave $4x^2 - 3x + 1$. Then $4x^2 \div x^2 = 4$; subtract $4x^2 + 8$ to leave $-3x - 7$. So the expression is $x + 4 + \dfrac{-3x - 7}{x^2 + 2}$.
:::
:::

:::example Signs in the binomial theorem
Expand $(2x - 3)^4$.
:::solution
Row 4 is $1, 4, 6, 4, 1$. With $a = 2x$ and $b = -3$: $16x^4 - 96x^3 + 216x^2 - 216x + 81$.
:::
:::
""")
Q("L",0,"What is the $y$-intercept of $p(x) = 2(x - 1)(x + 3)(x - 4)$?","$(0, 24)$",["$(0, -24)$","$(0, 12)$","$(0, 2)$"],"$p(0) = 2(-1)(3)(-4) = 24$.")
Q("M",0,"What is the quotient when $3x^3 + x^2 - 5$ is divided by $x + 2$?","$3x^2 - 5x + 10$",["$3x^2 + 7x + 14$","$3x^2 - 5x - 10$","$3x^2 - 2x$"],"Remember the missing $0x$ term. $(x + 2)(3x^2 - 5x + 10) = 3x^3 + x^2 + 20$, and the remainder is $-25$.")
Q("M",0,"What is the expansion of $(x - 2)^4$?","$x^4 - 8x^3 + 24x^2 - 32x + 16$",["$x^4 + 8x^3 + 24x^2 + 32x + 16$","$x^4 - 8x^3 + 24x^2 - 32x - 16$","$x^4 - 4x^3 + 6x^2 - 4x + 16$"],"Use $1, 4, 6, 4, 1$ with powers of $-2$: $1, -2, 4, -8, 16$.")
Q("M",0,"When $p(x) = x^3 + ax^2 - 5x + 6$ is divided by $x - 2$, the remainder is $12$. What is $a$?","$2$",["$-2$","$3$","$-1$"],"By the remainder theorem $p(2) = 12$: $8 + 4a - 10 + 6 = 12$, so $a = 2$.")
Q("H",0,"What is the coefficient of $x^3$ in the expansion of $(2x - 1)^5$?","$80$",["$-80$","$-40$","$10$"],"The term is $\\binom{5}{2}(2x)^3(-1)^2 = 10 \\cdot 8x^3 \\cdot 1 = 80x^3$.")
Q("H",0,"Which expression is equivalent to $\\dfrac{2x^3 - 3x^2 + 4x - 1}{x^2 + 1}$?","$2x - 3 + \\dfrac{2x + 2}{x^2 + 1}$",["$2x - 3 + \\dfrac{2x - 4}{x^2 + 1}$","$2x + 3 + \\dfrac{2x + 2}{x^2 + 1}$","$2x - 3 + \\dfrac{6x + 2}{x^2 + 1}$"],"Long division gives quotient $2x - 3$ and remainder $2x + 2$. Check: $(x^2 + 1)(2x - 3) + 2x + 2 = 2x^3 - 3x^2 + 4x - 1$.")
Q("H",0,"The graph of $r(x) = \\dfrac{x^2 + bx + 3}{x - 2}$ has the slant asymptote $y = x + 5$. What is $b$?","$3$",["$5$","$7$","$-2$"],"$(x - 2)(x + 5) = x^2 + 3x - 10$, so $b = 3$. The remainder is $13$.")
Q("M",0,"Which form of $f(x) = \\dfrac{x^2 - 2x - 8}{x - 3}$ is most useful for finding its zeros?","$\\dfrac{(x - 4)(x + 2)}{x - 3}$",["$x + 1 - \\dfrac{5}{x - 3}$","$\\dfrac{x^2 - 2x - 8}{x - 3}$","$\\dfrac{(x - 1)^2 - 9}{x - 3}$"],"All four are equivalent, but the factored form shows the zeros $4$ and $-2$ directly.")
Q("M",1,"**(Use a graphing calculator.)** Two expressions are equivalent if their graphs match everywhere both are defined. Which is equivalent to $\\dfrac{x^3 - 7x + 6}{x - 1}$ for $x \\ne 1$?","$x^2 + x - 6$",["$x^2 - x - 6$","$x^2 + x + 6$","$x^2 - 7x + 6$"],"Graph each option with the original. Division confirms it: $(x - 1)(x^2 + x - 6) = x^3 - 7x + 6$.")
Q("H",1,"**(Use a graphing calculator.)** For $r(x) = \\dfrac{3x^2 - 4x + 5}{x + 1}$, let $L(x)$ be its slant asymptote. For which positive $x$ is $r(x) - L(x) = 0.1$?","$x = 119$",["$x = 39$","$x = 121$","$x = 12$"],"Division gives $r(x) = 3x - 7 + \\dfrac{12}{x + 1}$. Then $\\dfrac{12}{x + 1} = 0.1$ gives $x = 119$.")
F("Symbolic Manipulations",0,"H","""**(No calculator.)**

**Part A** Let $r(x) = \\dfrac{x^3 + 2x^2 - x + 4}{x^2 - 1}$.
(i) Rewrite $r(x)$ in the form $q(x) + \\dfrac{R(x)}{x^2 - 1}$, where $q$ and $R$ are polynomials and the degree of $R$ is less than $2$.
(ii) Write an equation of the slant asymptote of the graph of $r$.

**Part B**
(i) Expand $(3x - 2)^4$ and simplify.
(ii) Find the coefficient of $x^3$ in the expansion of $(x + 2)^6$.

**Part C** Let $p(x) = x^3 + ax^2 - 5x + 6$. When $p(x)$ is divided by $x - 2$, the remainder is $12$.
(i) Find $a$.
(ii) Is $x + 1$ a factor of $p(x)$? Justify your answer.""",
["A(i): x + 2 + 6/(x^2 - 1)","A(ii): y = x + 2","B(i): 81x^4 - 216x^3 + 216x^2 - 96x + 16","B(ii): 160","C(i): a = 2","C(ii): no, because p(-1) = 12, which is not 0 (consistent with the value of a found)"],
"""**A** (i) $(x^2 - 1)(x + 2) = x^3 + 2x^2 - x - 2$, so $r(x) = x + 2 + \\dfrac{6}{x^2 - 1}$. (ii) $y = x + 2$.

**B** (i) $81x^4 - 216x^3 + 216x^2 - 96x + 16$. (ii) $\\binom{6}{3} \\cdot 2^3 = 20 \\cdot 8 = 160$.

**C** (i) $p(2) = 4 + 4a = 12$, so $a = 2$. (ii) No. $p(-1) = -1 + 2 + 5 + 6 = 12 \\ne 0$, so by the factor theorem $x + 1$ is not a factor.""")

topic("1.12 Transformations of Functions", tags="L0 M0 M0 M0 L0",
focus=r"""## AP exam focus: one point at a time
For $g(x) = a\,f\big(b(x - h)\big) + k$, each point $(p, q)$ on the graph of $f$ moves to
$$\left(\dfrac{p}{b} + h,\ aq + k\right)$$

:::example Domain and range
$f$ has domain $[-2, 6]$ and range $[1, 5]$. Find the domain and range of $g(x) = 3f(x + 2) - 4$.
:::solution
Inputs move left $2$: domain $[-4, 4]$. Outputs are multiplied by $3$, then lowered by $4$: range $[-1, 11]$.
:::
:::

:::warning Factor first
$f(3x - 12) = f(3(x - 4))$. If you dilate horizontally by $\dfrac{1}{3}$ first, the shift is right **4**, not right $12$.
:::

:::tip Words the exam uses
**Translation** (shift), **dilation** (stretch or shrink) and **reflection** over an axis. $af(x)$ is a vertical dilation by a factor of $|a|$. $f(bx)$ is a horizontal dilation by a factor of $\left|\dfrac{1}{b}\right|$.
:::
""")
Q("L",0,"The graph of $g$ is the graph of $f$ reflected over the $y$-axis. Which is $g(x)$?","$f(-x)$",["$-f(x)$","$-f(-x)$","$f(x) - 1$"],"A reflection over the $y$-axis changes the sign of the **input**.")
Q("M",0,"The graph of $f$ is shown."+PIECE+"What is the maximum value of $g(x) = 2f(x - 1) + 3$?","$11$",["$4$","$8$","$5$"],"The maximum output of $f$ is $4$. Then $2(4) + 3 = 11$. The shift right does not change the maximum value.")
Q("M",0,"The graph of $f$ is shown."+PIECE+"What are the domain and range of $h(x) = f(2x)$?","Domain $[-2, 2]$, range $[-2, 4]$",["Domain $[-8, 8]$, range $[-2, 4]$","Domain $[-4, 4]$, range $[-4, 8]$","Domain $[-2, 2]$, range $[-1, 2]$"],"$f(2x)$ needs $-4 \\le 2x \\le 4$, so $-2 \\le x \\le 2$. The outputs do not change.")
Q("M",0,"The function $g$ is given by $g(x) = f(3x) - 5$. Which describes how the graph of $g$ is made from the graph of $f$?","Horizontal dilation by a factor of $\\dfrac{1}{3}$ and translation down $5$",["Horizontal dilation by a factor of $3$ and translation down $5$","Vertical dilation by a factor of $3$ and translation down $5$","Horizontal dilation by a factor of $\\dfrac{1}{3}$ and translation left $5$"],"Multiplying the input by $3$ dilates horizontally by $\\dfrac{1}{3}$. Subtracting $5$ outside moves the graph down.")
Q("H",0,"The graph of $f$ is translated left $3$ units and then dilated vertically by a factor of $\\dfrac{1}{2}$. Which function has the new graph?","$\\dfrac{1}{2}f(x + 3)$",["$\\dfrac{1}{2}f(x - 3)$","$f\\left(\\dfrac{1}{2}x + 3\\right)$","$2f(x + 3)$"],"Left $3$ replaces $x$ with $x + 3$. The vertical dilation multiplies the output by $\\dfrac{1}{2}$.")
Q("H",0,"The point $(6, -4)$ is on the graph of $f$. Which point must be on the graph of $g(x) = -\\dfrac{1}{2}f(2x + 4)$?","$(1, 2)$",["$(5, 2)$","$(1, -2)$","$(16, 2)$"],"Solve $2x + 4 = 6$ to get $x = 1$. The output is $-\\dfrac{1}{2}(-4) = 2$.")
Q("H",0,"Let $f(x) = x^2 - 6x + 5$. The graph of $g(x) = f(x + h) + k$ has its vertex at the origin. What are $h$ and $k$?","$h = 3,\\ k = 4$",["$h = -3,\\ k = 4$","$h = 3,\\ k = -4$","$h = -3,\\ k = -4$"],"$f(x) = (x - 3)^2 - 4$ has vertex $(3, -4)$. Moving left $3$ and up $4$ puts it at $(0, 0)$, so $h = 3$ and $k = 4$.")
Q("M",0,"Selected values of $f$ are shown.¶"+T("x",[-2,0,2,4],"f(x)",[7,3,-1,5])+"¶If $g(x) = 3f(x - 2) + 1$, what is $g(4)$?","$-2$",["$16$","$-3$","$4$"],"$g(4) = 3f(2) + 1 = 3(-1) + 1 = -2$.")
Q("M",1,"**(Use a graphing calculator.)** Let $f(x) = x^3 - 3x + 1$ and $g(x) = f(x - 2)$. What is the greatest zero of $g$?","$3.532$",["$1.532$","$-0.468$","$3.064$"],"The greatest zero of $f$ is about $1.532$. The graph moves right $2$, so the zero becomes about $3.532$.")
Q("H",1,"**(Use a graphing calculator.)** Let $f(x) = \\dfrac{10x}{x^2 + 4}$ and $g(x) = 1.6f(0.5x) - 1$. What is the maximum value of $g$, and at which $x$ does it occur?","$3$, at $x = 4$",["$3$, at $x = 1$","$4$, at $x = 4$","$2.5$, at $x = 2$"],"$f$ has its maximum $2.5$ at $x = 2$. For $g$ the input doubles to $4$, and the output is $1.6(2.5) - 1 = 3$.")
F("Function Concepts",0,"M","**(No calculator.)** The graph of $f$ is shown. It consists of three line segments joining $(-4, 0)$, $(-2, 4)$, $(2, -2)$ and $(4, 0)$."+PIECE+"""**Part A** Let $g(x) = 2f(x - 1) + 3$.
(i) The point $(-2, 4)$ is on the graph of $f$. Find the corresponding point on the graph of $g$.
(ii) Find the domain and the range of $g$.

**Part B** Let $h(x) = -f(2x)$.
(i) Describe the transformations that map the graph of $f$ to the graph of $h$.
(ii) Find $h(1)$.

**Part C**
(i) The graph of $k$ is made by translating the graph of $f$ left $3$ units and then dilating it vertically by a factor of $\\dfrac{1}{2}$. Write $k(x)$ in terms of $f$.
(ii) A student says, "To graph $y = f(2x + 6)$, dilate the graph of $f$ horizontally by a factor of $\\dfrac{1}{2}$ and then translate it left $6$ units." Explain and correct the error.""",
["A(i): (-1, 11)","A(ii): domain [-3, 5] and range [-1, 11]","B(i): horizontal dilation by a factor of 1/2 and reflection over the x-axis","B(ii): 2","C(i): k(x) = (1/2) f(x + 3)","C(ii): f(2x + 6) = f(2(x + 3)), so after the dilation the translation is left 3 units, not 6"],
"""**A** (i) $(-2 + 1,\\ 2 \\cdot 4 + 3) = (-1, 11)$. (ii) Domain $[-3, 5]$; range $[2(-2) + 3,\\ 2(4) + 3] = [-1, 11]$.

**B** (i) A horizontal dilation by a factor of $\\dfrac{1}{2}$ and a reflection over the $x$-axis. (ii) $h(1) = -f(2) = -(-2) = 2$.

**C** (i) $k(x) = \\dfrac{1}{2}f(x + 3)$. (ii) $f(2x + 6) = f(2(x + 3))$. After the horizontal dilation by $\\dfrac{1}{2}$, the translation is left $3$ units. (Translating left $6$ would work only if it were done **before** the dilation.)""")

topic("1.13 Function Model Selection and Assumption Articulation", tags="M0 M0 M0 L0 M0",
focus=r"""## AP exam focus: choosing and defending a model
:::key Which model?
- Roughly **constant** rate of change: **linear**.
- Rates that change at a roughly constant rate, or one maximum or minimum: **quadratic**.
- **Area** contexts suggest quadratic; **volume** contexts suggest cubic.
- Different rules on different parts of the domain: **piecewise-defined**.
- One quantity inversely proportional to another, such as $\dfrac{k}{x}$ or $\dfrac{k}{x^2}$: **rational**.
:::

:::key Residuals
$\text{residual} = \text{observed} - \text{predicted}$. A model is appropriate when its residual plot shows **no clear pattern**. A curved pattern means that the model has missed something.
:::

:::example Domain restrictions
A box is made from a $10$ in by $16$ in sheet by cutting squares of side $x$ from the corners. What is the domain of the volume function?
:::solution
All lengths must be positive: $x > 0$, $10 - 2x > 0$ and $16 - 2x > 0$. So $0 < x < 5$.
:::
:::
""")
Q("L",0,"A cylinder has a fixed height of $10$ cm. Which type of function gives its volume in terms of its radius $r$?","Quadratic",["Linear","Cubic","Rational"],"$V = 10\\pi r^2$. The height is constant, so the only variable factor is $r^2$.")
Q("M",0,"A linear model is fitted to a data set. The residual plot is shown."+RES+"What does the plot suggest?","A linear model is not appropriate, because the residuals show a clear curved pattern.",["A linear model is appropriate, because some residuals are positive and some are negative.","A linear model is appropriate, because the residuals are small.","The data contain no relationship between the variables."],"If a model is appropriate, its residuals look random. A U-shape suggests a quadratic model might fit better.")
Q("M",0,"A model predicts that a plant will be $42.6$ cm tall on day $20$. The actual height is $41.1$ cm. What is the residual, and what does it mean?","$-1.5$ cm; the model overestimates the height.",["$1.5$ cm; the model overestimates the height.","$-1.5$ cm; the model underestimates the height.","$1.5$ cm; the model underestimates the height."],"Residual $=$ observed $-$ predicted $= 41.1 - 42.6 = -1.5$. The prediction is greater than the actual value.")
Q("M",0,"The outputs of a data set for $x = 1, 2, 3, 4, 5$ are $2.1, 16.2, 54.1, 127.8, 250.3$. Which model is most suitable?","Cubic",["Linear","Quadratic","Constant"],"The third differences are nearly constant, and the values are close to $2x^3$: $2, 16, 54, 128, 250$.")
Q("H",0,"An electricity company charges $0.12$ dollars per kWh for the first $500$ kWh and $0.18$ dollars per kWh for each kWh after that. Which gives the cost, in dollars, for $x$ kWh when $x > 500$?","$60 + 0.18(x - 500)$",["$0.18x$","$60 + 0.18x$","$0.12x + 0.18(x - 500)$"],"The first $500$ kWh cost $60$ dollars. Only the extra $x - 500$ kWh are charged at the higher price.")
Q("H",0,"A quadratic function models a town's population very well for the years $2000$ to $2020$. The model gives a negative population in $2060$. What is the best conclusion?","The domain of the model should be restricted to inputs near the data.",["The model is wrong for $2000$ to $2020$ as well.","The population will reach $0$ before $2060$.","A linear model must be used instead."],"A model can fit well on one interval and still fail far outside it. Its domain should be limited to where it makes sense.")
Q("M",1,"**(Use a graphing calculator.)** Find the linear regression $y = mx + b$ for the data.¶"+T("x",[1,2,3,4,5,6],"y",[3.1,4.8,7.4,8.8,11.3,13.1])+"¶What value does the model predict at $x = 4.5$?","$10.109$",["$10.050$","$9.096$","$2.026$"],"The regression is $y \\approx 2.0257x + 0.9933$, so at $x = 4.5$ it gives about $10.109$. ($10.050$ is only the mean of the two nearest data values.)")
Q("M",1,"**(Use a graphing calculator.)** A quadratic regression is found for the data.¶"+T("t",[0,2,4,6,8],"y",[12.1,19.8,24.3,25.6,23.9])+"¶At about what time does the model reach its maximum?","$t \\approx 5.871$",["$t = 6$","$t \\approx 25.658$","$t \\approx 4.613$"],"The regression is $y \\approx -0.393t^2 + 4.613t + 12.117$, with its vertex at $t \\approx 5.871$. The maximum value is about $25.658$.")
Q("H",1,"**(Use a graphing calculator.)** The linear regression for the data below is used as a model.¶"+T("x",[1,2,3,4,5,6],"y",[3.1,4.8,7.4,8.8,11.3,13.1])+"¶What is the residual at $x = 3$?","$0.330$",["$-0.330$","$7.070$","$0.081$"],"The model gives about $7.070$ at $x = 3$. The residual is $7.4 - 7.070 \\approx 0.330$.")
Q("H",0,"Light intensity is inversely proportional to the square of the distance from the source. At $2$ meters it is $90$ units. What is the intensity at $6$ meters?","$10$ units",["$30$ units","$15$ units","$270$ units"],"$I = \\dfrac{k}{d^2}$ with $k = 90 \\cdot 4 = 360$. At $d = 6$: $\\dfrac{360}{36} = 10$.")
F("Modeling a Non-Periodic Context",1,"H","**(Graphing calculator required.)** The number of visitors to a museum, in hundreds, is recorded $t$ hours after it opens.¶"+T("t",[0,2,4,6,8],"V(t)",[12.1,19.8,24.3,25.6,23.9])+"""

**Part A**
(i) Use quadratic regression to find a model $V(t) = at^2 + bt + c$. Give each coefficient to three decimal places.
(ii) Find the residual at $t = 6$ and state whether the model overestimates or underestimates the number of visitors.

**Part B**
(i) Use average rates of change over equal-length intervals to explain why a quadratic model is better than a linear model.
(ii) Use the model to estimate the number of visitors at $t = 5$, in hundreds.

**Part C**
(i) According to the model, at what time is the number of visitors greatest, and what is that number?
(ii) Explain why the model should not be used to predict the number of visitors at $t = 20$.""",
["A(i): V(t) = -0.393t^2 + 4.613t + 12.117 (small rounding differences accepted)","A(ii): residual about -0.051 (observed minus predicted), so the model overestimates (slightly)","B(i): average rates 3.85, 2.25, 0.65, -0.85 (or the changes 7.7, 4.5, 1.3, -1.7) are not constant but change by a roughly constant amount","B(ii): about 25.36 (hundred visitors); accept 25.35 to 25.37","C(i): at about t = 5.871 hours, with about 25.658 hundred visitors","C(ii): t = 20 is far outside the data (extrapolation), or the model gives a negative number of visitors, which is impossible"],
"""**A** (i) $V(t) \\approx -0.393t^2 + 4.613t + 12.117$. (ii) The model gives about $25.651$, so the residual is $25.6 - 25.651 \\approx -0.051$. The model overestimates slightly.

**B** (i) The average rates over $[0,2], [2,4], [4,6], [6,8]$ are $3.85, 2.25, 0.65, -0.85$. They are not constant, so linear is not suitable. They change by about $-1.6$ each time, so quadratic is. (ii) About $25.36$ hundred visitors.

**C** (i) At $t \\approx 5.871$ hours, with about $25.658$ hundred visitors. (ii) $t = 20$ is far outside the data. The model gives about $-52.8$ hundred visitors there, which is impossible.""")

topic("1.14 Function Model Construction and Application", tags="M0 M0 M0 M0 L0",
focus=r"""## AP exam focus: build, use, interpret
:::key Checklist for a modeling question
1. **Define** the variables with units.
2. **Build** the function, using a second condition to remove any extra variable.
3. **Restrict** the domain to what is possible.
4. **Answer** in a sentence with units, to three decimal places when you use a calculator.
:::

:::example Removing the extra variable
A closed can holds $500$ cm³. Write its surface area as a function of the radius $r$.
:::solution
$\pi r^2 h = 500$ gives $h = \dfrac{500}{\pi r^2}$. Then $S(r) = 2\pi r^2 + 2\pi r h = 2\pi r^2 + \dfrac{1000}{r}$, for $r > 0$.
:::
:::

:::tip Calculator skill
To answer "when is the output $500$?", graph the model and $y = 500$, then use **intersect**. Check every intersection against the domain, because some may be impossible in the context.
:::
""")
Q("L",0,"A rectangle has length $3$ more than its width $w$. Which function gives its area?","$A(w) = w^2 + 3w$",["$A(w) = 3w^2$","$A(w) = 4w + 6$","$A(w) = w^2 + 3$"],"Area $= w(w + 3) = w^2 + 3w$. The expression $4w + 6$ is the perimeter.")
Q("M",0,"A quadratic function has zeros at $x = -1$ and $x = 5$, and its graph passes through $(2, 18)$. Which is the function?","$f(x) = -2(x + 1)(x - 5)$",["$f(x) = 2(x + 1)(x - 5)$","$f(x) = -2(x - 1)(x + 5)$","$f(x) = -9(x + 1)(x - 5)$"],"$f(x) = a(x + 1)(x - 5)$ and $f(2) = a(3)(-3) = -9a = 18$, so $a = -2$.")
Q("M",0,"A farmer has $120$ m of fence for a rectangular pen against a straight wall. No fence is needed along the wall. If $x$ is the length of each side perpendicular to the wall, which function gives the area?","$A(x) = x(120 - 2x)$",["$A(x) = x(60 - x)$","$A(x) = x(120 - x)$","$A(x) = 2x(120 - 2x)$"],"Two sides of length $x$ leave $120 - 2x$ for the side parallel to the wall.")
Q("H",0,"For the pen with area $A(x) = x(120 - 2x)$ square meters, what is the maximum area?","$1800$ m²",["$900$ m²","$30$ m²","$3600$ m²"],"The zeros are $0$ and $60$, so the maximum is at $x = 30$: $A(30) = 30 \\cdot 60 = 1800$.")
Q("M",0,"The function $f$ is given by $f(x) = x^2 + 1$ for $x < 2$ and $f(x) = 3x + k$ for $x \\ge 2$. For which $k$ do the two pieces meet at $x = 2$?","$k = -1$",["$k = 1$","$k = 5$","$k = -6$"],"The first piece approaches $5$. Setting $3(2) + k = 5$ gives $k = -1$.")
Q("H",0,"The time to paint a fence is inversely proportional to the number of painters. $4$ painters take $6$ hours. Which function gives the time for $n$ painters, and what does its end behavior suggest?","$T(n) = \\dfrac{24}{n}$; the time gets closer to $0$ as more painters are added.",["$T(n) = \\dfrac{6}{n}$; the time gets closer to $0$ as more painters are added.","$T(n) = \\dfrac{3n}{2}$; the time increases without bound.","$T(n) = \\dfrac{24}{n}$; the time gets closer to $24$ hours."],"$T = \\dfrac{k}{n}$ with $k = 4 \\cdot 6 = 24$, and $\\displaystyle\\lim_{n \\to \\infty} \\dfrac{24}{n} = 0$.")
Q("M",1,"**(Use a graphing calculator.)** An open box is made from an $18$ in by $24$ in sheet by cutting squares of side $x$ inches from the corners and folding up the sides. Which value of $x$ gives the greatest volume?","$3.394$",["$4.500$","$654.977$","$10.606$"],"Graph $V(x) = x(18 - 2x)(24 - 2x)$ on $0 < x < 9$. The maximum is about $(3.394, 654.977)$; the volume is $654.977$ in³.")
Q("H",1,"**(Use a graphing calculator.)** A closed cylindrical can must hold $500$ cm³. Its surface area is $S(r) = 2\\pi r^2 + \\dfrac{1000}{r}$. What is the least possible surface area?","$348.734$ cm²",["$4.301$ cm²","$500.000$ cm²","$232.489$ cm²"],"The minimum of $S$ is about $(4.301, 348.734)$. The radius is $4.301$ cm and the area is $348.734$ cm².")
Q("M",1,"**(Use a graphing calculator.)** Cubic regression is used on the data.¶"+T("x",[1,2,3,4,5,6],"y",[4.2,7.9,9.6,10.4,11.9,15.8])+"¶What does the cubic model predict at $x = 3.5$?","$9.956$",["$10.000$","$36.105$","$10.400$"],"The regression is $y \\approx 0.248x^3 - 2.602x^2 + 9.864x - 3.333$, which gives about $9.956$ at $x = 3.5$. Keep the unrounded coefficients in the calculator.")
Q("H",1,"**(Use a graphing calculator.)** An open box made from an $18$ in by $24$ in sheet has volume $V(x) = x(18 - 2x)(24 - 2x)$ in³. For which cuts $x$ is the volume exactly $500$ in³?","$x \\approx 1.639$ and $x \\approx 5.504$",["$x \\approx 1.639$, $x \\approx 5.504$ and $x \\approx 13.857$","$x \\approx 3.394$ only","$x \\approx 5.504$ only"],"The equation has three solutions, but $x$ must be less than $9$. A cut of $13.857$ in is impossible.")
F("Modeling a Non-Periodic Context",1,"H","""**(Graphing calculator required.)** An open box is made from a rectangular sheet of cardboard, $18$ inches by $24$ inches. Squares of side $x$ inches are cut from the four corners and the sides are folded up.

**Part A**
(i) Write an expression for the volume $V(x)$ of the box, in cubic inches.
(ii) Give the domain of $V$ in this context and explain why it is restricted.

**Part B**
(i) Find the value of $x$ that gives the greatest volume.
(ii) Find the greatest volume, with units.

**Part C**
(i) Find all values of $x$ in the domain for which the volume is $500$ cubic inches.
(ii) The equation $V(x) = 500$ has another real solution. Find it and explain why it is not valid in this context.""",
["A(i): V(x) = x(18 - 2x)(24 - 2x) or equivalent","A(ii): 0 < x < 9, because every length of the box must be positive (the 18-inch side allows cuts of less than 9 inches)","B(i): x is about 3.394","B(ii): about 654.977 cubic inches, with units","C(i): x is about 1.639 and about 5.504","C(ii): about 13.857, not valid because it is greater than 9 (a side length would be negative)"],
"""**A** (i) $V(x) = x(18 - 2x)(24 - 2x)$. (ii) $0 < x < 9$. The cut must be positive, and $18 - 2x$ must be positive, so $x < 9$.

**B** (i) $x \\approx 3.394$ inches. (ii) About $654.977$ cubic inches.

**C** (i) $x \\approx 1.639$ and $x \\approx 5.504$. (ii) $x \\approx 13.857$. It is outside the domain: $18 - 2(13.857)$ is negative, so the box cannot be made.""")
