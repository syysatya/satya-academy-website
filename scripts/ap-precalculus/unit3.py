# AP Precalculus Unit 3 course pack. See unit1.py for the format. ck(...) lines recompute the quoted answers.
from lib import *
from math import *
import numpy as np
from scipy.optimize import brentq
G = lambda n, alt: "¶![" + alt + "](/course-img/ap-precalc/u3-" + n + ".svg)¶"

topic("3.1 Periodic Phenomena", "L0 L0 L0 M0 L0", r"""## AP exam focus: what one cycle tells you
A function is periodic if $f(x + k) = f(x)$ for all $x$. The **smallest** positive $k$ is the period.

One full cycle shows everything: increasing and decreasing intervals, concavity, maximum, minimum. All of it repeats every period.

:::example Using the period
$f$ has period $7$ and $f(4) = 9$. Find $f(-10)$.
:::solution
$-10 = 4 - 14 = 4 - 2(7)$, so $f(-10) = f(4) = 9$.
:::
:::

:::warning
$f(a) = f(b)$ for one pair of inputs does **not** make $b - a$ a period. The whole pattern must repeat.
:::
""")
P1=G("periodic","Graph of f")
Q("L",0,"The graph of a periodic function $f$ is shown."+P1+r"What is the period of $f$?",r"$4$",[r"$2$",r"$6$",r"$8$"],r"Maximum points are at $x = 1, 5, 9$, which are $4$ apart.")
Q("M",0,"The graph of a periodic function $f$ is shown. The pattern continues."+P1+r"What is $f(27)$?",r"$-1$",[r"$3$",r"$1$",r"$0$"],r"$27 = 3 + 6(4)$, so $f(27) = f(3) = -1$.")
Q("M",0,r"A periodic function $f$ has period $5$ and $f(3) = 8$. Which value is also certain to equal $8$?",r"$f(-12)$",[r"$f(-3)$",r"$f(15)$",r"$f(6)$"],r"$-12 = 3 - 3(5)$. The other inputs do not differ from $3$ by a multiple of $5$.")
Q("M",0,"Values of a periodic function with period $6$ are shown.¶"+T("x",[0,1,2,3,4,5],"f(x)",[2,5,7,5,2,0])+r"¶What is $f(20) + f(-1)$?",r"$7$",[r"$9$",r"$2$",r"$12$"],r"$20 = 2 + 18$, so $f(20) = 7$. $-1 = 5 - 6$, so $f(-1) = 0$.")
Q("H",0,r"The function $f$ is periodic with period $8$. Which describes $g(x) = f(2x)$?",r"Periodic with period $4$",[r"Periodic with period $16$",r"Periodic with period $8$",r"Not periodic"],r"$g(x + 4) = f(2x + 8) = f(2x) = g(x)$.")
Q("H",0,r"A periodic function $f$ with period $10$ is increasing and concave down on $(2, 4)$. Which must be true on $(32, 34)$?",r"$f$ is increasing and concave down.",[r"$f$ is increasing and concave up.",r"$f$ is decreasing and concave down.",r"Nothing can be concluded."],r"$32 = 2 + 3(10)$. The behavior repeats every period.")
Q("M",0,r"The average rate of change of a periodic function $f$ over $[a, a + k]$, where $k$ is the period, is",r"$0$",[r"$1$",r"$k$",r"$\dfrac{1}{k}$"],r"$f(a + k) = f(a)$, so the change in output is $0$.")
Q("M",0,r"A wheel turns at a constant rate, making $15$ full turns each minute. What is the period of the height of a point on its rim, in seconds?",r"$4$",[r"$15$",r"$\dfrac{1}{4}$",r"$900$"],r"$\dfrac{60}{15} = 4$ seconds per turn.")
Q("M",1,r"The function $f(x) = \sin(0.8x) + 0.5\sin(1.6x)$ is periodic. Use its graph to find its period.",r"$7.854$",[r"$3.927$",r"$6.283$",r"$1.250$"],r"One full pattern repeats every $\dfrac{2\pi}{0.8} \approx 7.854$. The second term alone repeats every $3.927$, but the whole graph does not.")
ck((2*pi/.8,7.854),(2*pi/1.6,3.927))
Q("H",0,r"$f$ has period $4$ and $g$ has period $6$. Which must be a period of $h(x) = f(x) + g(x)$, though perhaps not the smallest?",r"$12$",[r"$10$",r"$2$",r"$5$"],r"After $12$ units, $f$ has completed $3$ cycles and $g$ has completed $2$.")
F("Function Concepts",0,"M","The graph of a periodic function $f$ is shown. The pattern continues in both directions."+P1+r"""**Part A**
(i) State the period of $f$.
(ii) State the maximum and minimum values of $f$.

**Part B**
(i) Find $f(41)$. Show how you use the period.
(ii) List all intervals within $0 < x < 8$ on which $f$ is decreasing.

**Part C**
(i) Find the average rate of change of $f$ over $[1, 3]$.
(ii) Without calculating, explain why the average rate of change of $f$ over $[41, 43]$ is the same.""",
["A(i): 4","A(ii): maximum 3 and minimum -1","B(i): f(41) = f(1) = 3, using 41 = 1 + 10(4)","B(ii): 1 < x < 3 and 5 < x < 7","C(i): -2","C(ii): [41, 43] is [1, 3] shifted by 40, which is 10 full periods, so the outputs are the same"],
r"""**A** (i) $4$. (ii) Maximum $3$, minimum $-1$.

**B** (i) $41 = 1 + 10(4)$, so $f(41) = f(1) = 3$. (ii) $1 < x < 3$ and $5 < x < 7$.

**C** (i) $\dfrac{-1 - 3}{2} = -2$. (ii) The interval $[41, 43]$ is $[1, 3]$ shifted by $40$, which is $10$ whole periods. The outputs repeat exactly, so the rate is the same.""")

topic("3.2 Sine, Cosine, and Tangent", "M0 M0 M0 M0 M0", r"""## AP exam focus: ratios on any circle
For a point $P(x, y)$ on a circle of radius $r$ centered at the origin, with angle $\theta$ in standard position:
$$\sin\theta = \dfrac{y}{r} \qquad \cos\theta = \dfrac{x}{r} \qquad \tan\theta = \dfrac{y}{x}$$

**Radian measure** is the arc length divided by the radius: $\theta = \dfrac{s}{r}$. It has no unit of length.

:::example From one ratio to the others
$\cos\theta = -\dfrac{5}{13}$ with $\theta$ in Quadrant II. Find $\tan\theta$.
:::solution
Take $x = -5$, $r = 13$. Then $y = \sqrt{169 - 25} = 12$, so $\tan\theta = -\dfrac{12}{5}$.
:::
:::
""")
Q("L",0,r"What is $150°$ in radians?",r"$\dfrac{5\pi}{6}$",[r"$\dfrac{2\pi}{3}$",r"$\dfrac{3\pi}{4}$",r"$\dfrac{5\pi}{3}$"],r"$150 \cdot \dfrac{\pi}{180} = \dfrac{5\pi}{6}$.")
Q("M",0,r"A circle of radius $6$ is centered at the origin. The terminal ray of $\theta$ meets it at $(-2, y)$ in Quadrant III. What is $\cos\theta$?",r"$-\dfrac{1}{3}$",[r"$-2$",r"$\dfrac{1}{3}$",r"$-\dfrac{2\sqrt{2}}{3}$"],r"$\cos\theta = \dfrac{x}{r} = \dfrac{-2}{6}$.")
Q("M",0,r"$\cos\theta = -\dfrac{8}{17}$ and $\theta$ is in Quadrant II. What is $\tan\theta$?",r"$-\dfrac{15}{8}$",[r"$\dfrac{15}{8}$",r"$-\dfrac{8}{15}$",r"$-\dfrac{15}{17}$"],r"$y = \sqrt{17^2 - 8^2} = 15$ and $x = -8$.")
Q("M",0,r"Which angle has the same terminal ray as $\dfrac{17\pi}{5}$?",r"$-\dfrac{3\pi}{5}$",[r"$\dfrac{2\pi}{5}$",r"$\dfrac{3\pi}{5}$",r"$-\dfrac{7\pi}{5}$"],r"$\dfrac{17\pi}{5} - 4\pi = -\dfrac{3\pi}{5}$. Coterminal angles differ by a multiple of $2\pi$.")
Q("H",0,r"The angle $\theta$ satisfies $\sin\theta < 0$ and $\tan\theta < 0$. Which must be true?",r"$\cos\theta > 0$ and $\theta$ is in Quadrant IV",[r"$\cos\theta < 0$ and $\theta$ is in Quadrant III",r"$\cos\theta < 0$ and $\theta$ is in Quadrant II",r"$\cos\theta > 0$ and $\theta$ is in Quadrant I"],r"$\tan\theta = \dfrac{\sin\theta}{\cos\theta}$ is negative, so $\cos\theta$ has the opposite sign to $\sin\theta$.")
Q("H",0,r"The terminal ray of $\theta$ lies on the line $y = -3x$ in Quadrant II. What is $\sin\theta$?",r"$\dfrac{3}{\sqrt{10}}$",[r"$-\dfrac{3}{\sqrt{10}}$",r"$-\dfrac{1}{\sqrt{10}}$",r"$-3$"],r"Use the point $(-1, 3)$: $r = \sqrt{10}$ and $\sin\theta = \dfrac{3}{\sqrt{10}}$.")
Q("M",0,r"The slope of the terminal ray of an angle $\theta$ in standard position is $0.75$, and the ray is in Quadrant III. What is $\cos\theta$?",r"$-0.8$",[r"$0.8$",r"$-0.6$",r"$-0.75$"],r"$\tan\theta = \dfrac{3}{4}$. Use $(-4, -3)$ with $r = 5$.")
Q("M",1,r"A circle has radius $4.5$ cm. What is the length of the arc cut off by a central angle of $2.3$ radians?",r"$10.350$ cm",[r"$1.957$ cm",r"$23.288$ cm",r"$0.181$ cm"],r"$s = r\theta = 4.5(2.3) = 10.35$.")
Q("H",1,r"A point moves counterclockwise on a circle of radius $5$ centered at the origin, starting at $(5, 0)$. It travels an arc of length $12$. What are its coordinates?",r"About $(-3.687, 3.377)$",[r"About $(4.219, -2.683)$",r"About $(-0.737, 0.675)$",r"About $(3.377, -3.687)$"],r"$\theta = \dfrac{12}{5} = 2.4$ radians. The point is $(5\cos 2.4, 5\sin 2.4)$. Use radian mode.")
ck((5*cos(2.4),-3.687),(5*sin(2.4),3.377),(5*cos(12),4.219),(5*sin(12),-2.683))
Q("H",1,r"For $0 \le \theta < 2\pi$, $\sin\theta = -0.35$ and $\cos\theta > 0$. What is $\theta$?",r"$5.926$",[r"$0.358$",r"$3.499$",r"$2.784$"],r"$\sin^{-1}(-0.35) \approx -0.358$, which is in Quadrant IV. Add $2\pi$.")
ck((2*pi+asin(-.35),5.926),(pi+asin(.35),3.499))
F("Function Concepts",0,"M",r"""The terminal ray of an angle $\theta$ in standard position passes through $P(-6, 8)$, which lies on a circle centered at the origin.

**Part A**
(i) Find the radius of the circle.
(ii) Find $\sin\theta$, $\cos\theta$ and $\tan\theta$.

**Part B**
(i) An arc of this circle has length $25$. Find the radian measure of its central angle.
(ii) Convert your answer to degrees in exact form.

**Part C** An angle $\alpha$ has $\tan\alpha = \dfrac{5}{12}$ and $\sin\alpha < 0$.
(i) In which quadrant is the terminal ray of $\alpha$? Give a reason.
(ii) Find $\cos\alpha$.""",
["A(i): 10","A(ii): 4/5, -3/5 and -4/3","B(i): 2.5 radians","B(ii): 450/pi degrees","C(i): Quadrant III, because tangent is positive and sine is negative, so cosine is also negative","C(ii): -12/13"],
r"""**A** (i) $\sqrt{36 + 64} = 10$. (ii) $\sin\theta = \dfrac{4}{5}$, $\cos\theta = -\dfrac{3}{5}$, $\tan\theta = -\dfrac{4}{3}$.

**B** (i) $\dfrac{25}{10} = 2.5$ radians. (ii) $2.5 \cdot \dfrac{180}{\pi} = \dfrac{450}{\pi}$ degrees.

**C** (i) Quadrant III. $\tan\alpha > 0$ means sine and cosine have the same sign, and $\sin\alpha < 0$. (ii) Use $(-12, -5)$ with $r = 13$: $\cos\alpha = -\dfrac{12}{13}$.""")

topic("3.3 Sine and Cosine Function Values", "L0 L0 L0 L0 M0", r"""## AP exam focus: exact values without a calculator
Learn one quadrant, then use the **reference angle** and the sign of the quadrant.

| $\theta$ | $0$ | $\dfrac{\pi}{6}$ | $\dfrac{\pi}{4}$ | $\dfrac{\pi}{3}$ | $\dfrac{\pi}{2}$ |
|---|---|---|---|---|---|
| $\sin\theta$ | $0$ | $\dfrac{1}{2}$ | $\dfrac{\sqrt{2}}{2}$ | $\dfrac{\sqrt{3}}{2}$ | $1$ |
| $\cos\theta$ | $1$ | $\dfrac{\sqrt{3}}{2}$ | $\dfrac{\sqrt{2}}{2}$ | $\dfrac{1}{2}$ | $0$ |

:::example Coordinates on a circle
Find the point where the terminal ray of $\dfrac{7\pi}{6}$ meets the circle of radius $8$.
:::solution
$(8\cos\theta, 8\sin\theta) = \left(-4\sqrt{3}, -4\right)$.
:::
:::
""")
Q("L",0,r"What is the exact value of $\cos\dfrac{\pi}{6}$?",r"$\dfrac{\sqrt{3}}{2}$",[r"$\dfrac{1}{2}$",r"$\dfrac{\sqrt{2}}{2}$",r"$\sqrt{3}$"],r"It is the horizontal coordinate of the unit circle point at $30°$.")
Q("M",0,r"What is the exact value of $\sin\dfrac{11\pi}{6} + \cos\dfrac{2\pi}{3}$?",r"$-1$",[r"$0$",r"$1$",r"$-\dfrac{1 + \sqrt{3}}{2}$"],r"$-\dfrac{1}{2} + \left(-\dfrac{1}{2}\right) = -1$.")
ck((sin(11*pi/6)+cos(2*pi/3),-1))
Q("M",0,r"The terminal ray of $\dfrac{3\pi}{4}$ meets a circle of radius $10$ centered at the origin at which point?",r"$\left(-5\sqrt{2}, 5\sqrt{2}\right)$",[r"$\left(5\sqrt{2}, -5\sqrt{2}\right)$",r"$\left(-5, 5\sqrt{3}\right)$",r"$\left(-10\sqrt{2}, 10\sqrt{2}\right)$"],r"$(10\cos\theta, 10\sin\theta)$ with $\cos\theta = -\dfrac{\sqrt{2}}{2}$ and $\sin\theta = \dfrac{\sqrt{2}}{2}$.")
Q("M",0,r"Which has the greatest value?",r"$\sin\dfrac{2\pi}{3}$",[r"$\cos\dfrac{\pi}{3}$",r"$\sin\dfrac{5\pi}{4}$",r"$\cos\dfrac{3\pi}{4}$"],r"The values are $\dfrac{\sqrt{3}}{2}$, $\dfrac{1}{2}$, $-\dfrac{\sqrt{2}}{2}$ and $-\dfrac{\sqrt{2}}{2}$.")
Q("H",0,r"On $0 \le \theta < 2\pi$, for which angles is $\sin\theta = \cos\theta$?",r"$\dfrac{\pi}{4}$ and $\dfrac{5\pi}{4}$",[r"$\dfrac{\pi}{4}$ only",r"$\dfrac{\pi}{4}$ and $\dfrac{3\pi}{4}$",r"$\dfrac{3\pi}{4}$ and $\dfrac{7\pi}{4}$"],r"The coordinates of the unit circle point must be equal, which happens on the line $y = x$.")
Q("H",0,r"The point $\left(-3, -3\sqrt{3}\right)$ is on the terminal ray of $\theta$, with $0 \le \theta < 2\pi$. What is $\theta$?",r"$\dfrac{4\pi}{3}$",[r"$\dfrac{7\pi}{6}$",r"$\dfrac{\pi}{3}$",r"$\dfrac{5\pi}{3}$"],r"$r = 6$, so $\cos\theta = -\dfrac{1}{2}$ and $\sin\theta = -\dfrac{\sqrt{3}}{2}$, in Quadrant III.")
Q("M",0,r"What is the exact value of $\cos\left(-\dfrac{5\pi}{4}\right)$?",r"$-\dfrac{\sqrt{2}}{2}$",[r"$\dfrac{\sqrt{2}}{2}$",r"$-\dfrac{1}{2}$",r"$-\dfrac{\sqrt{3}}{2}$"],r"Cosine is even, so this equals $\cos\dfrac{5\pi}{4}$.")
Q("H",0,r"If $\sin\theta = k$ and $0 < \theta < \dfrac{\pi}{2}$, which equals $\sin(\pi + \theta) + \sin(\pi - \theta)$?",r"$0$",[r"$2k$",r"$-2k$",r"$k$"],r"$\sin(\pi + \theta) = -k$ and $\sin(\pi - \theta) = k$.")
Q("M",0,r"A right triangle inside the unit circle has angle $\dfrac{\pi}{6}$ at the origin. What is the exact area of the triangle with vertices $(0,0)$, $\left(\cos\dfrac{\pi}{6}, 0\right)$ and $\left(\cos\dfrac{\pi}{6}, \sin\dfrac{\pi}{6}\right)$?",r"$\dfrac{\sqrt{3}}{8}$",[r"$\dfrac{\sqrt{3}}{4}$",r"$\dfrac{1}{8}$",r"$\dfrac{\sqrt{3}}{2}$"],r"$\dfrac{1}{2} \cdot \dfrac{\sqrt{3}}{2} \cdot \dfrac{1}{2} = \dfrac{\sqrt{3}}{8}$.")
Q("M",1,r"A point is on a circle of radius $7$ centered at the origin, at an angle of $1.9$ radians in standard position. What is its $x$-coordinate?",r"$-2.263$",[r"$6.624$",r"$6.996$",r"$-0.323$"],r"$7\cos 1.9 \approx -2.263$. The value $6.996$ comes from degree mode.")
ck((7*cos(1.9),-2.263),(7*sin(1.9),6.624),(7*cos(radians(1.9)),6.996))
F("Symbolic Manipulations",0,"M",r"""**Part A**
(i) Find the exact value of $\sin\dfrac{7\pi}{4}$.
(ii) Find the exact value of $\tan\dfrac{5\pi}{6}$.

**Part B** The terminal ray of $\theta = \dfrac{5\pi}{3}$ meets a circle of radius $12$ centered at the origin at the point $P$.
(i) Find the exact coordinates of $P$.
(ii) Find the exact slope of the line through the origin and $P$.

**Part C** The point $Q\left(-4\sqrt{3}, 4\right)$ is on the terminal ray of $\alpha$, where $0 \le \alpha < 2\pi$.
(i) Find the distance from $Q$ to the origin.
(ii) Find $\alpha$. Show how you use sine and cosine.""",
["A(i): -sqrt(2)/2","A(ii): -sqrt(3)/3 (or -1/sqrt 3)","B(i): (6, -6 sqrt 3)","B(ii): -sqrt 3","C(i): 8","C(ii): 5pi/6, because cos = -sqrt(3)/2 and sin = 1/2"],
r"""**A** (i) $-\dfrac{\sqrt{2}}{2}$. (ii) $\dfrac{1/2}{-\sqrt{3}/2} = -\dfrac{\sqrt{3}}{3}$.

**B** (i) $\left(12 \cdot \dfrac{1}{2},\ 12 \cdot \left(-\dfrac{\sqrt{3}}{2}\right)\right) = \left(6, -6\sqrt{3}\right)$. (ii) $-\sqrt{3}$.

**C** (i) $\sqrt{48 + 16} = 8$. (ii) $\cos\alpha = -\dfrac{\sqrt{3}}{2}$ and $\sin\alpha = \dfrac{1}{2}$, so $\alpha = \dfrac{5\pi}{6}$.""")

topic("3.4 Sine and Cosine Function Graphs", "M0 L0 L0 M0 M0", r"""## AP exam focus: linking the circle and the graph
As $\theta$ increases, a point travels round the unit circle. Its **height** is $\sin\theta$ and its **horizontal position** is $\cos\theta$.

| Interval | $\sin\theta$ | $\cos\theta$ |
|---|---|---|
| $\left(0, \frac{\pi}{2}\right)$ | increasing, concave down | decreasing, concave down |
| $\left(\frac{\pi}{2}, \pi\right)$ | decreasing, concave down | decreasing, concave up |
| $\left(\pi, \frac{3\pi}{2}\right)$ | decreasing, concave up | increasing, concave up |
| $\left(\frac{3\pi}{2}, 2\pi\right)$ | increasing, concave up | increasing, concave down |

:::tip
The graph is concave down where the output is **positive** and concave up where it is **negative**. Points of inflection are on the midline.
:::
""")
Q("L",0,r"What is the range of $f(\theta) = \cos\theta$?",r"$[-1, 1]$",[r"$[0, 1]$",r"$[0, 2\pi]$",r"All real numbers"],r"The horizontal coordinate on the unit circle goes from $-1$ to $1$.")
Q("M",0,r"On which interval is $\sin\theta$ increasing **and** concave up?",r"$\dfrac{3\pi}{2} < \theta < 2\pi$",[r"$0 < \theta < \dfrac{\pi}{2}$",r"$\dfrac{\pi}{2} < \theta < \pi$",r"$\pi < \theta < \dfrac{3\pi}{2}$"],r"The sine is negative there (concave up) and rising from $-1$ to $0$.")
Q("M",0,r"Which are the points of inflection of $f(\theta) = \cos\theta$ on $0 < \theta < 2\pi$?",r"$\theta = \dfrac{\pi}{2}$ and $\theta = \dfrac{3\pi}{2}$",[r"$\theta = \pi$ only",r"$\theta = \dfrac{\pi}{2}$ only",r"$\theta = 0$ and $\theta = \pi$"],r"Concavity changes where the graph crosses its midline $y = 0$.")
Q("M",0,r"The point $P$ moves counterclockwise on the unit circle from angle $\pi$ to angle $\dfrac{3\pi}{2}$. What happens to its coordinates?",r"The $x$-coordinate increases and the $y$-coordinate decreases.",[r"Both coordinates increase.",r"Both coordinates decrease.",r"The $x$-coordinate decreases and the $y$-coordinate increases."],r"It moves from $(-1, 0)$ to $(0, -1)$.")
Q("H",0,r"At which value of $\theta$ in $[0, 2\pi]$ is the rate of change of $\sin\theta$ least (most negative)?",r"$\theta = \pi$",[r"$\theta = \dfrac{3\pi}{2}$",r"$\theta = \dfrac{\pi}{2}$",r"$\theta = 2\pi$"],r"On $\left(\dfrac{\pi}{2}, \dfrac{3\pi}{2}\right)$ sine decreases. The rate changes from decreasing to increasing at the point of inflection $\theta = \pi$.")
Q("H",0,r"For how many values of $\theta$ in $[0, 4\pi]$ is $\sin\theta = 0.4$?",r"$4$",[r"$2$",r"$3$",r"$8$"],r"There are two solutions in each period, and $[0, 4\pi]$ contains two periods.")
Q("M",0,r"Which statement about $f(\theta) = \sin\theta$ is true?",r"It is odd, so its graph has rotational symmetry about the origin.",[r"It is even, so its graph is symmetric about the $y$-axis.",r"It is odd, so its graph is symmetric about the $y$-axis.",r"It is neither even nor odd."],r"$\sin(-\theta) = -\sin\theta$.")
Q("H",0,r"On which interval is $\cos\theta > \sin\theta$ for the whole interval?",r"$\dfrac{5\pi}{4} < \theta < \dfrac{9\pi}{4}$",[r"$0 < \theta < \pi$",r"$\dfrac{\pi}{4} < \theta < \dfrac{5\pi}{4}$",r"$\pi < \theta < 2\pi$"],r"They are equal at $\dfrac{\pi}{4} + k\pi$. Between $\dfrac{5\pi}{4}$ and $\dfrac{9\pi}{4}$, cosine is greater, for example at $2\pi$.")
Q("M",1,r"What is the average rate of change of $f(\theta) = \sin\theta$ over $[1, 2.5]$?",r"$-0.162$",[r"$-0.243$",r"$0.162$",r"$0.017$"],r"$\dfrac{\sin 2.5 - \sin 1}{1.5} \approx \dfrac{-0.243}{1.5} \approx -0.162$, in radian mode.")
ck(((sin(2.5)-sin(1))/1.5,-.162),(sin(2.5)-sin(1),-.243),((sin(radians(2.5))-sin(radians(1)))/1.5,.017))
Q("H",1,r"For how many values of $x$ is $\cos x = 0.2x$?",r"$3$",[r"$1$",r"$2$",r"$5$"],r"The line meets the cosine graph at about $-3.837$, $-1.977$ and $1.306$. Outside $[-5, 5]$ the line is beyond $\pm 1$.")
F("Function Concepts",0,"M",r"""A point $P$ moves counterclockwise around the unit circle, starting at $(1, 0)$. After it has turned through an angle $\theta$, its height above the $x$-axis is $f(\theta) = \sin\theta$.

**Part A**
(i) On which intervals in $0 < \theta < 2\pi$ is $f$ decreasing?
(ii) On which interval in $0 < \theta < 2\pi$ is the graph of $f$ concave up?

**Part B**
(i) Describe what happens to the height of $P$ as $\theta$ increases from $\pi$ to $\dfrac{3\pi}{2}$.
(ii) Describe what happens to the **rate of change** of the height on the same interval. Give a reason.

**Part C** Let $g(\theta) = \cos\theta$.
(i) Write $g(\theta)$ as a horizontal translation of $f$.
(ii) State whether $f$ and $g$ are even or odd, and write an equation that shows each.""",
["A(i): pi/2 < theta < 3pi/2","A(ii): pi < theta < 2pi","B(i): the height decreases from 0 to -1","B(ii): the rate of change is increasing (from negative toward 0), because the graph is concave up","C(i): cos(theta) = sin(theta + pi/2)","C(ii): sine is odd, sin(-theta) = -sin(theta); cosine is even, cos(-theta) = cos(theta)"],
r"""**A** (i) $\dfrac{\pi}{2} < \theta < \dfrac{3\pi}{2}$. (ii) $\pi < \theta < 2\pi$.

**B** (i) It decreases from $0$ to $-1$. (ii) The rate of change is increasing, from negative values towards $0$, because the graph is concave up there.

**C** (i) $\cos\theta = \sin\left(\theta + \dfrac{\pi}{2}\right)$. (ii) $f$ is odd: $\sin(-\theta) = -\sin\theta$. $g$ is even: $\cos(-\theta) = \cos\theta$.""")

topic("3.5 Sinusoidal Functions", "L0 M0 M0 M0 L0", r"""## AP exam focus: five numbers from a graph
From one maximum and the next minimum:
- **midline** $y = \dfrac{\max + \min}{2}$
- **amplitude** $= \dfrac{\max - \min}{2}$
- **period** $= 2 \times$ (horizontal distance from a maximum to the next minimum)
- **frequency** $= \dfrac{1}{\text{period}}$

:::example Reading two points
A sinusoid has a maximum at $(1, 14)$ and the next minimum at $(4, 2)$. Find its period, midline and amplitude.
:::solution
Period $2(4 - 1) = 6$, midline $y = 8$, amplitude $6$.
:::
:::

:::warning
Amplitude is a distance, so it is never negative.
:::
""")
SG=G("sinusoid","Graph of f")
Q("L",0,r"A sinusoidal function has period $\dfrac{1}{5}$. What is its frequency?",r"$5$",[r"$\dfrac{1}{5}$",r"$\dfrac{2\pi}{5}$",r"$10\pi$"],r"Frequency and period are reciprocals.")
Q("M",0,"The graph of a sinusoidal function $f$ is shown."+SG+r"What are the amplitude and midline?",r"Amplitude $3$, midline $y = 2$",[r"Amplitude $6$, midline $y = 2$",r"Amplitude $5$, midline $y = 0$",r"Amplitude $3$, midline $y = 3$"],r"Maximum $5$ and minimum $-1$: amplitude $\dfrac{5 - (-1)}{2} = 3$, midline $y = \dfrac{5 + (-1)}{2} = 2$.")
Q("M",0,"The graph of a sinusoidal function $f$ is shown."+SG+r"What is the period of $f$?",r"$8$",[r"$4$",r"$5$",r"$2\pi$"],r"The maximum at $x = 1$ and the next minimum at $x = 5$ are half a period apart.")
Q("M",0,r"A sinusoidal function has a maximum at $(2, 9)$, and the next minimum is at $(7, 1)$. At which $x$ is the next maximum after $x = 2$?",r"$12$",[r"$9$",r"$10$",r"$17$"],r"The period is $2(7 - 2) = 10$, and $2 + 10 = 12$.")
Q("H",0,r"A sinusoidal function has a maximum at $(2, 9)$, and the next minimum is at $(7, 1)$. Which is a point of inflection of its graph?",r"$(4.5, 5)$",[r"$(2, 9)$",r"$(7, 1)$",r"$(5, 4.5)$"],r"Points of inflection are on the midline $y = 5$, halfway between a maximum and the next minimum.")
Q("H",0,"The graph of a sinusoidal function $f$ is shown."+SG+r"On which interval is $f$ decreasing and concave up?",r"$3 < x < 5$",[r"$1 < x < 3$",r"$5 < x < 7$",r"$1 < x < 5$"],r"$f$ decreases on $(1, 5)$. Below the midline, on $(3, 7)$, it is concave up. Both are true on $(3, 5)$.")
Q("M",0,r"The midline of a sinusoidal function is $y = -4$ and its amplitude is $7$. What is its range?",r"$[-11, 3]$",[r"$[-7, 7]$",r"$[-3, 11]$",r"$[-4, 7]$"],r"$-4 - 7 = -11$ and $-4 + 7 = 3$.")
Q("M",1,r"What is the maximum value of $f(x) = 2\sin x + 3\cos x$?",r"$3.606$",[r"$5.000$",r"$3.000$",r"$0.588$"],r"The maximum tool gives about $(0.588, 3.606)$. The amplitudes do not add, because the peaks are at different places.")
ck((sqrt(13),3.606),(atan(2/3),.588))
Q("H",1,r"Over which interval is the average rate of change of $f(x) = 4\cos\left(\dfrac{\pi x}{6}\right) + 1$ equal to $0$?",r"$[2, 10]$",[r"$[0, 6]$",r"$[0, 3]$",r"$[1, 7]$"],r"$f(2) = f(10) = 3$. The outputs match because $2$ and $10$ are the same distance from the minimum at $x = 6$. For $[0, 6]$ and $[1, 7]$ the outputs differ.")
ck((4*cos(pi/3)+1,3),(4*cos(10*pi/6)+1,3))
Q("H",0,r"Two sinusoidal functions have the same midline and period. The amplitude of $g$ is twice the amplitude of $f$. If the maximum of $f$ is $10$ and its minimum is $4$, what is the maximum of $g$?",r"$13$",[r"$20$",r"$16$",r"$14$"],r"The midline is $7$ and the amplitude of $f$ is $3$. For $g$: $7 + 6 = 13$.")
F("Function Concepts",0,"M","The graph of the sinusoidal function $f$ is shown."+SG+r"""**Part A**
(i) State the amplitude and the equation of the midline.
(ii) State the period and the frequency.

**Part B**
(i) Find all $x$ in $0 \le x \le 10$ at which the graph of $f$ has a point of inflection.
(ii) State the intervals within $0 < x < 9$ on which $f$ is increasing.

**Part C**
(i) Find $f(17)$ and explain how you know.
(ii) Describe the rate of change of $f$ on $5 < x < 7$: is it positive or negative, and is it increasing or decreasing?""",
["A(i): amplitude 3 and midline y = 2","A(ii): period 8 and frequency 1/8","B(i): x = 3 and x = 7","B(ii): 0 < x < 1 and 5 < x < 9","C(i): f(17) = 5, because 17 = 1 + 2(8) and f(1) = 5","C(ii): positive and increasing (f is increasing and concave up)"],
r"""**A** (i) Amplitude $3$, midline $y = 2$. (ii) Period $8$, frequency $\dfrac{1}{8}$.

**B** (i) $x = 3$ and $x = 7$, where the graph crosses the midline. (ii) $0 < x < 1$ and $5 < x < 9$.

**C** (i) $17 = 1 + 2(8)$, so $f(17) = f(1) = 5$. (ii) $f$ is increasing and concave up, so its rate of change is positive and increasing.""")

topic("3.6 Sinusoidal Function Transformations", "L0 M0 L0 M0 M0", r"""## AP exam focus: build the equation
$$f(\theta) = a\sin\big(b(\theta + c)\big) + d$$
amplitude $|a|$, period $\dfrac{2\pi}{|b|}$, phase shift $-c$, midline $y = d$.

:::key Choose the easy starting point
- **Maximum** at $x = h$: use $a\cos(b(x - h)) + d$.
- **Minimum** at $x = h$: use $-a\cos(b(x - h)) + d$.
- **Midline, going up** at $x = h$: use $a\sin(b(x - h)) + d$.
:::

:::example Write it two ways
Maximum $11$ at $x = 3$, period $12$, midline $y = 7$.
:::solution
$4\cos\left(\dfrac{\pi}{6}(x - 3)\right) + 7$. The graph crosses the midline going up at $x = 0$, so also $4\sin\left(\dfrac{\pi}{6}x\right) + 7$.
:::
:::
""")
Q("L",0,r"What is the amplitude of $f(x) = -6\cos(4x) + 1$?",r"$6$",[r"$-6$",r"$4$",r"$7$"],r"The amplitude is $|a| = 6$.")
Q("M",0,"The graph of a sinusoidal function $f$ is shown."+SG+r"Which could be $f(x)$?",r"$3\cos\left(\dfrac{\pi}{4}(x - 1)\right) + 2$",[r"$3\cos\left(\dfrac{\pi}{4}(x + 1)\right) + 2$",r"$3\cos\left(8(x - 1)\right) + 2$",r"$3\sin\left(\dfrac{\pi}{4}(x - 1)\right) + 2$"],r"The maximum is at $x = 1$, and the period $8$ gives $b = \dfrac{2\pi}{8} = \dfrac{\pi}{4}$.")
Q("M",0,r"What is the phase shift of $g(x) = \cos(4x - \pi)$ relative to $y = \cos(4x)$?",r"Right $\dfrac{\pi}{4}$",[r"Right $\pi$",r"Left $\dfrac{\pi}{4}$",r"Right $4\pi$"],r"$4x - \pi = 4\left(x - \dfrac{\pi}{4}\right)$.")
Q("M",0,r"A sinusoidal function has period $20$. What is $b > 0$ in $y = \sin(bx)$?",r"$\dfrac{\pi}{10}$",[r"$20$",r"$\dfrac{1}{20}$",r"$10\pi$"],r"$b = \dfrac{2\pi}{20} = \dfrac{\pi}{10}$.")
Q("H",0,r"Which is equivalent to $y = 5\sin\left(2\left(x - \dfrac{\pi}{4}\right)\right)$?",r"$y = -5\cos(2x)$",[r"$y = 5\cos(2x)$",r"$y = -5\sin(2x)$",r"$y = 5\cos\left(2x - \dfrac{\pi}{4}\right)$"],r"$5\sin\left(2x - \dfrac{\pi}{2}\right) = -5\cos(2x)$. Check at $x = 0$: both give $-5$.")
Q("H",0,r"The function $f(x) = a\sin(bx) + d$, with $a > 0$ and $b > 0$, has range $[2, 12]$, and its graph first reaches its maximum for $x > 0$ at $x = 3$. What is $f(x)$?",r"$5\sin\left(\dfrac{\pi}{6}x\right) + 7$",[r"$5\sin\left(\dfrac{\pi}{3}x\right) + 7$",r"$10\sin\left(\dfrac{\pi}{6}x\right) + 2$",r"$5\sin\left(\dfrac{2\pi}{3}x\right) + 7$"],r"A quarter of the period is $3$, so the period is $12$ and $b = \dfrac{\pi}{6}$. The midline is $7$ and the amplitude is $5$.")
Q("M",0,r"The graph of $y = \sin x$ is dilated vertically by a factor of $4$, dilated horizontally by a factor of $3$ and translated down $2$. What is the equation?",r"$y = 4\sin\left(\dfrac{x}{3}\right) - 2$",[r"$y = 4\sin(3x) - 2$",r"$y = 4\sin\left(\dfrac{x}{3}\right) + 2$",r"$y = 3\sin\left(\dfrac{x}{4}\right) - 2$"],r"A horizontal dilation by $3$ replaces $x$ with $\dfrac{x}{3}$.")
Q("M",1,r"Let $f(x) = 3\sin(1.2x - 0.5) + 4$. What is the smallest positive $x$ at which $f$ has a maximum?",r"$1.726$",[r"$1.309$",r"$7.000$",r"$2.485$"],r"Solve $1.2x - 0.5 = \dfrac{\pi}{2}$: $x \approx 1.726$. The value $7$ is the maximum output.")
ck(((pi/2+.5)/1.2,1.726),(pi/2/1.2,1.309),(2.0708*1.2,2.485))
Q("H",1,r"Let $f(x) = 6\cos\left(\dfrac{2\pi}{9}(x - 2)\right) + 10$. What is the first $x > 2$ at which $f(x) = 7$?",r"$5$",[r"$3.5$",r"$6.500$",r"$8$"],r"$\cos u = -\dfrac{1}{2}$ first at $u = \dfrac{2\pi}{3}$, so $x - 2 = 3$ and $x = 5$. The graph confirms it.")
ck((6*cos(2*pi/9*3)+10,7))
Q("H",0,r"The function $h(x) = \sin(bx)$, with $b > 0$, completes exactly $5$ full cycles on $[0, 4\pi]$. What is $b$?",r"$\dfrac{5}{2}$",[r"$5$",r"$\dfrac{4}{5}$",r"$10$"],r"The period is $\dfrac{4\pi}{5}$, so $b = 2\pi \div \dfrac{4\pi}{5} = \dfrac{5}{2}$.")
F("Modeling a Periodic Context",0,"H",r"""A toy hangs from a spring and moves up and down. At $t = 0$ seconds it is at its **highest** point, $30$ inches above a table. At $t = 0.5$ seconds it is at its **lowest** point, $18$ inches above the table. Its height $h(t)$ is a sinusoidal function.

**Part A** The points $F$, $G$, $J$, $K$ and $P$ on the graph of $h$ are, in order: the maximum at $t = 0$, the next midline point, the next minimum, the next midline point and the next maximum.
(i) Find the $t$-coordinates of the five points.
(ii) Find the $h$-coordinates of the five points.

**Part B** The function can be written as $h(t) = a\sin(b(t + c)) + d$.
(i) Find $a$, $b$ and $d$, with $a > 0$ and $b > 0$.
(ii) Find a value of $c$.

**Part C** Consider the interval from $J$ to $K$.
(i) On this interval, is $h$ positive or negative, and is it increasing or decreasing?
(ii) Describe how the rate of change of $h$ is changing on this interval.""",
["A(i): 0, 0.25, 0.5, 0.75 and 1","A(ii): 30, 24, 18, 24 and 30","B(i): a = 6, b = 2pi and d = 24","B(ii): c = 1/4 (or any equivalent value, such as -3/4)","C(i): h is positive and increasing","C(ii): the rate of change is increasing (the graph is concave up)"],
r"""**A** (i) $0,\ 0.25,\ 0.5,\ 0.75,\ 1$. (ii) $30,\ 24,\ 18,\ 24,\ 30$.

**B** (i) $a = \dfrac{30 - 18}{2} = 6$; the period is $1$, so $b = 2\pi$; $d = 24$. (ii) The graph crosses the midline going up at $t = 0.75$ and also at $t = -0.25$, so $c = \dfrac{1}{4}$ works.

**C** (i) $h$ is positive (above the table) and increasing. (ii) The graph is concave up between the minimum and the midline, so the rate of change of $h$ is increasing.""")

topic("3.7 Sinusoidal Function Context and Data Modeling", "M0 M0 L0 L0 M0", r"""## AP exam focus: FRQ 3 every year
The third free-response question is always a **periodic context without a calculator**. It asks for five points on the graph, the values of $a, b, c, d$, and a description of the rate of change.

:::key Plan
1. Maximum and minimum give $a$ and $d$.
2. Time for one cycle gives $b = \dfrac{2\pi}{\text{period}}$.
3. The starting position gives $c$. Check it by substituting a point you know.
:::

:::example Tide
High tide $7$ m at 5 a.m., next low tide $1$ m at 11 a.m. Write a model, with $t$ hours after midnight.
:::solution
Midline $4$, amplitude $3$, period $12$: $h(t) = 3\cos\left(\dfrac{\pi}{6}(t - 5)\right) + 4$.
:::
:::
""")
Q("L",0,r"The depth of water in a harbor is $D(t) = 5\cos\left(\dfrac{\pi}{6}t\right) + 12$ feet, $t$ hours after midnight. What is the least depth?",r"$7$ ft",[r"$5$ ft",r"$12$ ft",r"$17$ ft"],r"$12 - 5 = 7$.")
Q("M",0,r"High tide of $4$ m occurs at $t = 2$ hours and the next low tide of $1$ m at $t = 8$ hours. Which models the height?",r"$1.5\cos\left(\dfrac{\pi}{6}(t - 2)\right) + 2.5$",[r"$1.5\cos\left(\dfrac{\pi}{3}(t - 2)\right) + 2.5$",r"$3\cos\left(\dfrac{\pi}{6}(t - 2)\right) + 1$",r"$1.5\sin\left(\dfrac{\pi}{6}(t - 2)\right) + 2.5$"],r"Half a period is $6$ hours, so the period is $12$ and $b = \dfrac{\pi}{6}$. A maximum at $t = 2$ suits cosine.")
Q("M",0,r"A Ferris wheel has radius $20$ m and its center is $22$ m above the ground. It turns once every $60$ s. A rider starts at the **lowest** point. Which gives the height after $t$ seconds?",r"$22 - 20\cos\left(\dfrac{\pi}{30}t\right)$",[r"$22 + 20\cos\left(\dfrac{\pi}{30}t\right)$",r"$22 - 20\cos(60t)$",r"$20 - 22\cos\left(\dfrac{\pi}{30}t\right)$"],r"At $t = 0$ it gives $2$ m, the lowest point. $b = \dfrac{2\pi}{60} = \dfrac{\pi}{30}$.")
Q("M",0,r"For the Ferris wheel model $h(t) = 22 - 20\cos\left(\dfrac{\pi}{30}t\right)$, at what time is the rider's height first increasing **most quickly**?",r"$t = 15$ s",[r"$t = 0$ s",r"$t = 30$ s",r"$t = 60$ s"],r"The rate of change is greatest where the graph crosses the midline going up, a quarter of the way through the cycle.")
Q("H",0,r"The daily temperature in a city is a sinusoidal function of time with a maximum of $30°$C at 4 p.m. and a minimum of $18°$C at 4 a.m. What is the temperature at 8 p.m.?",r"$27°$C",[r"$24°$C",r"$28°$C",r"$26°$C"],r"$T = 6\cos\left(\dfrac{\pi}{12}(t - 16)\right) + 24$. At $t = 20$: $6\cos\dfrac{\pi}{3} + 24 = 27$.")
ck((6*cos(pi/3)+24,27))
Q("H",0,r"The number of daylight hours in a town is modeled by a sinusoidal function with a period of $365$ days. Which change would make the model suit a town with longer summer days and shorter winter days, but the same yearly average?",r"Increase the amplitude only",[r"Increase the midline only",r"Increase the period only",r"Increase both the amplitude and the midline"],r"The average stays the same, so the midline does not change. Greater extremes mean a greater amplitude.")
X=[1,2,3,4,5,6,7,8,9,10,11,12]
Q("M",1,r"The average monthly temperature, in degrees Fahrenheit, is $M(t) = 21.5\sin(0.52t - 2.1) + 58$, where $t = 1$ is January. What does the model predict for October ($t = 10$)?",r"$%.3f$"%(21.5*sin(3.1)+58),[r"$%.3f$"%(21.5*sin(radians(3.1))+58),r"$%.3f$"%(21.5*sin(2.58)+58),r"$79.500$"],r"$M(10) = 21.5\sin(3.1) + 58$ in radian mode.")
Q("M",1,r"The depth of water is $D(t) = 3.2\cos(0.507t) + 7.5$ feet, $t$ hours after noon. A boat needs at least $6$ feet. At what time after noon does the depth first fall to $6$ feet?",r"$t \approx %.3f$"%(acos(-1.5/3.2)/.507),[r"$t \approx %.3f$"%(acos(1.5/3.2)/.507),r"$t \approx 6.196$",r"$t \approx %.3f$"%((2*pi-acos(-1.5/3.2))/.507)],r"Graph $D$ with $y = 6$ and use the first intersection. $6.196$ is when the depth is least.")
ck((pi/.507,6.196))
Q("H",1,r"A Ferris wheel rider's height is $h(t) = 22 - 20\cos\left(\dfrac{\pi}{30}t\right)$ meters after $t$ seconds. For how long in each turn is the rider more than $35$ m above the ground?",r"About $%.3f$ s"%(60-2*30/pi*acos(-13/20)),[r"About $%.3f$ s"%(30/pi*acos(-13/20)),r"About $%.3f$ s"%(2*30/pi*acos(-13/20)),r"About $30.000$ s"],r"The height is $35$ at $t \approx %.3f$ and again at $t \approx %.3f$. Subtract."%(30/pi*acos(-13/20),60-30/pi*acos(-13/20)))
Q("H",0,r"A sound is modeled by $p(t) = 0.4\sin(880\pi t)$, where $t$ is in seconds. What is its frequency, in cycles per second?",r"$440$",[r"$880$",r"$\dfrac{1}{440}$",r"$880\pi$"],r"The period is $\dfrac{2\pi}{880\pi} = \dfrac{1}{440}$ second.")
F("Modeling a Periodic Context",0,"H",r"""The blades of a windmill turn at a constant rate, making one full turn every $8$ seconds. The tip of one blade is $30$ feet from the center, and the center is $50$ feet above the ground. At time $t = 0$ the tip is at its **lowest** point. The height of the tip above the ground is the sinusoidal function $h(t)$, in feet.

**Part A** The points $F$, $G$, $J$, $K$ and $P$ on the graph of $h$ are, in order: the minimum at $t = 0$, the next midline point, the next maximum, the next midline point and the next minimum.
(i) Find the $t$-coordinates of the five points.
(ii) Find the $h$-coordinates of the five points.

**Part B** The function can be written as $h(t) = a\sin(b(t + c)) + d$.
(i) Find $a$, $b$ and $d$, with $a > 0$ and $b > 0$.
(ii) Find a value of $c$.

**Part C** Consider the interval from $J$ to $K$.
(i) Is $h$ increasing or decreasing on this interval? Is the graph concave up or concave down?
(ii) Describe how the rate of change of $h$ is changing on this interval.""",
["A(i): 0, 2, 4, 6 and 8","A(ii): 20, 50, 80, 50 and 20","B(i): a = 30, b = pi/4 and d = 50","B(ii): c = -2 (or any equivalent value, such as 6)","C(i): decreasing and concave down","C(ii): the rate of change is decreasing (becoming more negative)"],
r"""**A** (i) $0, 2, 4, 6, 8$. (ii) $20, 50, 80, 50, 20$.

**B** (i) $a = 30$, $b = \dfrac{2\pi}{8} = \dfrac{\pi}{4}$, $d = 50$. (ii) The graph crosses the midline going up at $t = 2$, so $c = -2$.

**C** (i) Decreasing and concave down. (ii) Because the graph is concave down, the rate of change of $h$ is decreasing: it goes from $0$ to more and more negative values.""")

topic("3.8 The Tangent Function", "M0 L0 L0 L0 M0", r"""## AP exam focus: tangent as a slope
$\tan\theta$ is the **slope** of the terminal ray. As the ray nears vertical, the slope grows without bound, which gives the vertical asymptotes.

For $f(\theta) = a\tan(b(\theta + c)) + d$: period $\dfrac{\pi}{|b|}$, phase shift $-c$, and points of inflection on the line $y = d$.

:::example Asymptotes
Find the asymptotes of $y = \tan\left(\dfrac{x}{2}\right)$.
:::solution
$\dfrac{x}{2} = \dfrac{\pi}{2} + k\pi$ gives $x = \pi + 2k\pi$.
:::
:::

:::warning
Tangent has **no amplitude**, no maximum and no minimum. Its period is $\pi$, not $2\pi$.
:::
""")
TG=G("tan","Graph of f")
Q("L",0,r"What is $\tan\theta$ when $\sin\theta = 0.6$ and $\cos\theta = -0.8$?",r"$-0.75$",[r"$0.75$",r"$-1.333$",r"$-0.48$"],r"$\dfrac{0.6}{-0.8} = -0.75$.")
Q("M",0,"The graph of $f(x) = \\tan(bx)$, with $b > 0$, is shown with its asymptotes (dashed)."+TG+r"What is $b$?",r"$\dfrac{\pi}{4}$",[r"$\dfrac{\pi}{2}$",r"$4$",r"$\dfrac{1}{4}$"],r"The asymptotes are $4$ apart, so the period is $4 = \dfrac{\pi}{b}$.")
Q("M",0,r"Which describes $f(x) = \tan x$ on $0 < x < \dfrac{\pi}{2}$?",r"Increasing and concave up",[r"Increasing and concave down",r"Decreasing and concave up",r"Decreasing and concave down"],r"It rises more and more steeply towards the asymptote $x = \dfrac{\pi}{2}$.")
Q("M",0,r"What are the vertical asymptotes of $f(x) = \tan(2x)$, where $k$ is an integer?",r"$x = \dfrac{\pi}{4} + \dfrac{k\pi}{2}$",[r"$x = \dfrac{\pi}{2} + k\pi$",r"$x = \pi + 2k\pi$",r"$x = \dfrac{\pi}{4} + k\pi$"],r"$2x = \dfrac{\pi}{2} + k\pi$.")
Q("H",0,r"What is $\displaystyle\lim_{x \to \pi^-} \tan\left(\dfrac{x}{2}\right)$?",r"$\infty$",[r"$-\infty$",r"$0$",r"$1$"],r"As $x \to \pi^-$, $\dfrac{x}{2} \to \dfrac{\pi}{2}$ from the left, where tangent increases without bound.")
Q("H",0,r"The function $g(x) = 3\tan\left(x - \dfrac{\pi}{6}\right) + 2$ has points of inflection on which line, and one of them is at which $x$?",r"On $y = 2$, with one at $x = \dfrac{\pi}{6}$",[r"On $y = 3$, with one at $x = \dfrac{\pi}{6}$",r"On $y = 2$, with one at $x = -\dfrac{\pi}{6}$",r"On $y = 0$, with one at $x = \dfrac{2\pi}{3}$"],r"The point of inflection $(0, 0)$ of tangent moves right $\dfrac{\pi}{6}$ and up $2$.")
Q("M",0,r"A line through the origin makes an angle $\theta$ with the positive $x$-axis. As $\theta$ increases from $\dfrac{\pi}{2}$ to $\pi$, how does the slope change?",r"It increases from very large negative values to $0$.",[r"It decreases from very large positive values to $0$.",r"It decreases from $0$ to very large negative values.",r"It increases from $0$ to very large positive values."],r"In Quadrant II the slope is negative, and the line becomes flatter as $\theta \to \pi$.")
Q("M",1,r"What is the smallest positive solution of $2\tan x = 5$?",r"$1.190$",[r"$0.381$",r"$1.373$",r"$4.332$"],r"$\tan x = 2.5$, so $x = \tan^{-1}(2.5) \approx 1.190$, in radian mode. $4.332$ is the next solution.")
ck((atan(2.5),1.190),(atan(.4),.381),(atan(5),1.373),(atan(2.5)+pi,4.332))
Q("H",1,r"From a point on level ground, the angle of elevation of the top of a tower is $0.42$ radians. From a point $30$ m closer it is $0.65$ radians. What is the height of the tower?",r"About $%.3f$ m"%(30/(1/tan(.42)-1/tan(.65))),[r"About $%.3f$ m"%(30*tan(.65)),r"About $%.3f$ m"%(30*tan(.42)),r"About $%.3f$ m"%(30*(tan(.65)-tan(.42)))],r"If $h$ is the height, $\dfrac{h}{\tan 0.42} - \dfrac{h}{\tan 0.65} = 30$. Solve for $h$.")
Q("H",0,r"How many zeros does $f(x) = \tan(3x)$ have on $0 \le x \le \pi$?",r"$4$",[r"$3$",r"$1$",r"$6$"],r"$3x = k\pi$ gives $x = 0, \dfrac{\pi}{3}, \dfrac{2\pi}{3}, \pi$.")
F("Function Concepts",0,"M","The graph of $f(x) = \\tan(bx)$, with $b > 0$, is shown with two of its asymptotes."+TG+r"""**Part A**
(i) State the period of $f$.
(ii) Find $b$.

**Part B**
(i) Find $\displaystyle\lim_{x \to 2^-} f(x)$ and $\displaystyle\lim_{x \to 2^+} f(x)$.
(ii) Describe the concavity of the graph on $-2 < x < 0$ and on $0 < x < 2$.

**Part C** Let $g(x) = 2\tan\left(x + \dfrac{\pi}{3}\right) - 1$.
(i) Find the exact value of $g(0)$.
(ii) Find the equation of one vertical asymptote of the graph of $g$.""",
["A(i): 4","A(ii): b = pi/4","B(i): positive infinity from the left and negative infinity from the right","B(ii): concave down on (-2, 0) and concave up on (0, 2)","C(i): 2 sqrt(3) - 1","C(ii): x = pi/6 (or any x = pi/6 + k pi)"],
r"""**A** (i) $4$. (ii) $\dfrac{\pi}{b} = 4$, so $b = \dfrac{\pi}{4}$.

**B** (i) $\infty$ and $-\infty$. (ii) Concave down on $(-2, 0)$; concave up on $(0, 2)$.

**C** (i) $2\sqrt{3} - 1$. (ii) $x + \dfrac{\pi}{3} = \dfrac{\pi}{2}$ gives $x = \dfrac{\pi}{6}$.""")

topic("3.9 Inverse Trigonometric Functions", "L0 L0 L0 M0 M0", r"""## AP exam focus: outputs are angles in a fixed range
| Function | Domain | Range |
|---|---|---|
| $\arcsin x$ | $[-1, 1]$ | $\left[-\dfrac{\pi}{2}, \dfrac{\pi}{2}\right]$ |
| $\arccos x$ | $[-1, 1]$ | $[0, \pi]$ |
| $\arctan x$ | all real numbers | $\left(-\dfrac{\pi}{2}, \dfrac{\pi}{2}\right)$ |

The ranges are restricted so that each function gives **one** angle.

:::example Outside the range
Find $\arccos\left(\cos\dfrac{5\pi}{3}\right)$.
:::solution
$\cos\dfrac{5\pi}{3} = \dfrac{1}{2}$ and $\arccos\dfrac{1}{2} = \dfrac{\pi}{3}$. The answer is not $\dfrac{5\pi}{3}$, because that is not in $[0, \pi]$.
:::
:::
""")
Q("L",0,r"What is the exact value of $\arccos 0$?",r"$\dfrac{\pi}{2}$",[r"$0$",r"$1$",r"$\pi$"],r"$\cos\dfrac{\pi}{2} = 0$, and $\dfrac{\pi}{2}$ is in $[0, \pi]$.")
Q("M",0,r"What is the exact value of $\arccos\left(\cos\dfrac{7\pi}{6}\right)$?",r"$\dfrac{5\pi}{6}$",[r"$\dfrac{7\pi}{6}$",r"$\dfrac{\pi}{6}$",r"$-\dfrac{\pi}{6}$"],r"$\cos\dfrac{7\pi}{6} = -\dfrac{\sqrt{3}}{2}$, and the angle in $[0, \pi]$ with this cosine is $\dfrac{5\pi}{6}$.")
ck((acos(cos(7*pi/6)),5*pi/6))
Q("M",0,r"What is the exact value of $\tan\left(\arcsin\dfrac{5}{13}\right)$?",r"$\dfrac{5}{12}$",[r"$\dfrac{12}{5}$",r"$\dfrac{5}{13}$",r"$\dfrac{12}{13}$"],r"An angle with opposite $5$ and hypotenuse $13$ has adjacent $12$.")
Q("M",0,r"What is $\displaystyle\lim_{x \to \infty} \arctan x$?",r"$\dfrac{\pi}{2}$",[r"$\infty$",r"$0$",r"$\pi$"],r"The vertical asymptote $x = \dfrac{\pi}{2}$ of tangent becomes the horizontal asymptote $y = \dfrac{\pi}{2}$.")
Q("H",0,r"For $0 < x < 1$, which is equivalent to $\sin(\arccos x)$?",r"$\sqrt{1 - x^2}$",[r"$1 - x$",r"$\dfrac{x}{\sqrt{1 - x^2}}$",r"$\sqrt{1 + x^2}$"],r"If $\cos\theta = x$ with $\theta$ in $[0, \pi]$, then $\sin\theta = \sqrt{1 - x^2}$.")
Q("H",0,r"What is the domain of $f(x) = \arcsin(2x - 3)$?",r"$[1, 2]$",[r"$[-1, 1]$",r"$[-5, -1]$",r"$\left[-\dfrac{\pi}{2}, \dfrac{\pi}{2}\right]$"],r"$-1 \le 2x - 3 \le 1$ gives $1 \le x \le 2$.")
Q("M",0,r"Why is the domain of $y = \sin x$ restricted to $\left[-\dfrac{\pi}{2}, \dfrac{\pi}{2}\right]$ when the inverse is defined?",r"On that interval sine is increasing and takes each value from $-1$ to $1$ exactly once.",[r"Sine is positive on that interval.",r"Sine is not defined outside that interval.",r"The period of sine is $\pi$."],r"The function must be one-to-one and still cover the full range.")
Q("M",1,r"What is $\arccos(-0.72)$, in radians?",r"$2.375$",[r"$0.767$",r"$-0.804$",r"$136.054$"],r"The result must lie in $[0, \pi]$. $136.054$ is the same angle in degrees.")
ck((acos(-.72),2.375),(acos(.72),.767),(asin(-.72),-.804),(degrees(acos(-.72)),136.054))
Q("H",1,r"A ladder $5$ m long leans against a wall, with its foot $x$ meters from the wall. The angle between the ladder and the ground is $\theta = \arccos\left(\dfrac{x}{5}\right)$. What is the average rate of change of $\theta$ as $x$ goes from $1$ to $3$?",r"$%.3f$ radians per meter"%((acos(.6)-acos(.2))/2),[r"$%.3f$ radians per meter"%(acos(.6)-acos(.2)),r"$%.3f$ radians per meter"%((acos(.2)-acos(.6))/2),r"$%.3f$ radians per meter"%(acos(.4)/2)],r"$\dfrac{\arccos 0.6 - \arccos 0.2}{2}$. The angle decreases as the foot moves away.")
Q("H",0,r"What is the inverse of $f(x) = 2\sin(3x)$ for $-\dfrac{\pi}{6} \le x \le \dfrac{\pi}{6}$?",r"$f^{-1}(x) = \dfrac{1}{3}\arcsin\left(\dfrac{x}{2}\right)$",[r"$f^{-1}(x) = \dfrac{1}{2}\arcsin\left(\dfrac{x}{3}\right)$",r"$f^{-1}(x) = 3\arcsin(2x)$",r"$f^{-1}(x) = \dfrac{1}{2\sin(3x)}$"],r"$\dfrac{x}{2} = \sin(3y)$, so $3y = \arcsin\dfrac{x}{2}$.")
F("Symbolic Manipulations",0,"M",r"""**Part A**
(i) Find the exact value of $\arctan(-1)$.
(ii) Find the exact value of $\arcsin\left(\sin\dfrac{4\pi}{3}\right)$.

**Part B**
(i) Find the exact value of $\cos\left(\arcsin\dfrac{2}{3}\right)$.
(ii) Write $\tan(\arccos x)$ as an algebraic expression in $x$, for $0 < x \le 1$.

**Part C** Let $f(x) = 4\cos(2x) + 1$ for $0 \le x \le \dfrac{\pi}{2}$.
(i) Find $f^{-1}(x)$.
(ii) State the domain of $f^{-1}$ and explain how you found it.""",
["A(i): -pi/4","A(ii): -pi/3","B(i): sqrt(5)/3","B(ii): sqrt(1 - x^2)/x","C(i): (1/2) arccos((x - 1)/4)","C(ii): [-3, 5], which is the range of f"],
r"""**A** (i) $-\dfrac{\pi}{4}$. (ii) $\sin\dfrac{4\pi}{3} = -\dfrac{\sqrt{3}}{2}$, and $\arcsin\left(-\dfrac{\sqrt{3}}{2}\right) = -\dfrac{\pi}{3}$.

**B** (i) $\sqrt{1 - \dfrac{4}{9}} = \dfrac{\sqrt{5}}{3}$. (ii) $\dfrac{\sqrt{1 - x^2}}{x}$.

**C** (i) $\dfrac{x - 1}{4} = \cos(2y)$, so $f^{-1}(x) = \dfrac{1}{2}\arccos\left(\dfrac{x - 1}{4}\right)$. (ii) $[-3, 5]$. The domain of $f^{-1}$ is the range of $f$, and $f$ goes from $5$ down to $-3$.""")

topic("3.10 Trigonometric Equations and Inequalities", "L0 M0 L0 L0 L0", r"""## AP exam focus: find them all
:::key Method
1. Isolate the trigonometric function (factor if it is quadratic).
2. Find all solutions in **one** period.
3. Add multiples of the period, then keep those in the given interval.
:::

:::example A multiple angle
Solve $\sin(2x) = \dfrac{1}{2}$ for $0 \le x < 2\pi$.
:::solution
$2x$ runs over $[0, 4\pi)$: $2x = \dfrac{\pi}{6}, \dfrac{5\pi}{6}, \dfrac{13\pi}{6}, \dfrac{17\pi}{6}$. So $x = \dfrac{\pi}{12}, \dfrac{5\pi}{12}, \dfrac{13\pi}{12}, \dfrac{17\pi}{12}$.
:::
:::

:::warning
Do not divide both sides by $\sin x$ or $\cos x$. You lose the solutions where it is $0$. **Factor** instead.
:::
""")
Q("L",0,r"What are all solutions of $\cos x = -1$ on $0 \le x < 2\pi$?",r"$x = \pi$",[r"$x = 0$",r"$x = \dfrac{3\pi}{2}$",r"$x = \dfrac{\pi}{2}$ and $x = \dfrac{3\pi}{2}$"],r"The unit circle point with horizontal coordinate $-1$ is at $\pi$.")
Q("M",0,r"What are all solutions of $2\cos x + \sqrt{3} = 0$ on $0 \le x < 2\pi$?",r"$\dfrac{5\pi}{6}$ and $\dfrac{7\pi}{6}$",[r"$\dfrac{\pi}{6}$ and $\dfrac{11\pi}{6}$",r"$\dfrac{2\pi}{3}$ and $\dfrac{4\pi}{3}$",r"$\dfrac{5\pi}{6}$ only"],r"$\cos x = -\dfrac{\sqrt{3}}{2}$, in Quadrants II and III.")
Q("M",0,r"What are all solutions of $\sin x\cos x = \sin x$ on $0 \le x < 2\pi$?",r"$x = 0$ and $x = \pi$",[r"$x = 0$ only",r"$x = 0,\ \dfrac{\pi}{2}$ and $\pi$",r"$x = \dfrac{\pi}{2}$ and $x = \dfrac{3\pi}{2}$"],r"$\sin x(\cos x - 1) = 0$. $\sin x = 0$ at $0$ and $\pi$; $\cos x = 1$ at $0$.")
Q("M",0,r"What is the solution set of $\cos x < \dfrac{1}{2}$ on $0 \le x < 2\pi$?",r"$\dfrac{\pi}{3} < x < \dfrac{5\pi}{3}$",[r"$0 \le x < \dfrac{\pi}{3}$ or $\dfrac{5\pi}{3} < x < 2\pi$",r"$\dfrac{\pi}{6} < x < \dfrac{11\pi}{6}$",r"$\dfrac{\pi}{3} < x < \dfrac{2\pi}{3}$"],r"Cosine equals $\dfrac{1}{2}$ at $\dfrac{\pi}{3}$ and $\dfrac{5\pi}{3}$ and is smaller between them.")
Q("H",0,r"What are all solutions of $2\sin^2 x - \sin x - 1 = 0$ on $0 \le x < 2\pi$?",r"$\dfrac{\pi}{2},\ \dfrac{7\pi}{6},\ \dfrac{11\pi}{6}$",[r"$\dfrac{\pi}{2},\ \dfrac{\pi}{6},\ \dfrac{5\pi}{6}$",r"$\dfrac{\pi}{2}$ only",r"$\dfrac{3\pi}{2},\ \dfrac{\pi}{6},\ \dfrac{5\pi}{6}$"],r"$(2\sin x + 1)(\sin x - 1) = 0$, so $\sin x = -\dfrac{1}{2}$ or $\sin x = 1$.")
Q("H",0,r"How many solutions does $\sin(3x) = \dfrac{1}{2}$ have on $0 \le x < 2\pi$?",r"$6$",[r"$2$",r"$3$",r"$4$"],r"$3x$ covers three full periods, with two solutions in each.")
Q("H",0,r"Which gives all solutions of $\tan\left(\dfrac{x}{2}\right) = 1$, where $k$ is any integer?",r"$x = \dfrac{\pi}{2} + 2k\pi$",[r"$x = \dfrac{\pi}{4} + k\pi$",r"$x = \dfrac{\pi}{2} + k\pi$",r"$x = \dfrac{\pi}{8} + \dfrac{k\pi}{2}$"],r"$\dfrac{x}{2} = \dfrac{\pi}{4} + k\pi$. Multiply **every** term by $2$.")
Q("M",1,r"What are the solutions of $5\cos x = 2$ on $0 \le x < 2\pi$?",r"$1.159$ and $5.124$",[r"$1.159$ only",r"$1.159$ and $4.301$",r"$0.412$ and $2.730$"],r"$\cos^{-1}(0.4) \approx 1.159$, and by symmetry the other is $2\pi - 1.159$.")
ck((acos(.4),1.159),(2*pi-acos(.4),5.124),(pi+acos(.4),4.301),(asin(.4),.412),(pi-asin(.4),2.730))
Q("M",1,r"What is the smallest positive solution of $\sin x = 0.1x + 0.3$?",r"$%.3f$"%brentq(lambda x:sin(x)-.1*x-.3,0,1.2),[r"$%.3f$"%brentq(lambda x:sin(x)-.1*x-.3,1.6,3.5),r"$0.305$",r"$%.3f$"%sin(brentq(lambda x:sin(x)-.1*x-.3,0,1.2))],r"Graph both sides in radian mode and take the first intersection for $x > 0$.")
u=asin(.6); v=(pi/6)
Q("H",1,r"The depth of water is $d(t) = 5\sin\left(\dfrac{\pi t}{6}\right) + 9$ feet for $0 \le t \le 12$ hours. During which times is the depth more than $12$ feet?",r"About $%.3f < t < %.3f$"%(u/v,(pi-u)/v),[r"About $0 < t < %.3f$"%(u/v),r"About $%.3f < t < 12$"%((pi-u)/v),r"$0 < t < 6$"],r"Solve $\sin\left(\dfrac{\pi t}{6}\right) = 0.6$ and take the interval between the two solutions.")
F("Symbolic Manipulations",0,"H",r"""**Part A**
(i) Solve $2\sin x + 1 = 0$ for $0 \le x < 2\pi$.
(ii) Write all solutions of $2\sin x + 1 = 0$ for all real $x$.

**Part B**
(i) Solve $2\cos^2 x - 3\cos x + 1 = 0$ for $0 \le x < 2\pi$.
(ii) Solve $\sin x \ge \dfrac{\sqrt{2}}{2}$ for $0 \le x < 2\pi$.

**Part C**
(i) Solve $\cos(2x) = 0$ for $0 \le x < 2\pi$.
(ii) A student solves $\sin^2 x = \sin x$ by dividing both sides by $\sin x$. Explain which solutions are lost.""",
["A(i): 7pi/6 and 11pi/6","A(ii): 7pi/6 + 2k pi and 11pi/6 + 2k pi, for every integer k","B(i): 0, pi/3 and 5pi/3","B(ii): pi/4 <= x <= 3pi/4","C(i): pi/4, 3pi/4, 5pi/4 and 7pi/4","C(ii): the solutions of sin x = 0 (x = k pi), because dividing by sin x assumes it is not 0"],
r"""**A** (i) $\sin x = -\dfrac{1}{2}$: $x = \dfrac{7\pi}{6}, \dfrac{11\pi}{6}$. (ii) $\dfrac{7\pi}{6} + 2k\pi$ and $\dfrac{11\pi}{6} + 2k\pi$, where $k$ is any integer.

**B** (i) $(2\cos x - 1)(\cos x - 1) = 0$: $x = 0, \dfrac{\pi}{3}, \dfrac{5\pi}{3}$. (ii) $\dfrac{\pi}{4} \le x \le \dfrac{3\pi}{4}$.

**C** (i) $2x = \dfrac{\pi}{2}, \dfrac{3\pi}{2}, \dfrac{5\pi}{2}, \dfrac{7\pi}{2}$, so $x = \dfrac{\pi}{4}, \dfrac{3\pi}{4}, \dfrac{5\pi}{4}, \dfrac{7\pi}{4}$. (ii) The solutions of $\sin x = 0$, that is $x = k\pi$. Dividing by $\sin x$ is only allowed when it is not $0$.""")

topic("3.11 The Secant, Cosecant, and Cotangent Functions", "L0 L0 L0 L0 L0", r"""## AP exam focus: reciprocals decide everything
- Where $\cos x = 0$, $\sec x$ has a **vertical asymptote**.
- Where $\cos x = \pm 1$, $\sec x$ has a local extremum with the same value.
- The range of $\sec x$ and of $\csc x$ is $(-\infty, -1] \cup [1, \infty)$.
- $\cot x = \dfrac{\cos x}{\sin x}$ is **decreasing** between its asymptotes $x = k\pi$.

:::example Which side?
Find $\lim\limits_{x \to \pi^-} \csc x$.
:::solution
Just before $\pi$, $\sin x$ is a small positive number, so the limit is $\infty$.
:::
:::
""")
Q("L",0,r"Which is equivalent to $\csc x$?",r"$\dfrac{1}{\sin x}$",[r"$\dfrac{1}{\cos x}$",r"$\dfrac{1}{\tan x}$",r"$\sin^{-1} x$"],r"Cosecant is the reciprocal of sine. $\sin^{-1}x$ is the inverse function, not the reciprocal.")
Q("M",0,r"What is the exact value of $\sec\dfrac{5\pi}{4}$?",r"$-\sqrt{2}$",[r"$\sqrt{2}$",r"$-\dfrac{\sqrt{2}}{2}$",r"$-2$"],r"$\cos\dfrac{5\pi}{4} = -\dfrac{\sqrt{2}}{2}$, and its reciprocal is $-\sqrt{2}$.")
Q("M",0,r"What is the exact value of $\cot\dfrac{2\pi}{3}$?",r"$-\dfrac{\sqrt{3}}{3}$",[r"$-\sqrt{3}$",r"$\dfrac{\sqrt{3}}{3}$",r"$-\dfrac{1}{2}$"],r"$\dfrac{-1/2}{\sqrt{3}/2} = -\dfrac{1}{\sqrt{3}}$.")
Q("M",0,r"What is the range of $f(x) = \sec x$?",r"$(-\infty, -1] \cup [1, \infty)$",[r"$[-1, 1]$",r"$(-\infty, \infty)$",r"$(-\infty, 0) \cup (0, \infty)$"],r"$|\cos x| \le 1$, so its reciprocal has size at least $1$.")
Q("H",0,r"What is the range of $f(x) = 3\csc(2x) + 1$?",r"$(-\infty, -2] \cup [4, \infty)$",[r"$(-\infty, -3] \cup [3, \infty)$",r"$[-2, 4]$",r"$(-\infty, -4] \cup [2, \infty)$"],r"$3\csc(2x)$ is at most $-3$ or at least $3$. Then add $1$.")
Q("H",0,r"What is $\displaystyle\lim_{x \to 0^-} \cot x$?",r"$-\infty$",[r"$\infty$",r"$0$",r"$1$"],r"Just to the left of $0$, $\cos x \approx 1$ and $\sin x$ is a small negative number.")
Q("M",0,r"What are the vertical asymptotes of $f(x) = \sec\left(\dfrac{x}{2}\right)$, where $k$ is any integer?",r"$x = \pi + 2k\pi$",[r"$x = \dfrac{\pi}{2} + k\pi$",r"$x = 2k\pi$",r"$x = \dfrac{\pi}{4} + \dfrac{k\pi}{2}$"],r"$\dfrac{x}{2} = \dfrac{\pi}{2} + k\pi$.")
Q("H",0,r"If $\csc\theta = -\dfrac{5}{3}$ and $\cos\theta > 0$, what is $\cot\theta$?",r"$-\dfrac{4}{3}$",[r"$\dfrac{4}{3}$",r"$-\dfrac{3}{4}$",r"$\dfrac{4}{5}$"],r"$\sin\theta = -\dfrac{3}{5}$ and $\cos\theta = \dfrac{4}{5}$.")
Q("M",1,r"What is $\sec 2.1$?",r"$-1.981$",[r"$1.158$",r"$1.001$",r"$-0.505$"],r"$\dfrac{1}{\cos 2.1} \approx -1.981$ in radian mode. $1.001$ comes from degree mode.")
ck((1/cos(2.1),-1.981),(1/sin(2.1),1.158),(1/cos(radians(2.1)),1.001),(cos(2.1),-.505))
Q("H",1,r"What are the solutions of $\csc x = 3$ on $0 \le x < 2\pi$?",r"$0.340$ and $2.802$",[r"$0.340$ and $5.943$",r"$1.231$ and $5.052$",r"$0.340$ only"],r"$\sin x = \dfrac{1}{3}$, which has solutions in Quadrants I and II.")
ck((asin(1/3),.340),(pi-asin(1/3),2.802),(acos(1/3),1.231),(2*pi-acos(1/3),5.052),(2*pi-asin(1/3),5.943))
F("Symbolic Manipulations",0,"M",r"""**Part A**
(i) Find the exact value of $\sec\dfrac{11\pi}{6}$.
(ii) Find the exact value of $\cot\left(-\dfrac{\pi}{3}\right)$.

**Part B** Let $f(x) = 2\sec x - 3$.
(i) Write the equations of all vertical asymptotes of the graph of $f$.
(ii) State the range of $f$.

**Part C**
(i) Solve $\csc x = -2$ for $0 \le x < 2\pi$.
(ii) Explain why $\sec x = \dfrac{1}{2}$ has no real solution.""",
["A(i): 2 sqrt(3)/3 (or 2/sqrt 3)","A(ii): -sqrt(3)/3 (or -1/sqrt 3)","B(i): x = pi/2 + k pi, for every integer k","B(ii): (-infinity, -5] union [-1, infinity)","C(i): 7pi/6 and 11pi/6","C(ii): it would need cos x = 2, but cosine is never greater than 1"],
r"""**A** (i) $\dfrac{2}{\sqrt{3}} = \dfrac{2\sqrt{3}}{3}$. (ii) $-\dfrac{\sqrt{3}}{3}$.

**B** (i) $x = \dfrac{\pi}{2} + k\pi$. (ii) $2\sec x \le -2$ or $2\sec x \ge 2$, so the range is $(-\infty, -5] \cup [-1, \infty)$.

**C** (i) $\sin x = -\dfrac{1}{2}$: $x = \dfrac{7\pi}{6}, \dfrac{11\pi}{6}$. (ii) It would mean $\cos x = 2$, which is impossible because $-1 \le \cos x \le 1$.""")

topic("3.12 Equivalent Representations of Trigonometric Functions", "M0 M0 M0 M0 H0", r"""## AP exam focus: the identities you must know
$$\sin^2 x + \cos^2 x = 1 \qquad \tan^2 x + 1 = \sec^2 x \qquad 1 + \cot^2 x = \csc^2 x$$
$$\sin(\alpha \pm \beta) = \sin\alpha\cos\beta \pm \cos\alpha\sin\beta$$
$$\cos(\alpha \pm \beta) = \cos\alpha\cos\beta \mp \sin\alpha\sin\beta$$
$$\sin 2x = 2\sin x\cos x \qquad \cos 2x = \cos^2 x - \sin^2 x = 1 - 2\sin^2 x = 2\cos^2 x - 1$$

:::example One function only
Write $\dfrac{\cos^2 x}{1 - \sin x}$ without a fraction.
:::solution
$\dfrac{1 - \sin^2 x}{1 - \sin x} = \dfrac{(1 - \sin x)(1 + \sin x)}{1 - \sin x} = 1 + \sin x$, where $\sin x \ne 1$.
:::
:::

:::tip
When you are stuck, write everything in terms of $\sin x$ and $\cos x$.
:::
""")
Q("L",0,r"Which is equivalent to $\sec^2 x - \tan^2 x$?",r"$1$",[r"$0$",r"$-1$",r"$\cos^2 x$"],r"Rearrange $\tan^2 x + 1 = \sec^2 x$.")
Q("M",0,r"Which is equivalent to $\sin x\cot x$ where defined?",r"$\cos x$",[r"$\sin^2 x$",r"$\tan x$",r"$\dfrac{1}{\cos x}$"],r"$\sin x \cdot \dfrac{\cos x}{\sin x} = \cos x$.")
Q("M",0,r"What is the exact value of $\sin\dfrac{5\pi}{12}$?",r"$\dfrac{\sqrt{6} + \sqrt{2}}{4}$",[r"$\dfrac{\sqrt{6} - \sqrt{2}}{4}$",r"$\dfrac{\sqrt{3} + \sqrt{2}}{2}$",r"$\dfrac{\sqrt{5}}{4}$"],r"$\sin\left(\dfrac{\pi}{4} + \dfrac{\pi}{6}\right) = \dfrac{\sqrt{2}}{2} \cdot \dfrac{\sqrt{3}}{2} + \dfrac{\sqrt{2}}{2} \cdot \dfrac{1}{2}$.")
ck((sin(5*pi/12),(sqrt(6)+sqrt(2))/4))
Q("M",0,r"If $\cos x = \dfrac{1}{3}$, what is $\cos(2x)$?",r"$-\dfrac{7}{9}$",[r"$\dfrac{2}{3}$",r"$\dfrac{7}{9}$",r"$-\dfrac{8}{9}$"],r"$2 \cdot \dfrac{1}{9} - 1 = -\dfrac{7}{9}$.")
Q("H",0,r"Which is equivalent to $\dfrac{\sin x}{1 + \cos x} + \dfrac{1 + \cos x}{\sin x}$ where defined?",r"$2\csc x$",[r"$2\sec x$",r"$1$",r"$2\sin x$"],r"The common denominator gives $\dfrac{\sin^2 x + 1 + 2\cos x + \cos^2 x}{\sin x(1 + \cos x)} = \dfrac{2(1 + \cos x)}{\sin x(1 + \cos x)}$.")
Q("H",0,r"What are all solutions of $\cos(2x) = \sin x$ on $0 \le x < 2\pi$?",r"$\dfrac{\pi}{6},\ \dfrac{5\pi}{6},\ \dfrac{3\pi}{2}$",[r"$\dfrac{\pi}{6},\ \dfrac{5\pi}{6}$",r"$\dfrac{\pi}{2},\ \dfrac{7\pi}{6},\ \dfrac{11\pi}{6}$",r"$\dfrac{\pi}{3},\ \dfrac{5\pi}{3},\ \pi$"],r"$1 - 2\sin^2 x = \sin x$ gives $(2\sin x - 1)(\sin x + 1) = 0$.")
for a in (pi/6,5*pi/6,1.5*pi): ck((cos(2*a),sin(a)))
Q("M",0,r"Which is equivalent to $6\sin(4x)\cos(4x)$?",r"$3\sin(8x)$",[r"$6\sin(8x)$",r"$3\sin(16x)$",r"$12\sin(2x)$"],r"$2\sin u\cos u = \sin 2u$ with $u = 4x$.")
Q("H",0,r"If $\sin\alpha = \dfrac{3}{5}$, $\cos\beta = \dfrac{5}{13}$, and both angles are in Quadrant I, what is $\cos(\alpha + \beta)$?",r"$-\dfrac{16}{65}$",[r"$\dfrac{56}{65}$",r"$\dfrac{63}{65}$",r"$\dfrac{16}{65}$"],r"$\dfrac{4}{5} \cdot \dfrac{5}{13} - \dfrac{3}{5} \cdot \dfrac{12}{13} = \dfrac{20 - 36}{65}$.")
Q("M",1,r"Use graphs to decide which function is equivalent to $f(x) = \sin^2 x$ for all real $x$.",r"$\dfrac{1 - \cos(2x)}{2}$",[r"$\dfrac{1 + \cos(2x)}{2}$",r"$1 - \cos(2x)$",r"$\dfrac{\sin(2x)}{2}$"],r"The graphs coincide. It also follows from $\cos(2x) = 1 - 2\sin^2 x$.")
Q("H",0,r"The function $f(x) = \sin x\cos\dfrac{\pi}{5} - \cos x\sin\dfrac{\pi}{5}$ is a horizontal translation of $y = \sin x$. Which translation?",r"Right $\dfrac{\pi}{5}$",[r"Left $\dfrac{\pi}{5}$",r"Down $\dfrac{\pi}{5}$",r"Right $\dfrac{2\pi}{5}$"],r"By the difference identity, $f(x) = \sin\left(x - \dfrac{\pi}{5}\right)$.")
F("Symbolic Manipulations",0,"H",r"""Let $g(x) = \dfrac{\tan x\cos^2 x}{\sin x}$ and $h(x) = \dfrac{\cos x}{1 - \sin x} - \tan x$, where defined.

**Part A**
(i) Write $g(x)$ in terms of $\cos x$ only.
(ii) Write $h(x)$ in terms of $\sec x$ only.

**Part B** The angle $x$ is in Quadrant II and $\sin x = \dfrac{12}{13}$.
(i) Find $\cos x$.
(ii) Find $\sin(2x)$.

**Part C**
(i) Solve $\sin(2x) = \sin x$ for $0 \le x < 2\pi$.
(ii) Use a sum or difference identity to show that $\sin\left(x + \dfrac{\pi}{2}\right) = \cos x$.""",
["A(i): cos x","A(ii): sec x","B(i): -5/13","B(ii): -120/169","C(i): 0, pi/3, pi and 5pi/3","C(ii): sin x cos(pi/2) + cos x sin(pi/2) = sin x (0) + cos x (1) = cos x"],
r"""**A** (i) $\dfrac{\sin x}{\cos x} \cdot \dfrac{\cos^2 x}{\sin x} = \cos x$. (ii) $\dfrac{\cos x}{1 - \sin x} = \dfrac{\cos x(1 + \sin x)}{\cos^2 x} = \sec x + \tan x$, so $h(x) = \sec x$.

**B** (i) $-\dfrac{5}{13}$. (ii) $2 \cdot \dfrac{12}{13} \cdot \left(-\dfrac{5}{13}\right) = -\dfrac{120}{169}$.

**C** (i) $\sin x(2\cos x - 1) = 0$: $x = 0, \dfrac{\pi}{3}, \pi, \dfrac{5\pi}{3}$. (ii) $\sin x\cos\dfrac{\pi}{2} + \cos x\sin\dfrac{\pi}{2} = \sin x \cdot 0 + \cos x \cdot 1 = \cos x$.""")
ck((cos(.7)/(1-sin(.7))-tan(.7),1/cos(.7)))

topic("3.13 Trigonometry and Polar Coordinates", "M0 M0 M0 M0 M0", r"""## AP exam focus: many names for one point
$$x = r\cos\theta \quad y = r\sin\theta \quad r^2 = x^2 + y^2 \quad \tan\theta = \dfrac{y}{x}$$

The point $(r, \theta)$ is also $(r, \theta + 2k\pi)$ and $(-r, \theta + \pi)$.

:::example Check the quadrant
Find polar coordinates of $(-1, -\sqrt{3})$ with $r > 0$ and $0 \le \theta < 2\pi$.
:::solution
$r = 2$. $\tan\theta = \sqrt{3}$ suggests $\dfrac{\pi}{3}$, but the point is in Quadrant III, so $\theta = \dfrac{4\pi}{3}$.
:::
:::

:::key Complex numbers
$a + bi$ is the point $(a, b)$. In polar form it is $(r\cos\theta) + i(r\sin\theta)$.
:::
""")
Q("L",0,r"What are the rectangular coordinates of the polar point $(5, \pi)$?",r"$(-5, 0)$",[r"$(5, 0)$",r"$(0, 5)$",r"$(0, -5)$"],r"$(5\cos\pi, 5\sin\pi) = (-5, 0)$.")
Q("M",0,r"Which polar coordinates name the **same** point as $\left(3, \dfrac{\pi}{6}\right)$?",r"$\left(-3, \dfrac{7\pi}{6}\right)$",[r"$\left(-3, \dfrac{\pi}{6}\right)$",r"$\left(3, \dfrac{7\pi}{6}\right)$",r"$\left(-3, -\dfrac{\pi}{6}\right)$"],r"A negative $r$ points the opposite way, so add $\pi$ to the angle.")
Q("M",0,r"What are polar coordinates of $\left(-2\sqrt{3}, -2\right)$ with $r > 0$ and $0 \le \theta < 2\pi$?",r"$\left(4, \dfrac{7\pi}{6}\right)$",[r"$\left(4, \dfrac{\pi}{6}\right)$",r"$\left(4, \dfrac{4\pi}{3}\right)$",r"$\left(16, \dfrac{7\pi}{6}\right)$"],r"$r = \sqrt{12 + 4} = 4$, $\cos\theta = -\dfrac{\sqrt{3}}{2}$, $\sin\theta = -\dfrac{1}{2}$.")
Q("M",0,r"What is the rectangular form of $6\left(\cos\dfrac{3\pi}{4} + i\sin\dfrac{3\pi}{4}\right)$?",r"$-3\sqrt{2} + 3\sqrt{2}\,i$",[r"$3\sqrt{2} - 3\sqrt{2}\,i$",r"$-3 + 3\sqrt{3}\,i$",r"$-6\sqrt{2} + 6\sqrt{2}\,i$"],r"$6 \cdot \left(-\dfrac{\sqrt{2}}{2}\right) = -3\sqrt{2}$ and $6 \cdot \dfrac{\sqrt{2}}{2} = 3\sqrt{2}$.")
Q("H",0,r"Which polar equation is equivalent to $y = 3$?",r"$r = 3\csc\theta$",[r"$r = 3\sin\theta$",r"$r = 3\sec\theta$",r"$r = 3$"],r"$r\sin\theta = 3$ gives $r = \dfrac{3}{\sin\theta}$.")
Q("H",0,r"What is the distance between the polar points $\left(3, \dfrac{\pi}{4}\right)$ and $\left(4, \dfrac{3\pi}{4}\right)$?",r"$5$",[r"$1$",r"$7$",r"$\sqrt{7}$"],r"The rays are perpendicular, so the distance is the hypotenuse $\sqrt{9 + 16}$.")
Q("M",0,r"In which quadrant is the polar point $\left(-2, \dfrac{5\pi}{4}\right)$?",r"Quadrant I",[r"Quadrant III",r"Quadrant II",r"Quadrant IV"],r"The angle points into Quadrant III, and a negative $r$ reverses the direction.")
Q("M",1,r"What are the rectangular coordinates of the polar point $(6.2, 2.5)$, with the angle in radians?",r"About $(-4.967, 3.711)$",[r"About $(6.194, 0.270)$",r"About $(3.711, -4.967)$",r"About $(-0.801, 0.598)$"],r"$(6.2\cos 2.5, 6.2\sin 2.5)$ in radian mode.")
ck((6.2*cos(2.5),-4.967),(6.2*sin(2.5),3.711),(6.2*cos(radians(2.5)),6.194),(6.2*sin(radians(2.5)),.270),(cos(2.5),-.801),(sin(2.5),.598))
Q("H",1,r"The complex number $-3 + 7i$ is written in polar form with $r > 0$ and $0 \le \theta < 2\pi$. What are $r$ and $\theta$?",r"$r \approx 7.616$, $\theta \approx 1.976$",[r"$r \approx 7.616$, $\theta \approx -1.166$",r"$r \approx 58.000$, $\theta \approx 1.976$",r"$r \approx 7.616$, $\theta \approx 5.117$"],r"$r = \sqrt{58}$. $\tan^{-1}\left(-\dfrac{7}{3}\right) \approx -1.166$ is in Quadrant IV, so add $\pi$ for Quadrant II.")
ck((sqrt(58),7.616),(atan2(7,-3),1.976),(atan(-7/3),-1.166),(2*pi+atan(-7/3),5.117))
Q("H",0,r"Which rectangular equation is equivalent to $r = 6\sin\theta$?",r"$x^2 + (y - 3)^2 = 9$",[r"$x^2 + (y - 6)^2 = 36$",r"$(x - 3)^2 + y^2 = 9$",r"$x^2 + y^2 = 6$"],r"Multiply by $r$: $x^2 + y^2 = 6y$. Complete the square.")
F("Symbolic Manipulations",0,"M",r"""**Part A** The point $P$ has polar coordinates $\left(8, \dfrac{5\pi}{6}\right)$.
(i) Find the rectangular coordinates of $P$.
(ii) Give another pair of polar coordinates for $P$ with $r < 0$.

**Part B** The complex number $z = 5 - 5i$.
(i) Find the distance from $z$ to the origin in the complex plane.
(ii) Write $z$ in polar form with $0 \le \theta < 2\pi$.

**Part C**
(i) Write the rectangular equation $x^2 + y^2 = 10x$ as a polar equation solved for $r$.
(ii) A student says "for $(-1, 1)$, $\theta = \arctan(-1) = -\dfrac{\pi}{4}$." Explain and correct the error.""",
["A(i): (-4 sqrt 3, 4)","A(ii): (-8, 11pi/6) or an equivalent pair such as (-8, -pi/6)","B(i): 5 sqrt 2","B(ii): 5 sqrt 2 (cos(7pi/4) + i sin(7pi/4))","C(i): r = 10 cos(theta)","C(ii): the point is in Quadrant II but -pi/4 is in Quadrant IV, so the angle is 3pi/4"],
r"""**A** (i) $\left(-4\sqrt{3}, 4\right)$. (ii) $\left(-8, \dfrac{11\pi}{6}\right)$.

**B** (i) $5\sqrt{2}$. (ii) $5\sqrt{2}\left(\cos\dfrac{7\pi}{4} + i\sin\dfrac{7\pi}{4}\right)$.

**C** (i) $r^2 = 10r\cos\theta$, so $r = 10\cos\theta$. (ii) $(-1, 1)$ is in Quadrant II, but $\arctan$ gives only angles in Quadrants I and IV. Add $\pi$: $\theta = \dfrac{3\pi}{4}$.""")

topic("3.14 Polar Function Graphs", "M0 M0 L0 M0 M0", r"""## AP exam focus: from equation to picture
:::key Three quick checks
1. **Where does it start?** Find $r$ at $\theta = 0$, then at $\dfrac{\pi}{2}$, $\pi$ and $\dfrac{3\pi}{2}$.
2. **Where is $r = 0$?** The graph passes through the pole there.
3. **Where is $r < 0$?** Those points are plotted on the opposite side of the pole.
:::

:::example Cosine or sine?
How can you tell the graphs of $r = 5\cos(3\theta)$ and $r = 5\sin(3\theta)$ apart?
:::solution
Both are roses with $3$ petals of length $5$. At $\theta = 0$, cosine gives $r = 5$, so one petal lies on the polar axis. Sine gives $r = 0$, so that graph starts at the pole.
:::
:::
""")
Q("L",0,r"What is the radius of the circle $r = 8\cos\theta$?",r"$4$",[r"$8$",r"$16$",r"$2$"],r"The diameter is $8$, along the polar axis from the pole.")
Q("M",0,"The graph of a polar function is shown."+G("limacon","Polar graph")+r"Which could be its equation?",r"$r = 1 + 2\sin\theta$",[r"$r = 1 + 2\cos\theta$",r"$r = 1 - 2\sin\theta$",r"$r = 2 + 2\sin\theta$"],r"The greatest distance from the pole is $3$, straight up at $\theta = \dfrac{\pi}{2}$, and there is an inner loop.")
Q("M",0,"The graph of a polar function is shown."+G("rose","Polar graph")+r"Which could be its equation?",r"$r = 3\cos(2\theta)$",[r"$r = 3\sin(2\theta)$",r"$r = 3\cos(4\theta)$",r"$r = 2\cos(3\theta)$"],r"There are $4$ petals of length $3$, so $n = 2$. One petal is on the polar axis, where $\theta = 0$ gives $r = 3$, so it is cosine.")
Q("M",0,r"How many petals does the graph of $r = 6\sin(5\theta)$ have, and how long are they?",r"$5$ petals of length $6$",[r"$10$ petals of length $6$",r"$6$ petals of length $5$",r"$5$ petals of length $3$"],r"$n = 5$ is odd, so there are $5$ petals, each of length $|a| = 6$.")
Q("H",0,r"For which values of $\theta$ in $[0, 2\pi]$ is the inner loop of $r = 1 + 2\cos\theta$ drawn?",r"$\dfrac{2\pi}{3} < \theta < \dfrac{4\pi}{3}$",[r"$\dfrac{\pi}{3} < \theta < \dfrac{5\pi}{3}$",r"$\dfrac{\pi}{2} < \theta < \dfrac{3\pi}{2}$",r"$\pi < \theta < 2\pi$"],r"The inner loop is where $r < 0$: $\cos\theta < -\dfrac{1}{2}$.")
Q("H",0,r"The graph of $r = 4\sin\theta$ for $0 \le \theta \le 2\pi$ is a circle. How many times is it traced?",r"$2$",[r"$1$",r"$4$",r"$\dfrac{1}{2}$"],r"It is complete at $\theta = \pi$. For $\pi < \theta < 2\pi$, $r$ is negative and the same points are drawn again.")
Q("M",0,r"The graph of $r = f(\theta)$ passes through the pole when",r"$f(\theta) = 0$",[r"$\theta = 0$",r"$f(\theta) = \theta$",r"$f(\theta)$ is a maximum"],r"The pole is the point with $r = 0$, at any angle.")
Q("M",1,r"The graph of $r = 2 + 3\cos\theta$ is drawn for $0 \le \theta < 2\pi$. At which values of $\theta$ does it pass through the pole?",r"$2.301$ and $3.983$",[r"$0.841$ and $5.442$",r"$2.301$ only",r"$0.730$ and $2.412$"],r"$\cos\theta = -\dfrac{2}{3}$: $\theta \approx 2.301$ and $2\pi - 2.301 \approx 3.983$.")
ck((acos(-2/3),2.301),(2*pi-acos(-2/3),3.983),(acos(2/3),.841),(2*pi-acos(2/3),5.442))
Q("H",1,r"For $0 \le \theta < 2\pi$, at how many values of $\theta$ is $3\cos(2\theta) = 1$?",r"$4$",[r"$2$",r"$8$",r"$1$"],r"$\cos(2\theta) = \dfrac{1}{3}$, and $2\theta$ covers two periods with two solutions in each.")
Q("H",0,r"Which graph is the reflection of $r = 2 + 2\cos\theta$ over the line $\theta = \dfrac{\pi}{2}$?",r"$r = 2 - 2\cos\theta$",[r"$r = 2 + 2\sin\theta$",r"$r = 2 - 2\sin\theta$",r"$r = 4 + 2\cos\theta$"],r"The reflection takes angle $\theta$ to $\pi - \theta$, and $\cos(\pi - \theta) = -\cos\theta$.")
F("Function Concepts",0,"H","The graph of the polar function $r = f(\\theta) = 1 + 2\\sin\\theta$ is shown for $0 \\le \\theta \\le 2\\pi$."+G("limacon","Polar graph")+r"""**Part A**
(i) Find $f\left(\dfrac{\pi}{2}\right)$ and give the rectangular coordinates of the point.
(ii) Find $f\left(\dfrac{3\pi}{2}\right)$ and give the rectangular coordinates of the point.

**Part B**
(i) Find all $\theta$ in $[0, 2\pi]$ at which the graph passes through the pole.
(ii) For which $\theta$ is the inner loop drawn? Give a reason.

**Part C**
(i) State the maximum value of $f(\theta)$.
(ii) Describe how the graph of $r = 1 - 2\sin\theta$ is related to the graph shown.""",
["A(i): r = 3 and the point (0, 3)","A(ii): r = -1 and the point (0, 1)","B(i): 7pi/6 and 11pi/6","B(ii): 7pi/6 < theta < 11pi/6, because r is negative there","C(i): 3","C(ii): it is the reflection over the x-axis (polar axis)"],
r"""**A** (i) $f\left(\dfrac{\pi}{2}\right) = 3$; the point is $(0, 3)$. (ii) $f\left(\dfrac{3\pi}{2}\right) = -1$. A negative $r$ at an angle pointing down gives the point $(0, 1)$.

**B** (i) $\sin\theta = -\dfrac{1}{2}$: $\theta = \dfrac{7\pi}{6}, \dfrac{11\pi}{6}$. (ii) $\dfrac{7\pi}{6} < \theta < \dfrac{11\pi}{6}$, because $r$ is negative there.

**C** (i) $3$. (ii) Replacing $\theta$ with $-\theta$ gives $1 - 2\sin\theta$, so it is the reflection over the polar axis (the $x$-axis).""")

topic("3.15 Rates of Change in Polar Functions", "L0 M0 M0 H0 M0", r"""## AP exam focus: toward or away from the origin?
The distance from the origin is $|r|$, so look at the **sign** of $r$ and at whether $r$ is increasing or decreasing.

| | $r$ increasing | $r$ decreasing |
|---|---|---|
| **$r > 0$** | moving **away** | moving **closer** |
| **$r < 0$** | moving **closer** | moving **away** |

The average rate of change of $r$ with respect to $\theta$ is $\dfrac{f(\theta_2) - f(\theta_1)}{\theta_2 - \theta_1}$. It is measured in units of distance **per radian**.

:::example Estimate with a rate
$r = f(\theta)$ has $f(1) = 4$ and an average rate of change of $-0.5$ on $[1, 2]$. Estimate $f(1.4)$.
:::solution
$4 + (-0.5)(0.4) = 3.8$.
:::
:::
""")
RG=G("rcurve","Graph of r = f(theta)")
Q("L",0,r"On an interval, $r = f(\theta)$ is positive and decreasing. What happens to the points on the polar graph as $\theta$ increases?",r"They get closer to the origin.",[r"They move farther from the origin.",r"They stay the same distance from the origin.",r"They cross the origin."],r"$|r| = r$ is decreasing.")
Q("M",0,"The graph of $r = f(\\theta) = 1 + 2\\cos\\theta$ is shown in **rectangular** coordinates, with $\\theta$ on the horizontal axis."+RG+r"On which interval are the points of the polar graph moving **away** from the origin?",r"$\dfrac{2\pi}{3} < \theta < \pi$",[r"$0 < \theta < \dfrac{2\pi}{3}$",r"$\pi < \theta < \dfrac{4\pi}{3}$",r"$0 < \theta < \pi$"],r"On $\left(\dfrac{2\pi}{3}, \pi\right)$, $r$ is negative and decreasing, so $|r|$ is increasing.")
Q("M",0,r"What is the average rate of change of $r = 3 + 2\sin\theta$ with respect to $\theta$ on $\left[0, \dfrac{\pi}{2}\right]$?",r"$\dfrac{4}{\pi}$",[r"$2$",r"$\dfrac{\pi}{4}$",r"$\dfrac{10}{\pi}$"],r"$\dfrac{5 - 3}{\pi/2} = \dfrac{4}{\pi}$.")
Q("M",0,r"The function $r = f(\theta)$ has a relative maximum at $\theta = 2$, and $f(2) = 6$. What does this mean on the polar graph?",r"The point at $\theta = 2$ is relatively farthest from the origin.",[r"The point at $\theta = 2$ is the highest point on the graph.",r"The graph passes through the origin at $\theta = 2$.",r"The point at $\theta = 2$ is relatively closest to the origin."],r"$r$ is positive there, so it is the distance from the origin. It is not the same as the height.")
Q("H",0,r"For $r = 2 - 4\cos\theta$, which describes the points for $0 < \theta < \dfrac{\pi}{3}$?",r"$r$ is negative and increasing, so the points move closer to the origin.",[r"$r$ is positive and increasing, so the points move away from the origin.",r"$r$ is negative and decreasing, so the points move away from the origin.",r"$r$ is negative and increasing, so the points move away from the origin."],r"$r$ goes from $-2$ to $0$, so $|r|$ decreases.")
Q("H",0,r"$f$ is decreasing on $[a, b]$, with $f(a) = 2$ and $f(b) = -5$. How does the distance from the origin to the point on $r = f(\theta)$ change as $\theta$ goes from $a$ to $b$?",r"It decreases to $0$, then increases to $5$.",[r"It decreases from $2$ to $-5$.",r"It increases from $2$ to $5$.",r"It decreases the whole time."],r"The distance is $|r|$. $r$ passes through $0$ on the way to $-5$.")
Q("M",0,"Values of $r = f(\\theta)$ are shown.¶"+T(r"\theta",["0","0.5","1","1.5"],"f(\\theta)",["2.0","3.1","3.9","4.2"])+r"¶What is the average rate of change of $r$ with respect to $\theta$ on $[0.5, 1.5]$?",r"$1.1$",[r"$2.2$",r"$1.467$",r"$0.55$"],r"$\dfrac{4.2 - 3.1}{1} = 1.1$ units per radian.")
Q("M",1,r"What is the average rate of change of $r = 2 + 3\cos(2\theta)$ with respect to $\theta$ on $[0.3, 1.1]$?",r"$%.3f$"%((3*cos(2.2)-3*cos(.6))/.8),[r"$%.3f$"%(3*cos(2.2)-3*cos(.6)),r"$%.3f$"%((3*cos(.6)-3*cos(2.2))/.8),r"$%.3f$"%((3*cos(1.1)-3*cos(.3))/.8)],r"$\dfrac{f(1.1) - f(0.3)}{0.8}$, in radian mode.")
Q("H",1,r"Let $r = f(\theta) = 4\sin(\theta) + \theta$ for $0 \le \theta \le \pi$. At what value of $\theta$ is the point on the graph farthest from the origin?",r"$\theta \approx %.3f$"%acos(-.25),[r"$\theta \approx 1.571$",r"$\theta \approx %.3f$"%(4*sin(acos(-.25))+acos(-.25)),r"$\theta \approx 3.142$"],r"Graph $y = 4\sin x + x$ and find the maximum, at about $(%.3f, %.3f)$. The second number is the distance, not the angle."%(acos(-.25),4*sin(acos(-.25))+acos(-.25)))
Q("H",0,r"The average rate of change of $r = f(\theta)$ on $\left[\dfrac{\pi}{6}, \dfrac{\pi}{2}\right]$ is $\dfrac{6}{\pi}$, and $f\left(\dfrac{\pi}{6}\right) = 3$. What is $f\left(\dfrac{\pi}{2}\right)$?",r"$5$",[r"$2$",r"$9$",r"$3 + \dfrac{6}{\pi}$"],r"The interval has length $\dfrac{\pi}{3}$, so the change is $\dfrac{6}{\pi} \cdot \dfrac{\pi}{3} = 2$.")
F("Function Concepts",0,"H","The polar function $r = f(\\theta) = 1 + 2\\cos\\theta$ is graphed below in **rectangular** coordinates for $0 \\le \\theta \\le 2\\pi$."+RG+r"""**Part A**
(i) Find the values of $\theta$ in $[0, 2\pi]$ for which $f(\theta) = 0$.
(ii) State the interval on which $f(\theta)$ is negative.

**Part B**
(i) On $0 < \theta < \dfrac{2\pi}{3}$, are the points on the polar graph moving closer to the origin or away from it? Give a reason.
(ii) On $\pi < \theta < \dfrac{4\pi}{3}$, are the points moving closer to the origin or away from it? Give a reason.

**Part C**
(i) Find the average rate of change of $r$ with respect to $\theta$ on $\left[0, \dfrac{\pi}{2}\right]$.
(ii) Use this rate to estimate $f\left(\dfrac{\pi}{4}\right)$. Is the estimate greater or less than the exact value $1 + \sqrt{2}$?""",
["A(i): 2pi/3 and 4pi/3","A(ii): 2pi/3 < theta < 4pi/3","B(i): closer, because r is positive and decreasing","B(ii): closer, because r is negative and increasing (its size |r| is decreasing)","C(i): -4/pi","C(ii): the estimate is 2, which is less than 1 + sqrt 2 (about 2.414)"],
r"""**A** (i) $\cos\theta = -\dfrac{1}{2}$: $\theta = \dfrac{2\pi}{3}, \dfrac{4\pi}{3}$. (ii) $\dfrac{2\pi}{3} < \theta < \dfrac{4\pi}{3}$.

**B** (i) Closer. $r$ is positive and decreasing. (ii) Closer. $r$ is negative and increasing, so $|r|$ is decreasing.

**C** (i) $\dfrac{f(\pi/2) - f(0)}{\pi/2} = \dfrac{1 - 3}{\pi/2} = -\dfrac{4}{\pi}$. (ii) $3 + \left(-\dfrac{4}{\pi}\right)\left(\dfrac{\pi}{4}\right) = 2$, which is less than $1 + \sqrt{2} \approx 2.414$.""")
