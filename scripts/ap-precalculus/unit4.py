# AP Precalculus Unit 4 course pack (in the course framework, not on the AP Exam). See unit1.py for the format.
from lib import *
from math import *
import numpy as np
from scipy.optimize import brentq
G = lambda n, alt: "¶![" + alt + "](/course-img/ap-precalc/u4-" + n + ".svg)¶"
def M(*r):  # matrix in LaTeX from rows
    return r"\begin{bmatrix} " + r" \\ ".join(" & ".join(str(x) for x in row) for row in r) + r" \end{bmatrix}"
def m(*r): return "$" + M(*r) + "$"
def eq(A, B): ck(*zip(np.array(A, float).ravel(), np.array(B, float).ravel()))
A_ = np.array

topic("4.1 Parametric Functions", "L0 M0 L0 L0 L0", r"""## Going further: one input, two outputs
A parametric function $f(t) = (x(t), y(t))$ gives a **position** for each value of the parameter $t$. The domain of $t$ decides where the curve starts and stops.

:::example Remove the parameter
Find a rectangular equation for $x = t - 2$, $y = t^2 + 1$.
:::solution
$t = x + 2$, so $y = (x + 2)^2 + 1$.
:::
:::

:::warning
Two different parametrizations can draw the same curve at different speeds or in opposite directions.
:::
""")
PG=G("param","Path of a particle")
Q("L",0,r"For $f(t) = (2t - 1,\ t^2)$, what is $f(4)$?",r"$(7, 16)$",[r"$(16, 7)$",r"$(8, 16)$",r"$(7, 8)$"],r"$x(4) = 7$ and $y(4) = 16$.")
Q("M",0,"The curve $x(t) = t^2 - 4$, $y(t) = t$ is shown for $-3 \\le t \\le 3$. The arrows show increasing $t$."+PG+r"At which value of $t$ is the point $(0, -2)$ reached?",r"$t = -2$",[r"$t = 0$",r"$t = 2$",r"$t = -4$"],r"$y = t = -2$, and $x(-2) = 4 - 4 = 0$.")
Q("M",0,r"Which rectangular equation describes $x = \sqrt{t}$, $y = t + 3$ for $t \ge 0$?",r"$y = x^2 + 3$ for $x \ge 0$",[r"$y = x^2 + 3$ for all real $x$",r"$y = \sqrt{x} + 3$ for $x \ge 0$",r"$y = x^2 + 9$ for $x \ge 0$"],r"$t = x^2$, and $x = \sqrt{t}$ is never negative.")
Q("M",0,"Values of a parametric function are shown.¶| $t$ | $0$ | $1$ | $2$ | $3$ |\n|---|---|---|---|---|\n| $x(t)$ | $1$ | $3$ | $5$ | $7$ |\n| $y(t)$ | $4$ | $2$ | $0$ | $-2$ |"+r"¶Which rectangular equation fits these points?",r"$y = 5 - x$",[r"$y = 4 - 2x$",r"$y = 4 - x$",r"$y = 2x + 1$"],r"$x$ rises by $2$ while $y$ falls by $2$, so the slope is $-1$. Through $(1, 4)$: $y = 5 - x$.")
Q("H",0,r"The curves $C_1$: $x = t,\ y = t^2$ and $C_2$: $x = -t,\ y = t^2$ are drawn for $0 \le t \le 2$. Which is true?",r"They are reflections of each other over the $y$-axis.",[r"They are the same set of points traced in opposite directions.",r"They are reflections of each other over the $x$-axis.",r"They are the same set of points traced in the same direction."],r"For $0 \le t \le 2$, $C_1$ has $x \ge 0$ and $C_2$ has $x \le 0$.")
Q("H",0,r"What are the $x$-intercepts of the curve $x(t) = t + 3$, $y(t) = t^2 - 4$?",r"$(1, 0)$ and $(5, 0)$",[r"$(-2, 0)$ and $(2, 0)$",r"$(3, 0)$ only",r"$(0, 5)$ only"],r"$y = 0$ at $t = \pm 2$, which gives $x = 1$ and $x = 5$. The values $\pm 2$ are times, not coordinates.")
Q("M",0,r"The curve $x = t$, $y = 2t + 1$ is replaced by $x = 3t$, $y = 6t + 1$, for all real $t$. How do the graphs compare?",r"They are the same line.",[r"The new line is steeper.",r"The new line is shifted up.",r"The lines are parallel but different."],r"Both satisfy $y = 2x + 1$. The second moves three times as fast.")
Q("M",1,r"A curve has $x(t) = 2\cos t$ and $y(t) = t + \sin t$. What is the point at $t = 1.5$?",r"About $(0.141, 2.497)$",[r"About $(1.999, 1.526)$",r"About $(2.497, 0.141)$",r"About $(0.071, 0.997)$"],r"Use radian mode for both coordinates.")
ck((2*cos(1.5),.141),(1.5+sin(1.5),2.497),(2*cos(radians(1.5)),1.999),(1.5+sin(radians(1.5)),1.526),(cos(1.5),.071),(sin(1.5),.997))
Q("H",1,r"The curve $x(t) = t^3 - 3t$, $y(t) = t^2$ crosses itself. At which point?",r"$(0, 3)$",[r"$(0, 0)$",r"$(2, 1)$",r"$(3, 0)$"],r"The graph crosses itself on the $y$-axis. $x = 0$ at $t = \pm\sqrt{3}$, and both give $y = 3$.")
Q("H",0,r"Which parametrization traces $y = x^2$ from $(2, 4)$ to $(0, 0)$ as $t$ goes from $0$ to $2$?",r"$x = 2 - t,\ y = (2 - t)^2$",[r"$x = t,\ y = t^2$",r"$x = 2 - t,\ y = 4 - t^2$",r"$x = t - 2,\ y = (t - 2)^2$"],r"At $t = 0$ it is at $(2, 4)$, at $t = 2$ it is at $(0, 0)$, and $y = x^2$ always holds.")
F("Function Concepts",0,"M","The curve $x(t) = t^2 - 4$, $y(t) = t$ is shown for $-3 \\le t \\le 3$."+PG+r"""**Part A**
(i) Find the starting point and the ending point of the curve.
(ii) Find the point on the curve where $t = 1$.

**Part B**
(i) Find the values of $t$ at which the curve crosses the $y$-axis.
(ii) Find the point farthest to the left on the curve and the value of $t$ there.

**Part C**
(i) Write a rectangular equation for the curve.
(ii) Explain why the curve is not the graph of a function $y = g(x)$, even though $x$ and $y$ are both functions of $t$.""",
["A(i): starts at (5, -3) and ends at (5, 3)","A(ii): (-3, 1)","B(i): t = -2 and t = 2","B(ii): (-4, 0) at t = 0","C(i): x = y^2 - 4","C(ii): one x-value can have two y-values, for example x = 0 gives y = 2 and y = -2 (fails the vertical line test)"],
r"""**A** (i) $(5, -3)$ and $(5, 3)$. (ii) $(-3, 1)$.

**B** (i) $t^2 = 4$, so $t = \pm 2$. (ii) $x$ is least when $t = 0$: the point $(-4, 0)$.

**C** (i) $t = y$, so $x = y^2 - 4$. (ii) Some $x$-values have two $y$-values. For example, $(0, 2)$ and $(0, -2)$ are both on the curve.""")

topic("4.2 Parametric Functions Modeling Planar Motion", "M0 M0 L0 M0 L0", r"""## Going further: read $x$ and $y$ separately
- Farthest **left or right**: the extrema of $x(t)$.
- Highest and lowest points: the extrema of $y(t)$.
- $x$-intercepts of the path: the times when $y(t) = 0$. $y$-intercepts: when $x(t) = 0$.

:::example Extreme position
$x(t) = 6t - t^2$ and $y(t) = 2t$ for $0 \le t \le 5$. How far right does the particle get?
:::solution
$x(t)$ has its maximum at $t = 3$: $x(3) = 9$. The point is $(9, 6)$.
:::
:::
""")
Q("L",0,r"A particle has $x(t) = t - 5$ and $y(t) = 2t$. At what time does it cross the $y$-axis?",r"$t = 5$",[r"$t = 0$",r"$t = 10$",r"$t = -5$"],r"The $y$-axis is where $x = 0$.")
Q("M",0,r"A particle moves with $x(t) = 8t - t^2$ and $y(t) = t + 2$ for $0 \le t \le 10$. What is the point farthest to the right on its path?",r"$(16, 6)$",[r"$(4, 6)$",r"$(16, 4)$",r"$(8, 10)$"],r"$x(t)$ has its maximum $16$ at $t = 4$, where $y = 6$.")
Q("M",0,r"For $x(t) = 10t$ and $y(t) = -5t^2 + 20t$ (meters, seconds), a ball is hit from the ground. How far away does it land?",r"$40$ m",[r"$4$ m",r"$20$ m",r"$80$ m"],r"$y = 0$ at $t = 4$ s, and $x(4) = 40$.")
Q("M",0,r"A particle has $x(t) = t^2 - 6t$ and $y(t) = 4 - t$ for $0 < t < 3$. How is it moving?",r"Left and down",[r"Right and down",r"Left and up",r"Right and up"],r"$x(t)$ decreases until $t = 3$, and $y(t)$ always decreases.")
Q("H",0,r"Particle $A$ is at $(t, 2t)$ and particle $B$ is at $(6 - t, t + 3)$. Which is true?",r"They collide at $t = 3$.",[r"Their paths cross, but they never collide.",r"They collide at $t = 2$.",r"Their paths never cross."],r"$t = 6 - t$ gives $t = 3$, and then both have $y = 6$. The same time works for both coordinates.")
Q("H",0,r"Particle $A$ is at $(t, t^2)$ and particle $B$ is at $(4 - t, 4)$ for $t \ge 0$. Which is true?",r"They collide at $(2, 4)$.",[r"Their paths cross at $(2, 4)$, but at different times.",r"They collide at $(4, 4)$.",r"They never meet, because $B$ moves in a straight line."],r"$t = 4 - t$ gives $t = 2$, and then $t^2 = 4$ matches.")
Q("M",0,r"A particle's position is $(3\cos t, 3\sin t + 5)$. What are its lowest and highest $y$-values?",r"$2$ and $8$",[r"$-3$ and $3$",r"$5$ and $8$",r"$0$ and $5$"],r"$5 - 3 = 2$ and $5 + 3 = 8$.")
Q("M",1,r"A ball moves with $x(t) = 24t$ and $y(t) = 1.8 + 15t - 4.9t^2$ (meters, seconds). How far away, horizontally, does it land?",r"About $76.245$ m",[r"About $3.177$ m",r"About $36.735$ m",r"About $73.469$ m"],r"$y(t) = 0$ at $t \approx 3.177$ s, and $24t \approx 76.245$. The value $3.177$ is the time.")
t_=(15+sqrt(225+4*4.9*1.8))/9.8; ck((t_,3.177),(24*t_,76.245),(24*15/9.8,36.735),(48*15/9.8,73.469),tol=.001)
Q("H",1,r"A particle moves with $x(t) = t + 2\sin t$ and $y(t) = 3\cos t$ for $0 \le t \le 2\pi$. On which interval is it moving to the left?",r"$2.094 < t < 4.189$",[r"$3.142 < t < 6.283$",r"$1.571 < t < 4.712$",r"$0 < t < 2.094$"],r"Graph $x(t)$ alone. It has a maximum at $t \approx 2.094$ and a minimum at $t \approx 4.189$.")
ck((2*pi/3,2.094),(4*pi/3,4.189))
Q("H",0,r"A particle moves with $x(t) = t^2 - 9$ and $y(t) = t - 1$ for $0 \le t \le 5$. In which order does it cross the axes?",r"First the $x$-axis at $(-8, 0)$, then the $y$-axis at $(0, 2)$",[r"First the $y$-axis at $(0, 2)$, then the $x$-axis at $(-8, 0)$",r"First the $x$-axis at $(1, 0)$, then the $y$-axis at $(0, 3)$",r"Only the $y$-axis at $(0, 2)$"],r"$y = 0$ at $t = 1$, where $x = -8$. $x = 0$ at $t = 3$, where $y = 2$.")
F("Modeling a Non-Periodic Context",1,"H",r"""A soccer ball is kicked from the ground. After $t$ seconds its horizontal distance is $x(t) = 18t$ meters and its height is $y(t) = 14t - 4.9t^2$ meters.

**Part A**
(i) Find the time at which the ball lands.
(ii) Find the horizontal distance traveled when it lands.

**Part B**
(i) Find the time at which the ball is highest.
(ii) Find the position $(x, y)$ of the ball at that time.

**Part C** A wall $5$ meters high stands $30$ meters from the kick.
(i) Find the time at which the ball reaches the wall.
(ii) Does the ball pass over the wall? Justify with the height.""",
["A(i): about 2.857 seconds","A(ii): about 51.429 meters","B(i): about 1.429 seconds","B(ii): about (25.714, 10)","C(i): about 1.667 seconds","C(ii): yes, because its height there is about 9.722 meters, which is more than 5"],
r"""**A** (i) $14t - 4.9t^2 = 0$ gives $t = \dfrac{14}{4.9} \approx 2.857$ s. (ii) $18(2.857) \approx 51.429$ m.

**B** (i) $t \approx 1.429$ s. (ii) $(25.714, 10)$.

**C** (i) $18t = 30$ gives $t \approx 1.667$ s. (ii) Yes. $y(1.667) \approx 9.722$ m, which is greater than $5$ m.""")
ck((14/4.9,2.857),(18*14/4.9,51.429),(18*7/4.9,25.714),(14*5/3-4.9*25/9,9.722),(14*7/4.9-4.9*(7/4.9)**2,10))

topic("4.3 Parametric Functions and Rates of Change", "M0 L0 L0 M0 M0", r"""## Going further: three different rates
On $t_1 \le t \le t_2$ you can find:
- the rate of $x$ with respect to $t$: how fast the point moves horizontally
- the rate of $y$ with respect to $t$: how fast it moves vertically
- the **slope** between the points: $\dfrac{\Delta y}{\Delta x} = \dfrac{\Delta y / \Delta t}{\Delta x / \Delta t}$

:::example Slope from two rates
On an interval, $x$ changes at $4$ per second and $y$ at $-6$ per second on average. What is the slope?
:::solution
$\dfrac{-6}{4} = -\dfrac{3}{2}$.
:::
:::
""")
Q("L",0,r"For $x(t) = 5t - 2$, what is the average rate of change of $x$ with respect to $t$ on $1 \le t \le 4$?",r"$5$",[r"$15$",r"$-2$",r"$\dfrac{1}{5}$"],r"$x(t)$ is linear with slope $5$.")
Q("M",0,r"For $x(t) = 2t + 1$ and $y(t) = t^2$, what is the slope of the line through the points at $t = 1$ and $t = 5$?",r"$3$",[r"$6$",r"$2$",r"$\dfrac{1}{3}$"],r"$\dfrac{25 - 1}{11 - 3} = \dfrac{24}{8} = 3$.")
Q("M",0,r"A particle moves so that $x$ increases by $3$ units each second and the slope of its path is always $-2$. How does $y$ change each second?",r"It decreases by $6$ units.",[r"It decreases by $2$ units.",r"It decreases by $\dfrac{2}{3}$ unit.",r"It increases by $6$ units."],r"$\dfrac{\Delta y}{\Delta t} = \dfrac{\Delta y}{\Delta x} \cdot \dfrac{\Delta x}{\Delta t} = -2 \cdot 3$.")
Q("M",0,"Positions of a particle are shown.¶| $t$ | $0$ | $2$ | $5$ |\n|---|---|---|---|\n| $x(t)$ | $1$ | $5$ | $11$ |\n| $y(t)$ | $8$ | $6$ | $-6$ |"+r"¶What is the average rate of change of $y$ with respect to $x$ from $t = 2$ to $t = 5$?",r"$-2$",[r"$-4$",r"$-\dfrac{1}{2}$",r"$2$"],r"$\dfrac{-6 - 6}{11 - 5} = -2$. The value $-4$ is the rate with respect to $t$.")
Q("H",0,r"For $x(t) = t^2 - 4t$ and $y(t) = t^3$, why is the slope between the points at $t = 1$ and $t = 3$ undefined?",r"$x(1) = x(3)$, so the points are on a vertical line.",[r"$y(1) = y(3)$, so the points are on a horizontal line.",r"The two points are the same.",r"$y(t)$ is not defined at $t = 3$."],r"$x(1) = x(3) = -3$, but $y(1) = 1$ and $y(3) = 27$.")
Q("H",0,r"For $x(t) = t^2$ and $y(t) = kt + 1$, the slope between the points at $t = 1$ and $t = 4$ is $2$. What is $k$?",r"$10$",[r"$2$",r"$6$",r"$\dfrac{2}{5}$"],r"$\dfrac{3k}{15} = 2$, so $k = 10$.")
Q("M",0,r"On $0 \le t \le 6$, $x(t) = 2t$ and $y(t) = 12 - 3t$. Two students each find a rate for the same motion: one says $-3$, the other $-1.5$. Which explains this?",r"$-3$ is the rate of $y$ with respect to $t$, and $-1.5$ is the rate of $y$ with respect to $x$.",[r"$-3$ is the rate of $y$ with respect to $x$, and $-1.5$ is the rate of $y$ with respect to $t$.",r"$-1.5$ is the rate of $x$ with respect to $t$.",r"One of the answers must be wrong."],r"$\dfrac{-3}{2} = -1.5$ is the slope of the path.")
Q("M",1,r"For $x(t) = 3\cos t$ and $y(t) = 2\sin t$, what is the slope of the line through the points at $t = 0.5$ and $t = 1.2$?",r"$-0.586$",[r"$-1.707$",r"$1.293$",r"$0.586$"],r"$\dfrac{2\sin 1.2 - 2\sin 0.5}{3\cos 1.2 - 3\cos 0.5}$, in radian mode.")
S=(2*sin(1.2)-2*sin(.5))/(3*cos(1.2)-3*cos(.5)); ck((S,-.586),(1/S,-1.707),((2*sin(1.2)-2*sin(.5))/.7,1.293))
Q("H",1,r"For $x(t) = t^2 + 1$ and $y(t) = 2^t$, which is the best estimate of the slope of the curve at $t = 2$?",r"$0.693$",[r"$2.773$",r"$4.000$",r"$1.443$"],r"Use a small interval, such as $[1.999, 2.001]$: $\Delta y \approx 0.005545$ and $\Delta x = 0.008$.")
ck(((2**2.001-2**1.999)/(2.001**2-1.999**2),.693),(4*log(2),2.773),(1/log(2),1.443))
Q("H",0,r"A particle moves along a path with $x(t)$ decreasing at a constant rate and the slope of the path always positive. How does $y(t)$ change?",r"It decreases.",[r"It increases.",r"It is constant.",r"It cannot be determined."],r"$\Delta y = (\text{slope}) \cdot \Delta x$, which is positive times negative.")
F("Function Concepts",0,"M",r"""A particle has position $x(t) = t^2 + 1$, $y(t) = 10 - 2t$ for $0 \le t \le 5$, where $t$ is in seconds and distances are in meters.

**Part A**
(i) Find the average rate of change of $x$ with respect to $t$ on $1 \le t \le 3$.
(ii) Find the average rate of change of $y$ with respect to $t$ on $1 \le t \le 3$.

**Part B**
(i) Find the slope of the line through the positions at $t = 1$ and $t = 3$.
(ii) Show how this slope can be found from your two answers to part A.

**Part C**
(i) Describe the direction of motion for $0 < t < 5$.
(ii) Is the slope between the positions at $t = 3$ and $t = 5$ steeper or less steep than the slope in part B? Justify your answer.""",
["A(i): 4 meters per second","A(ii): -2 meters per second","B(i): -1/2","B(ii): (-2)/(4) = -1/2","C(i): to the right and down","C(ii): less steep, because the slope is -4/16 = -1/4"],
r"""**A** (i) $\dfrac{10 - 2}{2} = 4$ m/s. (ii) $\dfrac{4 - 8}{2} = -2$ m/s.

**B** (i) From $(2, 8)$ to $(10, 4)$: $-\dfrac{1}{2}$. (ii) $\dfrac{-2}{4} = -\dfrac{1}{2}$.

**C** (i) Right and down: $x(t)$ is increasing and $y(t)$ is decreasing. (ii) Less steep. From $(10, 4)$ to $(26, 0)$ the slope is $-\dfrac{4}{16} = -\dfrac{1}{4}$.""")

topic("4.4 Parametrically Defined Circles and Lines", "L0 L0 L0 M0 M0", r"""## Going further: control the start, direction and speed
**Circle**, center $(h, k)$, radius $r$: $x = h + r\cos t$, $y = k + r\sin t$ goes counterclockwise from the rightmost point.

**Segment** from $(x_1, y_1)$ to $(x_2, y_2)$: $x = x_1 + (x_2 - x_1)t$, $y = y_1 + (y_2 - y_1)t$, for $0 \le t \le 1$.

:::example Timing a lap
A point goes round a circle of radius $5$ once every $8$ seconds, counterclockwise from $(5, 0)$. Write its position.
:::solution
$x = 5\cos\left(\dfrac{\pi}{4}t\right)$, $y = 5\sin\left(\dfrac{\pi}{4}t\right)$.
:::
:::
""")
Q("L",0,r"What is the radius of the circle $x = 7\cos t$, $y = 7\sin t$?",r"$7$",[r"$14$",r"$49$",r"$\sqrt{7}$"],r"$x^2 + y^2 = 49$, so the radius is $7$.")
Q("M",0,r"Which gives the segment from $(4, -1)$ to $(-2, 7)$ for $0 \le t \le 1$?",r"$x = 4 - 6t,\ y = -1 + 8t$",[r"$x = 4 - 2t,\ y = -1 + 7t$",r"$x = -2 + 6t,\ y = 7 - 8t$",r"$x = 4 + 6t,\ y = -1 - 8t$"],r"The changes are $-6$ and $8$. The option $-2 + 6t,\ 7 - 8t$ draws the segment in the opposite direction.")
Q("M",0,r"What is the center and radius of the circle $x = -3 + 2\cos t$, $y = 5 + 2\sin t$?",r"Center $(-3, 5)$, radius $2$",[r"Center $(3, -5)$, radius $2$",r"Center $(-3, 5)$, radius $4$",r"Center $(5, -3)$, radius $2$"],r"$(x + 3)^2 + (y - 5)^2 = 4$.")
Q("M",0,r"An object moves on $x = 6\cos\left(\dfrac{\pi}{5}t\right)$, $y = 6\sin\left(\dfrac{\pi}{5}t\right)$. How long does one full lap take?",r"$10$ units of time",[r"$5$ units of time",r"$2\pi$ units of time",r"$\dfrac{\pi}{5}$ units of time"],r"$\dfrac{\pi}{5}t = 2\pi$ gives $t = 10$.")
Q("H",0,r"Which parametrization starts at $(0, -4)$ and moves **counterclockwise** around the circle $x^2 + y^2 = 16$?",r"$x = 4\sin t,\ y = -4\cos t$",[r"$x = -4\sin t,\ y = -4\cos t$",r"$x = 4\cos t,\ y = 4\sin t$",r"$x = 4\sin t,\ y = 4\cos t$"],r"At $t = 0$ it is at $(0, -4)$. A little later $x > 0$, so it moves right from the bottom, which is counterclockwise.")
Q("H",0,r"The line $x = 2 + 3t$, $y = 5 - t$ meets the $x$-axis at which point?",r"$(17, 0)$",[r"$(5, 0)$",r"$(2, 0)$",r"$(11, 0)$"],r"$y = 0$ at $t = 5$, and $x = 2 + 15 = 17$.")
Q("M",0,r"A robot moves in a straight line from $(1, 1)$ at $t = 0$ to $(9, 5)$ at $t = 4$ at constant speed. Which gives its position?",r"$x = 1 + 2t,\ y = 1 + t$",[r"$x = 1 + 8t,\ y = 1 + 4t$",r"$x = 1 + t,\ y = 1 + 2t$",r"$x = 9 - 2t,\ y = 5 - t$"],r"$x$ changes by $8$ in $4$ units of time, and $y$ changes by $4$.")
Q("M",1,r"A point moves on $x = 3 + 5\cos t$, $y = 1 + 5\sin t$ for $0 \le t < 2\pi$. At which times is it on the $x$-axis?",r"$3.343$ and $6.082$",[r"$0.201$ and $2.940$",r"$3.343$ only",r"$1.772$ and $4.511$"],r"$\sin t = -0.2$ has solutions in Quadrants III and IV.")
ck((pi+asin(.2),3.343),(2*pi-asin(.2),6.082),(asin(.2),.201),(pi-asin(.2),2.940))
Q("H",1,r"A segment is $x = 1 + 6t$, $y = 2 + 5t$ for $0 \le t \le 1$. At about which $t$ does it cross the circle $x^2 + y^2 = 25$?",r"$0.368$",[r"$0.785$",r"$0.500$",r"$0.640$"],r"Solve $(1 + 6t)^2 + (2 + 5t)^2 = 25$ for $t$ in $[0, 1]$.")
ck((brentq(lambda t:(1+6*t)**2+(2+5*t)**2-25,0,1),.368))
Q("H",0,r"The circle $x = \cos t$, $y = \sin t$ is changed to $x = \cos(-3t)$, $y = \sin(-3t)$. What changes?",r"It is traced clockwise and three times as fast.",[r"It is traced counterclockwise and three times as fast.",r"It is traced clockwise with radius $3$.",r"It is traced clockwise and one third as fast."],r"The negative sign reverses the direction and the factor $3$ makes the angle change three times as fast.")
F("Modeling a Periodic Context",0,"M",r"""A model train goes around a circular track with center $(2, 3)$ and radius $4$ feet. It starts at $(6, 3)$ at $t = 0$ and moves **counterclockwise**, completing one lap every $12$ seconds.

**Part A**
(i) Write parametric equations for the position of the train at time $t$.
(ii) Find the position of the train at $t = 3$.

**Part B**
(i) Find the first time at which the train is at $(-2, 3)$.
(ii) Find the exact position of the train at $t = 2$.

**Part C**
(i) Write a rectangular equation for the track.
(ii) A second train uses the same track and speed, starts at $(6, 3)$ and moves **clockwise**. Write its parametric equations.""",
["A(i): x = 2 + 4 cos(pi t/6), y = 3 + 4 sin(pi t/6)","A(ii): (2, 7)","B(i): t = 6","B(ii): (4, 3 + 2 sqrt 3)","C(i): (x - 2)^2 + (y - 3)^2 = 16","C(ii): x = 2 + 4 cos(pi t/6), y = 3 - 4 sin(pi t/6) or equivalent"],
r"""**A** (i) $x = 2 + 4\cos\left(\dfrac{\pi t}{6}\right)$, $y = 3 + 4\sin\left(\dfrac{\pi t}{6}\right)$. (ii) $\left(2 + 4\cos\dfrac{\pi}{2},\ 3 + 4\sin\dfrac{\pi}{2}\right) = (2, 7)$.

**B** (i) Half a lap: $t = 6$. (ii) $\left(2 + 4 \cdot \dfrac{1}{2},\ 3 + 4 \cdot \dfrac{\sqrt{3}}{2}\right) = \left(4,\ 3 + 2\sqrt{3}\right)$.

**C** (i) $(x - 2)^2 + (y - 3)^2 = 16$. (ii) $x = 2 + 4\cos\left(\dfrac{\pi t}{6}\right)$, $y = 3 - 4\sin\left(\dfrac{\pi t}{6}\right)$.""")

topic("4.5 Implicitly Defined Functions", "L0 L0 L0 M0 L0", r"""## Going further: how $x$ and $y$ change together
An equation in $x$ and $y$ can define a curve that is not a single function. You can still ask how the two variables change together near a point:
- both increase or both decrease: the ratio of changes is **positive**
- one increases while the other decreases: the ratio is **negative**

:::example On a circle
On $x^2 + y^2 = 25$ near $(3, 4)$, how does $y$ change as $x$ increases?
:::solution
$y = \sqrt{25 - x^2}$ near this point. As $x$ increases, $y$ decreases, so the ratio is negative.
:::
:::
""")
Q("L",0,r"Which point is **not** on the graph of $x^2 + y^2 = 100$?",r"$(5, 5)$",[r"$(6, 8)$",r"$(-10, 0)$",r"$(8, -6)$"],r"$25 + 25 = 50 \ne 100$.")
Q("M",0,r"What are the $y$-intercepts of $x^2 + xy + y^2 = 9$?",r"$(0, 3)$ and $(0, -3)$",[r"$(0, 9)$ only",r"$(0, 3)$ only",r"$(3, 0)$ and $(-3, 0)$"],r"Set $x = 0$: $y^2 = 9$.")
Q("M",0,r"Which function gives the **lower** half of $(x - 1)^2 + y^2 = 16$?",r"$y = -\sqrt{16 - (x - 1)^2}$",[r"$y = \sqrt{16 - (x - 1)^2}$",r"$y = -4 - (x - 1)$",r"$y = -\sqrt{16 + (x - 1)^2}$"],r"Solve for $y$ and take the negative square root.")
Q("M",0,r"For which values of $x$ does the relation $y^2 = x - 2$ give exactly two values of $y$?",r"$x > 2$",[r"$x \ge 2$",r"$x < 2$",r"All real $x$"],r"At $x = 2$ there is only $y = 0$.")
Q("H",0,r"On the graph of $xy = 6$ near the point $(2, 3)$, $x$ increases slightly. What happens to $y$?",r"It decreases, so the ratio of the changes is negative.",[r"It increases, so the ratio of the changes is positive.",r"It does not change.",r"It decreases, so the ratio of the changes is positive."],r"The product stays $6$, so if $x$ becomes larger, $y$ becomes smaller.")
Q("H",0,r"On $x^2 + y^2 = 25$, at which point are $x$ and $y$ changing in the **same** direction as a point moves along the circle?",r"$(-3, 4)$",[r"$(3, 4)$",r"$(-3, -4)$",r"$(4, 3)$"],r"In Quadrants II and IV the circle rises from left to right, so the ratio of changes is positive.")
Q("M",0,r"Which equation defines $y$ as a function of $x$?",r"$y^3 = x + 1$",[r"$y^2 = x + 1$",r"$x^2 + y^2 = 1$",r"$|y| = x$"],r"Each $x$ gives exactly one cube root. The others give two values of $y$ for some $x$.")
Q("M",1,r"The point $(1.5, y)$ with $y > 0$ is on $x^2 + 3y^2 = 20$. What is $y$?",r"$2.432$",[r"$5.917$",r"$4.213$",r"$2.483$"],r"$y = \sqrt{\dfrac{20 - 2.25}{3}} \approx 2.432$.")
ck((sqrt(17.75/3),2.432),(17.75/3,5.917),(sqrt(17.75),4.213))
Q("H",1,r"On the curve $x^2 + 3y^2 = 20$ with $y > 0$, what is the average rate of change of $y$ with respect to $x$ from $x = 1$ to $x = 4$?",r"$%.3f$"%((sqrt(4/3)-sqrt(19/3))/3),[r"$%.3f$"%(sqrt(4/3)-sqrt(19/3)),r"$%.3f$"%((sqrt(19/3)-sqrt(4/3))/3),r"$%.3f$"%((sqrt(4)-sqrt(19))/3)],r"Use $y = \sqrt{\dfrac{20 - x^2}{3}}$ at both ends: about $1.155$ and $2.517$.")
Q("H",0,r"The graph of $4x^2 + y^2 = 36$ has a horizontal width and a vertical height of what sizes?",r"Width $6$, height $12$",[r"Width $12$, height $6$",r"Width $3$, height $6$",r"Width $9$, height $36$"],r"$y = 0$ gives $x = \pm 3$, and $x = 0$ gives $y = \pm 6$.")
F("Symbolic Manipulations",0,"M",r"""The relation $x^2 + 4y^2 = 25$ defines a curve.

**Part A**
(i) Find the $x$-intercepts and the $y$-intercepts.
(ii) Find all points on the curve where $x = 3$.

**Part B**
(i) Solve for $y$ to find two functions whose graphs together make the curve.
(ii) State the domain of these functions.

**Part C**
(i) Near the point $(3, 2)$, does $y$ increase or decrease as $x$ increases? Give a reason.
(ii) Explain why the whole curve is not the graph of a function $y = f(x)$.""",
["A(i): (5, 0), (-5, 0), (0, 5/2) and (0, -5/2)","A(ii): (3, 2) and (3, -2)","B(i): y = (1/2) sqrt(25 - x^2) and y = -(1/2) sqrt(25 - x^2)","B(ii): -5 <= x <= 5","C(i): decreases, because x^2 increases so 4y^2 must decrease (with y > 0)","C(ii): some x-values, such as x = 3, have two y-values"],
r"""**A** (i) $(\pm 5, 0)$ and $\left(0, \pm\dfrac{5}{2}\right)$. (ii) $4y^2 = 16$: $(3, 2)$ and $(3, -2)$.

**B** (i) $y = \pm\dfrac{1}{2}\sqrt{25 - x^2}$. (ii) $-5 \le x \le 5$.

**C** (i) It decreases. The sum stays $25$, so when $x^2$ grows, $4y^2$ must shrink, and $y$ is positive. (ii) $x = 3$ gives both $y = 2$ and $y = -2$.""")

topic("4.6 Conic Sections", "M0 M0 L0 M0 L0", r"""## Going further: spot the conic
| Equation | Curve |
|---|---|
| only one variable squared | **parabola** |
| $x^2$ and $y^2$ added | **ellipse** (circle if the coefficients are equal) |
| $x^2$ and $y^2$ subtracted | **hyperbola** |

For $\dfrac{(x-h)^2}{a^2} - \dfrac{(y-k)^2}{b^2} = 1$ the asymptotes are $y - k = \pm\dfrac{b}{a}(x - h)$.

:::example Complete the square
What is $x^2 + 4y^2 - 6x + 5 = 0$?
:::solution
$(x - 3)^2 + 4y^2 = 4$, so $\dfrac{(x-3)^2}{4} + y^2 = 1$: an ellipse with center $(3, 0)$.
:::
:::
""")
EL=G("ellipse","An ellipse"); HY=G("hyperbola","A hyperbola")
Q("L",0,r"Which equation is a circle?",r"$3x^2 + 3y^2 = 27$",[r"$3x^2 + y^2 = 27$",r"$3x^2 - 3y^2 = 27$",r"$3x^2 + 3y = 27$"],r"The squared terms are added with equal coefficients: $x^2 + y^2 = 9$.")
Q("M",0,"An ellipse is shown."+EL+r"What is its equation?",r"$\dfrac{(x - 1)^2}{9} + \dfrac{(y + 1)^2}{4} = 1$",[r"$\dfrac{(x + 1)^2}{9} + \dfrac{(y - 1)^2}{4} = 1$",r"$\dfrac{(x - 1)^2}{4} + \dfrac{(y + 1)^2}{9} = 1$",r"$\dfrac{(x - 1)^2}{3} + \dfrac{(y + 1)^2}{2} = 1$"],r"The center is $(1, -1)$, the horizontal radius is $3$ and the vertical radius is $2$.")
Q("M",0,"A hyperbola and its asymptotes are shown."+HY+r"Which is its equation?",r"$\dfrac{x^2}{4} - \dfrac{y^2}{9} = 1$",[r"$\dfrac{y^2}{9} - \dfrac{x^2}{4} = 1$",r"$\dfrac{x^2}{9} - \dfrac{y^2}{4} = 1$",r"$\dfrac{x^2}{4} + \dfrac{y^2}{9} = 1$"],r"It opens left and right with vertices $(\pm 2, 0)$, and the asymptotes $y = \pm\dfrac{3}{2}x$ give $b = 3$.")
Q("M",0,r"What are the asymptotes of $\dfrac{y^2}{25} - \dfrac{x^2}{4} = 1$?",r"$y = \pm\dfrac{5}{2}x$",[r"$y = \pm\dfrac{2}{5}x$",r"$y = \pm\dfrac{25}{4}x$",r"$y = \pm 5x$"],r"For inputs of large size, $\dfrac{y^2}{25} \approx \dfrac{x^2}{4}$.")
Q("H",0,r"Which describes the graph of $x^2 - 4x + y^2 + 6y = 3$?",r"A circle with center $(2, -3)$ and radius $4$",[r"A circle with center $(-2, 3)$ and radius $4$",r"A circle with center $(2, -3)$ and radius $16$",r"A circle with center $(2, -3)$ and radius $\sqrt{3}$"],r"$(x - 2)^2 + (y + 3)^2 = 3 + 4 + 9 = 16$.")
Q("H",0,r"Which describes the graph of $x = -2(y - 1)^2 + 5$?",r"A parabola that opens left with vertex $(5, 1)$",[r"A parabola that opens right with vertex $(5, 1)$",r"A parabola that opens down with vertex $(1, 5)$",r"A parabola that opens left with vertex $(1, 5)$"],r"$y$ is squared, so it opens sideways. The negative coefficient makes it open left.")
Q("M",0,r"What are the vertices of $\dfrac{(x - 2)^2}{9} - \dfrac{(y + 1)^2}{16} = 1$?",r"$(-1, -1)$ and $(5, -1)$",[r"$(2, -5)$ and $(2, 3)$",r"$(-3, 0)$ and $(3, 0)$",r"$(-7, -1)$ and $(11, -1)$"],r"The center is $(2, -1)$, and the vertices are $3$ units to the left and right.")
Q("M",1,r"The ellipse $\dfrac{x^2}{30} + \dfrac{y^2}{11} = 1$ has a point with $x = 4$ and $y > 0$. What is $y$?",r"$2.266$",[r"$5.133$",r"$3.317$",r"$2.422$"],r"$y = \sqrt{11\left(1 - \dfrac{16}{30}\right)} \approx 2.266$.")
ck((sqrt(11*14/30),2.266),(11*14/30,5.133),(sqrt(11),3.317))
Q("H",1,r"How many points do the graphs of $\dfrac{x^2}{16} + \dfrac{y^2}{4} = 1$ and $y = x^2 - 3$ have in common?",r"$4$",[r"$2$",r"$3$",r"$1$"],r"Graph both. The parabola starts below the ellipse at $(0, -3)$, enters through the bottom at two points and leaves through the top part at two more.")
Q("H",0,r"For which values of $k$ is $x^2 + ky^2 = 4$ a hyperbola?",r"$k < 0$",[r"$k > 0$",r"$k = 0$",r"$k > 1$"],r"The squared terms must have opposite signs. $k = 0$ gives two vertical lines.")
F("Symbolic Manipulations",0,"H",r"""**Part A** Consider $9x^2 + 4y^2 - 18x + 16y = 11$.
(i) Write the equation in the standard form of a conic section by completing the square.
(ii) Name the conic section and give its center and its horizontal and vertical radii.

**Part B** Consider $\dfrac{y^2}{9} - \dfrac{(x - 2)^2}{16} = 1$.
(i) Find the center and the vertices.
(ii) Find the equations of the asymptotes.

**Part C**
(i) A parabola has vertex $(-1, 4)$, opens to the right and passes through $(5, 6)$. Find its equation.
(ii) Explain how you can tell whether $Ax^2 + By^2 = 1$ (with $A, B \ne 0$) is an ellipse or a hyperbola from the signs of $A$ and $B$.""",
["A(i): (x - 1)^2/4 + (y + 2)^2/9 = 1","A(ii): ellipse, center (1, -2), horizontal radius 2 and vertical radius 3","B(i): center (2, 0) and vertices (2, 3) and (2, -3)","B(ii): y = (3/4)(x - 2) and y = -(3/4)(x - 2)","C(i): x = (3/2)(y - 4)^2 - 1","C(ii): both positive gives an ellipse (or circle); opposite signs give a hyperbola"],
r"""**A** (i) $9(x - 1)^2 + 4(y + 2)^2 = 11 + 9 + 16 = 36$, so $\dfrac{(x - 1)^2}{4} + \dfrac{(y + 2)^2}{9} = 1$. (ii) An ellipse with center $(1, -2)$, horizontal radius $2$ and vertical radius $3$.

**B** (i) Center $(2, 0)$; vertices $(2, 3)$ and $(2, -3)$. (ii) $y = \pm\dfrac{3}{4}(x - 2)$.

**C** (i) $x = a(y - 4)^2 - 1$ and $5 = 4a - 1$, so $a = \dfrac{3}{2}$. (ii) Both positive: ellipse (a circle if they are equal). Opposite signs: hyperbola.""")

topic("4.7 Parametrization of Implicitly Defined Functions", "L0 L0 M0 M0 L0", r"""## Going further: which identity fits?
- $\cos^2 t + \sin^2 t = 1$ fits **sums**: circles and ellipses.
- $\sec^2 t - \tan^2 t = 1$ fits **differences**: hyperbolas.
- For $y = f(x)$, use $x = t,\ y = f(t)$. For $x = g(y)$, use $x = g(t),\ y = t$.

:::example A shifted ellipse
Parametrize $\dfrac{(x + 1)^2}{16} + \dfrac{(y - 2)^2}{49} = 1$.
:::solution
$x = -1 + 4\cos t$, $y = 2 + 7\sin t$ for $0 \le t \le 2\pi$.
:::
:::

:::tip
Always check a parametrization by substituting it into the original equation.
:::
""")
Q("L",0,r"Which is a parametrization of $x = y^3 - y$?",r"$x = t^3 - t,\ y = t$",[r"$x = t,\ y = t^3 - t$",r"$x = t^3,\ y = t$",r"$x = t^3 - t,\ y = -t$"],r"$x$ is given in terms of $y$, so let $y = t$.")
Q("M",0,r"Which parametrizes $\dfrac{(x - 3)^2}{4} + \dfrac{(y + 1)^2}{36} = 1$?",r"$x = 3 + 2\cos t,\ y = -1 + 6\sin t$",[r"$x = 3 + 4\cos t,\ y = -1 + 36\sin t$",r"$x = -3 + 2\cos t,\ y = 1 + 6\sin t$",r"$x = 3 + 6\cos t,\ y = -1 + 2\sin t$"],r"Center $(3, -1)$, horizontal radius $2$, vertical radius $6$.")
Q("M",0,r"Which parametrizes the hyperbola $\dfrac{x^2}{9} - \dfrac{y^2}{16} = 1$?",r"$x = 3\sec t,\ y = 4\tan t$",[r"$x = 3\tan t,\ y = 4\sec t$",r"$x = 3\cos t,\ y = 4\sin t$",r"$x = 9\sec t,\ y = 16\tan t$"],r"$\sec^2 t - \tan^2 t = 1$.")
Q("M",0,r"Which conic is given by $x = 2\tan t$, $y = 5\sec t$?",r"A hyperbola that opens up and down",[r"A hyperbola that opens left and right",r"An ellipse that is taller than it is wide",r"A parabola that opens up"],r"$\dfrac{y^2}{25} - \dfrac{x^2}{4} = \sec^2 t - \tan^2 t = 1$.")
Q("H",0,r"Which parametrization covers the **whole** parabola $y = x^2$?",r"$x = t^3,\ y = t^6$ for all real $t$",[r"$x = t^2,\ y = t^4$ for all real $t$",r"$x = \sin t,\ y = \sin^2 t$ for all real $t$",r"$x = 2^t,\ y = 4^t$ for all real $t$"],r"All satisfy $y = x^2$, but only $t^3$ takes every real value. The others cover part of the curve.")
Q("H",0,r"The ellipse $x = 4\cos t$, $y = 3\sin t$ is traced for $\dfrac{\pi}{2} \le t \le \dfrac{3\pi}{2}$. Which part is drawn?",r"The left half",[r"The right half",r"The upper half",r"The lower half"],r"$\cos t \le 0$ on this interval, so $x \le 0$.")
Q("M",0,r"The curve $x = 5\cos t$, $y = 5\sin t$ is stretched to $x = 5\cos t$, $y = 10\sin t$. Which equation describes the new curve?",r"$\dfrac{x^2}{25} + \dfrac{y^2}{100} = 1$",[r"$x^2 + y^2 = 100$",r"$\dfrac{x^2}{100} + \dfrac{y^2}{25} = 1$",r"$\dfrac{x^2}{5} + \dfrac{y^2}{10} = 1$"],r"The vertical radius becomes $10$.")
Q("M",1,r"An ellipse is $x = 6\cos t$, $y = 2.5\sin t$ for $0 \le t < 2\pi$. At which $t$ is the point $(4, y)$ with $y < 0$?",r"$5.442$",[r"$0.841$",r"$3.983$",r"$2.301$"],r"$\cos t = \dfrac{2}{3}$ at $t \approx 0.841$ and $5.442$. $\sin t < 0$ at the second.")
ck((2*pi-acos(2/3),5.442),(acos(2/3),.841),(pi+acos(2/3),3.983),(pi-acos(2/3),2.301))
Q("H",1,r"For the hyperbola $x = 2\sec t$, $y = 3\tan t$, what is the point at $t = 1$?",r"About $(3.702, 4.672)$",[r"About $(1.081, 2.524)$",r"About $(2.000, 0.052)$",r"About $(4.672, 3.702)$"],r"$\sec 1 = \dfrac{1}{\cos 1}$, in radian mode. Check: $\dfrac{x^2}{4} - \dfrac{y^2}{9} = 1$.")
ck((2/cos(1),3.702),(3*tan(1),4.672),(2*cos(1),1.081),(3*sin(1),2.524),(3*tan(radians(1)),.052))
Q("H",0,r"Which parametrization of $x^2 + y^2 = 1$ leaves out exactly one point of the circle?",r"$x = \cos t,\ y = \sin t$ for $0 < t < 2\pi$",[r"$x = \cos t,\ y = \sin t$ for $0 \le t \le 2\pi$",r"$x = \cos t,\ y = \sin t$ for $0 \le t \le \pi$",r"$x = \cos t,\ y = \sin t$ for $0 < t < \pi$"],r"Only $(1, 0)$ is missing, because $t = 0$ and $t = 2\pi$ are not included.")
F("Symbolic Manipulations",0,"M",r"""**Part A** Consider the ellipse $\dfrac{(x - 2)^2}{25} + \dfrac{y^2}{4} = 1$.
(i) Write a parametrization using cosine and sine.
(ii) Give a domain for $t$ that traces only the upper half.

**Part B** Consider the hyperbola $\dfrac{x^2}{49} - \dfrac{y^2}{9} = 1$.
(i) Write a parametrization using secant and tangent.
(ii) Show by substitution that your parametrization satisfies the equation.

**Part C**
(i) Parametrize the parabola $x = 2(y + 1)^2 - 3$.
(ii) A student parametrizes $y = \sqrt{x}$ as $x = t^2,\ y = t$ for all real $t$. Explain and correct the error.""",
["A(i): x = 2 + 5 cos t, y = 2 sin t","A(ii): 0 <= t <= pi","B(i): x = 7 sec t, y = 3 tan t","B(ii): (49 sec^2 t)/49 - (9 tan^2 t)/9 = sec^2 t - tan^2 t = 1","C(i): x = 2(t + 1)^2 - 3, y = t (or equivalent)","C(ii): negative t gives y < 0, which is not on y = sqrt(x); restrict to t >= 0"],
r"""**A** (i) $x = 2 + 5\cos t$, $y = 2\sin t$. (ii) $0 \le t \le \pi$, where $\sin t \ge 0$.

**B** (i) $x = 7\sec t$, $y = 3\tan t$. (ii) $\dfrac{49\sec^2 t}{49} - \dfrac{9\tan^2 t}{9} = \sec^2 t - \tan^2 t = 1$.

**C** (i) $x = 2(t + 1)^2 - 3$, $y = t$. (ii) For $t < 0$ the point has $y < 0$, but $\sqrt{x}$ is never negative. The domain must be $t \ge 0$.""")

topic("4.8 Vectors", "L0 L0 L0 M0 L0", r"""## Going further: what the dot product tells you
$$\vec{u} \cdot \vec{v} = u_1v_1 + u_2v_2 = \lVert\vec{u}\rVert\,\lVert\vec{v}\rVert\cos\theta$$

| Dot product | Angle between the vectors |
|---|---|
| positive | acute |
| $0$ | right angle |
| negative | obtuse |

:::example Magnitude and direction
A vector has magnitude $10$ and direction $120°$. Find its components.
:::solution
$\langle 10\cos 120°,\ 10\sin 120° \rangle = \langle -5,\ 5\sqrt{3} \rangle$.
:::
:::
""")
VG=G("vectors","Vectors u and v")
v_=lambda *a: r"\langle "+", ".join(str(x) for x in a)+r" \rangle"
Q("L",0,r"What is the magnitude of $\langle -5, 12 \rangle$?",r"$13$",[r"$7$",r"$17$",r"$169$"],r"$\sqrt{25 + 144} = 13$.")
Q("M",0,"Vectors $\\vec{u}$ and $\\vec{v}$ are shown."+VG+r"What is $\vec{u} + \vec{v}$?",r"$\langle 5, 4 \rangle$",[r"$\langle 3, -2 \rangle$",r"$\langle 5, 2 \rangle$",r"$\langle 4, 3 \rangle$"],r"$\vec{u} = \langle 4, 1 \rangle$ and $\vec{v} = \langle 1, 3 \rangle$. Add the components.")
Q("M",0,r"A vector has magnitude $8$ and makes an angle of $150°$ with the positive $x$-axis. What are its components?",r"$\langle -4\sqrt{3}, 4 \rangle$",[r"$\langle 4\sqrt{3}, 4 \rangle$",r"$\langle -4, 4\sqrt{3} \rangle$",r"$\langle -8\sqrt{3}, 8 \rangle$"],r"$8\cos 150° = -4\sqrt{3}$ and $8\sin 150° = 4$.")
Q("M",0,r"For what value of $k$ are $\langle k, 6 \rangle$ and $\langle 3, -2 \rangle$ perpendicular?",r"$4$",[r"$-4$",r"$-9$",r"$9$"],r"$3k - 12 = 0$. ($k = -9$ makes them parallel.)")
Q("H",0,r"$\vec{u}$ and $\vec{v}$ have magnitudes $4$ and $5$, and $\vec{u} \cdot \vec{v} = -10$. What is the angle between them?",r"$120°$",[r"$60°$",r"$150°$",r"$90°$"],r"$\cos\theta = \dfrac{-10}{20} = -\dfrac{1}{2}$.")
Q("H",0,r"Which vector has magnitude $10$ and the direction **opposite** to $\langle 3, -4 \rangle$?",r"$\langle -6, 8 \rangle$",[r"$\langle 6, -8 \rangle$",r"$\langle -30, 40 \rangle$",r"$\langle -3, 4 \rangle$"],r"$\lVert\langle 3, -4 \rangle\rVert = 5$, so multiply by $-2$.")
Q("M",0,r"If $\vec{v} = \langle 2, -7 \rangle$ starts at the point $(1, 3)$, where does it end?",r"$(3, -4)$",[r"$(1, -10)$",r"$(2, -7)$",r"$(-1, 10)$"],r"Add the components to the starting point.")
Q("M",1,r"What is the angle between $\langle 3, 1 \rangle$ and $\langle 2, 5 \rangle$, in radians?",r"$0.869$",[r"$49.764$",r"$0.646$",r"$1.512$"],r"$\cos\theta = \dfrac{11}{\sqrt{10}\sqrt{29}}$. $49.764$ is the same angle in degrees.")
th=acos(11/sqrt(290)); ck((th,.869),(degrees(th),49.764),(11/sqrt(290),.646),tol=.001)
Q("H",1,r"A boat heads due east at $12$ mph. A current flows due north at $5$ mph, and the wind pushes the boat $2$ mph due west. What is the boat's actual speed?",r"$11.180$ mph",[r"$15.000$ mph",r"$13.000$ mph",r"$14.866$ mph"],r"The sum is $\langle 10, 5 \rangle$, with magnitude $\sqrt{125} \approx 11.180$.")
ck((sqrt(125),11.180),(sqrt(221),14.866))
Q("H",0,r"$\vec{a} = \langle 1, 2 \rangle$ and $\vec{b} = \langle 3, -1 \rangle$. For which $c$ and $d$ is $c\vec{a} + d\vec{b} = \langle 9, 4 \rangle$?",r"$c = 3,\ d = 2$",[r"$c = 2,\ d = 3$",r"$c = 3,\ d = -2$",r"$c = 6,\ d = 1$"],r"$c + 3d = 9$ and $2c - d = 4$.")
F("Function Concepts",0,"M","Let $\\vec{u} = \\langle 4, 1 \\rangle$ and $\\vec{v} = \\langle 1, 3 \\rangle$, as shown."+VG+r"""**Part A**
(i) Find $2\vec{u} - 3\vec{v}$.
(ii) Find the exact magnitude of $\vec{u} + \vec{v}$.

**Part B**
(i) Find $\vec{u} \cdot \vec{v}$.
(ii) Is the angle between $\vec{u}$ and $\vec{v}$ acute, right or obtuse? Give a reason.

**Part C**
(i) Find a unit vector in the direction of $\vec{v}$.
(ii) Find a nonzero vector perpendicular to $\vec{u}$ and show that it is perpendicular.""",
["A(i): <5, -7>","A(ii): sqrt(41)","B(i): 7","B(ii): acute, because the dot product is positive","C(i): <1/sqrt 10, 3/sqrt 10>","C(ii): for example <-1, 4> (or any multiple), because the dot product with u is 0"],
r"""**A** (i) $\langle 8 - 3,\ 2 - 9 \rangle = \langle 5, -7 \rangle$. (ii) $\lVert\langle 5, 4 \rangle\rVert = \sqrt{41}$.

**B** (i) $4 + 3 = 7$. (ii) Acute, because the dot product is positive.

**C** (i) $\left\langle \dfrac{1}{\sqrt{10}},\ \dfrac{3}{\sqrt{10}} \right\rangle$. (ii) $\langle -1, 4 \rangle$, because $4(-1) + 1(4) = 0$.""")

topic("4.9 Vector-Valued Functions", "L0 M0 M0 M0 L0", r"""## Going further: position, velocity and speed
If $\vec{p}(t) = \langle x(t), y(t) \rangle$ is the position:
- $\lVert\vec{p}(t)\rVert$ is the **distance from the origin**
- the velocity vector gives the direction of motion (right or left, up or down)
- $\lVert\vec{v}(t)\rVert$ is the **speed**

:::example Reading a velocity
$\vec{v}(2) = \langle -3, 4 \rangle$. Describe the motion at $t = 2$.
:::solution
Moving left and up, with speed $\sqrt{9 + 16} = 5$.
:::
:::
""")
Q("L",0,r"For $\vec{p}(t) = \langle 3t, 4t \rangle$, what is the distance from the origin at $t = 2$?",r"$10$",[r"$14$",r"$5$",r"$100$"],r"$\lVert\langle 6, 8 \rangle\rVert = 10$.")
Q("M",0,r"A particle has velocity $\vec{v}(t) = \langle t - 4,\ 6 - 2t \rangle$. How is it moving at $t = 3.5$?",r"Left and down",[r"Left and up",r"Right and down",r"Right and up"],r"$\vec{v}(3.5) = \langle -0.5, -1 \rangle$.")
Q("M",0,r"A particle has velocity $\vec{v}(t) = \langle 2t,\ 5 \rangle$. What is its speed at $t = 6$?",r"$13$",[r"$17$",r"$12$",r"$\sqrt{17}$"],r"$\lVert\langle 12, 5 \rangle\rVert = 13$.")
Q("M",0,r"A drone starts at $(2, 1)$ and has constant velocity $\langle 3, -1 \rangle$. Which gives its position at time $t$?",r"$\langle 2 + 3t,\ 1 - t \rangle$",[r"$\langle 3 + 2t,\ -1 + t \rangle$",r"$\langle 5t,\ 0 \rangle$",r"$\langle 6t,\ -t \rangle$"],r"Position $=$ start $+\ t \cdot$ velocity.")
Q("H",0,r"For $\vec{p}(t) = \langle 2t - 6,\ t + 2 \rangle$, at what time is the particle closest to the origin?",r"$t = 2$",[r"$t = 3$",r"$t = 0$",r"$t = -2$"],r"The squared distance is $(2t - 6)^2 + (t + 2)^2 = 5t^2 - 20t + 40$, which has its vertex at $t = 2$.")
Q("H",0,r"At what time is a particle with velocity $\vec{v}(t) = \langle t^2 - 9,\ t - 3 \rangle$, $t \ge 0$, at rest?",r"$t = 3$",[r"$t = 0$",r"$t = 9$",r"It is never at rest."],r"Both components must be $0$ at the same time, which happens at $t = 3$.")
Q("M",0,r"Two particles have positions $\vec{p}(t) = \langle t, 3t \rangle$ and $\vec{q}(t) = \langle 8 - t, 12 \rangle$. What is the distance between them at $t = 4$?",r"$0$",[r"$4$",r"$12$",r"$16$"],r"Both are at $(4, 12)$, so they collide.")
Q("M",1,r"A particle has velocity $\vec{v}(t) = \langle 4\cos t,\ e^{0.2t} \rangle$. What is its speed at $t = 2$?",r"$2.235$",[r"$-0.173$",r"$4.267$",r"$3.156$"],r"$\sqrt{(4\cos 2)^2 + (e^{0.4})^2} \approx 2.235$, in radian mode.")
ck((hypot(4*cos(2),exp(.4)),2.235),(4*cos(2)+exp(.4),-.173),(hypot(4*cos(radians(2)),exp(.4)),4.267),(abs(4*cos(2))+exp(.4),3.156))
Q("H",1,r"A particle has position $\vec{p}(t) = \langle t^2 - 5t,\ 3t - 4 \rangle$ for $0 \le t \le 6$. What is its least distance from the origin?",r"$%.3f$"%min(hypot(t*t-5*t,3*t-4) for t in np.linspace(0,6,600001)),[r"$%.3f$"%min(np.linspace(0,6,60001),key=lambda t:hypot(t*t-5*t,3*t-4)),r"$4.000$",r"$%.3f$"%min((t*t-5*t)**2+(3*t-4)**2 for t in np.linspace(0,6,600001))],r"Graph $y = \sqrt{(x^2 - 5x)^2 + (3x - 4)^2}$ and use the minimum tool. The answer is the output, not the time.")
Q("H",0,r"The position of a particle is $\vec{p}(t) = \langle 5\cos(2t),\ 5\sin(2t) \rangle$. Which is true?",r"Its distance from the origin is constant.",[r"Its velocity is constant.",r"Its distance from the origin increases.",r"It moves in a straight line."],r"$\lVert\vec{p}(t)\rVert = 5$ always. Its direction keeps changing, so the velocity is not constant.")
F("Function Concepts",1,"M",r"""A drone flies over a field. Its position in meters after $t$ seconds is $\vec{p}(t) = \langle 2t + 1,\ 12 - 0.5t^2 \rangle$ for $0 \le t \le 4$, and its velocity is $\vec{v}(t) = \langle 2,\ -t \rangle$.

**Part A**
(i) Find the position of the drone at $t = 2$.
(ii) Find its distance from the origin at $t = 2$.

**Part B**
(i) Describe the direction of motion at $t = 3$.
(ii) Find the speed at $t = 3$.

**Part C**
(i) Find the average rate of change of $\vec{p}$ on $0 \le t \le 4$, as a vector.
(ii) Is the speed of the drone increasing or decreasing for $0 < t < 4$? Give a reason.""",
["A(i): <5, 10> or (5, 10)","A(ii): sqrt(125), about 11.180 meters","B(i): to the right and down","B(ii): sqrt(13), about 3.606 meters per second","C(i): <2, -2>","C(ii): increasing, because the speed is sqrt(4 + t^2), which grows as t increases"],
r"""**A** (i) $\langle 5, 10 \rangle$. (ii) $\sqrt{125} \approx 11.180$ m.

**B** (i) $\vec{v}(3) = \langle 2, -3 \rangle$: right and down. (ii) $\sqrt{13} \approx 3.606$ m/s.

**C** (i) $\dfrac{\langle 9, 4 \rangle - \langle 1, 12 \rangle}{4} = \langle 2, -2 \rangle$. (ii) Increasing. The speed is $\sqrt{4 + t^2}$, which grows as $t$ increases.""")

topic("4.10 Matrices", "L0 L0 M0 L0 M0", r"""## Going further: row times column
To find the entry in row $i$, column $j$ of $AB$, take the **dot product** of row $i$ of $A$ with column $j$ of $B$.

$AB$ exists only when the number of **columns of $A$** equals the number of **rows of $B$**.

:::example One entry
Find the entry in row 2, column 1 of $\begin{bmatrix} 1 & 5 \\ 2 & 3 \end{bmatrix}\begin{bmatrix} 4 & 0 \\ 1 & 6 \end{bmatrix}$.
:::solution
$2 \cdot 4 + 3 \cdot 1 = 11$.
:::
:::

:::warning
In general $AB \ne BA$. The order matters.
:::
""")
Q("L",0,r"What are the dimensions of "+m([1,0,4],[2,5,7])+"?",r"$2 \times 3$",[r"$3 \times 2$",r"$6 \times 1$",r"$2 \times 2$"],r"Rows first, then columns.")
Q("M",0,"What is $"+M([2,-1],[0,3])+M([4],[5])+"$?",m([3],[15]),[m([13],[15]),m([8],[15]),m([3],[12])],r"$2 \cdot 4 + (-1) \cdot 5 = 3$ and $0 \cdot 4 + 3 \cdot 5 = 15$.")
Q("M",0,"Let $A = "+M([1,2],[0,1])+"$ and $B = "+M([3,0],[1,2])+"$. What is $BA$?",m([3,6],[1,4]),[m([5,4],[1,2]),m([3,0],[0,2]),m([4,2],[1,3])],r"Rows of $B$ times columns of $A$. "+m([5,4],[1,2])+" is $AB$.")
eq(A_([[3,0],[1,2]])@A_([[1,2],[0,1]]),[[3,6],[1,4]]); eq(A_([[1,2],[0,1]])@A_([[3,0],[1,2]]),[[5,4],[1,2]])
Q("M",0,"For which $x$ and $y$ is $"+M(["x",2],[1,3])+M([1],["y"])+" = "+M([9],[10])+"$?",r"$x = 3,\ y = 3$",[r"$x = 9,\ y = 0$",r"$x = 3,\ y = 9$",r"$x = 7,\ y = 1$"],r"$1 + 3y = 10$ gives $y = 3$. Then $x + 2(3) = 9$.")
Q("H",0,r"$A$ is $2 \times 3$, $B$ is $3 \times 2$ and $C$ is $2 \times 2$. Which product is defined?",r"$CAB$",[r"$ACB$",r"$BAC$ and $ACB$",r"$BCB$"],r"$C(2\times2)$, $A(2\times3)$, $B(3\times2)$ gives a $2 \times 2$ matrix. In $ACB$, $A$ has $3$ columns but $C$ has $2$ rows.")
Q("H",0,"Let $A = "+M([0,1],[0,0])+"$. What is $A^2$, and what does it show?",m([0,0],[0,0])+r"; a product can be the zero matrix even when neither factor is",[m([0,1],[0,0])+r"; $A$ is the identity matrix",m([1,0],[0,1])+r"; $A$ is its own inverse",m([0,1],[0,0])+r"; squaring never changes a matrix"],r"Every entry is $0$. This never happens with nonzero real numbers.")
Q("M",0,r"The identity matrix is $I = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix}$. For any $2 \times 2$ matrix $A$, which is true?",r"$AI = IA = A$",[r"$AI = I$",r"$A + I = A$",r"$AI = A^{-1}$"],r"Multiplying by $I$ changes nothing, like multiplying a number by $1$.")
Q("M",1,"Use a calculator. If $A = "+M([1.2,0.5],[0.3,0.9])+r"$, what is the entry in row $1$, column $2$ of $A^3$?",r"$%.4f$"%np.linalg.matrix_power(A_([[1.2,.5],[.3,.9]]),3)[0,1],[r"$0.1250$",r"$%.4f$"%np.linalg.matrix_power(A_([[1.2,.5],[.3,.9]]),2)[0,1],r"$%.4f$"%np.linalg.matrix_power(A_([[1.2,.5],[.3,.9]]),3)[1,0]],r"Enter $A$ and find $A^3$. $0.1250$ comes from cubing only that entry, which is not how matrix powers work.")
Q("H",1,"A shop sells pens, books and bags. Prices in dollars are the row $"+M([1.5,6,22])+"$. Sales on two days are the columns of $"+M([40,55],[12,9],[3,5])+r"$. What does the product give?",r"Revenue of $198$ dollars on day 1 and $246.50$ dollars on day 2",[r"Revenue of $246.50$ dollars on day 1 and $198$ dollars on day 2",r"Total revenue of $444.50$ dollars only",r"The number of items sold each day"],r"$1.5(40) + 6(12) + 22(3) = 198$ and $1.5(55) + 6(9) + 22(5) = 246.5$.")
ck((60+72+66,198),(82.5+54+110,246.5))
Q("H",0,r"$A$ and $B$ are $2 \times 2$ matrices. Which is always equal to $(A + B)(A - B)$?",r"$A^2 - AB + BA - B^2$",[r"$A^2 - B^2$",r"$A^2 + B^2$",r"$A^2 - 2AB - B^2$"],r"$AB$ and $BA$ may be different, so the middle terms do not cancel.")
F("Symbolic Manipulations",0,"M","Let $A = "+M([2,1],[-1,3])+"$, $B = "+M([0,4],[1,-2])+"$ and $\\vec{v} = "+M([3],[-1])+"$."+r"""

**Part A**
(i) Find $A\vec{v}$.
(ii) Find $AB$.

**Part B**
(i) Find $BA$.
(ii) What do your answers show about matrix multiplication?

**Part C** Let $C$ be a $3 \times 2$ matrix.
(i) State which of $AC$ and $CA$ is defined, and give its dimensions.
(ii) Explain why the other product is not defined.""",
["A(i): the column [5, -6]","A(ii): [[1, 6], [3, -10]]","B(i): [[-4, 12], [4, -5]]","B(ii): matrix multiplication is not commutative (AB is not equal to BA)","C(i): CA is defined and is 3 x 2","C(ii): A has 2 columns but C has 3 rows, so AC is not defined"],
r"**A** (i) "+m([5],[-6])+". (ii) "+m([1,6],[3,-10])+r".¶**B** (i) "+m([-4,12],[4,-5])+r". (ii) $AB \ne BA$, so matrix multiplication is not commutative.¶**C** (i) $CA$ is defined: $(3 \times 2)(2 \times 2)$ gives $3 \times 2$. (ii) For $AC$, $A$ has $2$ columns but $C$ has $3$ rows. These numbers must be equal.")
a,b=A_([[2,1],[-1,3]]),A_([[0,4],[1,-2]]); eq(a@A_([3,-1]),[5,-6]); eq(a@b,[[1,6],[3,-10]]); eq(b@a,[[-4,12],[4,-5]])

topic("4.11 The Inverse and Determinant of a Matrix", "L0 M0 L0 M0 M0", r"""## Going further: three facts from one number
For $A = \begin{bmatrix} a & b \\ c & d \end{bmatrix}$, $\det A = ad - bc$.

- $\det A \ne 0$: $A$ has an inverse, $A^{-1} = \dfrac{1}{ad - bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$
- $|\det A|$ is the **area** of the parallelogram formed by the columns (or rows)
- $\det A = 0$: the column vectors are **parallel**, and there is no inverse

:::example Solving with an inverse
If $A\vec{x} = \vec{b}$ and $A^{-1}$ exists, then $\vec{x} = A^{-1}\vec{b}$. Multiply on the **left**.
:::
""")
Q("L",0,"What is $\\det"+M([4,-2],[3,1])+"$?",r"$10$",[r"$-2$",r"$2$",r"$-10$"],r"$4(1) - (-2)(3) = 10$.")
Q("M",0,"What is the inverse of "+m([4,2],[1,1])+"?",r"$\dfrac{1}{2}"+M([1,-2],[-1,4])+"$",[r"$\dfrac{1}{2}"+M([4,-2],[-1,1])+"$",r"$\dfrac{1}{6}"+M([1,-2],[-1,4])+"$",r"$2"+M([1,-2],[-1,4])+"$"],r"The determinant is $4 - 2 = 2$. Swap $4$ and $1$, and change the signs of $2$ and $1$.")
eq(np.linalg.inv(A_([[4,2],[1,1]])),A_([[1,-2],[-1,4]])/2)
Q("M",0,r"What is the area of the parallelogram formed by $\langle 2, 5 \rangle$ and $\langle 4, 1 \rangle$?",r"$18$",[r"$22$",r"$-18$",r"$9$"],r"$|2(1) - 5(4)| = |-18| = 18$. An area is never negative.")
Q("M",0,"For which values of $k$ is "+m(["k",4],[4,"k"])+" **not** invertible?",r"$k = 4$ and $k = -4$",[r"$k = 4$ only",r"$k = 0$",r"$k = 16$"],r"$k^2 - 16 = 0$.")
Q("H",0,"$A^{-1} = "+M([2,1],[3,2])+"$ and $A\\vec{x} = "+M([4],[-1])+"$. What is $\\vec{x}$?",m([7],[10]),[m([9],[-14]),m([5],[2]),m([8],[-3])],r"$\vec{x} = A^{-1}\vec{b}$: $2(4) + 1(-1) = 7$ and $3(4) + 2(-1) = 10$.")
Q("H",0,r"If $\det A = 5$, what is $\det(3A)$ for a $2 \times 2$ matrix $A$?",r"$45$",[r"$15$",r"$125$",r"$8$"],r"Each of the two columns is multiplied by $3$, so the determinant is multiplied by $3^2$.")
Q("M",0,"The vectors $\\langle 6, k \\rangle$ and $\\langle 2, 5 \\rangle$ are parallel. What is $\\det"+M([6,2],["k",5])+"$?",r"$0$",[r"$15$",r"$1$",r"$30$"],r"Parallel vectors form no area. (Here $k = 15$.)")
Q("M",1,"Use a calculator. The system $3.2x + 1.5y = 10$, $0.8x - 2.1y = 4$ is solved with an inverse matrix. What is $x$?",r"$%.3f$"%np.linalg.solve([[3.2,1.5],[.8,-2.1]],[10,4])[0],[r"$%.3f$"%np.linalg.solve([[3.2,1.5],[.8,-2.1]],[10,4])[1],r"$3.125$",r"$%.3f$"%(-np.linalg.solve([[3.2,1.5],[.8,-2.1]],[10,4])[0])],r"$\vec{x} = A^{-1}\vec{b}$ with $A = "+M([3.2,1.5],[.8,-2.1])+"$.")
Q("H",1,r"A triangle has vertices $(0, 0)$, $(5.2, 1.7)$ and $(2.4, 6.3)$. What is its area?",r"$14.340$",[r"$28.680$",r"$18.420$",r"$16.380$"],r"$\dfrac{1}{2}|5.2(6.3) - 1.7(2.4)| = 14.34$. The parallelogram has twice this area.")
ck((.5*(5.2*6.3-1.7*2.4),14.34),(.5*(5.2*6.3+1.7*2.4),18.42))
Q("H",0,r"$A$ and $B$ are invertible $2 \times 2$ matrices. Which equals $(AB)^{-1}$?",r"$B^{-1}A^{-1}$",[r"$A^{-1}B^{-1}$",r"$BA$",r"$\dfrac{1}{A^{-1}B^{-1}}$"],r"$(AB)(B^{-1}A^{-1}) = A(BB^{-1})A^{-1} = I$. The order reverses.")
F("Symbolic Manipulations",0,"M","Let $A = "+M([3,1],[4,2])+"$."+r"""

**Part A**
(i) Find $\det A$.
(ii) Find $A^{-1}$.

**Part B**
(i) Verify your answer by finding $AA^{-1}$.
(ii) Use $A^{-1}$ to solve $3x + y = 7$, $4x + 2y = 6$.

**Part C** Let $B = """+M([6,"k"],[2,3])+r"""$.
(i) Find the value of $k$ for which $B$ has no inverse.
(ii) Describe the vectors $\langle 6, k \rangle$ and $\langle 2, 3 \rangle$ for this value of $k$, and explain the connection with area.""",
["A(i): 2","A(ii): [[1, -1/2], [-2, 3/2]]","B(i): shows the product is the identity matrix","B(ii): x = 4 and y = -5","C(i): k = 9","C(ii): they are parallel, so the parallelogram has area 0 and the determinant is 0"],
r"**A** (i) $6 - 4 = 2$. (ii) $\dfrac{1}{2}"+M([2,-1],[-4,3])+" = "+M([1,r"-\frac{1}{2}"],[-2,r"\frac{3}{2}"])+r"$.¶**B** (i) $"+M([3,1],[4,2])+M([1,r"-\frac{1}{2}"],[-2,r"\frac{3}{2}"])+" = "+M([1,0],[0,1])+r"$. (ii) $A^{-1}"+M([7],[6])+" = "+M([4],[-5])+r"$, so $x = 4$ and $y = -5$.¶**C** (i) $18 - 2k = 0$, so $k = 9$. (ii) $\langle 6, 9 \rangle = 3\langle 2, 3 \rangle$, so they are parallel. The parallelogram is flat, with area $0$, which is why the determinant is $0$.")
eq(np.linalg.solve([[3,1],[4,2]],[7,6]),[4,-5])

topic("4.12 Linear Transformations and Matrices", "L0 L0 M0 L0 M0", r"""## Going further: watch the unit vectors
The **columns** of a transformation matrix are the images of $\langle 1, 0 \rangle$ and $\langle 0, 1 \rangle$. If you know where these two go, you know the whole transformation.

A linear transformation always sends $\langle 0, 0 \rangle$ to $\langle 0, 0 \rangle$.

:::key Rotation by $\theta$ counterclockwise
$$\begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}$$
:::

:::example Build a matrix
A transformation sends $\langle 1, 0 \rangle$ to $\langle 0, 5 \rangle$ and $\langle 0, 1 \rangle$ to $\langle 2, 1 \rangle$. Its matrix is $\begin{bmatrix} 0 & 2 \\ 5 & 1 \end{bmatrix}$.
:::
""")
Q("L",0,"The transformation with matrix "+m([1,3],[0,2])+r" is applied to $\langle 2, 1 \rangle$. What is the image?",r"$\langle 5, 2 \rangle$",[r"$\langle 2, 8 \rangle$",r"$\langle 7, 2 \rangle$",r"$\langle 5, 4 \rangle$"],r"$1(2) + 3(1) = 5$ and $0(2) + 2(1) = 2$.")
Q("M",0,"The unit square (dashed) is mapped to the shaded parallelogram."+G("transform","A unit square and its image")+r"Which matrix gives this transformation?",m([2,1],[0,1]),[m([2,0],[1,1]),m([1,2],[1,0]),m([2,1],[1,0])],r"$\langle 1, 0 \rangle \to \langle 2, 0 \rangle$ and $\langle 0, 1 \rangle \to \langle 1, 1 \rangle$. These are the columns.")
Q("M",0,r"Which matrix rotates vectors counterclockwise by $\dfrac{\pi}{6}$?",r"$"+M([r"\frac{\sqrt{3}}{2}",r"-\frac{1}{2}"],[r"\frac{1}{2}",r"\frac{\sqrt{3}}{2}"])+"$",[r"$"+M([r"\frac{\sqrt{3}}{2}",r"\frac{1}{2}"],[r"-\frac{1}{2}",r"\frac{\sqrt{3}}{2}"])+"$",r"$"+M([r"\frac{1}{2}",r"-\frac{\sqrt{3}}{2}"],[r"\frac{\sqrt{3}}{2}",r"\frac{1}{2}"])+"$",r"$"+M([r"\frac{\sqrt{3}}{2}",r"\frac{1}{2}"],[r"\frac{1}{2}",r"\frac{\sqrt{3}}{2}"])+"$"],r"Use $\cos\dfrac{\pi}{6} = \dfrac{\sqrt{3}}{2}$ and $\sin\dfrac{\pi}{6} = \dfrac{1}{2}$. The first wrong option rotates clockwise.")
Q("M",0,"A region of area $6$ is transformed by the matrix "+m([1,4],[2,3])+". What is the area of its image?",r"$30$",[r"$-30$",r"$5$",r"$66$"],r"$|\det| = |3 - 8| = 5$, and $5 \cdot 6 = 30$.")
Q("H",0,"What does the transformation "+m([0,1],[1,0])+" do to the plane?",r"Reflects it over the line $y = x$",[r"Rotates it by $\dfrac{\pi}{2}$",r"Reflects it over the $x$-axis",r"Leaves it unchanged"],r"$\langle x, y \rangle \to \langle y, x \rangle$.")
Q("H",0,r"Which is **not** a linear transformation?",r"$L(x, y) = (x + 1,\ y)$",[r"$L(x, y) = (3x,\ y)$",r"$L(x, y) = (y,\ -x)$",r"$L(x, y) = (x - y,\ 2x)$"],r"A linear transformation sends $(0, 0)$ to $(0, 0)$, but this one gives $(1, 0)$.")
Q("M",0,r"A linear transformation $L$ satisfies $L(\langle 1, 0 \rangle) = \langle 2, -1 \rangle$ and $L(\langle 0, 1 \rangle) = \langle 0, 4 \rangle$. What is $L(\langle 3, 2 \rangle)$?",r"$\langle 6, 5 \rangle$",[r"$\langle 6, 8 \rangle$",r"$\langle 2, 3 \rangle$",r"$\langle 6, 11 \rangle$"],r"$3\langle 2, -1 \rangle + 2\langle 0, 4 \rangle = \langle 6, 5 \rangle$.")
Q("M",1,r"The vector $\langle 5, 2 \rangle$ is rotated counterclockwise by $0.8$ radians. What is the image?",r"About $(2.049, 4.980)$",[r"About $(4.918, -2.193)$",r"About $(4.971, 2.070)$",r"About $(4.980, 2.049)$"],r"$(5\cos 0.8 - 2\sin 0.8,\ 5\sin 0.8 + 2\cos 0.8)$. The option $(4.918, -2.193)$ is a clockwise rotation.")
ck((5*cos(.8)-2*sin(.8),2.049),(5*sin(.8)+2*cos(.8),4.980),(5*cos(.8)+2*sin(.8),4.918),(-5*sin(.8)+2*cos(.8),-2.193),(5*cos(radians(.8))-2*sin(radians(.8)),4.971),(5*sin(radians(.8))+2*cos(radians(.8)),2.070))
Q("H",1,"The matrix "+m([0.6,-0.8],[0.8,0.6])+r" is a rotation. By about what angle, in radians?",r"$0.927$ counterclockwise",[r"$0.644$ counterclockwise",r"$0.927$ clockwise",r"$53.130$ counterclockwise"],r"$\cos\theta = 0.6$ and $\sin\theta = 0.8$, so $\theta \approx 0.927$ radians.")
ck((acos(.6),.927),(asin(.6),.644))
Q("H",0,"A linear transformation has matrix "+m([2,4],[1,2])+r". What happens to the whole plane?",r"It is flattened onto a single line.",[r"It is rotated.",r"Its areas are doubled.",r"It is reflected over a line."],r"The determinant is $0$ and the columns are parallel, so every image is a multiple of $\langle 2, 1 \rangle$.")
F("Function Concepts",0,"M","A linear transformation $L$ has matrix $A = "+M([2,-1],[1,3])+"$."+r"""

**Part A**
(i) Find $L(\langle 1, 0 \rangle)$ and $L(\langle 0, 1 \rangle)$.
(ii) Find $L(\langle 4, -2 \rangle)$.

**Part B**
(i) Find $\det A$.
(ii) A triangle has area $5$. Find the area of its image under $L$, and explain your reasoning.

**Part C**
(i) Write the matrix for a counterclockwise rotation by $\dfrac{\pi}{4}$.
(ii) Explain why $T(x, y) = (2x - y + 3,\ x + 3y)$ is not a linear transformation.""",
["A(i): <2, 1> and <-1, 3>","A(ii): <10, -2>","B(i): 7","B(ii): 35, because areas are multiplied by the absolute value of the determinant","C(i): [[sqrt2/2, -sqrt2/2], [sqrt2/2, sqrt2/2]]","C(ii): it sends (0, 0) to (3, 0) instead of (0, 0) (or it has a constant term)"],
r"**A** (i) $\langle 2, 1 \rangle$ and $\langle -1, 3 \rangle$, the columns of $A$. (ii) $\langle 8 + 2,\ 4 - 6 \rangle = \langle 10, -2 \rangle$.¶**B** (i) $6 + 1 = 7$. (ii) $7 \cdot 5 = 35$. Areas are multiplied by $|\det A|$.¶**C** (i) $"+M([r"\frac{\sqrt{2}}{2}",r"-\frac{\sqrt{2}}{2}"],[r"\frac{\sqrt{2}}{2}",r"\frac{\sqrt{2}}{2}"])+r"$. (ii) $T(0, 0) = (3, 0)$, but a linear transformation must send $(0, 0)$ to $(0, 0)$.")

topic("4.13 Matrices as Functions", "L0 M0 L0 M0 L0", r"""## Going further: composition and inverses
If $L_1$ has matrix $A$ and $L_2$ has matrix $B$, then "first $L_1$, then $L_2$" has matrix $BA$. The transformation that is done **first** is written on the **right**, as in $g(f(x))$.

The inverse function of $L_1$ has matrix $A^{-1}$.

:::example Going back
A transformation with matrix $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ sends $\vec{v}$ to $\langle 5, 2 \rangle$. Find $\vec{v}$.
:::solution
$A^{-1} = \begin{bmatrix} 1 & -1 \\ 0 & 1 \end{bmatrix}$, so $\vec{v} = \langle 3, 2 \rangle$.
:::
:::
""")
Q("L",0,r"$L$ is a linear transformation with an inverse, and $L(\langle 3, 1 \rangle) = \langle 7, 4 \rangle$. What is $L^{-1}(\langle 7, 4 \rangle)$?",r"$\langle 3, 1 \rangle$",[r"$\langle 7, 4 \rangle$",r"$\left\langle \dfrac{1}{3}, 1 \right\rangle$",r"$\langle -7, -4 \rangle$"],r"The inverse undoes $L$.")
Q("M",0,"$L(\\vec{v}) = A\\vec{v}$ with $A = "+M([3,2],[1,1])+r"$. Which matrix represents $L^{-1}$?",m([1,-2],[-1,3]),[m([-3,-2],[-1,-1]),m([1,2],[1,3]),m([3,-2],[-1,1])],r"$\det A = 1$, so swap $3$ and $1$ and change the signs of the other two entries.")
Q("M",0,r"First every vector is reflected over the $x$-axis, then it is doubled in length. Which matrix represents this?",m([2,0],[0,-2]),[m([-2,0],[0,2]),m([2,0],[0,2]),m([1,0],[0,-2])],r"$2I \cdot "+M([1,0],[0,-1])+"$.")
Q("M",0,"First a rotation by $\\dfrac{\\pi}{2}$ counterclockwise, $R = "+M([0,-1],[1,0])+"$, is applied, then the reflection $F = "+M([1,0],[0,-1])+r"$. What is the image of $\langle 1, 0 \rangle$?",r"$\langle 0, -1 \rangle$",[r"$\langle 0, 1 \rangle$",r"$\langle -1, 0 \rangle$",r"$\langle 1, 0 \rangle$"],r"The rotation gives $\langle 0, 1 \rangle$ and the reflection over the $x$-axis gives $\langle 0, -1 \rangle$.")
Q("H",0,"With $R = "+M([0,-1],[1,0])+"$ and $F = "+M([1,0],[0,-1])+r"$, which statement is true?",r"$FR \ne RF$, so the order of the transformations matters.",[r"$FR = RF$, so the order does not matter.",r"$FR$ is the identity matrix.",r"$FR$ is not defined."],r"$FR = "+M([0,-1],[-1,0])+"$ but $RF = "+M([0,1],[1,0])+"$.")
R_,F_=A_([[0,-1],[1,0]]),A_([[1,0],[0,-1]]); eq(F_@R_,[[0,-1],[-1,0]]); eq(R_@F_,[[0,1],[1,0]])
Q("H",0,r"The matrix of a rotation by $\alpha$ is multiplied by the matrix of a rotation by $\beta$. Which matrix entry identity does the upper left entry of the product show?",r"$\cos(\alpha + \beta) = \cos\alpha\cos\beta - \sin\alpha\sin\beta$",[r"$\sin(\alpha + \beta) = \sin\alpha\cos\beta + \cos\alpha\sin\beta$",r"$\cos(\alpha\beta) = \cos\alpha\cos\beta$",r"$\cos^2\alpha + \sin^2\alpha = 1$"],r"Two rotations combine into a rotation by $\alpha + \beta$, whose upper left entry is $\cos(\alpha + \beta)$.")
Q("M",0,r"$\det A = 3$ and $\det B = -2$. A region of area $4$ is transformed by $A$ and then by $B$. What is the final area?",r"$24$",[r"$-24$",r"$4$",r"$10$"],r"Areas are multiplied by $3$, then by $|-2| = 2$: $4 \cdot 6 = 24$.")
Q("M",1,"Use a calculator. $A = "+M([2,1],[1,1])+r"$. What is $A^5\begin{bmatrix} 1 \\ 0 \end{bmatrix}$?",m([89],[55]),[m([32],[1]),m([55],[34]),m([34],[21])],r"Find $A^5 = "+M([89,55],[55,34])+"$. The first column is the image of $\\langle 1, 0 \\rangle$.")
eq(np.linalg.matrix_power(A_([[2,1],[1,1]]),5),[[89,55],[55,34]])
Q("H",1,"The transformation with matrix "+m([1.5,0.4],[-0.2,0.8])+r" sends $\vec{v}$ to $\langle 6, 3 \rangle$. What is $\vec{v}$?",r"About $\langle %.3f, %.3f \rangle$"%tuple(np.linalg.solve([[1.5,.4],[-.2,.8]],[6,3])),[r"About $\langle 10.200, 1.200 \rangle$",r"About $\langle %.3f, %.3f \rangle$"%tuple(np.linalg.solve([[1.5,.4],[-.2,.8]],[6,3])[::-1]),r"About $\langle 4.000, 3.750 \rangle$"],r"Multiply $\langle 6, 3 \rangle$ by the inverse matrix. $\langle 10.2, 1.2 \rangle$ uses the original matrix instead.")
eq(A_([[1.5,.4],[-.2,.8]])@A_([6,3]),[10.2,1.2])
Q("H",0,r"$A$ is the matrix of a rotation by $\dfrac{2\pi}{5}$. What is the least positive integer $n$ for which $A^n = I$?",r"$5$",[r"$2$",r"$10$",r"$4$"],r"$n \cdot \dfrac{2\pi}{5}$ must be a multiple of $2\pi$.")
F("Symbolic Manipulations",0,"H","Transformation $L_1$ has matrix $A = "+M([1,2],[0,1])+"$ and $L_2$ has matrix $B = "+M([0,1],[1,0])+"$."+r"""

**Part A**
(i) Find the matrix that represents $L_1$ followed by $L_2$.
(ii) Find the image of $\langle 3, 1 \rangle$ under $L_1$ followed by $L_2$.

**Part B**
(i) Find the matrix that represents $L_2$ followed by $L_1$.
(ii) Does the order matter? Justify using your matrices.

**Part C**
(i) Find the matrix of the inverse of $L_1$.
(ii) Find the vector that $L_1$ sends to $\langle 7, 2 \rangle$.""",
["A(i): BA = [[0, 1], [1, 2]]","A(ii): <1, 5>","B(i): AB = [[2, 1], [1, 0]]","B(ii): yes, because BA is not equal to AB","C(i): [[1, -2], [0, 1]]","C(ii): <3, 2>"],
r"**A** (i) $BA = "+M([0,1],[1,2])+r"$. (ii) $\langle 1,\ 3 + 2 \rangle = \langle 1, 5 \rangle$.¶**B** (i) $AB = "+M([2,1],[1,0])+r"$. (ii) Yes. $AB \ne BA$, so the two orders give different transformations.¶**C** (i) $"+M([1,-2],[0,1])+r"$. (ii) $\langle 7 - 4,\ 2 \rangle = \langle 3, 2 \rangle$.")
a,b=A_([[1,2],[0,1]]),A_([[0,1],[1,0]]); eq(b@a,[[0,1],[1,2]]); eq(a@b,[[2,1],[1,0]]); eq(b@a@A_([3,1]),[1,5])

topic("4.14 Matrices Modeling Contexts", "M0 L0 H0 L0 M0", r"""## Going further: predicting with a transition matrix
If $\vec{s}_0$ is the present state and $T$ is the transition matrix (columns add to $1$):
- after $n$ steps: $\vec{s}_n = T^n\vec{s}_0$
- one step back: $\vec{s}_{-1} = T^{-1}\vec{s}_0$
- **steady state**: $T\vec{s} = \vec{s}$, so nothing changes any more

:::example Build the matrix
Each year $5\%$ of city people move to the suburbs, and $2\%$ of suburb people move to the city. With the order (city, suburb):
$$T = \begin{bmatrix} 0.95 & 0.02 \\ 0.05 & 0.98 \end{bmatrix}$$
:::
""")
T1=A_([[.9,.2],[.1,.8]]); TX=M([0.9,0.2],[0.1,0.8])
Q("L",0,"In the transition matrix $"+TX+r"$, with states in the order (sunny, rainy) and columns for today, what is the probability that a rainy day is followed by a sunny day?",r"$0.2$",[r"$0.1$",r"$0.9$",r"$0.8$"],r"Column 2 is for a rainy day today, and row 1 is for a sunny day tomorrow.")
Q("M",0,"Use $T = "+TX+r"$. The present state is $\begin{bmatrix} 100 \\ 200 \end{bmatrix}$. What is the state after one step?",m([130],[170]),[m([110],[190]),m([90],[160]),m([170],[130])],r"$0.9(100) + 0.2(200) = 130$ and $0.1(100) + 0.8(200) = 170$.")
eq(T1@A_([100,200]),[130,170])
Q("M",0,r"Each month $15\%$ of gym A's members move to gym B, and $25\%$ of gym B's members move to gym A. With the order (A, B), which is the transition matrix?",m([0.85,0.25],[0.15,0.75]),[m([0.85,0.15],[0.25,0.75]),m([0.15,0.25],[0.85,0.75]),m([0.85,0.75],[0.15,0.25])],r"Column A: $85\%$ stay and $15\%$ leave. Column B: $25\%$ go to A and $75\%$ stay.")
Q("M",0,"Use $T = "+TX+r"$. A total of $300$ people is in steady state. How many are in state 1?",r"$200$",[r"$150$",r"$270$",r"$100$"],r"$0.9x + 0.2(300 - x) = x$ gives $60 = 0.3x$, so $x = 200$.")
eq(T1@A_([200,100]),[200,100])
Q("H",0,"Which could be a transition matrix, with columns describing where each state goes?",m([0.7,0.4],[0.3,0.6]),[m([0.7,0.3],[0.4,0.6]),m([1.2,0.5],[-0.2,0.5]),m([0.7,0.4],[0.2,0.6])],r"Each column must add to $1$ and have no negative entries. In the first wrong option the **rows** add to $1$, not the columns.")
Q("H",0,"Use $T = "+TX+r"$. After one step the state is $\begin{bmatrix} 130 \\ 170 \end{bmatrix}$. How can the state one step **earlier** be found?",r"Multiply by $T^{-1}$ on the left",[r"Multiply by $T$ on the left",r"Multiply by $T^2$ on the left",r"Divide each entry by the diagonal entries of $T$"],r"If $T\vec{s} = \vec{b}$, then $\vec{s} = T^{-1}\vec{b}$, which gives $\begin{bmatrix} 100 \\ 200 \end{bmatrix}$.")
Q("M",0,r"In a steady state $\vec{s}$ of a transition matrix $T$, which must be true?",r"$T\vec{s} = \vec{s}$",[r"No one changes state any more.",r"The two entries of $\vec{s}$ are equal.",r"$T$ is the identity matrix."],r"People may still move, but the numbers leaving and entering each state balance.")
Q("M",1,"Use $T = "+TX+r"$ and the initial state $\begin{bmatrix} 100 \\ 200 \end{bmatrix}$. About how many are in state 1 after $5$ steps?",r"$%.3f$"%(np.linalg.matrix_power(T1,5)@A_([100,200]))[0],[r"$%.3f$"%(np.linalg.matrix_power(T1,4)@A_([100,200]))[0],r"$200.000$",r"$%.3f$"%(np.linalg.matrix_power(T1,5)@A_([100,200]))[1]],r"Find $T^5\vec{s}_0$ with a calculator. The number is approaching the steady state $200$.")
T2=A_([[.95,.02],[.05,.98]])
Q("H",1,"Each year a city and its suburbs follow $T = "+M([0.95,0.02],[0.05,0.98])+r"$, in the order (city, suburbs). The populations are now $600$ and $400$ thousand. After how many whole years is the city population first below $450$ thousand?",r"$%d$"%next(n for n in range(1,99) if (np.linalg.matrix_power(T2,n)@A_([600,400]))[0]<450),[r"$%d$"%(next(n for n in range(1,99) if (np.linalg.matrix_power(T2,n)@A_([600,400]))[0]<450)-1),r"$5$",r"$15$"],r"Compute $T^n\vec{s}_0$ for increasing $n$ and watch the first entry.")
Q("H",0,r"A quantity vector changes by $\vec{s}_{n+1} = T\vec{s}_n$, where the columns of $T$ each add to $1$. What must stay the same at every step?",r"The total of the entries of $\vec{s}_n$",[r"Each entry of $\vec{s}_n$",r"The difference of the entries of $\vec{s}_n$",r"The ratio of the entries of $\vec{s}_n$"],r"Everyone in a state goes somewhere, so the total does not change.")
T3=A_([[.7,.2],[.3,.8]]); p5=np.linalg.matrix_power(T3,5)@A_([400,100])
F("Function Concepts",1,"H","A school has two lunch lines, Hot and Cold. Each day $30\\%$ of the students in the Hot line change to the Cold line the next day, and $20\\%$ of the students in the Cold line change to the Hot line. Today $400$ students are in the Hot line and $100$ are in the Cold line."+r"""

**Part A**
(i) Write the transition matrix $T$ with states in the order (Hot, Cold), where columns describe today's line.
(ii) Find the number of students in each line tomorrow.

**Part B**
(i) Find the number of students in the Hot line $5$ days from now, to the nearest whole number.
(ii) Write a matrix expression for the state $n$ days from now.

**Part C**
(i) Find the steady state for the $500$ students.
(ii) Explain what the steady state means in this context.""",
["A(i): [[0.7, 0.2], [0.3, 0.8]]","A(ii): 300 in Hot and 200 in Cold","B(i): about %d"%round(p5[0]),"B(ii): T^n times the column [400, 100]","C(i): 200 in Hot and 300 in Cold","C(ii): the number in each line stays the same from day to day, because equal numbers switch in each direction"],
r"**A** (i) $T = "+M([0.7,0.2],[0.3,0.8])+r"$. (ii) $T"+M([400],[100])+" = "+M([300],[200])+r"$: $300$ Hot and $200$ Cold.¶**B** (i) The first entry of $T^5"+M([400],[100])+r"$ is about $%.2f$, so about $%d$ students. (ii) $\vec{s}_n = T^n"%(p5[0],round(p5[0]))+M([400],[100])+r"$.¶**C** (i) $0.7h + 0.2(500 - h) = h$ gives $h = 200$: $200$ Hot and $300$ Cold. (ii) The numbers no longer change from day to day. Each day $60$ students leave each line and $60$ join it.")
eq(T3@A_([400,100]),[300,200]); eq(T3@A_([200,300]),[200,300])
