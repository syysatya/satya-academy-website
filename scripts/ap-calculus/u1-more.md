# 1.1 Introducing Calculus: Can Change Occur at an Instant? | more
? L N The graph shows a cyclist's distance $d(t)$ from home, in miles, after $t$ hours.[[distance d]]What is the average rate of change of $d$ on $2 \le t \le 8$? ;; $-1$ mile per hour ;; $1$ mile per hour ;; $-2$ miles per hour ;; $-6$ miles per hour ;; $\dfrac{d(8) - d(2)}{8 - 2} = \dfrac{0 - 6}{6} = -1$. %% (0-6)/6 ~ -1
? M N The graph shows a cyclist's distance $d(t)$ from home, in miles, after $t$ hours.[[distance d]]What is the instantaneous rate of change of $d$ at $t = 7$? ;; $-2$ miles per hour ;; $2$ miles per hour ;; $-1$ mile per hour ;; $0$ miles per hour ;; Near $t = 7$ the graph is a straight line from $(5, 6)$ to $(8, 0)$, so the rate at the instant equals its slope, $\frac{0 - 6}{8 - 5} = -2$. %% (0-6)/(8-5) ~ -2
? M N A particle has position $s(t) = t^2$. Which expression, as $h$ approaches $0$, gives the instantaneous velocity at $t = 3$? ;; $\dfrac{(3 + h)^2 - 9}{h}$ ;; $\dfrac{(3 + h)^2 + 9}{h}$ ;; $\dfrac{h^2 - 9}{h}$ ;; $\dfrac{(3 + h)^2 - 9}{3 + h}$ ;; The average velocity on $[3, 3 + h]$ is $\frac{s(3 + h) - s(3)}{(3 + h) - 3}$. The bottom is $h$, not $3 + h$.
? M N Water in a tank, in liters, is recorded at four times.¶¶| $t$ (min) | $0$ | $2$ | $5$ | $9$ |¶|---|---|---|---|---|¶| $W(t)$ | $10$ | $16$ | $22$ | $50$ |¶¶Which is the best estimate from the table for the rate of change of $W$ at $t = 3.5$? ;; $2$ liters per minute ;; $3$ liters per minute ;; $4.4$ liters per minute ;; $7$ liters per minute ;; Use the closest interval around $3.5$: $\frac{W(5) - W(2)}{5 - 2} = \frac{22 - 16}{3} = 2$. %% (22-16)/3 ~ 2
? H N For $s(t) = t^2 + 3t$, the average velocity on $[2, 2 + h]$ is $7 + h$ for every $h \ne 0$. What does this say about the instant $t = 2$? ;; The instantaneous velocity is $7$, the value approached as $h \to 0$ ;; The instantaneous velocity is $7 + h$ ;; The instantaneous velocity does not exist, because $h \ne 0$ ;; The instantaneous velocity is $s(2) = 10$ ;; We never put $h = 0$ in the original quotient. We ask what $7 + h$ approaches as $h \to 0$, which is $7$. %% limit(((2+t)**2+3*(2+t)-10)/t,t,0) ~ 7
? M N Why can't the slope between two points be used directly to find a rate of change at a single point? ;; It gives $\frac{0}{0}$, because the change in $x$ and the change in $y$ are both $0$ ;; It always gives $0$ ;; It always gives a slope that is too large ;; It only works for straight lines ;; With one point, $\Delta x = 0$ and $\Delta y = 0$, and $\frac{0}{0}$ is not defined. A limit solves this problem.
? M C The temperature of a cup of tea is $T(t) = 70 + 20e^{-0.5t}$ degrees Fahrenheit after $t$ minutes. What is the average rate of change of $T$ on $1 \le t \le 3$? ;; $-3.834$ degrees per minute ;; $-7.668$ degrees per minute ;; $3.834$ degrees per minute ;; $-3.679$ degrees per minute ;; $\dfrac{T(3) - T(1)}{3 - 1} \approx \dfrac{74.463 - 82.131}{2} = -3.834$. %% (20*exp(-1.5)-20*exp(-.5))/2 ~ -3.834
? M C A particle's position is $s(t) = \sin t$ for $t \ge 0$. Using the interval $[1, 1.001]$, what is the estimate of its velocity at $t = 1$? ;; $0.540$ ;; $0.841$ ;; $0.999$ ;; $0.001$ ;; $\dfrac{\sin(1.001) - \sin(1)}{0.001} \approx 0.540$. Use radian mode. %% (sin(1.001)-sin(1.0))/.001 ~ .5399
? H C The number of bacteria in a dish is $N(t) = 200(1.5)^t$ after $t$ hours. Over which interval is the average rate of change closest to the instantaneous rate at $t = 2$? ;; $[2, 2.01]$ ;; $[2, 3]$ ;; $[1, 2]$ ;; $[2, 2.1]$ ;; The shorter the interval touching $t = 2$, the closer the average rate is to the rate at that instant. Here $[2, 2.01]$ gives about $182.8$ and the rate at $t = 2$ is about $182.5$. %% 200*(1.5**2.01-1.5**2)/.01 ~ 182.83
? H N A runner's average velocity is $6$ m/s on $[0, 10]$. Which statement must be true? ;; The runner's displacement on $[0, 10]$ is $60$ m ;; The runner's velocity at $t = 5$ is $6$ m/s ;; The runner moves at $6$ m/s the whole time ;; The runner's velocity at $t = 10$ is $6$ m/s ;; Average velocity only tells us displacement $\div$ time, so displacement is $6 \cdot 10 = 60$ m. It says nothing about one chosen instant.
! C Average and instantaneous rates
A ball is thrown upward. Its height is $h(t) = 40t - 5t^2$ meters after $t$ seconds, for $0 \le t \le 8$.

**Part A** Find the average velocity of the ball on $1 \le t \le 3$. Include units.

**Part B** Find the average velocity on $[1, 1.1]$ and on $[1, 1.01]$.

**Part C** Use Part B to estimate the instantaneous velocity at $t = 1$. Explain why shorter intervals give a better estimate.
- A: 20 meters per second, with units
- B: 29.5 and 29.95
- C: Estimates 30 meters per second
- C: Explains that as the interval shrinks to t = 1 the average velocity approaches the velocity at that instant
>
**A** $h(3) = 75$ and $h(1) = 35$, so $\dfrac{75 - 35}{2} = 20$ m/s.

**B** $\dfrac{h(1.1) - 35}{0.1} = 29.5$ and $\dfrac{h(1.01) - 35}{0.01} = 29.95$ m/s.

**C** About $30$ m/s. As the second time gets closer to $1$, the average velocity approaches one number, and that number is the velocity at $t = 1$.
%% (75-35)/2 ~ 20 ; (40*1.1-5*1.1**2-35)/.1 ~ 29.5 ; (40*1.01-5*1.01**2-35)/.01 ~ 29.95
# 1.2 Defining Limits and Using Limit Notation | more
? L N Which statement means the same as $\displaystyle\lim_{x \to 5} f(x) = 2$? ;; $f(x)$ can be made as close to $2$ as we like by taking $x$ close enough to $5$, with $x \ne 5$ ;; $f(5) = 2$ ;; $f(x)$ can be made as close to $5$ as we like by taking $x$ close enough to $2$ ;; $f(x) = 2$ for every $x$ near $5$ ;; A limit describes what $f(x)$ approaches near $x = 5$. It says nothing about $f(5)$.
? M N If $\displaystyle\lim_{x \to 3} f(x) = 7$, which of the following must be true? ;; $\displaystyle\lim_{x \to 3^-} f(x) = 7$ ;; $f(3) = 7$ ;; $f$ is continuous at $x = 3$ ;; $f(3)$ exists ;; A two-sided limit exists only when both one-sided limits exist and equal it. The value $f(3)$ may be different or missing.
? M N The graph of $f$ is shown.[[limits f]]Which statement is true? ;; $\displaystyle\lim_{x \to -2} f(x) = 3$ and $f(-2) = 1$ ;; $\displaystyle\lim_{x \to -2} f(x) = 1$ and $f(-2) = 3$ ;; $\displaystyle\lim_{x \to -2} f(x) = f(-2) = 3$ ;; $\displaystyle\lim_{x \to -2} f(x)$ does not exist ;; The curve approaches height $3$ from both sides (open circle), and the filled dot shows $f(-2) = 1$.
? M N Let $f(x) = \begin{cases} x^2 + 1, & x < 2 \\ 9, & x = 2 \\ 3x - 1, & x > 2 \end{cases}$. What is $\displaystyle\lim_{x \to 2} f(x)$? ;; $5$ ;; $9$ ;; $7$ ;; The limit does not exist ;; From the left $2^2 + 1 = 5$; from the right $3(2) - 1 = 5$. They agree, so the limit is $5$. The value $f(2) = 9$ does not matter. %% 2**2+1 ~ 3*2-1
? M N Which notation describes "the values of $g(t)$ approach $-4$ as $t$ approaches $1$ through values greater than $1$"? ;; $\displaystyle\lim_{t \to 1^+} g(t) = -4$ ;; $\displaystyle\lim_{t \to 1^-} g(t) = -4$ ;; $\displaystyle\lim_{t \to -4} g(t) = 1^+$ ;; $\displaystyle\lim_{t \to 1} g(t) = -4^+$ ;; "Greater than $1$" means from the right, written $1^+$ under the limit sign.
? H N Let $f(x) = \begin{cases} ax + 3, & x < 1 \\ x^2 + a^2, & x > 1 \end{cases}$. For which values of $a$ does $\displaystyle\lim_{x \to 1} f(x)$ exist? ;; $a = -1$ and $a = 2$ ;; $a = 1$ and $a = -2$ ;; $a = 2$ only ;; No value of $a$, because $f(1)$ is undefined ;; Set the one-sided limits equal: $a + 3 = 1 + a^2$, so $a^2 - a - 2 = 0$ and $a = 2$ or $a = -1$. $f(1)$ does not need to exist. %% 2+3 ~ 1+4 ; -1+3 ~ 1+1
? H N Which limit does **not** exist? ;; $\displaystyle\lim_{x \to 0} \frac{|x|}{x}$ ;; $\displaystyle\lim_{x \to 0} |x|$ ;; $\displaystyle\lim_{x \to 0} \frac{x^2}{x}$ ;; $\displaystyle\lim_{x \to 0} \frac{x}{x}$ ;; $\frac{|x|}{x}$ is $-1$ for $x < 0$ and $1$ for $x > 0$, so the one-sided limits differ. The others are $0$, $0$ and $1$.
? M C Let $f(x) = \dfrac{2^x - 8}{x - 3}$. Which value is closest to $\displaystyle\lim_{x \to 3} f(x)$? ;; $5.545$ ;; $8.000$ ;; $0.693$ ;; $2.773$ ;; A table with $x = 2.999$ and $x = 3.001$ gives about $5.543$ and $5.547$, so the limit is about $5.545$. %% limit((2**x-8)/(x-3),x,3) ~ 5.5452
? M C Let $f(x) = \dfrac{\ln x}{x^2 - 1}$. What is $\displaystyle\lim_{x \to 1} f(x)$, to three decimal places? ;; $0.500$ ;; $0.000$ ;; $1.000$ ;; The limit does not exist ;; $f(0.999) \approx 0.501$ and $f(1.001) \approx 0.500$, so the limit is $0.500$, even though $f(1)$ is undefined. %% limit(log(x)/(x**2-1),x,1) ~ .5
? H C For $f(x) = \dfrac{\sin(3x)}{x}$, how close to $0$ must $x$ be so that $f(x)$ is within $0.01$ of its limit? Choose the largest listed distance that works. ;; $0.04$ ;; $0.10$ ;; $0.20$ ;; $0.05$ ;; The limit is $3$. $f(0.04) \approx 2.993$ is within $0.01$, but $f(0.05) \approx 2.989$ is not. %% sin(.12)/.04 ~ 2.9928 ; sin(.15)/.05 ~ 2.98876
! N Limit notation and one-sided limits
Let $f(x) = \begin{cases} x^2 - 1, & x < 2 \\ 4, & x = 2 \\ kx + 1, & x > 2 \end{cases}$ where $k$ is a constant.

**Part A** Write $\displaystyle\lim_{x \to 2^-} f(x)$ and find its value.

**Part B** Find the value of $k$ for which $\displaystyle\lim_{x \to 2} f(x)$ exists.

**Part C** For the value of $k$ in Part B, does $\displaystyle\lim_{x \to 2} f(x) = f(2)$? Explain what this tells you about limits and function values.
- A: 3
- B: Sets 2k + 1 = 3
- B: k = 1
- C: No, because the limit is 3 but f(2) = 4, and a limit does not depend on the value at the point
>
**A** $\displaystyle\lim_{x \to 2^-} f(x) = 2^2 - 1 = 3$.

**B** The right-hand limit is $2k + 1$. Set $2k + 1 = 3$, so $k = 1$.

**C** No. The limit is $3$ and $f(2) = 4$. A limit describes values near $x = 2$, not the value at $x = 2$.
%% 2*1+1 ~ 3
# 1.3 Estimating Limit Values from Graphs | more
? L N The graph of $f$ is shown.[[limits f]]What is $\displaystyle\lim_{x \to 1^+} f(x)$? ;; $2$ ;; $0$ ;; $1$ ;; The limit does not exist ;; Coming toward $x = 1$ from the right, the graph heads to the open circle at height $2$.
? L N The graph of $f$ is shown.[[limits f]]What is $\displaystyle\lim_{x \to 4} f(x)$? ;; $-1$ ;; $4$ ;; $0$ ;; The limit does not exist, because the graph has a corner ;; Both sides approach height $-1$. A corner does not stop a limit from existing.
? M N The graph of $f$ is shown.[[limits f]]For how many values of $c$ in $-4 < c < 6$ does $\displaystyle\lim_{x \to c} f(x)$ fail to exist? ;; $1$ ;; $0$ ;; $2$ ;; $3$ ;; Only at $c = 1$, where the left limit is $0$ and the right limit is $2$. At $c = -2$ both sides approach $3$.
? M N The graph of $g$ is shown, with asymptotes as dashed lines.[[asym g]]What is $\displaystyle\lim_{x \to 2^-} g(x)$? ;; $-\infty$ ;; $\infty$ ;; $1$ ;; $2$ ;; To the left of $x = 2$ the graph falls without bound.
? M N The graph of $h$ is shown, with asymptotes as dashed lines.[[asym2 h]]Which statement is true? ;; $\displaystyle\lim_{x \to 1} h(x) = \infty$ ;; $\displaystyle\lim_{x \to 1} h(x) = -1$ ;; $\displaystyle\lim_{x \to 1^-} h(x) = -\infty$ ;; $h(1) = -1$ ;; The graph rises without bound on both sides of $x = 1$, so we write $\lim_{x \to 1} h(x) = \infty$.
? M N The graph of $f$ is shown.[[limits f]]What is $\displaystyle\lim_{x \to 1^-} f(x) - f(-2)$? ;; $-1$ ;; $-3$ ;; $1$ ;; $3$ ;; The left-hand limit at $1$ is $0$, and the filled dot gives $f(-2) = 1$. So $0 - 1 = -1$. %% 0-1 ~ -1
? H N The graphs of $f$ and $g$ are shown.[[fg f and g]]What is $\displaystyle\lim_{x \to 2} f(x)$, and does $\displaystyle\lim_{x \to 2} g(x)$ exist? ;; $\displaystyle\lim_{x \to 2} f(x) = 0$; the limit of $g$ does not exist ;; $\displaystyle\lim_{x \to 2} f(x) = 0$; the limit of $g$ is $-1$ ;; $\displaystyle\lim_{x \to 2} f(x)$ does not exist; the limit of $g$ is $3$ ;; Neither limit exists ;; $f$ meets the $x$-axis at $x = 2$ from both sides. For $g$ the left side heads to $3$ and the right side to $-1$, so its limit does not exist.
? M C Graph $f(x) = \dfrac{x^3 - 2x - 4}{x - 2}$ in a window near $x = 2$. What does the graph suggest for $\displaystyle\lim_{x \to 2} f(x)$? ;; $10$ ;; $0$ ;; $2$ ;; The limit does not exist ;; The graph has a hole at height $10$. Check: $\frac{x^3 - 2x - 4}{x - 2} = x^2 + 2x + 2$ for $x \ne 2$, which approaches $10$. %% limit((x**3-2*x-4)/(x-2),x,2) ~ 10
? M C Use a graph of $f(x) = \dfrac{1 - \cos(2x)}{x^2}$ near $x = 0$. What is $\displaystyle\lim_{x \to 0} f(x)$? ;; $2$ ;; $0$ ;; $1$ ;; $4$ ;; In radian mode the graph approaches height $2$ from both sides of $x = 0$. %% limit((1-cos(2*x))/x**2,x,0) ~ 2
? H C In a standard window the graph of $f(x) = x + \dfrac{0.01}{x - 1}$ looks like the line $y = x$ near $x = 1$. What is $\displaystyle\lim_{x \to 1^+} f(x)$? ;; $\infty$ ;; $1$ ;; $1.01$ ;; $0$ ;; A calculator window can hide behavior. As $x \to 1^+$, $\frac{0.01}{x - 1} \to \infty$, so $f$ is unbounded. Zoom in close to $x = 1$ to see it.
! N Reading limits from a graph
The graph of $f$ on $-4 \le x \le 6$ is shown.

![Graph of f](/course-img/ap-calc/u1-limits.svg)

**Part A** Find $\displaystyle\lim_{x \to -2} f(x)$ and $f(-2)$.

**Part B** Does $\displaystyle\lim_{x \to 1} f(x)$ exist? Justify your answer with one-sided limits.

**Part C** Find $\displaystyle\lim_{x \to 4} \left(3f(x) + x\right)$.
- A: The limit is 3
- A: f(-2) = 1
- B: No, because the left-hand limit is 0 and the right-hand limit is 2
- C: 1
>
**A** The limit is $3$ (open circle) and $f(-2) = 1$ (filled dot).

**B** No. $\displaystyle\lim_{x \to 1^-} f(x) = 0$ and $\displaystyle\lim_{x \to 1^+} f(x) = 2$, which are not equal.

**C** $3(-1) + 4 = 1$.
%% 3*(-1)+4 ~ 1
# 1.4 Estimating Limit Values from Tables | more
? L N Selected values of $f$ are given.¶¶| $x$ | $2.9$ | $2.99$ | $3.01$ | $3.1$ |¶|---|---|---|---|---|¶| $f(x)$ | $5.61$ | $5.96$ | $6.04$ | $6.41$ |¶¶Which is the best estimate of $\displaystyle\lim_{x \to 3} f(x)$? ;; $6$ ;; $3$ ;; $5.96$ ;; The limit does not exist ;; From both sides the values approach $6$.
? M N Selected values of $g$ are given.¶¶| $x$ | $0.9$ | $0.99$ | $1.01$ | $1.1$ |¶|---|---|---|---|---|¶| $g(x)$ | $3.8$ | $3.98$ | $-1.02$ | $-1.2$ |¶¶What do the values suggest? ;; $\displaystyle\lim_{x \to 1} g(x)$ does not exist ;; $\displaystyle\lim_{x \to 1} g(x) = 4$ ;; $\displaystyle\lim_{x \to 1} g(x) = -1$ ;; $\displaystyle\lim_{x \to 1} g(x) = 1.5$ ;; The left side approaches $4$ and the right side approaches $-1$, so the two-sided limit does not exist. We never average the two sides.
? M N Selected values of $h$ are given.¶¶| $x$ | $4.9$ | $4.99$ | $4.999$ | $5$ | $5.001$ | $5.01$ | $5.1$ |¶|---|---|---|---|---|---|---|---|¶| $h(x)$ | $1.9$ | $1.99$ | $1.999$ | $7$ | $2.001$ | $2.01$ | $2.1$ |¶¶Which is the best estimate of $\displaystyle\lim_{x \to 5} h(x)$? ;; $2$ ;; $7$ ;; $5$ ;; The limit does not exist ;; The values near $5$ approach $2$ from both sides. The value $h(5) = 7$ does not affect the limit.
? M N Selected values of $f$ are given.¶¶| $x$ | $1.9$ | $1.99$ | $1.999$ | $2.001$ | $2.01$ | $2.1$ |¶|---|---|---|---|---|---|---|¶| $f(x)$ | $-10$ | $-100$ | $-1000$ | $1000$ | $100$ | $10$ |¶¶Which statement do the values support? ;; $\displaystyle\lim_{x \to 2^+} f(x) = \infty$ ;; $\displaystyle\lim_{x \to 2} f(x) = \infty$ ;; $\displaystyle\lim_{x \to 2} f(x) = 0$ ;; $\displaystyle\lim_{x \to 2^-} f(x) = \infty$ ;; The values grow without bound from the right and fall without bound from the left, so only the right-hand statement holds.
? H N A student makes a table for $f(x) = \sin\left(\dfrac{\pi}{x}\right)$ with $x = 0.1, 0.01, 0.001$ and gets $0$ every time. The student says $\displaystyle\lim_{x \to 0^+} f(x) = 0$. What is wrong? ;; The chosen $x$-values hide the fact that $f$ keeps swinging between $-1$ and $1$ ;; Nothing is wrong ;; The limit is $1$, not $0$ ;; A table can never be used for a limit ;; At $x = \frac{1}{n}$ the value is $\sin(n\pi) = 0$, but at $x = \frac{2}{5}, \frac{2}{9}, \ldots$ it is $1$. The function oscillates, so the limit does not exist. %% sin(pi*Rational(5,2)) ~ 1 ; sin(pi*10) ~ 0
? M N Which table of $x$-values is best for estimating $\displaystyle\lim_{x \to 4} f(x)$? ;; $3.9,\ 3.99,\ 3.999,\ 4.001,\ 4.01,\ 4.1$ ;; $4.1,\ 4.01,\ 4.001,\ 4.0001$ ;; $1,\ 2,\ 3,\ 4,\ 5,\ 6$ ;; $3,\ 3.5,\ 4,\ 4.5,\ 5$ ;; Use values that get closer to $4$ from **both** sides.
? H N The function $f$ is increasing for all $x$, and selected values are given.¶¶| $x$ | $1.9$ | $1.99$ | $2.01$ | $2.1$ |¶|---|---|---|---|---|¶| $f(x)$ | $4.7$ | $4.97$ | $5.03$ | $5.3$ |¶¶If $\displaystyle\lim_{x \to 2} f(x) = L$, which must be true? ;; $4.97 \le L \le 5.03$ ;; $L = 5$ exactly ;; $L = 4.97$ ;; $L > 5.03$ ;; Because $f$ is increasing, all values close to $x = 2$ lie between $4.97$ and $5.03$, so $L$ does too. A table suggests $5$ but cannot prove it.
? M C Use a table to estimate $\displaystyle\lim_{x \to 0} \frac{e^{3x} - 1}{x}$. ;; $3$ ;; $1$ ;; $0$ ;; $e^3$ ;; At $x = \pm 0.001$ the values are about $2.996$ and $3.005$, so the limit is $3$. %% limit((exp(3*x)-1)/x,x,0) ~ 3
? M C Use a table to estimate $\displaystyle\lim_{x \to 0} \frac{\tan(2x)}{\sin(5x)}$, to three decimal places. ;; $0.400$ ;; $2.500$ ;; $1.000$ ;; $0.200$ ;; In radian mode, $x = 0.001$ gives about $0.400$ from both sides. %% limit(tan(2*x)/sin(5*x),x,0) ~ .4
? H C Use a table to estimate $\displaystyle\lim_{x \to 0} (1 + 2x)^{1/x}$, to three decimal places. ;; $7.389$ ;; $1.000$ ;; $2.718$ ;; $5.437$ ;; With $x = \pm 0.0001$ the values are about $7.388$ and $7.391$, so the limit is about $7.389$, which is $e^2$. %% exp(2) ~ 7.38906 ; (1+.0002)**10000 ~ 7.38758
! C Limits from a table
Let $f(x) = \dfrac{\sqrt{x + 7} - 3}{x - 2}$ for $x \ne 2$.

**Part A** Find $f(1.9)$, $f(1.99)$, $f(2.01)$ and $f(2.1)$, each to four decimal places.

**Part B** Use your table to estimate $\displaystyle\lim_{x \to 2} f(x)$ to three decimal places.

**Part C** Suppose $f(2)$ is now defined to be $5$. Does your answer to Part B change? Explain.
- A: 0.1671 and 0.1667 for the values on the left
- A: 0.1666 and 0.1662 for the values on the right
- B: About 0.167 (or 1/6)
- C: No, because a limit depends on values near x = 2, not on f(2)
>
**A** $f(1.9) \approx 0.1671$, $f(1.99) \approx 0.1667$, $f(2.01) \approx 0.1666$, $f(2.1) \approx 0.1662$.

**B** About $0.167$. (The exact value is $\frac{1}{6}$.)

**C** No. The limit only uses values of $x$ close to $2$ but not equal to $2$.
%% (sqrt(8.9)-3)/(-.1) ~ .16713 ; (sqrt(8.99)-3)/(-.01) ~ .16671 ; (sqrt(9.01)-3)/.01 ~ .16662 ; (sqrt(9.1)-3)/.1 ~ .16621
# 1.5 Determining Limits Using Algebraic Properties of Limits | more
? M N The graphs of $f$ and $g$ are shown.[[fg f and g]]What is $\displaystyle\lim_{x \to 4} \left[f(x) + 3g(x)\right]$? ;; $5$ ;; $3$ ;; $7$ ;; $9$ ;; $f(x) \to 2$ and $g(x) \to 1$ as $x \to 4$, so the limit is $2 + 3(1) = 5$. %% 2+3 ~ 5
? H N The graphs of $f$ and $g$ are shown.[[fg f and g]]What is $\displaystyle\lim_{x \to 2} f(x)g(x)$? ;; $0$ ;; $-1$ ;; $3$ ;; The limit does not exist ;; Check each side: $0 \cdot 3 = 0$ from the left and $0 \cdot (-1) = 0$ from the right. Both are $0$, so the limit exists even though $g$ has no limit at $2$.
? M N The graphs of $f$ and $g$ are shown.[[fg f and g]]What is $\displaystyle\lim_{x \to 2^-} \frac{f(x) + 6}{g(x)}$? ;; $2$ ;; $-6$ ;; $6$ ;; $\dfrac{1}{2}$ ;; From the left, $f(x) \to 0$ and $g(x) \to 3$, so the limit is $\frac{0 + 6}{3} = 2$. %% 6/3 ~ 2
? M N If $\displaystyle\lim_{x \to 1} f(x) = 4$ and $\displaystyle\lim_{x \to 1} g(x) = -2$, what is $\displaystyle\lim_{x \to 1} \frac{\sqrt{f(x)}}{g(x) + 3x}$? ;; $2$ ;; $4$ ;; $-1$ ;; $\dfrac{2}{5}$ ;; $\frac{\sqrt{4}}{-2 + 3(1)} = \frac{2}{1} = 2$. %% sqrt(4)/(-2+3) ~ 2
? M N Let $f$ be continuous with $f(3) = 5$, and let $\displaystyle\lim_{x \to 0} g(x) = 3$. What is $\displaystyle\lim_{x \to 0} f(g(x))$? ;; $5$ ;; $3$ ;; $f(0)$ ;; $15$ ;; Since $f$ is continuous at $3$, we can move the limit inside: $f\left(\lim_{x \to 0} g(x)\right) = f(3) = 5$.
? H N If $\displaystyle\lim_{x \to 2} \frac{f(x)}{x - 2} = 6$, what is $\displaystyle\lim_{x \to 2} f(x)$? ;; $0$ ;; $6$ ;; $12$ ;; It cannot be found ;; Write $f(x) = \frac{f(x)}{x - 2} \cdot (x - 2)$. The limit is $6 \cdot 0 = 0$.
? H N $\displaystyle\lim_{x \to 0} f(x)$ and $\displaystyle\lim_{x \to 0} g(x)$ both fail to exist. Which statement about $\displaystyle\lim_{x \to 0} [f(x) + g(x)]$ is true? ;; It may or may not exist ;; It never exists ;; It always exists ;; It must equal $0$ ;; With $f(x) = \frac{1}{x}$ and $g(x) = -\frac{1}{x}$ the sum has limit $0$. With $f = g = \frac{1}{x}$ it has none.
? M C Let $f(x) = 3\cos x + \ln(x + 2)$. What is $\displaystyle\lim_{x \to 1.5} f(x)$, to three decimal places? ;; $1.465$ ;; $4.252$ ;; $1.253$ ;; $0.618$ ;; $f$ is continuous at $1.5$, so substitute in radian mode: $3\cos(1.5) + \ln(3.5) \approx 1.465$. %% 3*cos(1.5)+log(3.5) ~ 1.46498
? M C If $\displaystyle\lim_{x \to 2} f(x) = 1.7$, what is $\displaystyle\lim_{x \to 2} \left[x^{f(x)} - e^{f(x)}\right]$, to three decimal places? ;; $-2.225$ ;; $2.225$ ;; $8.723$ ;; $-1.700$ ;; $2^{1.7} - e^{1.7} \approx 3.249 - 5.474 = -2.225$. %% 2**1.7-exp(1.7) ~ -2.22494
! N Limit laws with graphs
The graphs of $f$ and $g$ are shown.

![Graphs of f and g](/course-img/ap-calc/u1-fg.svg)

**Part A** Find $\displaystyle\lim_{x \to 0} \left[2f(x) - g(x)\right]$.

**Part B** Explain why $\displaystyle\lim_{x \to 2} \left[f(x) + g(x)\right]$ does not exist.

**Part C** Find $\displaystyle\lim_{x \to 4} \frac{x\,g(x)}{f(x)}$.
- A: 3
- B: Finds the one-sided limits 3 and -1 of the sum
- B: States that they are not equal, so the limit does not exist
- C: 2
>
**A** $f(x) \to 2$ and $g(x) \to 1$, so $2(2) - 1 = 3$.

**B** From the left the sum approaches $0 + 3 = 3$. From the right it approaches $0 + (-1) = -1$. These are different, so the limit does not exist.

**C** $\dfrac{4 \cdot 1}{2} = 2$.
%% 2*2-1 ~ 3 ; 4/2 ~ 2
# 1.6 Determining Limits Using Algebraic Manipulation | more
? L N $\displaystyle\lim_{x \to 5} \frac{x^2 - 3x - 10}{x - 5} =$ ;; $7$ ;; $0$ ;; $3$ ;; The limit does not exist ;; $\frac{(x - 5)(x + 2)}{x - 5} = x + 2 \to 7$. %% limit((x**2-3*x-10)/(x-5),x,5) ~ 7
? M N $\displaystyle\lim_{x \to 4} \frac{\sqrt{x} - 2}{x - 4} =$ ;; $\dfrac{1}{4}$ ;; $\dfrac{1}{2}$ ;; $4$ ;; $0$ ;; Factor $x - 4 = (\sqrt{x} - 2)(\sqrt{x} + 2)$. Then $\frac{1}{\sqrt{x} + 2} \to \frac{1}{4}$. %% limit((sqrt(x)-2)/(x-4),x,4) ~ 1/4
? M N $\displaystyle\lim_{h \to 0} \frac{(2 + h)^3 - 8}{h} =$ ;; $12$ ;; $8$ ;; $6$ ;; $0$ ;; Expand: $\frac{12h + 6h^2 + h^3}{h} = 12 + 6h + h^2 \to 12$. %% limit(((2+t)**3-8)/t,t,0) ~ 12
? M N $\displaystyle\lim_{x \to 3} \frac{\frac{1}{x} - \frac{1}{3}}{x - 3} =$ ;; $-\dfrac{1}{9}$ ;; $\dfrac{1}{9}$ ;; $-\dfrac{1}{3}$ ;; $0$ ;; $\frac{1}{x} - \frac{1}{3} = \frac{3 - x}{3x}$, so the quotient is $\frac{-1}{3x} \to -\frac{1}{9}$. %% limit((1/x-R(1,3))/(x-3),x,3) ~ -R(1,9)
? M N $\displaystyle\lim_{x \to 0} \frac{\sin(4x)}{3x} =$ ;; $\dfrac{4}{3}$ ;; $\dfrac{3}{4}$ ;; $1$ ;; $0$ ;; $\frac{\sin(4x)}{3x} = \frac{4}{3} \cdot \frac{\sin(4x)}{4x} \to \frac{4}{3}$. %% limit(sin(4*x)/(3*x),x,0) ~ R(4,3)
? H N $\displaystyle\lim_{x \to 1} \frac{x^3 - 1}{x^2 - 1} =$ ;; $\dfrac{3}{2}$ ;; $1$ ;; $0$ ;; $3$ ;; $\frac{(x - 1)(x^2 + x + 1)}{(x - 1)(x + 1)} = \frac{x^2 + x + 1}{x + 1} \to \frac{3}{2}$. %% limit((x**3-1)/(x**2-1),x,1) ~ R(3,2)
? H N If $\displaystyle\lim_{x \to 2} \frac{x^2 + ax - 6}{x - 2}$ exists, what are $a$ and the limit? ;; $a = 1$ and the limit is $5$ ;; $a = 1$ and the limit is $0$ ;; $a = -1$ and the limit is $5$ ;; $a = 5$ and the limit is $1$ ;; The top must be $0$ at $x = 2$: $4 + 2a - 6 = 0$, so $a = 1$. Then $\frac{(x - 2)(x + 3)}{x - 2} \to 5$. %% limit((x**2+x-6)/(x-2),x,2) ~ 5
? M C Use your calculator to check your algebra: $\displaystyle\lim_{x \to 0} \frac{\sqrt{9 + 2x} - 3}{x}$, to three decimal places, is ;; $0.333$ ;; $0.167$ ;; $0.667$ ;; $6.000$ ;; Rationalizing gives $\frac{2}{\sqrt{9 + 2x} + 3} \to \frac{2}{6} \approx 0.333$. A table near $0$ agrees. %% limit((sqrt(9+2*x)-3)/x,x,0) ~ R(1,3)
? M C Let $f(x) = \dfrac{x^2 - 2.56}{x - 1.6}$. What is $\displaystyle\lim_{x \to 1.6} f(x)$? ;; $3.2$ ;; $1.6$ ;; $2.56$ ;; $0$ ;; $x^2 - 2.56 = (x - 1.6)(x + 1.6)$, so the limit is $1.6 + 1.6 = 3.2$. %% 1.6+1.6 ~ 3.2
! N Removing 0/0
**Part A** Find $\displaystyle\lim_{x \to -3} \frac{x^2 + 5x + 6}{x^2 - 9}$. Show your work.

**Part B** Find $\displaystyle\lim_{x \to 0} \frac{\sqrt{x + 16} - 4}{x}$. Show your work.

**Part C** A student says "I got $\frac{0}{0}$ in Part A, so the limit does not exist." Explain the mistake.
- A: Factors and cancels to get (x + 2)/(x - 3)
- A: 1/6
- B: Multiplies by the conjugate and gets 1/8
- C: Explains that 0/0 is indeterminate, so more work is needed and the limit may still exist
>
**A** $\dfrac{(x + 3)(x + 2)}{(x + 3)(x - 3)} = \dfrac{x + 2}{x - 3} \to \dfrac{-1}{-6} = \dfrac{1}{6}$.

**B** $\dfrac{(x + 16) - 16}{x\left(\sqrt{x + 16} + 4\right)} = \dfrac{1}{\sqrt{x + 16} + 4} \to \dfrac{1}{8}$.

**C** $\frac{0}{0}$ is an indeterminate form. It means we must rewrite the expression first. Here the limit exists and is $\frac{1}{6}$.
%% (-3+2)/(-3-3) ~ R(1,6) ; limit((sqrt(x+16)-4)/x,x,0) ~ R(1,8)
# 1.7 Selecting Procedures for Determining Limits | more
? L N Which method finds $\displaystyle\lim_{x \to 2} \frac{x^2 + 1}{x + 3}$ most directly? ;; Direct substitution ;; Multiplying by the conjugate ;; The Squeeze Theorem ;; Factoring and canceling ;; The function is continuous at $x = 2$ (the bottom is $5$), so substitute to get $1$.
? M N Which first step is best for $\displaystyle\lim_{x \to 7} \frac{\sqrt{x + 2} - 3}{x - 7}$? ;; Multiply the top and bottom by $\sqrt{x + 2} + 3$ ;; Factor $x - 7$ ;; Divide every term by $x$ ;; Conclude that the limit does not exist ;; Substitution gives $\frac{0}{0}$ with a square root, so use the conjugate. The limit is $\frac{1}{6}$. %% limit((sqrt(x+2)-3)/(x-7),x,7) ~ R(1,6)
? M N Direct substitution in $\displaystyle\lim_{x \to 3} \frac{x + 1}{(x - 3)^2}$ gives $\frac{4}{0}$. What can you conclude? ;; The function is unbounded near $x = 3$; here the limit is $\infty$ ;; The limit is $0$ ;; The limit is $4$ ;; Factor and cancel to find a finite limit ;; A nonzero number over $0$ means the function is unbounded. The top is near $4$ and $(x - 3)^2 > 0$, so the values go to $\infty$.
? M N Which limit gives the indeterminate form $\frac{0}{0}$ by substitution? ;; $\displaystyle\lim_{x \to 2} \frac{x^2 - 4}{x^2 - x - 2}$ ;; $\displaystyle\lim_{x \to 2} \frac{x^2 - 4}{x + 2}$ ;; $\displaystyle\lim_{x \to 2} \frac{x^2 + 4}{x - 2}$ ;; $\displaystyle\lim_{x \to 2} \frac{x + 2}{x^2 + 4}$ ;; At $x = 2$ the top is $0$ and the bottom is $4 - 2 - 2 = 0$.
? H N $\displaystyle\lim_{x \to 1} \frac{|x - 1|}{x^2 - 1}$ ;; does not exist, because the one-sided limits are $-\frac{1}{2}$ and $\frac{1}{2}$ ;; is $\frac{1}{2}$ ;; is $-\frac{1}{2}$ ;; is $0$ ;; For $x > 1$ it is $\frac{1}{x + 1} \to \frac{1}{2}$. For $x < 1$ it is $\frac{-1}{x + 1} \to -\frac{1}{2}$.
? M N $\displaystyle\lim_{x \to 0} \frac{x}{\tan x} =$ ;; $1$ ;; $0$ ;; $\infty$ ;; $-1$ ;; $\frac{x}{\tan x} = \frac{x}{\sin x} \cdot \cos x \to 1 \cdot 1 = 1$. %% limit(x/tan(x),x,0) ~ 1
? H N $\displaystyle\lim_{h \to 0} \frac{\sin\left(\frac{\pi}{2} + h\right) - 1}{h} =$ ;; $0$ ;; $1$ ;; $-1$ ;; The limit does not exist ;; $\sin\left(\frac{\pi}{2} + h\right) = \cos h$, and $\lim_{h \to 0} \frac{\cos h - 1}{h} = 0$. %% limit((cos(t)-1)/t,t,0) ~ 0
? M C No algebra rule applies easily to $\displaystyle\lim_{x \to 0} \frac{x - \sin x}{x^3}$. Use a table or graph. The limit is closest to ;; $0.167$ ;; $0.333$ ;; $0.000$ ;; $1.000$ ;; At $x = \pm 0.1$ the value is about $0.1666$. (Very tiny $x$-values can give rounding errors, so do not go too small.) %% limit((x-sin(x))/x**3,x,0) ~ R(1,6)
? H C Let $f(x) = \dfrac{\ln(1 + x) - x}{x^2}$. Use a table with $x = \pm 0.01$ to choose the best value for $\displaystyle\lim_{x \to 0} f(x)$. ;; $-0.500$ ;; $0.500$ ;; $0.000$ ;; $-1.000$ ;; $f(0.01) \approx -0.497$ and $f(-0.01) \approx -0.503$, so the limit is $-0.5$. %% limit((log(1+x)-x)/x**2,x,0) ~ -.5
! N Choosing a method
For each limit, name the method you use and find the value.

**Part A** $\displaystyle\lim_{x \to 4} \frac{x^2 - 2x - 8}{x - 4}$

**Part B** $\displaystyle\lim_{x \to 0} \frac{\sin(6x)}{\sin(2x)}$

**Part C** $\displaystyle\lim_{x \to 2^+} \frac{x - 5}{x - 2}$
- A: Factors and cancels to get 6
- B: Uses sin(u)/u approaching 1 (or an identity)
- B: 3
- C: Negative infinity, because the top is near -3 and the bottom is a small positive number
>
**A** Factor: $\dfrac{(x - 4)(x + 2)}{x - 4} = x + 2 \to 6$.

**B** Special sine limit: $\dfrac{\sin 6x}{6x} \cdot \dfrac{2x}{\sin 2x} \cdot \dfrac{6x}{2x} \to 1 \cdot 1 \cdot 3 = 3$.

**C** Check the signs: the top is near $-3$ and the bottom is small and positive, so the limit is $-\infty$.
%% limit((x**2-2*x-8)/(x-4),x,4) ~ 6 ; limit(sin(6*x)/sin(2*x),x,0) ~ 3
# 1.8 Determining Limits Using the Squeeze Theorem | more
? L N In the graph, $g(x) \le f(x) \le h(x)$ near $x = 0$.[[squeeze f, g and h]]What is $\displaystyle\lim_{x \to 0} f(x)$? ;; $2$ ;; $0$ ;; It cannot be found, because $f$ oscillates ;; The limit does not exist, because $f(0)$ is undefined ;; $g$ and $h$ both approach $2$ as $x \to 0$, so $f$ is squeezed to $2$.
? M N If $4x - 4 \le f(x) \le x^2$ for all $x$, what is $\displaystyle\lim_{x \to 2} f(x)$? ;; $4$ ;; $2$ ;; $0$ ;; It cannot be found ;; At $x = 2$: $4(2) - 4 = 4$ and $2^2 = 4$. Both bounds approach $4$. %% 4*2-4 ~ 2**2
? M N If $4x - 4 \le f(x) \le x^2$ for all $x$, what does the Squeeze Theorem say about $\displaystyle\lim_{x \to 3} f(x)$? ;; Nothing, because the bounds approach $8$ and $9$ ;; The limit is $8.5$ ;; The limit is $9$ ;; The limit does not exist ;; The two bounds must have the **same** limit. Here they are $8$ and $9$, so the theorem does not apply. The limit may still exist.
? M N Which inequality proves that $\displaystyle\lim_{x \to 0} x^4 \cos\left(\frac{2}{x}\right) = 0$? ;; $-x^4 \le x^4\cos\left(\frac{2}{x}\right) \le x^4$ ;; $-1 \le x^4\cos\left(\frac{2}{x}\right) \le 1$ ;; $0 \le x^4\cos\left(\frac{2}{x}\right) \le x^4$ ;; $-x \le x^4\cos\left(\frac{2}{x}\right) \le 0$ ;; Multiply $-1 \le \cos\left(\frac{2}{x}\right) \le 1$ by $x^4 \ge 0$. Both ends approach $0$. The bounds $-1$ and $1$ are true but do not meet.
? H N A student writes $-x \le x\sin\left(\frac{1}{x}\right) \le x$ to find $\displaystyle\lim_{x \to 0} x\sin\left(\frac{1}{x}\right)$. What should be changed? ;; Use $-|x|$ and $|x|$, because the inequality is false for $x < 0$ ;; Nothing; it is true for all $x \ne 0$ ;; Use $-1$ and $1$ as the bounds ;; Use $-x^2$ and $x^2$ as the bounds ;; For negative $x$, $-x > x$, so the order is wrong. With $\pm|x|$ it holds on both sides, and both bounds approach $0$.
? H N If $|f(x) - 3| \le 5(x - 1)^2$ for all $x$, what is $\displaystyle\lim_{x \to 1} f(x)$? ;; $3$ ;; $5$ ;; $1$ ;; $0$ ;; This says $3 - 5(x - 1)^2 \le f(x) \le 3 + 5(x - 1)^2$. Both ends approach $3$.
? M N If $\cos x \le \dfrac{\sin x}{x} \le 1$ for $x$ near $0$, $x \ne 0$, which limit does this prove? ;; $\displaystyle\lim_{x \to 0} \frac{\sin x}{x} = 1$ ;; $\displaystyle\lim_{x \to 0} \frac{\sin x}{x} = 0$ ;; $\displaystyle\lim_{x \to 0} \frac{\cos x}{x} = 1$ ;; $\displaystyle\lim_{x \to 1} \frac{\sin x}{x} = 1$ ;; As $x \to 0$, $\cos x \to 1$ and the upper bound is $1$, so the middle approaches $1$.
? M C Suppose $2 - e^{x^2} \le f(x) \le \cos x$ near $x = 0$. What is $\displaystyle\lim_{x \to 0} f(x)$? ;; $1$ ;; $0$ ;; $2$ ;; It cannot be found ;; $2 - e^0 = 1$ and $\cos 0 = 1$. A graph of both bounds shows them meeting at height $1$. %% 2-exp(0) ~ cos(0)
? H C The graphs of $y = \ln x$ and $y = x - 1$ meet at exactly one point, and $\ln x \le f(x) \le x - 1$ for $x > 0$. At which $x$-value does the Squeeze Theorem give a limit for $f$, and what is it? ;; $x = 1$; the limit is $0$ ;; $x = 0$; the limit is $-1$ ;; $x = 1$; the limit is $1$ ;; $x = e$; the limit is $1$ ;; Graph both: they touch at $(1, 0)$, where both approach $0$. %% log(1) ~ 0
! N Using the Squeeze Theorem
Let $f(x) = x^2 \sin\left(\dfrac{1}{x}\right) + 5$ for $x \ne 0$.

**Part A** Write an inequality of the form $L(x) \le f(x) \le U(x)$ that is true for all $x \ne 0$.

**Part B** Find $\displaystyle\lim_{x \to 0} f(x)$. Name the theorem you use and show that its conditions hold.

**Part C** Explain why $\displaystyle\lim_{x \to 0} x^2 \cdot \lim_{x \to 0} \sin\left(\frac{1}{x}\right)$ is not a correct way to find this limit.
- A: 5 - x^2 <= f(x) <= 5 + x^2
- B: Shows that both bounds approach 5
- B: Limit is 5 by the Squeeze Theorem
- C: The product law needs both limits to exist, and the limit of sin(1/x) at 0 does not exist
>
**A** Since $-1 \le \sin\left(\frac{1}{x}\right) \le 1$ and $x^2 \ge 0$: $5 - x^2 \le f(x) \le 5 + x^2$.

**B** $\displaystyle\lim_{x \to 0} (5 - x^2) = 5$ and $\displaystyle\lim_{x \to 0} (5 + x^2) = 5$. By the Squeeze Theorem, $\displaystyle\lim_{x \to 0} f(x) = 5$.

**C** The product law works only when both limits exist. $\sin\left(\frac{1}{x}\right)$ oscillates and has no limit at $0$.
# 1.9 Connecting Multiple Representations of Limits | more
? M N The graph of $f$ is shown.[[limits f]]Which table could be for the same function $f$? ;; $f(0.99) = 0.01$ and $f(1.01) = 1.99$ ;; $f(0.99) = 1.99$ and $f(1.01) = 0.01$ ;; $f(0.99) = 0.01$ and $f(1.01) = 0.01$ ;; $f(0.99) = 1.99$ and $f(1.01) = 1.99$ ;; To the left of $x = 1$ the line is $y = 1 - x$, so $f(0.99) = 0.01$. To the right it is $y = 3 - x$, so $f(1.01) = 1.99$. %% 1-.99 ~ .01 ; 3-1.01 ~ 1.99
? M N Which function has the graph shown?[[asym g]] ;; $g(x) = \dfrac{x - 1}{x - 2}$ ;; $g(x) = \dfrac{x + 1}{x - 2}$ ;; $g(x) = \dfrac{x - 2}{x - 1}$ ;; $g(x) = \dfrac{1}{x - 2}$ ;; The vertical asymptote is $x = 2$, the horizontal asymptote is $y = 1$ and the zero is $x = 1$. %% (x-1)/(x-2) ~ 1+1/(x-2)
? M N Which function has the graph shown?[[asym2 h]] ;; $h(x) = \dfrac{1}{(x - 1)^2} - 1$ ;; $h(x) = \dfrac{1}{x - 1} - 1$ ;; $h(x) = -\dfrac{1}{(x - 1)^2} - 1$ ;; $h(x) = \dfrac{1}{(x + 1)^2} - 1$ ;; Both sides rise to $\infty$ at $x = 1$, so the factor $(x - 1)$ is squared with a positive top. The graph levels off at $y = -1$.
? M N A function is defined by $f(x) = \dfrac{x^2 - 4}{x - 2}$ for $x \ne 2$, and $f(2) = 1$. Which describes its graph near $x = 2$? ;; An open circle at $(2, 4)$ and a filled dot at $(2, 1)$ ;; A vertical asymptote at $x = 2$ ;; An open circle at $(2, 1)$ and a filled dot at $(2, 4)$ ;; A line with no break ;; $f(x) = x + 2$ for $x \ne 2$, so the limit is $4$ (open circle), but $f(2) = 1$ (filled dot).
? M N Which statement matches this table?¶¶| $x$ | $10$ | $100$ | $1000$ | $10000$ |¶|---|---|---|---|---|¶| $f(x)$ | $2.7$ | $2.97$ | $2.997$ | $2.9997$ | ;; $\displaystyle\lim_{x \to \infty} f(x) = 3$ ;; $\displaystyle\lim_{x \to 3} f(x) = \infty$ ;; $\displaystyle\lim_{x \to 0} f(x) = 3$ ;; $\displaystyle\lim_{x \to \infty} f(x) = \infty$ ;; As $x$ grows without bound, the outputs approach $3$.
? H N For a function $f$: $\displaystyle\lim_{x \to 1} f(x) = 2$, $f(1) = 5$ and $\displaystyle\lim_{x \to 4^+} f(x) = -\infty$. Which feature must the graph of $f$ have? ;; An open circle at $(1, 2)$ and a vertical asymptote at $x = 4$ ;; An open circle at $(1, 5)$ and a vertical asymptote at $x = 4$ ;; A jump at $x = 1$ and a horizontal asymptote at $y = 4$ ;; A filled dot at $(1, 2)$ and a hole at $x = 4$ ;; The curve heads to $(1, 2)$ but the point is at $(1, 5)$. An infinite one-sided limit gives a vertical asymptote.
? H N In words: "The cost per person approaches $12$ dollars as the number of people, $n$, grows without bound." Which limit says this, if $C(n)$ is the **total** cost? ;; $\displaystyle\lim_{n \to \infty} \frac{C(n)}{n} = 12$ ;; $\displaystyle\lim_{n \to \infty} C(n) = 12$ ;; $\displaystyle\lim_{n \to 12} \frac{C(n)}{n} = \infty$ ;; $\displaystyle\lim_{n \to \infty} \frac{n}{C(n)} = 12$ ;; Cost per person is the total cost divided by the number of people.
? M C The function $f(x) = \dfrac{x^2 - 9}{x^3 - 27}$ is undefined at $x = 3$. Using a graph and a table, $\displaystyle\lim_{x \to 3} f(x)$ to three decimal places is ;; $0.222$ ;; $0.333$ ;; $0.111$ ;; $0.000$ ;; Near $x = 3$ the values approach $0.222$. Algebra agrees: $\frac{x + 3}{x^2 + 3x + 9} \to \frac{6}{27} = \frac{2}{9}$. %% limit((x**2-9)/(x**3-27),x,3) ~ R(2,9)
? M C Let $f(x) = \dfrac{5}{1 + e^{1/x}}$. Which pair of one-sided limits is suggested by a table near $x = 0$? ;; $\displaystyle\lim_{x \to 0^-} f(x) = 5$ and $\displaystyle\lim_{x \to 0^+} f(x) = 0$ ;; $\displaystyle\lim_{x \to 0^-} f(x) = 0$ and $\displaystyle\lim_{x \to 0^+} f(x) = 5$ ;; Both limits are $2.5$ ;; Both limits are $5$ ;; $f(-0.01) \approx 5$ and $f(0.01) \approx 0$, because $e^{1/x}$ goes to $0$ from the left and to $\infty$ from the right. %% 5/(1+exp(-100)) ~ 5 ; 5/(1+exp(100)) ~ 0
? H C A graph, a table and algebra are used for $f(x) = \dfrac{\sin x}{x}$ in **degree** mode by mistake. To which value does the table point as $x \to 0$? ;; $0.017$ ;; $1.000$ ;; $0.000$ ;; $57.296$ ;; In degrees, $\frac{\sin x^\circ}{x} \to \frac{\pi}{180} \approx 0.017$. The correct limit in calculus uses radians and is $1$. %% pi/180 ~ .0174533
! N One function, three representations
Let $f(x) = \dfrac{x^2 - x - 2}{x - 2}$ for $x \ne 2$.

**Part A** Use algebra to find $\displaystyle\lim_{x \to 2} f(x)$.

**Part B** Describe the graph of $f$, including what happens at $x = 2$.

**Part C** Without a calculator, write the values of $f(1.99)$ and $f(2.01)$ and explain how they support Part A.
- A: 3
- B: The line y = x + 1
- B: With a hole (open circle) at (2, 3)
- C: 2.99 and 3.01, which are close to 3 on both sides
>
**A** $\dfrac{(x - 2)(x + 1)}{x - 2} = x + 1 \to 3$.

**B** The graph is the line $y = x + 1$ with an open circle at $(2, 3)$.

**C** $f(1.99) = 2.99$ and $f(2.01) = 3.01$. Both sides are close to $3$.
# 1.10 Exploring Types of Discontinuities | more
? L N The graph of $f$ is shown.[[types f]]What type of discontinuity does $f$ have at $x = 0$? ;; Jump ;; Removable ;; Infinite ;; $f$ is continuous at $x = 0$ ;; The left side heads to $2$ and the right side to $-1$. Both are finite but different, so it is a jump.
? L N The graph of $f$ is shown.[[types f]]At which $x$-value does $f$ have a removable discontinuity? ;; $x = -3$ ;; $x = 0$ ;; $x = 3$ ;; $x = -5$ ;; At $x = -3$ both sides approach $2$, so filling the open circle would repair the graph.
? M N The graph of $f$ is shown.[[types f]]Which limit exists as a real number? ;; $\displaystyle\lim_{x \to -3} f(x)$ ;; $\displaystyle\lim_{x \to 0} f(x)$ ;; $\displaystyle\lim_{x \to 3} f(x)$ ;; None of these ;; At a removable discontinuity the limit exists. At a jump and at an infinite discontinuity it does not.
? M N How is the discontinuity of $f(x) = \dfrac{x^2 - 1}{x^2 - 3x + 2}$ at $x = 1$ different from the one at $x = 2$? ;; $x = 1$ is removable; $x = 2$ is infinite ;; $x = 1$ is infinite; $x = 2$ is removable ;; Both are removable ;; Both are infinite ;; $\frac{(x - 1)(x + 1)}{(x - 1)(x - 2)}$: the factor $x - 1$ cancels (hole), but $x - 2$ stays (asymptote).
? M N Which function has a jump discontinuity at $x = 0$? ;; $f(x) = \begin{cases} x + 1, & x < 0 \\ x^2 - 1, & x \ge 0 \end{cases}$ ;; $f(x) = \begin{cases} x + 1, & x < 0 \\ x^2 + 1, & x \ge 0 \end{cases}$ ;; $f(x) = \dfrac{1}{x}$ ;; $f(x) = \dfrac{x^2}{x}$ ;; The one-sided limits are $1$ and $-1$. In the second function they are both $1$.
? H N The function $f(x) = \dfrac{x^2 + bx - 12}{x - 3}$ has a removable discontinuity at $x = 3$. What is $b$? ;; $1$ ;; $-1$ ;; $4$ ;; $-4$ ;; The top must be $0$ at $x = 3$: $9 + 3b - 12 = 0$, so $b = 1$. %% 9+3-12 ~ 0
? H N If $\displaystyle\lim_{x \to 2^-} f(x) = 4$, $\displaystyle\lim_{x \to 2^+} f(x) = 4$ and $f(2)$ is undefined, then at $x = 2$ the function $f$ has ;; a removable discontinuity ;; a jump discontinuity ;; an infinite discontinuity ;; no discontinuity ;; The two-sided limit exists and is $4$. Only the value at the point is missing.
? M C Graph $f(x) = \dfrac{x^2 - 5x + 6}{x^3 - 4x^2 + x + 6}$. How many vertical asymptotes does it have? ;; $1$ ;; $3$ ;; $2$ ;; $0$ ;; The bottom is $(x + 1)(x - 2)(x - 3)$ and the top is $(x - 2)(x - 3)$. Two factors cancel (holes), leaving one asymptote at $x = -1$. %% expand((x+1)*(x-2)*(x-3)) ~ x**3-4*x**2+x+6
? H C Let $f(x) = \dfrac{x}{e^x - 1}$ for $x \ne 0$. What type of discontinuity does $f$ have at $x = 0$? ;; Removable, because the values approach $1$ ;; Infinite, because the bottom is $0$ ;; Jump, because the values approach $-1$ and $1$ ;; Removable, because the values approach $0$ ;; A table gives $f(-0.001) \approx 1.0005$ and $f(0.001) \approx 0.9995$, so the limit is $1$. %% limit(x/(exp(x)-1),x,0) ~ 1
! N Classifying discontinuities
Let $f(x) = \begin{cases} \dfrac{x^2 + 3x + 2}{x + 2}, & x < 0,\ x \ne -2 \\ 3 - x, & 0 \le x < 4 \\ \dfrac{1}{x - 4}, & x > 4 \end{cases}$

**Part A** Classify the discontinuity at $x = -2$. Justify with a limit.

**Part B** Classify the discontinuity at $x = 0$. Justify with one-sided limits.

**Part C** Explain why the discontinuity at $x = 4$ is infinite, even though $\displaystyle\lim_{x \to 4^-} f(x)$ is a real number.
- A: Removable, because the limit exists and equals -1
- B: Finds one-sided limits 1 and 3
- B: Jump, because the one-sided limits are finite and different
- C: The right-hand limit is infinite; one infinite one-sided limit is enough
>
**A** $\dfrac{(x + 1)(x + 2)}{x + 2} = x + 1 \to -1$. The limit exists but $f(-2)$ does not, so it is removable.

**B** $\displaystyle\lim_{x \to 0^-} f(x) = 1$ and $\displaystyle\lim_{x \to 0^+} f(x) = 3$. They are finite and different: a jump.

**C** $\displaystyle\lim_{x \to 4^+} \frac{1}{x - 4} = \infty$. One infinite one-sided limit is enough for an infinite discontinuity.
# 1.11 Defining Continuity at a Point | more
? L N Which three conditions together mean that $f$ is continuous at $x = c$? ;; $f(c)$ exists, $\displaystyle\lim_{x \to c} f(x)$ exists, and they are equal ;; $f(c)$ exists, $f$ is increasing at $c$, and $f$ has no zeros ;; $\displaystyle\lim_{x \to c^-} f(x)$ exists, $\displaystyle\lim_{x \to c^+} f(x)$ exists, and $f(c) \ne 0$ ;; $\displaystyle\lim_{x \to c} f(x)$ exists, $f(c) > 0$, and $f$ is a polynomial ;; Continuity at $c$ means $\displaystyle\lim_{x \to c} f(x) = f(c)$, which needs both sides of the equation to exist.
? M N The graph of $f$ is shown.[[limits f]]Why is $f$ **not** continuous at $x = -2$? ;; $\displaystyle\lim_{x \to -2} f(x)$ exists but is not equal to $f(-2)$ ;; $f(-2)$ does not exist ;; $\displaystyle\lim_{x \to -2} f(x)$ does not exist ;; The graph has a corner at $x = -2$ ;; The limit is $3$ and $f(-2) = 1$. Both exist, but they are different.
? M N The graph of $f$ is shown.[[limits f]]Which statement about $x = 4$ is true? ;; $f$ is continuous at $x = 4$ ;; $f$ is not continuous at $x = 4$, because the graph has a corner ;; $\displaystyle\lim_{x \to 4} f(x)$ does not exist ;; $f(4)$ is undefined ;; $\displaystyle\lim_{x \to 4} f(x) = -1 = f(4)$. A corner affects the derivative, not continuity.
? M N Let $f(x) = \begin{cases} x^2 - 2, & x \le 3 \\ 2x + 1, & x > 3 \end{cases}$. Is $f$ continuous at $x = 3$? ;; Yes, because both one-sided limits and $f(3)$ equal $7$ ;; No, because $f$ has two rules ;; No, because $f(3)$ is undefined ;; Yes, because every piecewise function is continuous ;; $3^2 - 2 = 7$, $2(3) + 1 = 7$ and $f(3) = 7$. %% 3**2-2 ~ 2*3+1
? M N If $f$ is continuous at $x = 5$ and $\displaystyle\lim_{x \to 5^-} f(x) = -3$, what is $f(5)$? ;; $-3$ ;; $3$ ;; $5$ ;; It cannot be found ;; Continuity means the left limit, the right limit and the value are all equal.
? H N Let $f(x) = \begin{cases} \dfrac{\sin(5x)}{x}, & x \ne 0 \\ k, & x = 0 \end{cases}$. Which value of $k$ makes $f$ continuous at $x = 0$? ;; $5$ ;; $1$ ;; $\dfrac{1}{5}$ ;; $0$ ;; $\displaystyle\lim_{x \to 0} \frac{\sin(5x)}{x} = 5$, so $k$ must be $5$. %% limit(sin(5*x)/x,x,0) ~ 5
? H N If $f$ is continuous at $x = 2$ and $f(2) = 6$, what is $\displaystyle\lim_{x \to 2} \frac{f(x) \cdot (x^2 - 4)}{x - 2}$? ;; $24$ ;; $6$ ;; $0$ ;; The limit does not exist ;; $\frac{x^2 - 4}{x - 2} = x + 2 \to 4$ and $f(x) \to 6$, so the limit is $24$. %% 6*4 ~ 24
? M C Let $f(x) = \begin{cases} e^{0.5x}, & x < 2 \\ \ln x + k, & x \ge 2 \end{cases}$. To three decimal places, which $k$ makes $f$ continuous at $x = 2$? ;; $2.025$ ;; $2.718$ ;; $3.411$ ;; $0.693$ ;; Set $e^{1} = \ln 2 + k$, so $k = e - \ln 2 \approx 2.025$. %% exp(1)-log(2) ~ 2.02513
? H C Let $f(x) = \begin{cases} \cos(ax), & x \le 1 \\ x - 0.5, & x > 1 \end{cases}$ with $0 < a < \pi$. Which value of $a$ makes $f$ continuous at $x = 1$? ;; $1.047$ ;; $0.500$ ;; $0.878$ ;; $1.571$ ;; Set $\cos(a) = 0.5$. In radian mode $a = \cos^{-1}(0.5) \approx 1.047$. %% acos(.5) ~ 1.0472
? M N The graph of $f$ is shown.[[types f]]At $x = 0$, which condition for continuity fails first? ;; $\displaystyle\lim_{x \to 0} f(x)$ does not exist ;; $f(0)$ does not exist ;; $\displaystyle\lim_{x \to 0} f(x)$ exists but is not $f(0)$ ;; No condition fails ;; $f(0) = -1$ exists (filled dot), but the left limit $2$ and the right limit $-1$ are different.
! N Testing continuity with the definition
Let $f(x) = \begin{cases} \dfrac{x^2 - 2x - 3}{x - 3}, & x \ne 3 \\ m, & x = 3 \end{cases}$ where $m$ is a constant.

**Part A** Find $\displaystyle\lim_{x \to 3} f(x)$.

**Part B** If $m = 1$, is $f$ continuous at $x = 3$? Justify with the definition of continuity.

**Part C** Find the value of $m$ that makes $f$ continuous at $x = 3$.
- A: 4
- B: Not continuous
- B: Because the limit 4 is not equal to f(3) = 1
- C: m = 4
>
**A** $\dfrac{(x - 3)(x + 1)}{x - 3} = x + 1 \to 4$.

**B** No. $\displaystyle\lim_{x \to 3} f(x) = 4$ but $f(3) = 1$, so $\displaystyle\lim_{x \to 3} f(x) \ne f(3)$.

**C** $m = 4$.
%% limit((x**2-2*x-3)/(x-3),x,3) ~ 4
# 1.12 Confirming Continuity over an Interval | more
? L N Which of these functions has no discontinuity on $(-\infty, \infty)$? ;; $f(x) = \dfrac{x}{x^2 + 4}$ ;; $f(x) = \dfrac{x}{x^2 - 4}$ ;; $f(x) = \tan x$ ;; $f(x) = \ln x$ ;; $x^2 + 4$ is never $0$, so the first function has no breaks.
? M N The graph of $f$ is shown.[[limits f]]On which interval is $f$ continuous? ;; $(1, 6]$ ;; $[-4, 1]$ ;; $[1, 6]$ ;; $(-4, 6)$ ;; On $(1, 6]$ there are no breaks. $[1, 6]$ fails because the right-hand limit at $1$ is $2$ but $f(1) = 0$. $[-4, 1]$ contains the break at $x = -2$.
? M N On which intervals is $f(x) = \dfrac{\sqrt{x + 3}}{x - 1}$ continuous? ;; $[-3, 1)$ and $(1, \infty)$ ;; $(-3, 1)$ and $(1, \infty)$ only ;; $(-\infty, 1)$ and $(1, \infty)$ ;; $[-3, \infty)$ ;; The root needs $x \ge -3$, and at the endpoint $-3$ the one-sided limit equals $f(-3) = 0$. The bottom needs $x \ne 1$.
? M N To show that $f$ is continuous on the **closed** interval $[a, b]$, what is needed at $x = a$? ;; $\displaystyle\lim_{x \to a^+} f(x) = f(a)$ ;; $\displaystyle\lim_{x \to a^-} f(x) = f(a)$ ;; $\displaystyle\lim_{x \to a} f(x) = 0$ ;; Nothing, since endpoints do not matter ;; At the left endpoint only values to the right are in the interval, so we use the right-hand limit.
? M N If $f$ and $g$ are continuous for all real numbers, which function might **not** be? ;; $\dfrac{f(x)}{g(x)}$ ;; $f(x) + g(x)$ ;; $f(x) \cdot g(x)$ ;; $f(g(x))$ ;; The quotient is undefined where $g(x) = 0$. Sums, products and compositions of continuous functions are continuous.
? H N For what values of $a$ and $b$ is $f(x) = \begin{cases} 2, & x \le -1 \\ ax + b, & -1 < x < 3 \\ -2, & x \ge 3 \end{cases}$ continuous for all $x$? ;; $a = -1,\ b = 1$ ;; $a = 1,\ b = -1$ ;; $a = -1,\ b = 3$ ;; $a = -2,\ b = 0$ ;; $-a + b = 2$ and $3a + b = -2$. Subtract: $4a = -4$, so $a = -1$ and $b = 1$. %% 1+1 ~ 2 ; -3+1 ~ -2
? H N On $0 \le x \le 2\pi$, where is $f(x) = \dfrac{1}{1 - 2\sin x}$ **not** continuous? ;; $x = \dfrac{\pi}{6}$ and $x = \dfrac{5\pi}{6}$ ;; $x = \dfrac{\pi}{3}$ and $x = \dfrac{2\pi}{3}$ ;; $x = \dfrac{\pi}{6}$ only ;; $x = \dfrac{7\pi}{6}$ and $x = \dfrac{11\pi}{6}$ ;; The bottom is $0$ when $\sin x = \frac{1}{2}$. %% sin(pi/6) ~ .5 ; sin(5*pi/6) ~ .5
? M C How many discontinuities does $f(x) = \dfrac{1}{x^3 - 3x + 1}$ have? ;; $3$ ;; $1$ ;; $2$ ;; $0$ ;; Graph $y = x^3 - 3x + 1$. It crosses the $x$-axis three times, near $-1.879$, $0.347$ and $1.532$. %% .3472964**3-3*.3472964+1 ~ 0 ; 1.5320889**3-3*1.5320889+1 ~ 0 ; -1.8793852**3+3*1.8793852+1 ~ 0
? H C The function $f(x) = \ln(x^2 - 2x)$ is continuous on which intervals? ;; $(-\infty, 0)$ and $(2, \infty)$ ;; $(0, 2)$ ;; $(-\infty, 0]$ and $[2, \infty)$ ;; All real numbers ;; The input must be positive: $x(x - 2) > 0$ when $x < 0$ or $x > 2$. The graph shows nothing between $0$ and $2$.
! N Continuity on an interval
Let $f(x) = \begin{cases} x^2 + c, & 0 \le x < 2 \\ cx - 1, & 2 \le x \le 5 \end{cases}$ where $c$ is a constant.

**Part A** Explain why $f$ is continuous on $(0, 2)$ and on $(2, 5)$ for every value of $c$.

**Part B** Find the value of $c$ that makes $f$ continuous at $x = 2$.

**Part C** For that value of $c$, is $f$ continuous on the closed interval $[0, 5]$? Justify your answer.
- A: Each rule is a polynomial, and polynomials are continuous
- B: Sets 4 + c = 2c - 1
- B: c = 5
- C: Yes, because f is continuous on the open pieces, at x = 2, and from inside the interval at both endpoints
>
**A** On each open interval $f$ is a polynomial, and polynomials are continuous everywhere.

**B** $4 + c = 2c - 1$, so $c = 5$.

**C** Yes. $f$ is continuous on $(0, 2)$, at $x = 2$ and on $(2, 5)$. Also $\displaystyle\lim_{x \to 0^+} f(x) = f(0) = 5$ and $\displaystyle\lim_{x \to 5^-} f(x) = f(5) = 24$.
%% 4+5 ~ 2*5-1 ; 5*5-1 ~ 24
# 1.13 Removing Discontinuities | more
? L N $f(x) = \dfrac{x^2 - 16}{x - 4}$ for $x \ne 4$. How should $f(4)$ be defined to make $f$ continuous? ;; $f(4) = 8$ ;; $f(4) = 0$ ;; $f(4) = 4$ ;; It cannot be made continuous ;; $f(x) = x + 4$ for $x \ne 4$, so the limit is $8$. %% limit((x**2-16)/(x-4),x,4) ~ 8
? L N The graph of $f$ is shown.[[types f]]Which change makes $f$ continuous at $x = -3$? ;; Define $f(-3) = 2$ ;; Define $f(-3) = 0$ ;; Define $f(-3) = -3$ ;; No single value can do it ;; Both sides approach height $2$, so fill the open circle at $(-3, 2)$.
? M N The graph of $f$ is shown.[[types f]]Can $f$ be made continuous at $x = 0$ by changing only $f(0)$? ;; No, because the one-sided limits are different ;; Yes, by using $f(0) = 2$ ;; Yes, by using $f(0) = 0.5$ ;; Yes, by using $f(0) = -1$ ;; The left limit is $2$ and the right limit is $-1$. One value cannot match both.
? M N Which function has a discontinuity at $x = 2$ that **cannot** be removed? ;; $\dfrac{x + 2}{x - 2}$ ;; $\dfrac{x^2 - 4}{x - 2}$ ;; $\dfrac{x^2 - 2x}{x - 2}$ ;; $\dfrac{(x - 2)^2}{x - 2}$ ;; In the first function nothing cancels, so $x = 2$ is a vertical asymptote.
? M N Let $f(x) = \begin{cases} \dfrac{\sqrt{x + 1} - 2}{x - 3}, & x \ne 3 \\ k, & x = 3 \end{cases}$. Which $k$ makes $f$ continuous at $x = 3$? ;; $\dfrac{1}{4}$ ;; $\dfrac{1}{2}$ ;; $4$ ;; $0$ ;; Use the conjugate: $\frac{1}{\sqrt{x + 1} + 2} \to \frac{1}{4}$. %% limit((sqrt(x+1)-2)/(x-3),x,3) ~ 1/4
? H N Let $f(x) = \begin{cases} \dfrac{x^2 + ax + 6}{x - 2}, & x \ne 2 \\ b, & x = 2 \end{cases}$. If $f$ is continuous at $x = 2$, what are $a$ and $b$? ;; $a = -5,\ b = -1$ ;; $a = -5,\ b = 1$ ;; $a = 5,\ b = -1$ ;; $a = -1,\ b = -5$ ;; The top must be $0$ at $2$: $4 + 2a + 6 = 0$, so $a = -5$. Then $\frac{(x - 2)(x - 3)}{x - 2} \to -1$, so $b = -1$. %% limit((x**2-5*x+6)/(x-2),x,2) ~ -1
? H N Which function $g$ is equal to $f(x) = \dfrac{x^3 - x}{x^2 - x}$ wherever $f$ is defined, and is continuous for all real numbers? ;; $g(x) = x + 1$ ;; $g(x) = x - 1$ ;; $g(x) = \dfrac{x + 1}{x}$ ;; $g(x) = x^2 - 1$ ;; $\frac{x(x - 1)(x + 1)}{x(x - 1)} = x + 1$ for $x \ne 0, 1$. %% (x**3-x)/(x**2-x) ~ x+1
? M C Let $f(x) = \dfrac{3^x - 1}{x}$ for $x \ne 0$. To three decimal places, which value of $f(0)$ makes $f$ continuous at $0$? ;; $1.099$ ;; $1.000$ ;; $0.000$ ;; $3.000$ ;; $f(\pm 0.0001) \approx 1.099$, so define $f(0) = 1.099$ (exactly $\ln 3$). %% limit((3**x-1)/x,x,0) ~ 1.0986
? M C Let $f(x) = \dfrac{x^3 - 4.2x^2 + 4.4x}{x - 2}$ for $x \ne 2$. Which value of $f(2)$ removes the discontinuity? ;; $-0.4$ ;; $0.4$ ;; $-0.2$ ;; $4.4$ ;; The top is $x(x - 2)(x - 2.2)$, so the limit at $2$ is $2(-0.2) = -0.4$. %% expand(x*(x-2)*(x-2.2)) ~ x**3-4.2*x**2+4.4*x ; 2*(-.2) ~ -.4
! N Making a function continuous
Let $f(x) = \dfrac{2x^2 - 5x - 3}{x^2 - 9}$.

**Part A** Find all $x$-values where $f$ is not continuous, and classify each discontinuity.

**Part B** Define $f$ at one of these $x$-values so that $f$ is continuous there. Show your work.

**Part C** Explain why the other discontinuity cannot be removed.
- A: x = 3 is removable and x = -3 is infinite
- B: Simplifies to (2x + 1)/(x + 3)
- B: f(3) = 7/6
- C: The limit at x = -3 does not exist as a real number (vertical asymptote)
>
**A** $f(x) = \dfrac{(2x + 1)(x - 3)}{(x + 3)(x - 3)}$. At $x = 3$ it is removable; at $x = -3$ it is infinite.

**B** For $x \ne 3$, $f(x) = \dfrac{2x + 1}{x + 3} \to \dfrac{7}{6}$. Define $f(3) = \dfrac{7}{6}$.

**C** Near $x = -3$ the values are unbounded, so there is no real limit to use as $f(-3)$.
%% limit((2*x**2-5*x-3)/(x**2-9),x,3) ~ R(7,6)
# 1.14 Connecting Infinite Limits and Vertical Asymptotes | more
? L N The graph of $g$ is shown.[[asym g]]Which statement explains why $x = 2$ is a vertical asymptote? ;; $\displaystyle\lim_{x \to 2^+} g(x) = \infty$ ;; $\displaystyle\lim_{x \to \infty} g(x) = 2$ ;; $g(2) = 0$ ;; $\displaystyle\lim_{x \to 2} g(x) = 1$ ;; $x = a$ is a vertical asymptote when at least one one-sided limit at $a$ is $\infty$ or $-\infty$.
? M N $\displaystyle\lim_{x \to 3^-} \frac{x + 2}{x - 3} =$ ;; $-\infty$ ;; $\infty$ ;; $5$ ;; $0$ ;; The top is near $5$. For $x < 3$ the bottom is small and negative, so the quotient goes to $-\infty$.
? M N Which lines are vertical asymptotes of $f(x) = \dfrac{x^2 - x - 6}{x^2 - 9}$? ;; $x = -3$ only ;; $x = 3$ and $x = -3$ ;; $x = 3$ only ;; $x = 1$ only ;; $\frac{(x - 3)(x + 2)}{(x - 3)(x + 3)}$: $x = 3$ is a hole and $x = -3$ is an asymptote.
? M N $\displaystyle\lim_{x \to 0^+} \ln x =$ ;; $-\infty$ ;; $0$ ;; $\infty$ ;; $1$ ;; The graph of $\ln x$ falls without bound as $x \to 0^+$, so $x = 0$ is a vertical asymptote.
? M N Which statement about $f(x) = \dfrac{-4}{(x + 1)^2}$ is true? ;; $\displaystyle\lim_{x \to -1} f(x) = -\infty$ ;; $\displaystyle\lim_{x \to -1} f(x) = \infty$ ;; The one-sided limits at $-1$ have different signs ;; $\displaystyle\lim_{x \to -1} f(x) = -4$ ;; The bottom is positive on both sides and the top is negative, so both sides go to $-\infty$.
? H N $\displaystyle\lim_{x \to \frac{\pi}{2}^+} \tan x =$ ;; $-\infty$ ;; $\infty$ ;; $0$ ;; $1$ ;; Just to the right of $\frac{\pi}{2}$, $\sin x$ is near $1$ and $\cos x$ is small and negative.
? H N The function $f(x) = \dfrac{x - k}{x^2 - 6x + 8}$ has exactly one vertical asymptote. What can $k$ be? ;; $k = 2$ or $k = 4$ ;; $k = 6$ or $k = 8$ ;; $k = -2$ or $k = -4$ ;; Any value of $k$ ;; The bottom is $(x - 2)(x - 4)$. One factor must cancel, so $k$ is $2$ or $4$.
? M C Which is a vertical asymptote of $f(x) = \dfrac{x}{e^x - 5}$, to three decimal places? ;; $x = 1.609$ ;; $x = 5.000$ ;; $x = 0.699$ ;; $x = 0.000$ ;; Solve $e^x = 5$: $x = \ln 5 \approx 1.609$. The top is not $0$ there. %% log(5) ~ 1.60944
? H C On $0 < x < 3$, how many vertical asymptotes does $f(x) = \dfrac{1}{\sin(x^2)}$ have? ;; $2$ ;; $1$ ;; $3$ ;; $0$ ;; $\sin(x^2) = 0$ when $x^2 = \pi$ or $2\pi$ (since $x^2 < 9$): $x \approx 1.772$ and $x \approx 2.507$. %% crossings(sin(x**2),0,3) ~ 2 ; sqrt(pi) ~ 1.77245
! N Vertical asymptotes and limits
Let $f(x) = \dfrac{x^2 - 4x + 3}{x^2 + x - 2}$.

**Part A** Find $\displaystyle\lim_{x \to 1} f(x)$.

**Part B** Find $\displaystyle\lim_{x \to -2^-} f(x)$ and $\displaystyle\lim_{x \to -2^+} f(x)$. Show how you decide the signs.

**Part C** Write the equations of all vertical asymptotes of $f$. Justify using limits.
- A: -2/3
- B: Left-hand limit is positive infinity, with sign reasoning
- B: Right-hand limit is negative infinity, with sign reasoning
- C: Only x = -2, because the limits there are infinite while the limit at x = 1 is finite
>
**A** $\dfrac{(x - 1)(x - 3)}{(x - 1)(x + 2)} = \dfrac{x - 3}{x + 2} \to -\dfrac{2}{3}$.

**B** Near $x = -2$ the top $x - 3$ is near $-5$. For $x < -2$ the bottom is negative, so the limit is $\infty$. For $x > -2$ the bottom is positive, so the limit is $-\infty$.

**C** Only $x = -2$. At $x = 1$ the limit is finite, so there is a hole, not an asymptote.
%% limit((x**2-4*x+3)/(x**2+x-2),x,1) ~ -R(2,3)
# 1.15 Connecting Limits at Infinity and Horizontal Asymptotes | more
? L N The graph of $f$ is shown, with horizontal asymptotes as dashed lines.[[ends f]]What is $\displaystyle\lim_{x \to -\infty} f(x)$? ;; $-1$ ;; $2$ ;; $-\infty$ ;; $0$ ;; To the far left the graph levels off at $y = -1$.
? M N $\displaystyle\lim_{x \to \infty} \frac{4x^2 - 3x}{7 - 2x^2} =$ ;; $-2$ ;; $2$ ;; $\dfrac{4}{7}$ ;; $\infty$ ;; The degrees are equal, so use the leading coefficients: $\frac{4}{-2} = -2$. %% limit((4*x**2-3*x)/(7-2*x**2),x,oo) ~ -2
? M N $\displaystyle\lim_{x \to \infty} \frac{5x + 1}{x^2 - 3} =$ ;; $0$ ;; $5$ ;; $\infty$ ;; $-\dfrac{1}{3}$ ;; The bottom grows faster than the top. %% limit((5*x+1)/(x**2-3),x,oo) ~ 0
? H N $\displaystyle\lim_{x \to -\infty} \frac{\sqrt{9x^2 + 1}}{x - 4} =$ ;; $-3$ ;; $3$ ;; $9$ ;; $-9$ ;; $\sqrt{9x^2} = 3|x| = -3x$ when $x < 0$, so the ratio approaches $\frac{-3x}{x} = -3$. %% sqrt(9*1e12+1)/(-1e6-4) ~ -3
? H N What are all horizontal asymptotes of $f(x) = \dfrac{2e^x + 3}{e^x - 1}$? ;; $y = 2$ and $y = -3$ ;; $y = 2$ only ;; $y = 0$ and $y = 2$ ;; $y = 2$ and $y = 3$ ;; As $x \to \infty$ the limit is $2$. As $x \to -\infty$, $e^x \to 0$, so the limit is $\frac{3}{-1} = -3$. %% limit((2*exp(x)+3)/(exp(x)-1),x,oo) ~ 2
? M N Which function grows fastest as $x \to \infty$? ;; $e^{x}$ ;; $x^{10}$ ;; $\ln x$ ;; $100x^2$ ;; Exponential growth beats every power of $x$, and powers beat logarithms.
? M N $\displaystyle\lim_{x \to \infty} \frac{\sin x}{x} =$ ;; $0$ ;; $1$ ;; $\infty$ ;; The limit does not exist ;; $-\frac{1}{x} \le \frac{\sin x}{x} \le \frac{1}{x}$ for $x > 0$, and both ends approach $0$. The limit $1$ is for $x \to 0$.
? M C A population is modeled by $P(t) = \dfrac{800}{1 + 15e^{-0.4t}}$. What is $\displaystyle\lim_{t \to \infty} P(t)$? ;; $800$ ;; $50$ ;; $53.333$ ;; $\infty$ ;; $e^{-0.4t} \to 0$, so $P(t) \to \frac{800}{1} = 800$. A graph or table agrees. %% limit(800/(1+15*exp(-2*t/5)),t,oo) ~ 800
? H C Let $f(x) = \dfrac{3x^2 + 50x}{x^2 + 1}$. What is the smallest whole number $N$ so that $f(x)$ is within $0.1$ of its limit for all $x \ge N$? ;; $500$ ;; $50$ ;; $100$ ;; $1000$ ;; The limit is $3$, and $f(x) - 3 = \frac{50x - 3}{x^2 + 1}$. A table shows this first drops below $0.1$ at $x = 500$ (at $x = 499$ it is about $0.1002$). %% (50*499-3)/(499**2+1) ~ .100188 ; (50*500-3)/(500**2+1) ~ .0999876
! N End behavior
Let $f(x) = \dfrac{6x^2 - 5x}{2x^2 + 3}$ and $g(x) = \dfrac{\sqrt{4x^2 + 5}}{x + 1}$.

**Part A** Find $\displaystyle\lim_{x \to \infty} f(x)$ and write the equation of the horizontal asymptote.

**Part B** Find $\displaystyle\lim_{x \to \infty} g(x)$ and $\displaystyle\lim_{x \to -\infty} g(x)$.

**Part C** The graph of $f$ crosses its horizontal asymptote. Find the $x$-value where this happens.
- A: Limit is 3, asymptote y = 3
- B: Limit at infinity is 2
- B: Limit at negative infinity is -2
- C: x = -9/5
>
**A** $\frac{6}{2} = 3$, so $y = 3$.

**B** $\sqrt{4x^2} = 2|x|$. As $x \to \infty$ the limit is $2$. As $x \to -\infty$ it is $-2$.

**C** $6x^2 - 5x = 3(2x^2 + 3)$ gives $-5x = 9$, so $x = -\frac{9}{5}$. A graph may cross a horizontal asymptote.
%% (6*R(81,25)+9)/(2*R(81,25)+3) ~ 3 ; limit(sqrt(4*x**2+5)/(x+1),x,oo) ~ 2
# 1.16 Working with the Intermediate Value Theorem | more
? L N The function $f$ is continuous on $[1, 5]$ with $f(1) = -2$ and $f(5) = 7$. Which must be true? ;; $f(c) = 0$ for at least one $c$ in $(1, 5)$ ;; $f(c) = 0$ for exactly one $c$ in $(1, 5)$ ;; $f$ is increasing on $[1, 5]$ ;; $f(3) = 2.5$ ;; $0$ is between $-2$ and $7$, so the IVT gives at least one $c$. It does not say how many.
? M N The function $f$ is continuous. Selected values are given.¶¶| $x$ | $0$ | $2$ | $4$ | $6$ | $8$ |¶|---|---|---|---|---|---|¶| $f(x)$ | $3$ | $-1$ | $2$ | $5$ | $-4$ |¶¶What is the least number of zeros $f$ can have on $[0, 8]$? ;; $3$ ;; $2$ ;; $1$ ;; $4$ ;; The sign changes on $(0, 2)$, $(2, 4)$ and $(6, 8)$, so there are at least three zeros.
? M N The graph of the continuous function $f$ is shown.[[ivt f]]How many values of $c$ in $(0, 6)$ satisfy $f(c) = 2$? ;; $3$ ;; $1$ ;; $2$ ;; $4$ ;; The line $y = 2$ meets the graph once on each of the three pieces. The IVT promises at least one; the graph shows all three.
? M N Let $f(x) = \dfrac{1}{x - 2}$. Then $f(1) = -1$ and $f(3) = 1$. Why can't the IVT be used to show that $f(c) = 0$ on $(1, 3)$? ;; $f$ is not continuous on $[1, 3]$ ;; $0$ is not between $-1$ and $1$ ;; $f(1)$ and $f(3)$ have opposite signs ;; The IVT only works for polynomials ;; $f$ has an infinite discontinuity at $x = 2$, inside the interval. In fact $f$ has no zeros.
? M N On which interval does the IVT guarantee a solution of $x^3 + x = 5$? ;; $[1, 2]$ ;; $[0, 1]$ ;; $[2, 3]$ ;; $[-1, 0]$ ;; Let $f(x) = x^3 + x$, which is continuous. $f(1) = 2$ and $f(2) = 10$, and $5$ is between them. %% 1+1 ~ 2 ; 8+2 ~ 10
? H N The function $f$ is continuous on $[0, 1]$ and $0 \le f(x) \le 1$ for all $x$ in $[0, 1]$. Which function and value show that $f(c) = c$ for some $c$? ;; Apply the IVT to $g(x) = f(x) - x$ with the value $0$ ;; Apply the IVT to $g(x) = f(x) + x$ with the value $1$ ;; Apply the IVT to $f$ with the value $1$ ;; Apply the IVT to $g(x) = x f(x)$ with the value $0$ ;; $g(0) = f(0) \ge 0$ and $g(1) = f(1) - 1 \le 0$, so $g(c) = 0$ for some $c$, which means $f(c) = c$.
? H N The function $f$ is continuous on $[2, 6]$ with $f(2) = 4$, $f(6) = 10$. Which value of $k$ is **not** guaranteed by the IVT to be a value of $f$ on $[2, 6]$? ;; $3$ ;; $5$ ;; $7.5$ ;; $9.9$ ;; The IVT only covers values between $4$ and $10$. $f$ might reach $3$, but it does not have to.
? M C The function $f(x) = e^x - 3x^2$ is continuous. On which interval does the IVT guarantee a zero? ;; $[3, 4]$ ;; $[1, 3]$ ;; $[4, 5]$ ;; $[-0.4, 0.8]$ ;; $f(3) \approx -6.914$ and $f(4) \approx 6.598$ have opposite signs. On the other intervals the two end values have the same sign. %% exp(3)-27 ~ -6.91446 ; exp(4)-48 ~ 6.59815 ; exp(1)-3 ~ -.281718 ; exp(5)-75 ~ 73.4132 ; exp(-.4)-.48 ~ .19032 ; exp(.8)-1.92 ~ .305541
? H C Let $f(x) = x\cos x + 1$ on $[0, 4]$. Since $f(0) = 1$ and $f(4) \approx -1.615$, the IVT gives a zero. To three decimal places it is ;; $2.074$ ;; $1.571$ ;; $2.798$ ;; $3.142$ ;; Graph $f$ and use the zero feature in radian mode: $x \approx 2.074$. %% 4*cos(4)+1 ~ -1.61457 ; 2.0739328*cos(2.0739328)+1 ~ 0
