# 5.1 Using the Mean Value Theorem | more
? L N $f$ is continuous on $[2, 8]$ and differentiable on $(2, 8)$, with $f(2) = 3$ and $f(8) = 15$. What does the Mean Value Theorem guarantee? ;; $f'(c) = 2$ for some $c$ in $(2, 8)$ ;; $f'(5) = 2$ ;; $f'(c) = 0$ for some $c$ in $(2, 8)$ ;; $f(c) = 2$ for some $c$ in $(2, 8)$ ;; The average rate is $\dfrac{15 - 3}{8 - 2} = 2$. The theorem says that $f'$ equals this somewhere inside, but it does not say where. %% (15-3)/(8-2) ~ 2
? L N The graph of a differentiable function $f$ on $[0, 6]$ is shown with the secant line through its endpoints.[[mvt f with a secant line]]How many values of $c$ in $(0, 6)$ satisfy the conclusion of the Mean Value Theorem? ;; $2$ ;; $1$ ;; $3$ ;; $0$ ;; Look for tangent lines parallel to the secant line (slope $\frac{1}{2}$). There is one near $x = 1.5$ and one near $x = 4.5$. Points where the line crosses the graph do not count. %% crossings(diff(1+x/2+1.5*sin(pi*x/3),x)-.5,0,6) ~ 2
? M N Which function satisfies the conditions of the Mean Value Theorem on $[-1, 1]$? ;; $f(x) = x^3$ ;; $f(x) = |x|$ ;; $f(x) = \dfrac{1}{x}$ ;; $f(x) = x^{2/3}$ ;; $x^3$ is continuous and differentiable everywhere. $|x|$ has a corner at $0$, $\frac{1}{x}$ is not continuous at $0$, and $x^{2/3}$ has a cusp at $0$.
? M N A car enters a toll road at 1:00 and leaves it, $150$ miles later, at 3:00. Its position is a differentiable function of time. Which statement must be true? ;; At some moment the car was moving at exactly $75$ mph ;; The car was moving at $75$ mph at 2:00 ;; The car was moving at $75$ mph the whole time ;; The car never moved faster than $75$ mph ;; The average velocity is $\dfrac{150}{2} = 75$ mph. By the Mean Value Theorem, the velocity at some moment equals the average. %% 150/2 ~ 75
? M N $f$ is differentiable for all $x$. Some of its values are shown.¶¶| $x$ | $0$ | $3$ | $7$ | $10$ |¶|---|---|---|---|---|¶| $f(x)$ | $4$ | $10$ | $10$ | $1$ |¶¶Which statement must be true? ;; $f'(c) = 0$ for some $c$ in $(3, 7)$ ;; $f(x) = 10$ for all $x$ in $(3, 7)$ ;; $f'(5) = 0$ ;; $f'(x) > 0$ for all $x$ in $(0, 3)$ ;; $\dfrac{f(7) - f(3)}{7 - 3} = 0$, so $f'(c) = 0$ for some $c$ between $3$ and $7$. A table does not tell us what happens at every point. %% (10-10)/4 ~ 0
? M N $f$ is differentiable, $f(1) = 2$ and $f(5) = 10$. Which conclusion comes from the **Intermediate Value Theorem**, not from the Mean Value Theorem? ;; $f(c) = 7$ for some $c$ in $(1, 5)$ ;; $f'(c) = 2$ for some $c$ in $(1, 5)$ ;; $f'(c) = 7$ for some $c$ in $(1, 5)$ ;; $f(3) = 6$ ;; The IVT is about **values** of $f$: $7$ is between $2$ and $10$. The MVT is about the **slope**: $f'(c) = \frac{10 - 2}{4} = 2$. The other two statements are not guaranteed.
? M C Which value of $c$ satisfies the conclusion of the Mean Value Theorem for $f(x) = e^{0.5x}$ on $[0, 4]$? ;; $2.323$ ;; $2.000$ ;; $1.597$ ;; $3.195$ ;; The average rate is $\dfrac{e^2 - 1}{4} \approx 1.597$. Solve $0.5e^{0.5c} = 1.597$ to get $c \approx 2.323$. %% D(exp(x/2),2.3228787) ~ (E**2-1)/4
? H C What is the **largest** value of $c$ that satisfies the conclusion of the Mean Value Theorem for $f(x) = \sin x$ on $[0, 5]$? ;; $4.519$ ;; $1.764$ ;; $2.500$ ;; $4.712$ ;; The average rate is $\dfrac{\sin 5}{5} \approx -0.192$. Solve $\cos c = -0.192$ on $(0, 5)$: $c \approx 1.764$ and $c \approx 4.519$. %% D(sin(x),4.519409) ~ sin(5)/5 ; D(sin(x),1.763777) ~ sin(5)/5
? H N $f$ is differentiable, $f(1) = 4$, and $2 \le f'(x) \le 5$ for all $x$. Which of the following could **not** be the value of $f(4)$? ;; $20$ ;; $10$ ;; $14$ ;; $19$ ;; $f(4) - f(1) = 3f'(c)$ is between $3(2) = 6$ and $3(5) = 15$. So $10 \le f(4) \le 19$. %% 4+3*5 ~ 19 ; 4+3*2 ~ 10
? H N Let $f(x) = \dfrac{1}{(x - 2)^2}$. A student says: "$f(1) = f(3) = 1$, so by the Mean Value Theorem $f'(c) = 0$ for some $c$ in $(1, 3)$." What is wrong? ;; $f$ is not continuous on $[1, 3]$, so the theorem does not apply ;; $f(1)$ and $f(3)$ are not equal ;; The theorem gives $f(c) = 0$, not $f'(c) = 0$ ;; Nothing is wrong ;; $f$ has a vertical asymptote at $x = 2$, which is inside the interval. In fact $f'(x) = -\dfrac{2}{(x - 2)^3}$ is never $0$. %% d((x-2)**-2) ~ -2/(x-2)**3
! N Using the Mean Value Theorem
Let $f(x) = x^3 - 3x$ on the interval $[0, 3]$.

**Part A** Find the average rate of change of $f$ on $[0, 3]$.

**Part B** Find all values of $c$ in $(0, 3)$ that satisfy the conclusion of the Mean Value Theorem.

**Part C** Let $h(x) = |x^2 - 1|$ on $[0, 3]$. Explain why the Mean Value Theorem does not apply to $h$ on this interval.
- A: 6
- B: Sets 3c^2 - 3 = 6
- B: c = sqrt(3) only, because -sqrt(3) is not in the interval
- C: h is not differentiable at x = 1, which is inside (0, 3)
>
**A** $\dfrac{f(3) - f(0)}{3 - 0} = \dfrac{18 - 0}{3} = 6$.

**B** $f'(c) = 3c^2 - 3 = 6$, so $c^2 = 3$. Only $c = \sqrt{3}$ is in $(0, 3)$.

**C** The theorem needs $h$ to be differentiable on $(0, 3)$. At $x = 1$ the graph of $h$ has a corner (slopes $-2$ and $2$), so $h$ is not differentiable there.
%% (27-9-0)/3 ~ 6 ; D(x**3-3*x,sqrt(3)) ~ 6 ; D(1-x**2,1) ~ -2
# 5.2 Extreme Value Theorem, Global Versus Local Extrema, and Critical Points | more
? L N The graph of $f$ on $[0, 8]$ is shown.[[closed f]]What is the absolute maximum **value** of $f$ on $[0, 8]$? ;; $6$ ;; $2$ ;; $4$ ;; $8$ ;; The highest point is $(2, 6)$. The maximum value is the $y$-coordinate, $6$. It happens at $x = 2$.
? L N $f'(x) = \dfrac{x - 5}{x^2 + 1}$ for all $x$. What are the critical points of $f$? ;; $x = 5$ only ;; $x = 5$, $x = 1$ and $x = -1$ ;; $x = 0$ and $x = 5$ ;; $f$ has no critical points ;; $f'(x) = 0$ when the top is $0$, at $x = 5$. The bottom $x^2 + 1$ is never $0$, so $f'$ always exists. %% (5-5)/(25+1) ~ 0
? M N The graph of $f$ on $[0, 8]$ is made of line segments.[[closed f]]What are the critical points of $f$ in the open interval $(0, 8)$? ;; $x = 2$, $x = 5$ and $x = 7$ ;; $x = 2$ and $x = 5$ only ;; $f$ has none, because $f'(x)$ is never $0$ ;; $x = 5$ only ;; A critical point is where $f'$ is $0$ **or does not exist**. The graph has corners at $x = 2$, $5$ and $7$, so $f'$ does not exist there.
? M N What are the critical points of $f(x) = xe^{-2x}$? ;; $x = \dfrac{1}{2}$ only ;; $x = 0$ and $x = \dfrac{1}{2}$ ;; $x = 2$ only ;; $x = -\dfrac{1}{2}$ only ;; $f'(x) = e^{-2x}(1 - 2x)$, and $e^{-2x}$ is never $0$. $x = 0$ is a zero of $f$, not of $f'$. %% D(x*exp(-2*x),R(1,2)) ~ 0
? M N What are the critical points of $f(x) = x^{2/3}(5 - x)$? ;; $x = 0$ and $x = 2$ ;; $x = 2$ only ;; $x = 0$ and $x = 5$ ;; $x = 0$, $x = 2$ and $x = 5$ ;; $f'(x) = \frac{10}{3}x^{-1/3} - \frac{5}{3}x^{2/3} = \dfrac{5(2 - x)}{3x^{1/3}}$. It is $0$ at $x = 2$ and does not exist at $x = 0$. %% d(x**R(2,3)*(5-x)) ~ 5*(2-x)/(3*x**R(1,3))
? M N A student says: "If $f'(3) = 0$, then $f$ must have a relative maximum or minimum at $x = 3$." Which function shows that the student is wrong? ;; $f(x) = (x - 3)^3$ ;; $f(x) = (x - 3)^2$ ;; $f(x) = |x - 3|$ ;; $f(x) = -(x - 3)^4$ ;; For $(x - 3)^3$, $f'(3) = 0$, but the function increases on both sides of $3$. $|x - 3|$ does not have $f'(3) = 0$, and the other two do have extrema at $3$. %% D((x-3)**3,3) ~ 0
? M C What is the critical point of $f(x) = x^2 - 3\sin x$ in the interval $(0, 3)$? ;; $x = 0.915$ ;; $x = 1.722$ ;; $x = 1.571$ ;; $x = 0$ ;; Solve $f'(x) = 2x - 3\cos x = 0$ with a calculator: $x \approx 0.915$. $x = 1.722$ solves $f(x) = 0$. %% D(x**2-3*sin(x),.914856) ~ 0
? H C $f'(x) = \ln(x + 1) - 2.5\sin x$. How many critical points does $f$ have in the interval $(0, 10)$? ;; $3$ ;; $1$ ;; $2$ ;; $4$ ;; $f'$ exists on the whole interval, so count its zeros. Graph $f'$ in the window $0 < x < 10$: it crosses the axis $3$ times. Do not count $x = 0$, which is not in the open interval. %% crossings(log(x+1)-2.5*sin(x),0.001,10) ~ 3
? H N $f(x) = x^3 + ax^2 + bx$ has critical points at $x = 1$ and $x = 5$. What are $a$ and $b$? ;; $a = -9$ and $b = 15$ ;; $a = -6$ and $b = 5$ ;; $a = 9$ and $b = 15$ ;; $a = -18$ and $b = 15$ ;; $f'(x) = 3x^2 + 2ax + b$ must equal $3(x - 1)(x - 5) = 3x^2 - 18x + 15$. So $2a = -18$ and $b = 15$. %% D(x**3-9*x**2+15*x,1) ~ 0 ; D(x**3-9*x**2+15*x,5) ~ 0
? H N What are the critical points of $f(x) = |x^2 - 4|$? ;; $x = -2$, $x = 0$ and $x = 2$ ;; $x = 0$ only ;; $x = -2$ and $x = 2$ only ;; $f$ has no critical points ;; At $x = \pm 2$ the graph has corners, so $f'$ does not exist. Between them $f(x) = 4 - x^2$, and its derivative $-2x$ is $0$ at $x = 0$. %% D(4-x**2,0) ~ 0 ; D(4-x**2,2) ~ -4
! N Critical points and the Extreme Value Theorem
Let $f(x) = x^3 - 6x^2 + 9x + 1$ and $g(x) = x^{2/3} - x$.

**Part A** Find the critical points of $f$.

**Part B** Explain why $f$ must have an absolute maximum and an absolute minimum on $[0, 5]$.

**Part C** Find all critical points of $g$.
- A: x = 1 and x = 3
- B: f is continuous on the closed interval [0, 5], so the Extreme Value Theorem applies
- C: x = 8/27, from g'(x) = 0
- C: x = 0, because g'(0) does not exist
>
**A** $f'(x) = 3x^2 - 12x + 9 = 3(x - 1)(x - 3) = 0$, so $x = 1$ and $x = 3$.

**B** $f$ is a polynomial, so it is continuous on the closed interval $[0, 5]$. The Extreme Value Theorem guarantees both an absolute maximum and an absolute minimum.

**C** $g'(x) = \dfrac{2}{3x^{1/3}} - 1$. It is $0$ when $x^{1/3} = \dfrac{2}{3}$, so $x = \dfrac{8}{27}$. It does not exist at $x = 0$, and $0$ is in the domain of $g$. The critical points are $x = 0$ and $x = \dfrac{8}{27}$.
%% D(x**3-6*x**2+9*x+1,1) ~ 0 ; D(x**3-6*x**2+9*x+1,3) ~ 0 ; D(x**R(2,3)-x,R(8,27)) ~ 0
# 5.3 Determining Intervals on Which a Function Is Increasing or Decreasing | more
? L N $f'(x) = 2x - 8$. On which interval is $f$ increasing? ;; $(4, \infty)$ ;; $(-\infty, 4)$ ;; $(0, \infty)$ ;; $(-8, \infty)$ ;; $f$ is increasing where $f'(x) > 0$: $2x - 8 > 0$ when $x > 4$. %% 2*4-8 ~ 0
? L N On which interval is $f(x) = x^3 - 3x$ decreasing? ;; $(-1, 1)$ ;; $(-\infty, -1)$ ;; $(1, \infty)$ ;; $(-\sqrt{3}, \sqrt{3})$ ;; $f'(x) = 3(x - 1)(x + 1)$ is negative between $-1$ and $1$. $\pm\sqrt{3}$ are zeros of $f$, not of $f'$. %% D(x**3-3*x,1) ~ 0 ; D(x**3-3*x,0) ~ -3
? M N The graph of $f'$, the derivative of $f$, is shown for $0 \le x \le 8$.[[fp f']]On which interval is $f$ decreasing? ;; $(1, 6)$ ;; $(0, 2)$ ;; $(2, 5)$ ;; $(4, 5)$ only ;; $f$ decreases where $f'$ is **below** the axis. That is from $1$ to $6$. At $x = 4$, $f'$ only touches $0$, so $f$ keeps decreasing. $(0, 2)$ is part of where $f'$ itself is decreasing.
? M N On which intervals is $f(x) = x^4 - 8x^2$ increasing? ;; $(-2, 0)$ and $(2, \infty)$ ;; $(-\infty, -2)$ and $(0, 2)$ ;; $(2, \infty)$ only ;; $(-2, 2)$ ;; $f'(x) = 4x(x - 2)(x + 2)$. Its signs are $-$, $+$, $-$, $+$ on the four intervals from left to right. %% D(x**4-8*x**2,-1) ~ 12 ; D(x**4-8*x**2,1) ~ -12 ; D(x**4-8*x**2,2) ~ 0
? M N On which interval is $f(x) = \dfrac{x}{x^2 + 9}$ increasing? ;; $(-3, 3)$ ;; $(-\infty, -3)$ and $(3, \infty)$ ;; $(0, \infty)$ ;; $f$ is increasing for all $x$ ;; $f'(x) = \dfrac{(x^2 + 9) - x(2x)}{(x^2 + 9)^2} = \dfrac{9 - x^2}{(x^2 + 9)^2}$. The bottom is always positive, so look at $9 - x^2 > 0$. %% d(x/(x**2+9)) ~ (9-x**2)/(x**2+9)**2
? M N Let $f(x) = x^2 + 2x - 9$. A student writes: "$f(1) = -6$ is negative, so $f$ is decreasing at $x = 1$." Which is correct? ;; $f$ is increasing at $x = 1$, because $f'(1) = 4$ is positive ;; The student is correct ;; $f$ is decreasing at $x = 1$, because $f'(1) = -4$ ;; $f$ is neither increasing nor decreasing at $x = 1$ ;; The sign of $f$ says whether the graph is above or below the axis. The sign of $f'$ says whether it goes up or down. $f'(1) = 2(1) + 2 = 4$. %% D(x**2+2*x-9,1) ~ 4 ; 1+2-9 ~ -6
? M C $f'(x) = e^x - 4x$. On which interval is $f$ decreasing? ;; $(0.357, 2.153)$ ;; $(-\infty, 1.386)$ ;; $(-\infty, 0.357)$ ;; $(2.153, \infty)$ ;; A calculator gives $f'(x) = 0$ at $x \approx 0.357$ and $x \approx 2.153$. $f'$ is negative between them. $1.386$ is where $f'$ is smallest. %% exp(.357403) ~ 4*.357403 ; exp(2.153292) ~ 4*2.153292
? H C $f'(x) = 2\cos x - \ln x$ for $0 < x < 6$. On which intervals is $f$ increasing? ;; $(0, 1.401)$ and $(5.783, 6)$ ;; $(1.401, 5.783)$ ;; $(0, 1.401)$ only ;; $(0, 1.571)$ and $(4.712, 6)$ ;; $f'(x) = 0$ at $x \approx 1.401$ and $x \approx 5.783$. $f'$ is positive before the first zero and after the second. The last choice uses only the sign of $\cos x$. %% 2*cos(1.401289) ~ log(1.401289) ; 2*cos(5.782918) ~ log(5.782918) ; crossings(2*cos(x)-log(x),.01,6) ~ 2
? H N $f$ is differentiable, increasing and positive for all $x$. Let $g(x) = \dfrac{1}{f(x)}$. If $f'(x) > 0$ for all $x$, which is true? ;; $g$ is decreasing for all $x$ ;; $g$ is increasing for all $x$ ;; $g$ is decreasing only where $f(x) > 1$ ;; It cannot be determined ;; $g'(x) = -\dfrac{f'(x)}{(f(x))^2}$. The top is positive and the bottom is positive, so with the minus sign $g'(x) < 0$ everywhere. %% d(1/exp(x)) ~ -exp(x)/exp(x)**2
? H N For which values of $k$ is $f(x) = x^3 + kx^2 + 3x$ increasing for all $x$? ;; $-3 \le k \le 3$ ;; $k \ge 0$ ;; $k \le -3$ or $k \ge 3$ ;; $-6 \le k \le 6$ ;; $f'(x) = 3x^2 + 2kx + 3$ must never be negative, so its discriminant is at most $0$: $4k^2 - 36 \le 0$. At $k = \pm 3$, $f'$ is $0$ at only one point, so $f$ is still increasing. %% (2*3)**2-4*3*3 ~ 0
! N Increasing and decreasing behavior
Let $f(x) = x^2e^{-x}$.

**Part A** Find $f'(x)$ and the values of $x$ where $f'(x) = 0$.

**Part B** On which interval is $f$ increasing? Give a reason.

**Part C** Without calculating the values, explain which is greater, $f(3)$ or $f(4)$.
- A: f'(x) = x(2 - x) e^(-x), or an equal expression, and the zeros x = 0 and x = 2
- B: The interval (0, 2)
- B: Because f'(x) > 0 there
- C: f(3), because f'(x) < 0 for x > 2, so f is decreasing from 3 to 4
>
**A** $f'(x) = 2xe^{-x} - x^2e^{-x} = x(2 - x)e^{-x}$. It is $0$ at $x = 0$ and $x = 2$.

**B** $e^{-x}$ is always positive, and $x(2 - x) > 0$ for $0 < x < 2$. So $f'(x) > 0$ and $f$ is increasing on $(0, 2)$.

**C** For $x > 2$, $f'(x) < 0$, so $f$ is decreasing. Therefore $f(3) > f(4)$.
%% d(x**2*exp(-x)) ~ x*(2-x)*exp(-x)
# 5.4 Using the First Derivative Test to Determine Relative (Local) Extrema | more
? L N The graph of $f'$, the derivative of $f$, is shown for $0 \le x \le 8$.[[fp f']]At which $x$ in $(0, 8)$ does $f$ have a relative maximum? ;; $x = 1$ ;; $x = 4$ ;; $x = 6$ ;; $x = 2$ ;; $f'$ changes from positive to negative at $x = 1$. The highest point of the graph of $f'$ is not what we need.
? L N $f$ is differentiable for all $x$. The sign of $f'$ is shown.¶¶| Interval | $x < -1$ | $-1 < x < 2$ | $2 < x < 5$ | $x > 5$ |¶|---|---|---|---|---|¶| Sign of $f'$ | $+$ | $-$ | $-$ | $+$ |¶¶Where does $f$ have a relative minimum? ;; $x = 5$ only ;; $x = 2$ and $x = 5$ ;; $x = -1$ only ;; $x = 2$ only ;; A relative minimum needs $f'$ to change from $-$ to $+$. That happens only at $x = 5$. At $x = 2$ the sign does not change.
? M N The graph of $f'$, the derivative of $f$, is shown for $0 \le x \le 8$.[[fp f']]What does $f$ have at $x = 4$? ;; A horizontal tangent line, but no relative extremum ;; A relative maximum ;; A relative minimum ;; A corner ;; $f'(4) = 0$, so the tangent line is horizontal. But $f'$ is negative on both sides of $4$, so $f$ is falling before and after.
? M N $f(x) = x^4 - 4x^3$. Which statement is true? ;; $f$ has a relative minimum at $x = 3$ and no other relative extremum ;; $f$ has a relative maximum at $x = 0$ and a relative minimum at $x = 3$ ;; $f$ has a relative minimum at $x = 0$ and at $x = 3$ ;; $f$ has a relative minimum at $x = 4$ only ;; $f'(x) = 4x^2(x - 3)$. The factor $x^2$ does not change sign at $0$, so only $x = 3$ gives an extremum ($-$ to $+$). %% d(x**4-4*x**3) ~ 4*x**2*(x-3)
? M N For $0 < x < 2\pi$, where does $f(x) = x - 2\sin x$ have a relative minimum? ;; $x = \dfrac{\pi}{3}$ ;; $x = \dfrac{5\pi}{3}$ ;; $x = \dfrac{\pi}{6}$ ;; $x = \dfrac{\pi}{2}$ ;; $f'(x) = 1 - 2\cos x = 0$ at $\frac{\pi}{3}$ and $\frac{5\pi}{3}$. $f'$ changes from $-$ to $+$ at $\frac{\pi}{3}$, and from $+$ to $-$ at $\frac{5\pi}{3}$. %% D(x-2*sin(x),pi/3) ~ 0 ; diff(x-2*sin(x),x,2).subs(x,pi/3) ~ sqrt(3)
? M N $f$ is differentiable and $f'(c) = 0$. Which is a correct reason to say that $f$ has a relative maximum at $x = c$? ;; $f'$ changes from positive to negative at $x = c$ ;; $f'(c) = 0$ ;; $f$ changes from positive to negative at $x = c$ ;; $f'$ changes from negative to positive at $x = c$ ;; On the exam, name the function and the sign change: "$f'$ changes from positive to negative". $f'(c) = 0$ alone is not enough.
? M C $f'(x) = x^2 - 5\sin x$ for $0 < x < 4$. At which $x$ does $f$ have a relative minimum? ;; $x = 2.086$ ;; $x = 1.111$ ;; $x = 3.142$ ;; $f$ has no relative minimum ;; A calculator gives $f'(x) = 0$ at $x \approx 2.086$. $f'$ is negative before it and positive after it. $x = 1.111$ is where $f'$ itself is smallest. %% 2.085935**2 ~ 5*sin(2.085935) ; crossings(x**2-5*sin(x),.001,4) ~ 1 ; 2*1.110511 ~ 5*cos(1.110511)
? H C $f'(x) = \sin\left(\dfrac{x^2}{2}\right)$ for $0 < x < 4$. At which $x$ does $f$ have a relative **minimum**? ;; $x = 3.545$ ;; $x = 2.507$ ;; $x = 1.772$ ;; $x = 3.070$ ;; $f'(x) = 0$ at $x \approx 2.507$ and $x \approx 3.545$. $f'$ changes from $+$ to $-$ at $2.507$ (a maximum) and from $-$ to $+$ at $3.545$ (a minimum). %% crossings(sin(x**2/2),.001,4) ~ 2 ; 3.544908**2/2 ~ 2*pi ; 2.506628**2/2 ~ pi
? H N $f(x) = 3x^{2/3} - 2x$. Which statement is true? ;; $f$ has a relative minimum at $x = 0$ and a relative maximum at $x = 1$ ;; $f$ has a relative maximum at $x = 1$ and no other relative extremum ;; $f$ has a relative maximum at $x = 0$ and a relative minimum at $x = 1$ ;; $f$ has a relative minimum at $x = 1$ and no other relative extremum ;; $f'(x) = 2x^{-1/3} - 2$. It does not exist at $0$ and is $0$ at $1$. The signs are $-$ for $x < 0$, $+$ for $0 < x < 1$ and $-$ for $x > 1$. %% D(3*x**R(2,3)-2*x,1) ~ 0 ; D(3*x**R(2,3)-2*x,R(1,8)) ~ 2 ; D(3*x**R(2,3)-2*x,8) ~ -1
? H N $f(x) = ax^2 + bx$ has a relative maximum value of $8$ at $x = 2$. What are $a$ and $b$? ;; $a = -2$ and $b = 8$ ;; $a = 2$ and $b = 0$ ;; $a = -2$ and $b = 4$ ;; $a = 2$ and $b = -8$ ;; $f(2) = 4a + 2b = 8$ and $f'(2) = 4a + b = 0$. Subtract: $b = 8$, so $a = -2$. Since $a < 0$, it is a maximum. %% -2*4+8*2 ~ 8 ; D(-2*x**2+8*x,2) ~ 0
! N Relative extrema from the graph of f'
The graph of $f'$, the derivative of a continuous function $f$, is shown for $0 \le x \le 8$.

![Graph of f'](/course-img/ap-calc/u5-fp.svg)

**Part A** Find the value of $x$ in $(0, 8)$ where $f$ has a relative maximum. Give a reason.

**Part B** Find the value of $x$ in $(0, 8)$ where $f$ has a relative minimum. Give a reason.

**Part C** A student says that $f$ also has a relative extremum at $x = 4$, because $f'(4) = 0$. Is the student correct? Explain.
- A: x = 1
- A: Because f' changes from positive to negative there
- B: x = 6, because f' changes from negative to positive there
- C: No, because f' is negative on both sides of x = 4 (it does not change sign)
>
**A** $x = 1$, because $f'$ changes from positive to negative there.

**B** $x = 6$, because $f'$ changes from negative to positive there.

**C** No. $f'(4) = 0$, but $f'$ is negative just before and just after $x = 4$. There is no sign change, so $f$ has no relative extremum there.
# 5.5 Using the Candidates Test to Determine Absolute (Global) Extrema | more
? L N The graph of $f$ on $[0, 8]$ is shown.[[closed f]]At which $x$ does $f$ have its absolute **minimum** on $[0, 8]$? ;; $x = 5$ ;; $x = 1$ ;; $x = 0$ ;; $x = 8$ ;; The lowest point is $(5, 1)$. The minimum happens at $x = 5$, and the minimum value is $1$.
? L N $f$ is continuous on $[0, 6]$, and its only critical points are $x = 2$ and $x = 5$.¶¶| $x$ | $0$ | $2$ | $5$ | $6$ |¶|---|---|---|---|---|¶| $f(x)$ | $3$ | $-1$ | $7$ | $4$ |¶¶What is the absolute maximum value of $f$ on $[0, 6]$? ;; $7$ ;; $5$ ;; $4$ ;; $6$ ;; The candidates are the endpoints and the critical points. The greatest value in the table is $7$, at $x = 5$.
? M N What is the absolute maximum value of $f(x) = x^3 - 3x + 1$ on $[0, 3]$? ;; $19$ ;; $1$ ;; $3$ ;; $-1$ ;; Candidates: $f(0) = 1$, $f(1) = -1$ and $f(3) = 19$. The critical point $x = -1$ is not in the interval, so $3$ is not used. %% 27-9+1 ~ 19 ; D(x**3-3*x+1,1) ~ 0
? M N What is the absolute maximum value of $f(x) = x\sqrt{8 - x^2}$ on $[0, 2\sqrt{2}]$? ;; $4$ ;; $2$ ;; $0$ ;; $2\sqrt{2}$ ;; $f'(x) = \dfrac{8 - 2x^2}{\sqrt{8 - x^2}} = 0$ at $x = 2$. $f(2) = 2\sqrt{4} = 4$, and both endpoints give $0$. %% D(x*sqrt(8-x**2),2) ~ 0 ; 2*sqrt(8-4) ~ 4
? M N What is the absolute minimum value of $f(x) = \sin x + \cos x$ on $[0, \pi]$? ;; $-1$ ;; $1$ ;; $-\sqrt{2}$ ;; $0$ ;; $f'(x) = \cos x - \sin x = 0$ at $\frac{\pi}{4}$. Candidates: $f(0) = 1$, $f\left(\frac{\pi}{4}\right) = \sqrt{2}$ and $f(\pi) = -1$. $-\sqrt{2}$ happens at $\frac{5\pi}{4}$, outside the interval. %% sin(pi)+cos(pi) ~ -1 ; D(sin(x)+cos(x),pi/4) ~ 0
? M N To find the absolute maximum of $f(x) = x^3 - 12x$ on $[-3, 5]$, a student finds $f(-2) = 16$ and $f(2) = -16$ and answers $16$. What is wrong? ;; The student did not check the endpoints; the answer is $f(5) = 65$ ;; The critical points are wrong; the answer is $f(0) = 0$ ;; The student did not check the endpoints; the answer is $f(-3) = 9$ ;; Nothing is wrong ;; Candidates are critical points **and** endpoints: $f(-3) = 9$, $f(-2) = 16$, $f(2) = -16$ and $f(5) = 65$. %% 125-60 ~ 65 ; -27+36 ~ 9 ; -8+24 ~ 16
? M C What is the absolute maximum value of $f(x) = x\cos x$ on $[0, 5]$? ;; $1.418$ ;; $0.561$ ;; $0.860$ ;; $5.000$ ;; $f'(x) = 0$ at $x \approx 0.860$ and $x \approx 3.426$. The values are $f(0) = 0$, $f(0.860) \approx 0.561$, $f(3.426) \approx -3.288$ and $f(5) \approx 1.418$. The greatest is at the endpoint. %% 5*cos(5) ~ 1.41831 ; D(x*cos(x),.860334) ~ 0 ; D(x*cos(x),3.425618) ~ 0
? H C For $0 \le x \le 2$, what is the greatest vertical distance between the graphs of $y = \sin x$ and $y = \dfrac{x}{3}$? ;; $0.532$ ;; $1.231$ ;; $0.243$ ;; $0.943$ ;; Let $D(x) = \sin x - \frac{x}{3}$, which is not negative here. $D'(x) = 0$ at $x \approx 1.231$. Compare $D(0) = 0$, $D(1.231) \approx 0.532$ and $D(2) \approx 0.243$. %% D(sin(x)-x/3,1.230959) ~ 0 ; sin(1.230959)-1.230959/3 ~ .532489 ; sin(2)-2/3 ~ .242631
? H N $f$ is differentiable for all $x > 0$. Its only critical point is $x = 4$, and $f$ has a relative minimum there. Which must be true? ;; $f(4)$ is the absolute minimum value of $f$ for $x > 0$ ;; $f$ has an absolute maximum for $x > 0$ ;; $f(4) = 0$ ;; Nothing more can be said, because the interval is not closed ;; With no other critical point, $f$ is decreasing on $(0, 4)$ and increasing on $(4, \infty)$. So no other value is smaller. This argument is useful when there are no endpoints.
? H N The absolute minimum value of $f(x) = x^3 - 3x^2 + k$ on $[-1, 3]$ is $2$. What is $k$? ;; $6$ ;; $2$ ;; $-2$ ;; $4$ ;; $f'(x) = 3x(x - 2)$. Candidates: $f(-1) = k - 4$, $f(0) = k$, $f(2) = k - 4$ and $f(3) = k$. The minimum is $k - 4 = 2$, so $k = 6$. %% -1-3+6 ~ 2 ; 8-12+6 ~ 2 ; 27-27+6 ~ 6
! N The Candidates Test
Let $f(x) = x^3 - 6x^2 + 9x + 2$ on the interval $[0, 5]$.

**Part A** Find the critical points of $f$ in $(0, 5)$.

**Part B** Find the absolute maximum value and the absolute minimum value of $f$ on $[0, 5]$. Show the values that you compare.

**Part C** What is the absolute maximum value of $f$ if the interval is $[0, 3]$ instead?
- A: x = 1 and x = 3
- B: Absolute maximum 22 (at x = 5), after comparing f at critical points and endpoints
- B: Absolute minimum 2 (at x = 0 and x = 3)
- C: 6 (at x = 1)
>
**A** $f'(x) = 3x^2 - 12x + 9 = 3(x - 1)(x - 3) = 0$ at $x = 1$ and $x = 3$.

**B** $f(0) = 2$, $f(1) = 6$, $f(3) = 2$ and $f(5) = 22$. The absolute maximum value is $22$, and the absolute minimum value is $2$.

**C** On $[0, 3]$ the candidates are $f(0) = 2$, $f(1) = 6$ and $f(3) = 2$. The absolute maximum value is $6$.
%% 125-150+45+2 ~ 22 ; 1-6+9+2 ~ 6 ; 27-54+27+2 ~ 2
# 5.6 Determining Concavity of Functions over Their Domains | more
? L N On which interval is the graph of $f(x) = x^3 + 6x^2$ concave up? ;; $(-2, \infty)$ ;; $(-\infty, -2)$ ;; $(0, \infty)$ ;; $(-4, 0)$ ;; $f''(x) = 6x + 12 > 0$ when $x > -2$. %% diff(x**3+6*x**2,x,2) ~ 6*(x+2)
? L N $f''(x) > 0$ for all $x$ in $(2, 6)$. Which must be true on $(2, 6)$? ;; $f'$ is increasing ;; $f$ is increasing ;; $f'(x) > 0$ ;; $f(x) > 0$ ;; $f''$ is the derivative of $f'$, so a positive $f''$ means that $f'$ is increasing. It does not tell us the sign of $f$ or of $f'$.
? M N The graph of $f''$, the second derivative of $f$, is shown.[[fpp f'']]At which $x$-values does the graph of $f$ have a point of inflection? ;; $x = -2$ only ;; $x = -2$ and $x = 1$ ;; $x = 1$ only ;; $x = -1$ and $x = 1$ ;; A point of inflection needs $f''$ to change sign. It does at $x = -2$. At $x = 1$ the graph only touches the axis and stays positive.
? M N The graph of $f'$, the derivative of $f$, is shown for $0 \le x \le 8$.[[fp f']]On which intervals is the graph of $f$ concave up? ;; $(2, 4)$ and $(5, 8)$ ;; $(0, 1)$ and $(6, 8)$ ;; $(0, 2)$ and $(4, 5)$ ;; $(6, 8)$ only ;; $f$ is concave up where $f'$ is **increasing**, so look for where this graph goes up. $(0, 1)$ and $(6, 8)$ are where $f$ is increasing.
? M N What are the $x$-coordinates of the points of inflection of the graph of $f(x) = x^4 - 6x^2$? ;; $-1$ and $1$ ;; $-\sqrt{3}$, $0$ and $\sqrt{3}$ ;; $0$ only ;; $-\sqrt{6}$ and $\sqrt{6}$ ;; $f''(x) = 12x^2 - 12 = 12(x - 1)(x + 1)$ changes sign at $-1$ and at $1$. The second choice gives the critical points. %% diff(x**4-6*x**2,x,2) ~ 12*(x-1)*(x+1)
? M N A student says: "For $f(x) = x^6$, $f''(0) = 0$, so the graph has a point of inflection at $x = 0$." Which is correct? ;; There is no point of inflection, because $f''(x) = 30x^4$ does not change sign at $0$ ;; The student is correct ;; There is no point of inflection, because $f''(0)$ does not exist ;; There is a point of inflection, but only because $f'(0) = 0$ ;; $f'' = 0$ only gives a candidate. $30x^4$ is positive on both sides of $0$, so the graph is concave up on both sides. %% diff(x**6,x,2) ~ 30*x**4
? M C $f''(x) = x - 3\cos x$ for $0 < x < 3$. On which interval is the graph of $f$ concave down? ;; $(0, 1.170)$ ;; $(1.170, 3)$ ;; $(0, 1.571)$ ;; $(0, 3)$ ;; $f''(x) = 0$ at $x \approx 1.170$. For example, $f''(0.5) \approx -2.13$ is negative, so the graph is concave down before $1.170$. %% 1.170121 ~ 3*cos(1.170121) ; .5-3*cos(.5) ~ -2.13275
? H C $f'(x) = \sin(x^2)$. How many points of inflection does the graph of $f$ have for $0 < x < 3$? ;; $3$ ;; $2$ ;; $4$ ;; $1$ ;; $f''(x) = 2x\cos(x^2)$. Count its sign changes on $(0, 3)$: $x \approx 1.253$, $2.171$ and $2.802$. The zeros of $f'$ itself give $2$, which is a different question. %% crossings(2*x*cos(x**2),.001,3) ~ 3 ; crossings(sin(x**2),.001,3) ~ 2
? H N The graph of $f(x) = ax^3 + bx^2$ has a point of inflection at $(1, 4)$. What are $a$ and $b$? ;; $a = -2$ and $b = 6$ ;; $a = 2$ and $b = 2$ ;; $a = -8$ and $b = 12$ ;; $a = 6$ and $b = -2$ ;; $f(1) = a + b = 4$, and $f''(1) = 6a + 2b = 0$ gives $b = -3a$. So $-2a = 4$, $a = -2$ and $b = 6$. %% -2+6 ~ 4 ; diff(-2*x**3+6*x**2,x,2).subs(x,1) ~ 0
? H N What are the $x$-coordinates of the points of inflection of the graph of $f(x) = x^2e^x$? ;; $-2 - \sqrt{2}$ and $-2 + \sqrt{2}$ ;; $-2$ and $0$ ;; $0$ only ;; $2 - \sqrt{2}$ and $2 + \sqrt{2}$ ;; $f'(x) = (x^2 + 2x)e^x$ and $f''(x) = (x^2 + 4x + 2)e^x$. The quadratic formula gives $x = -2 \pm \sqrt{2}$, and the sign changes at both. %% diff(x**2*exp(x),x,2) ~ (x**2+4*x+2)*exp(x) ; (-2+sqrt(2))**2+4*(-2+sqrt(2))+2 ~ 0
! N Concavity and points of inflection
Let $f(x) = x^4 - 4x^3$.

**Part A** Find $f''(x)$.

**Part B** On which interval is the graph of $f$ concave down? Give a reason.

**Part C** Find the coordinates of all points of inflection.
- A: f''(x) = 12x^2 - 24x
- B: (0, 2), because f''(x) < 0 there
- C: Uses the sign changes of f'' at x = 0 and x = 2
- C: Points (0, 0) and (2, -16)
>
**A** $f'(x) = 4x^3 - 12x^2$ and $f''(x) = 12x^2 - 24x = 12x(x - 2)$.

**B** $f''(x) < 0$ for $0 < x < 2$, so the graph is concave down on $(0, 2)$.

**C** $f''$ changes sign at $x = 0$ and at $x = 2$. $f(0) = 0$ and $f(2) = 16 - 32 = -16$. The points are $(0, 0)$ and $(2, -16)$.
%% diff(x**4-4*x**3,x,2) ~ 12*x*(x-2) ; 16-32 ~ -16
# 5.7 Using the Second Derivative Test to Determine Extrema | more
? L N $f(x) = x^3 - 12x$ has a critical point at $x = -2$. What does the Second Derivative Test show? ;; $f''(-2) = -12$, so $f$ has a relative maximum ;; $f''(-2) = -12$, so $f$ has a relative minimum ;; $f''(-2) = 0$, so the test gives no conclusion ;; $f''(-2) = 12$, so $f$ has a relative minimum ;; $f''(x) = 6x$, so $f''(-2) = -12 < 0$. Concave down with a horizontal tangent means a maximum. %% diff(x**3-12*x,x,2).subs(x,-2) ~ -12 ; D(x**3-12*x,-2) ~ 0
? L N $f'(3) = 2$ and $f''(3) = -1$. What does $f$ have at $x = 3$? ;; No relative extremum, because $f'(3) \ne 0$ ;; A relative maximum, because $f''(3) < 0$ ;; A relative minimum, because $f'(3) > 0$ ;; A point of inflection ;; The Second Derivative Test can be used only where $f'(x) = 0$. Here $f$ is increasing at $x = 3$.
? M N $f(x) = xe^{-x}$ has one critical point, at $x = 1$. What is $f''(1)$, and what does $f$ have there? ;; $-\dfrac{1}{e}$; a relative maximum ;; $\dfrac{1}{e}$; a relative minimum ;; $-\dfrac{1}{e}$; a relative minimum ;; $0$; no conclusion ;; $f'(x) = (1 - x)e^{-x}$ and $f''(x) = (x - 2)e^{-x}$. So $f''(1) = -e^{-1} < 0$. %% diff(x*exp(-x),x,2).subs(x,1) ~ -1/E
? M N $f(x) = x^4 - 2x^2$. Which statement is true? ;; Relative maximum at $x = 0$; relative minima at $x = -1$ and $x = 1$ ;; Relative minimum at $x = 0$; relative maxima at $x = -1$ and $x = 1$ ;; Relative minimum at $x = 1$ only ;; Relative maximum at $x = -1$; relative minimum at $x = 1$ ;; $f''(x) = 12x^2 - 4$. At the critical points: $f''(0) = -4 < 0$ and $f''(\pm 1) = 8 > 0$. %% diff(x**4-2*x**2,x,2).subs(x,0) ~ -4 ; diff(x**4-2*x**2,x,2).subs(x,1) ~ 8 ; D(x**4-2*x**2,1) ~ 0
? M N $f(x) = e^x - 3x$. Which statement is true? ;; $f$ has a relative minimum at $x = \ln 3$ ;; $f$ has a relative maximum at $x = \ln 3$ ;; $f$ has a relative minimum at $x = 3$ ;; $f$ has no relative extremum ;; $f'(x) = e^x - 3 = 0$ at $x = \ln 3$. $f''(x) = e^x$, so $f''(\ln 3) = 3 > 0$. %% D(exp(x)-3*x,log(3)) ~ 0 ; diff(exp(x)-3*x,x,2).subs(x,log(3)) ~ 3
? M N Some values of the continuous functions $f'$ and $f''$ are shown.¶¶| $x$ | $1$ | $3$ | $6$ |¶|---|---|---|---|¶| $f'(x)$ | $0$ | $0$ | $4$ |¶| $f''(x)$ | $5$ | $0$ | $-2$ |¶¶At which of these $x$-values does the Second Derivative Test show a relative extremum? ;; $x = 1$ only ;; $x = 1$ and $x = 3$ ;; $x = 1$ and $x = 6$ ;; $x = 6$ only ;; At $1$: $f' = 0$ and $f'' > 0$, a minimum. At $3$: $f'' = 0$, so there is no conclusion. At $6$: $f' \ne 0$, so it is not an extremum.
? M C For $0 < x < 3$, $f(x) = x^2 + 4\cos x$ has one critical point $c$. What is $f''(c)$, and what does $f$ have at $x = c$? ;; $3.276$; a relative minimum ;; $-3.276$; a relative maximum ;; $1.895$; a relative minimum ;; $2.316$; a relative minimum ;; $f'(x) = 2x - 4\sin x = 0$ at $c \approx 1.895$. $f''(x) = 2 - 4\cos x$, so $f''(c) \approx 3.276 > 0$. $1.895$ is $c$ itself. %% D(x**2+4*cos(x),1.895494) ~ 0 ; 2-4*cos(1.895494) ~ 3.27609
? H C For $0 < x < 6$, $f(x) = \sin x + \ln x$ has two critical points. Which statement is true? ;; Relative maximum at $x \approx 2.074$ and relative minimum at $x \approx 4.488$ ;; Relative minimum at $x \approx 2.074$ and relative maximum at $x \approx 4.488$ ;; Relative maximum at both points ;; Relative maximum at $x \approx 1.571$ and relative minimum at $x \approx 4.712$ ;; Solve $\cos x + \dfrac{1}{x} = 0$. Then $f''(x) = -\sin x - \dfrac{1}{x^2}$ gives $f''(2.074) \approx -1.109$ and $f''(4.488) \approx 0.925$. %% D(sin(x)+log(x),2.073933) ~ 0 ; D(sin(x)+log(x),4.48767) ~ 0 ; -sin(4.48767)-1/4.48767**2 ~ .925202
? H N $f'(3) = 0$, $f''(3) = -2$ and $g(x) = e^{f(x)}$. What does $g$ have at $x = 3$? ;; A relative maximum ;; A relative minimum ;; No critical point ;; It depends on the value of $f(3)$ ;; $g' = e^ff'$, so $g'(3) = 0$. $g'' = e^f(f')^2 + e^ff''$, so $g''(3) = -2e^{f(3)}$. This is negative for every value of $f(3)$. %% diff(exp(7-(x-3)**2),x,2).subs(x,3) ~ -2*exp(7)
? H N $f$ is twice differentiable for all $x$. Its only critical point is $x = 5$, and $f''(5) = -4$. Which must be true? ;; $f(5)$ is the absolute maximum value of $f$ ;; $f(5)$ is a relative maximum, but maybe not the absolute maximum ;; $f$ is concave down for all $x$ ;; $f(5) > 0$ ;; The test gives a relative maximum at $5$. With no other critical point, $f$ increases before $5$ and decreases after it. So the relative maximum is also the absolute maximum.
! N The Second Derivative Test
Let $f(x) = 2x^3 + 3x^2 - 36x$.

**Part A** Find the critical points of $f$.

**Part B** Use the Second Derivative Test to classify each critical point.

**Part C** Let $h(x) = x^4$. Explain why the Second Derivative Test gives no conclusion at $x = 0$, and show another way that $h$ has a relative minimum there.
- A: x = -3 and x = 2
- B: f''(-3) = -30 < 0, so a relative maximum at x = -3
- B: f''(2) = 30 > 0, so a relative minimum at x = 2
- C: h''(0) = 0 gives no conclusion, but h'(x) = 4x^3 changes from negative to positive at 0
>
**A** $f'(x) = 6x^2 + 6x - 36 = 6(x + 3)(x - 2) = 0$, so $x = -3$ and $x = 2$.

**B** $f''(x) = 12x + 6$. $f''(-3) = -30 < 0$, so $f$ has a relative maximum at $x = -3$. $f''(2) = 30 > 0$, so $f$ has a relative minimum at $x = 2$.

**C** $h''(x) = 12x^2$ and $h''(0) = 0$, so the test gives no conclusion. $h'(x) = 4x^3$ is negative for $x < 0$ and positive for $x > 0$, so $h$ has a relative minimum at $x = 0$.
%% d(2*x**3+3*x**2-36*x) ~ 6*(x+3)*(x-2) ; diff(2*x**3+3*x**2-36*x,x,2).subs(x,-3) ~ -30 ; diff(2*x**3+3*x**2-36*x,x,2).subs(x,2) ~ 30
# 5.8 Sketching Graphs of Functions and Their Derivatives | more
? L N $f'(x) > 0$ and $f''(x) > 0$ on an interval. Which describes the graph of $f$ there? ;; It rises and gets steeper ;; It rises and gets less steep ;; It falls and gets steeper ;; It falls and gets less steep ;; $f' > 0$ means rising. $f'' > 0$ means that the slope is increasing, so a rising graph gets steeper.
? L N The graph of $f$ is a parabola that opens up, with its vertex at $x = 3$. Which describes the graph of $f'$? ;; A line with positive slope that crosses the $x$-axis at $x = 3$ ;; A line with negative slope that crosses the $x$-axis at $x = 3$ ;; A parabola with its vertex at $x = 3$ ;; A horizontal line ;; For example, $f(x) = (x - 3)^2$ gives $f'(x) = 2(x - 3)$. The slope of $f$ is negative before $3$, zero at $3$ and positive after $3$. %% d((x-3)**2) ~ 2*(x-3)
? M N The first picture shows the graph of $f$.[[sketch f]]Which of these is the graph of $f'$?[[four four possible derivatives, A to D]] ;; Graph C ;; Graph A ;; Graph B ;; Graph D ;; $f$ has horizontal tangents at $x = -1$ and $x = 1$, so $f'$ is $0$ there. $f$ falls between them, so $f'$ is negative there. Only Graph C fits. Graph A has the opposite signs. %% d(x**3/3-x) ~ x**2-1
? M N The graph of $f'$, the derivative of a continuous function $f$, is shown.[[fp f']]Which order is correct? ;; $f(6) < f(4) < f(1)$ ;; $f(1) < f(4) < f(6)$ ;; $f(1) = f(4) = f(6)$ ;; $f(4) < f(6) < f(1)$ ;; $f'$ is negative between $x = 1$ and $x = 6$ (except at $x = 4$), so $f$ is falling all the way. $f'(1) = f'(4) = f'(6) = 0$ says that the slopes are equal, not the values.
? M N The graph of $f'$, the derivative of $f$, is made of line segments.[[fp f']]What is $f''(3)$? ;; $1$ ;; $-1$ ;; $0$ ;; $2$ ;; $f''(3)$ is the slope of the graph of $f'$ at $x = 3$. From $(2, -2)$ to $(4, 0)$ the slope is $\dfrac{0 - (-2)}{4 - 2} = 1$. $-1$ is the height, $f'(3)$. %% (0+2)/(4-2) ~ 1
? M N The graph of $f''$, the second derivative of $f$, is shown for $-2.7 \le x \le 2.9$.[[fpp f'']]At which $x$ does $f'$ have a relative minimum? ;; $x = -2$ ;; $x = 1$ ;; $x = -1$ ;; $f'$ has no relative minimum ;; $f''$ is the derivative of $f'$. $f'$ has a relative minimum where $f''$ changes from negative to positive, and that is only at $x = -2$.
? M C $f'(x) = \ln(x^2 + 1) - 1$. At which $x$ does the graph of $f$ have a relative maximum? ;; $x = -1.311$ ;; $x = 1.311$ ;; $x = 0$ ;; $f$ has no relative maximum ;; $f'(x) = 0$ at $x \approx \pm 1.311$. $f'$ is positive before $-1.311$ and negative after it, so the maximum is at $-1.311$. At $x = 1.311$ there is a minimum. %% log(1.310832**2+1) ~ 1 ; crossings(log(x**2+1)-1,-3,3) ~ 2
? H C The graph of $f(x) = \dfrac{10}{1 + 9e^{-x}}$ is increasing for all $x$. At which $x$ is the graph steepest? ;; $x = 2.197$ ;; $x = 0$ ;; $x = 4.394$ ;; $x = 5.000$ ;; The graph is steepest where $f'$ has its maximum. Graph $f'$ on a calculator and find its highest point, $x \approx 2.197$. There $f''$ changes from positive to negative. %% diff(10/(1+9*exp(-x)),x,2).subs(x,2.1972246) ~ 0
? H N The graph of $f'$ touches the $x$-axis at $x = 2$ without crossing it. It crosses the $x$-axis from below to above at $x = 5$, and it has no other zeros. Which describes $f$? ;; A horizontal tangent but no extremum at $x = 2$, and a relative minimum at $x = 5$ ;; A relative maximum at $x = 2$ and a relative minimum at $x = 5$ ;; A relative minimum at $x = 2$ and at $x = 5$ ;; No extremum at $x = 2$, and a relative maximum at $x = 5$ ;; At $x = 2$, $f'$ is $0$ but does not change sign. At $x = 5$, $f'$ changes from negative to positive. For example, $f'(x) = (x - 2)^2(x - 5)$.
? H N $f$ is a cubic polynomial with a relative maximum at $x = 1$ and a relative minimum at $x = 5$. At which $x$ does its graph have a point of inflection? ;; $x = 3$ ;; $x = 2$ ;; $x = 4$ ;; It cannot be determined ;; $f'(x) = k(x - 1)(x - 5)$ is a parabola. Its lowest point is halfway between its zeros, at $x = 3$, and there $f''$ changes sign. %% D((x-1)*(x-5),3) ~ 0
! N Describing f from the graph of f'
The graph of $f'$, the derivative of a continuous function $f$, is shown for $0 \le x \le 8$. It is made of line segments.

![Graph of f'](/course-img/ap-calc/u5-fp.svg)

**Part A** On which intervals is $f$ increasing? Give a reason.

**Part B** On which intervals is the graph of $f$ concave down? Give a reason.

**Part C** Find the $x$-coordinates of all points of inflection of the graph of $f$.
- A: 0 < x < 1 and 6 < x < 8, because f'(x) > 0 there
- B: 0 < x < 2 and 4 < x < 5
- B: Because f' is decreasing there
- C: x = 2, x = 4 and x = 5
>
**A** $f$ is increasing on $(0, 1)$ and $(6, 8)$, because $f'(x) > 0$ there.

**B** The graph of $f$ is concave down on $(0, 2)$ and $(4, 5)$, because $f'$ is decreasing there.

**C** $f'$ changes between decreasing and increasing at $x = 2$, $x = 4$ and $x = 5$, so these are the points of inflection.
# 5.9 Connecting a Function, Its First Derivative, and Its Second Derivative | more
? L N The graph of $f$ is shown with four points marked.[[points f]]At which point is $f'(x) < 0$ and $f''(x) > 0$? ;; $C$ ;; $A$ ;; $B$ ;; $D$ ;; We need a falling graph that is concave up. The graph falls at $B$ and $C$. It is concave down at $B$ and concave up at $C$. %% D(x**3-6*x**2+9*x+1,2.5) ~ -2.25 ; diff(x**3-6*x**2+9*x+1,x,2).subs(x,2.5) ~ 3
? L N The graph of $f$ is shown with four points marked.[[points f]]At which point is $f'(x) > 0$ and $f''(x) < 0$? ;; $A$ ;; $B$ ;; $C$ ;; $D$ ;; We need a rising graph that is concave down. The graph rises at $A$ and $D$. It is concave down at $A$ and concave up at $D$. %% D(x**3-6*x**2+9*x+1,.4) ~ 4.68 ; diff(x**3-6*x**2+9*x+1,x,2).subs(x,.4) ~ -9.6
? M N $f'$ is continuous and strictly decreasing. Some of its values are shown.¶¶| $x$ | $1$ | $2$ | $3$ | $4$ |¶|---|---|---|---|---|¶| $f'(x)$ | $5$ | $3$ | $0$ | $-2$ |¶¶Which is true about the graph of $f$ on $(1, 4)$? ;; It is concave down, with a relative maximum at $x = 3$ ;; It is concave down, with a relative minimum at $x = 3$ ;; It is concave up, with a relative maximum at $x = 3$ ;; It is decreasing on the whole interval ;; $f'$ is decreasing, so $f$ is concave down. $f'$ changes from positive to negative at $x = 3$, so $f$ has a relative maximum there.
? M N $f''(x) > 0$ for all $x$, and $f'(2) = 0$. Which must be true? ;; $f$ is decreasing for $x < 2$ and increasing for $x > 2$ ;; $f$ is increasing for all $x$ ;; $f(2) = 0$ ;; $f$ has a point of inflection at $x = 2$ ;; $f'$ is increasing and equals $0$ at $2$. So $f'$ is negative before $2$ and positive after it. $f$ has its minimum at $2$.
? M N $f(3) = 5$, $f'(3) = 2$ and $f''(x) < 0$ for all $x$. Which could be the value of $f(4)$? ;; $6$ ;; $7$ ;; $8$ ;; $9$ ;; The tangent line at $x = 3$ has height $5 + 2(1) = 7$ at $x = 4$. The graph is concave down, so it is below the tangent line. So $f(4) < 7$. %% 5+2*(4-3) ~ 7
? M N A student says: "$f''(x) < 0$ on $(0, 5)$, so $f$ is decreasing on $(0, 5)$." Which function shows that the student is wrong? ;; $f(x) = 10x - x^2$ ;; $f(x) = x^2 - 10x$ ;; $f(x) = -x^2$ ;; $f(x) = x^3$ ;; For $10x - x^2$, $f''(x) = -2 < 0$, but $f'(x) = 10 - 2x > 0$ on $(0, 5)$. So $f$ is increasing there. $f''$ tells us about $f'$, not about $f$. %% D(10*x-x**2,1) ~ 8 ; diff(10*x-x**2,x,2) ~ -2
? M C At $x = 2$, which describes the graph of $f(x) = x^2\cos x$? ;; Falling and concave down ;; Falling and concave up ;; Rising and concave down ;; Rising and concave up ;; $f'(2) = 4\cos 2 - 4\sin 2 \approx -5.302$ and $f''(2) \approx -6.442$. Both are negative. Use radian mode. %% D(x**2*cos(x),2) ~ -5.30178 ; diff(x**2*cos(x),x,2).subs(x,2) ~ -6.44209
? H C $f'(x) = \cos x - 0.2x$ for $0 < x < 5$. On which interval is the graph of $f$ both falling and concave up? ;; $(3.343, 5)$ ;; $(1.306, 5)$ ;; $(1.306, 3.343)$ ;; $(0, 1.306)$ ;; Falling: $f'(x) < 0$ for $1.306 < x < 5$. Concave up: $f''(x) = -\sin x - 0.2 > 0$ for $3.343 < x < 5$. Both are true on $(3.343, 5)$. %% cos(1.30644) ~ .2*1.30644 ; -sin(3.342951)-.2 ~ 0 ; crossings(cos(x)-.2*x,.001,5) ~ 1
? H N For all $x$, $f(x) > 0$, $f'(x) < 0$ and $f''(x) > 0$. Let $g(x) = \left(f(x)\right)^2$. Which describes the graph of $g$? ;; Decreasing and concave up ;; Decreasing and concave down ;; Increasing and concave up ;; It cannot be determined ;; $g' = 2ff'$ is (positive)(negative), so it is negative. $g'' = 2(f')^2 + 2ff''$ is a sum of positive terms, so it is positive. For example, $f(x) = e^{-x}$. %% diff(exp(-x)**2,x,2) ~ 2*exp(-x)**2+2*exp(-x)*exp(-x)
? H N $f'(x) = 4 - f(x)$ for all $x$, and $f(0) = 1$. At $x = 0$ the graph of $f$ is ;; increasing and concave down ;; increasing and concave up ;; decreasing and concave down ;; decreasing and concave up ;; $f'(0) = 4 - 1 = 3 > 0$. Differentiate the equation: $f''(x) = -f'(x)$, so $f''(0) = -3 < 0$. %% D(4-3*exp(-x),0) ~ 3 ; diff(4-3*exp(-x),x,2).subs(x,0) ~ -3
! N Using f' and f'' together
A function $f$ has derivative $f'(x) = (x - 2)e^x$ for all $x$, and $f(1) = 3$.

**Part A** At which $x$ does $f$ have a relative minimum? Give a reason.

**Part B** Find $f''(x)$. On which interval is the graph of $f$ concave up?

**Part C** Describe the graph of $f$ on $1 < x < 2$: is it rising or falling, and is it concave up or concave down?
- A: x = 2, because f' changes from negative to positive there
- B: f''(x) = (x - 1)e^x, or an equal expression
- B: Concave up for x > 1
- C: Falling and concave up
>
**A** $e^x > 0$, so $f'$ has the sign of $x - 2$. $f'$ changes from negative to positive at $x = 2$, so $f$ has a relative minimum there.

**B** $f''(x) = e^x + (x - 2)e^x = (x - 1)e^x$. This is positive for $x > 1$, so the graph is concave up on $(1, \infty)$.

**C** On $(1, 2)$, $f'(x) < 0$ and $f''(x) > 0$. The graph is falling and concave up.
%% d((x-2)*exp(x)) ~ (x-1)*exp(x)
# 5.10 Introduction to Optimization Problems | more
? L N A farmer uses $240$ m of fence for two equal pens next to a river, as shown. No fence is needed along the river. The whole side parallel to the river is $y$.[[fence the two pens]]Which equation connects $x$ and $y$? ;; $3x + y = 240$ ;; $2x + y = 240$ ;; $3x + 2y = 240$ ;; $xy = 240$ ;; Count the fence in the picture: three pieces of length $x$ and one side of length $y$. There is no fence along the river.
? L N A can must hold $500$ cm³, and we want to use as little metal as possible. Which is true? ;; The surface area is the quantity to minimize, and the volume gives the constraint ;; The volume is the quantity to minimize, and the surface area gives the constraint ;; The radius is the quantity to minimize ;; Both the volume and the surface area must be minimized ;; "As little metal as possible" means the least surface area. The volume is fixed at $500$, so it is the constraint.
? M N A farmer uses $240$ m of fence for two equal pens next to a river, as shown. No fence is needed along the river. The whole side parallel to the river is $y$.[[fence the two pens]]Which function gives the total area in terms of $x$? ;; $A(x) = x(240 - 3x)$ ;; $A(x) = x(240 - 2x)$ ;; $A(x) = 3x(240 - x)$ ;; $A(x) = \dfrac{x(240 - 3x)}{2}$ ;; $y = 240 - 3x$, and the total area is $xy$. Dividing by $2$ would give the area of one pen. %% 40*(240-3*40) ~ 4800
? M N A point is on the parabola $y = x^2$. Which function gives the **square** of its distance from $(0, 3)$? ;; $S(x) = x^2 + (x^2 - 3)^2$ ;; $S(x) = x^2 + x^4$ ;; $S(x) = (x - 3)^2 + x^4$ ;; $S(x) = x + (x^2 - 3)$ ;; Use the distance formula with $(x, x^2)$ and $(0, 3)$: $(x - 0)^2 + (x^2 - 3)^2$. The distance is smallest where its square is smallest.
? M N At a price of $50$ dollars, a shop sells $400$ games a month. For each $1$ dollar increase in price, it sells $5$ fewer games. Which function gives the monthly income after an increase of $x$ dollars? ;; $R(x) = (50 + x)(400 - 5x)$ ;; $R(x) = (50 + x)(400 - x)$ ;; $R(x) = x(400 - 5x)$ ;; $R(x) = (50 + 5x)(400 - x)$ ;; Income = (price)(number sold). The new price is $50 + x$, and the number sold is $400 - 5x$. %% (50+0)*(400-0) ~ 20000
? M N A wire $100$ cm long is cut in two. A piece of length $x$ is bent into a square, and the rest is bent into a circle. Which function gives the total area? ;; $A(x) = \dfrac{x^2}{16} + \dfrac{(100 - x)^2}{4\pi}$ ;; $A(x) = \dfrac{x^2}{4} + \dfrac{(100 - x)^2}{2\pi}$ ;; $A(x) = x^2 + \pi(100 - x)^2$ ;; $A(x) = \dfrac{x^2}{16} + \dfrac{(100 - x)^2}{\pi}$ ;; The square has side $\dfrac{x}{4}$. The circle has circumference $100 - x$, so $r = \dfrac{100 - x}{2\pi}$ and its area is $\pi r^2 = \dfrac{(100 - x)^2}{4\pi}$. %% (x/4)**2+pi*((100-x)/(2*pi))**2 ~ x**2/16+(100-x)**2/(4*pi)
? M C A closed cylinder must hold $355$ cm³. What is its total surface area when the radius is $3$ cm? ;; $293.215$ cm² ;; $264.941$ cm² ;; $174.882$ cm² ;; $236.667$ cm² ;; $h = \dfrac{355}{9\pi}$, so $S = 2\pi r^2 + 2\pi rh = 18\pi + \dfrac{710}{3} \approx 293.215$. $264.941$ comes from counting only one circle. %% 2*pi*9+2*pi*3*355/(9*pi) ~ 293.215 ; pi*9+710/3 ~ 264.941
? H C A closed cylinder must hold $355$ cm³, and its total surface area must be exactly $300$ cm². What is the **smallest** possible radius? ;; $2.853$ cm ;; $5.026$ cm ;; $3.837$ cm ;; $6.910$ cm ;; Solve $2\pi r^2 + \dfrac{710}{r} = 300$ with a calculator: $r \approx 2.853$ or $r \approx 5.026$. $3.837$ cm gives the least surface area, which is a different question. %% 2*pi*2.853069**2+710/2.853069 ~ 300 ; 2*pi*5.026487**2+710/5.026487 ~ 300
? H N Mia is in a boat $3$ km from the nearest point $P$ on a straight shore. She wants to reach a town $8$ km along the shore from $P$. She rows at $4$ km/h to a point $x$ km from $P$ (toward the town) and then walks at $6$ km/h. Which function gives her total time in hours? ;; $T(x) = \dfrac{\sqrt{9 + x^2}}{4} + \dfrac{8 - x}{6}$ ;; $T(x) = 4\sqrt{9 + x^2} + 6(8 - x)$ ;; $T(x) = \dfrac{3 + x}{4} + \dfrac{8 - x}{6}$ ;; $T(x) = \dfrac{\sqrt{9 + x^2}}{6} + \dfrac{8 - x}{4}$ ;; Time = distance $\div$ speed. She rows along the hypotenuse of a right triangle with legs $3$ and $x$. She walks the remaining $8 - x$. %% sqrt(9+16)/4+(8-4)/6 ~ 1.916667
? H N A poster must have $150$ in² of printed area. The margins are $3$ in at the top, $3$ in at the bottom and $2$ in on each side. If the printed part is $w$ inches wide, which function gives the area of the whole poster? ;; $A(w) = (w + 4)\left(\dfrac{150}{w} + 6\right)$ ;; $A(w) = (w + 2)\left(\dfrac{150}{w} + 3\right)$ ;; $A(w) = (w - 4)\left(\dfrac{150}{w} - 6\right)$ ;; $A(w) = (w + 6)\left(\dfrac{150}{w} + 4\right)$ ;; The printed height is $\dfrac{150}{w}$. Each margin is added twice: $2 + 2 = 4$ to the width and $3 + 3 = 6$ to the height.
! N Setting up an optimization problem
An open box has a square base of side $x$ inches and height $h$ inches. It has no top. It is made from exactly $108$ square inches of cardboard.

**Part A** Write $h$ in terms of $x$.

**Part B** Write the volume $V$ as a function of $x$ only.

**Part C** Give the domain of $V$ in this context, and find the value of $x$ where $V'(x) = 0$.
- A: h = (108 - x^2)/(4x)
- B: V(x) = 27x - x^3/4, or an equal expression
- C: Domain 0 < x < sqrt(108)
- C: x = 6
>
**A** The base and four sides use $x^2 + 4xh = 108$, so $h = \dfrac{108 - x^2}{4x}$.

**B** $V = x^2h = \dfrac{x(108 - x^2)}{4} = 27x - \dfrac{x^3}{4}$.

**C** We need $x > 0$ and $h > 0$, so $0 < x < \sqrt{108}$. $V'(x) = 27 - \dfrac{3x^2}{4} = 0$ gives $x^2 = 36$ and $x = 6$.
%% x**2*(108-x**2)/(4*x) ~ 27*x-x**3/4 ; D(27*x-x**3/4,6) ~ 0
# 5.11 Solving Optimization Problems | more
? L N A farmer uses $240$ m of fence for two equal pens next to a river, as shown. No fence is needed along the river. The total area is $A(x) = x(240 - 3x)$.[[fence the two pens]]What is the greatest possible total area? ;; $4800$ m² ;; $40$ m² ;; $7200$ m² ;; $3600$ m² ;; $A'(x) = 240 - 6x = 0$ at $x = 40$. Then $y = 120$ and $A = 40(120) = 4800$. $40$ is the value of $x$, not the area. %% D(x*(240-3*x),40) ~ 0 ; 40*(240-120) ~ 4800
? L N Two positive numbers have a product of $36$. What is the smallest possible value of their sum? ;; $12$ ;; $6$ ;; $13$ ;; $37$ ;; $S(x) = x + \dfrac{36}{x}$, and $S'(x) = 1 - \dfrac{36}{x^2} = 0$ at $x = 6$. Then $S = 6 + 6 = 12$. %% D(x+36/x,6) ~ 0 ; 6+36/6 ~ 12
? M N The monthly income of a shop is $R(x) = (50 + x)(400 - 5x)$ dollars, where $x$ is the increase above a price of $50$ dollars. Which **price** gives the greatest income? ;; $65$ dollars ;; $15$ dollars ;; $80$ dollars ;; $50$ dollars ;; $R(x) = 20000 + 150x - 5x^2$, so $R'(x) = 150 - 10x = 0$ at $x = 15$. The price is $50 + 15 = 65$. Always check what the question asks for. %% D((50+x)*(400-5*x),15) ~ 0
? M N A rectangle has two sides on the axes and one corner $(x, y)$ on the curve $y = 6e^{-x}$, as shown.[[rect y = 6e^(-x) with a rectangle]]What is the greatest possible area of the rectangle? ;; $\dfrac{6}{e}$ ;; $1$ ;; $6$ ;; $\dfrac{12}{e^2}$ ;; $A(x) = 6xe^{-x}$ and $A'(x) = 6e^{-x}(1 - x) = 0$ at $x = 1$. So $A(1) = 6e^{-1}$. %% D(6*x*exp(-x),1) ~ 0 ; 6*exp(-1) ~ 6/E
? M N The area of a poster is $A(w) = (w + 4)\left(\dfrac{150}{w} + 6\right)$ square inches, where $w > 0$ is the width of the printed part in inches. Which $w$ gives the smallest poster? ;; $10$ ;; $25$ ;; $5\sqrt{6}$ ;; $14$ ;; $A(w) = 174 + 6w + \dfrac{600}{w}$, so $A'(w) = 6 - \dfrac{600}{w^2} = 0$ at $w = 10$. $A''(w) > 0$, so it is a minimum. %% D((x+4)*(150/x+6),10) ~ 0
? M N A cost function $C$ is differentiable for $x > 0$. Its only critical point is $x = 20$, and $C''(x) > 0$ for all $x > 0$. Which is the best reason that $C$ has its absolute minimum at $x = 20$? ;; $C'(20) = 0$ and $C$ is concave up for all $x > 0$ ;; $C'(20) = 0$ ;; $C(20)$ is less than $C(19)$ and $C(21)$ ;; $C(20) > 0$ ;; $C'(20) = 0$ alone could also be a maximum or neither. Concave up everywhere means that $C$ decreases before $20$ and increases after it. Checking two nearby values is not a proof.
? M C A closed cylinder must hold $355$ cm³. Its surface area is $S(r) = 2\pi r^2 + \dfrac{710}{r}$. Which radius uses the least material? ;; $3.837$ cm ;; $4.835$ cm ;; $7.674$ cm ;; $3.000$ cm ;; $S'(r) = 4\pi r - \dfrac{710}{r^2} = 0$ gives $r = \sqrt[3]{\dfrac{355}{2\pi}} \approx 3.837$. The height is then twice the radius, $7.674$ cm. %% D(2*pi*x**2+710/x,3.837215) ~ 0 ; 355/(pi*3.837215**2) ~ 7.67443
? H C Mia is in a boat $3$ km from the nearest point $P$ on a straight shore. She rows at $4$ km/h to a point $x$ km from $P$, then walks at $6$ km/h to a town $8$ km from $P$. Her time is $T(x) = \dfrac{\sqrt{9 + x^2}}{4} + \dfrac{8 - x}{6}$ hours. Which $x$ gives the shortest time? ;; $2.683$ ;; $8.000$ ;; $0$ ;; $4.025$ ;; $T'(x) = \dfrac{x}{4\sqrt{9 + x^2}} - \dfrac{1}{6} = 0$ at $x \approx 2.683$. $T(2.683) \approx 1.892$ is less than $T(0) \approx 2.083$ and $T(8) \approx 2.136$. %% D(sqrt(9+x**2)/4+(8-x)/6,2.683282) ~ 0 ; sqrt(9+7.2)/4+(8-2.683282)/6 ~ 1.89235 ; sqrt(73)/4 ~ 2.136
? H N A cylinder is placed inside a cone with radius $6$ and height $12$. They stand on the same base plane and have the same axis. If the cylinder has radius $r$, its height is $12 - 2r$. What is the greatest possible volume of the cylinder? ;; $64\pi$ ;; $4\pi$ ;; $54\pi$ ;; $144\pi$ ;; $V(r) = \pi r^2(12 - 2r) = \pi(12r^2 - 2r^3)$. $V'(r) = \pi(24r - 6r^2) = 0$ at $r = 4$. Then $V = \pi(16)(4) = 64\pi$. $54\pi$ is the volume when $r = 3$. %% D(pi*x**2*(12-2*x),4) ~ 0 ; pi*16*4 ~ 64*pi ; 9*6 ~ 54
? H N A line through the point $(2, 3)$ has negative slope and forms a triangle with the positive $x$- and $y$-axes. What is the smallest possible area of the triangle? ;; $12$ ;; $6$ ;; $24$ ;; $\dfrac{25}{2}$ ;; If the $x$-intercept is $a$, the $y$-intercept is $\dfrac{3a}{a - 2}$, so $A = \dfrac{3a^2}{2(a - 2)}$. $A' = 0$ at $a = 4$, and $A(4) = \dfrac{48}{4} = 12$. %% D(3*x**2/(2*(x-2)),4) ~ 0 ; 3*16/(2*2) ~ 12
! N Minimizing the cost of a fence
A rectangular garden must have an area of $800$ square meters. The front side costs $6$ dollars per meter to fence. The other three sides cost $2$ dollars per meter. Let $x$ be the length of the front side, in meters.

**Part A** Write the total cost $C$ as a function of $x$ only.

**Part B** Find the value of $x$ that gives the lowest cost.

**Part C** Justify that your answer gives the absolute minimum, and find the lowest cost.
- A: C(x) = 8x + 3200/x, or an equal expression
- B: x = 20, from C'(x) = 0
- C: Justifies, for example C''(x) = 6400/x^3 > 0 for all x > 0
- C: 320 dollars
>
**A** The other side is $y = \dfrac{800}{x}$. The cost is $6x + 2x + 2(2y) = 8x + 4y = 8x + \dfrac{3200}{x}$.

**B** $C'(x) = 8 - \dfrac{3200}{x^2} = 0$ gives $x^2 = 400$ and $x = 20$.

**C** $C''(x) = \dfrac{6400}{x^3} > 0$ for all $x > 0$, so $C$ is concave up and its only critical point is the absolute minimum. $C(20) = 160 + 160 = 320$ dollars.
%% D(8*x+3200/x,20) ~ 0 ; 160+3200/20 ~ 320
# 5.12 Exploring Behaviors of Implicit Relations | more
? L N For a curve, $\dfrac{dy}{dx} = \dfrac{y - 1}{2x + 4}$. The curve passes through $(-2, 5)$. What is the tangent line like at this point? ;; Vertical ;; Horizontal ;; It has slope $4$ ;; It has slope $1$ ;; At $(-2, 5)$ the bottom is $2(-2) + 4 = 0$ and the top is $4$, which is not $0$. So the tangent line is vertical. %% 2*(-2)+4 ~ 0
? L N The graph of $y^2 = 4x^2 - x^4$ is shown.[[eight y^2 = 4x^2 - x^4]]At which points is the line tangent to the curve vertical? ;; $(-2, 0)$ and $(2, 0)$ ;; $(0, 0)$ only ;; $(-2, 0)$, $(0, 0)$ and $(2, 0)$ ;; There are none ;; At the left and right ends of the curve the tangent line is vertical. At $(0, 0)$ the curve crosses itself, with slopes $2$ and $-2$. %% 4*4-16 ~ 0
? M N The graph of $y^2 = 4x^2 - x^4$ is shown.[[eight y^2 = 4x^2 - x^4]]What are the $x$-coordinates of the highest points of the curve? ;; $-\sqrt{2}$ and $\sqrt{2}$ ;; $-1$ and $1$ ;; $-\dfrac{3}{2}$ and $\dfrac{3}{2}$ ;; $-2$ and $2$ ;; $2y\dfrac{dy}{dx} = 8x - 4x^3$, so $\dfrac{dy}{dx} = \dfrac{4x - 2x^3}{y}$. With $y \ne 0$ it is $0$ when $x^2 = 2$. Then $y = 2$, which agrees with the graph. %% D(sqrt(4*x**2-x**4),sqrt(2)) ~ 0 ; sqrt(4*2-4) ~ 2
? M N For $x^2 + y^2 = 25$, $\dfrac{d^2y}{dx^2} = -\dfrac{25}{y^3}$. At the point $(3, -4)$ the curve is ;; concave up, because $y < 0$ ;; concave down, because $y < 0$ ;; concave down, because $x > 0$ ;; neither, because a circle has no concavity ;; At $y = -4$, $-\dfrac{25}{(-4)^3} = \dfrac{25}{64} > 0$. The bottom half of a circle is concave up. %% diff(-sqrt(25-x**2),x,2).subs(x,3) ~ R(25,64)
? M N At which points does the curve $x^2 + y^2 - 6y = 7$ have a horizontal tangent line? ;; $(0, 7)$ and $(0, -1)$ ;; $(4, 3)$ and $(-4, 3)$ ;; $(0, 3)$ only ;; $(0, 7)$ only ;; $\dfrac{dy}{dx} = \dfrac{-x}{y - 3}$ is $0$ when $x = 0$. Then $y^2 - 6y - 7 = (y - 7)(y + 1) = 0$. The points with $y = 3$ have vertical tangents. %% 49-42 ~ 7 ; 1+6 ~ 7
? M N For a curve, $\dfrac{dy}{dx} = \dfrac{2 - x}{y}$. At the point $(1, -1)$ on the curve, the curve is ;; decreasing and concave up ;; decreasing and concave down ;; increasing and concave up ;; increasing and concave down ;; $y' = \dfrac{1}{-1} = -1$. $y'' = \dfrac{(-1)y - (2 - x)y'}{y^2} = \dfrac{1 - (1)(-1)}{1} = 2 > 0$. %% D(-sqrt(4*x-x**2-2),1) ~ -1 ; diff(-sqrt(4*x-x**2-2),x,2).subs(x,1) ~ 2
? M C The point $(1, k)$ is on the curve $y^3 + xy = 5$. What is $\dfrac{dy}{dx}$ at this point? ;; $-0.192$ ;; $1.516$ ;; $-0.127$ ;; $0.192$ ;; Solve $k^3 + k = 5$: $k \approx 1.516$. $\dfrac{dy}{dx} = \dfrac{-y}{3y^2 + x} \approx \dfrac{-1.516}{7.895} \approx -0.192$. %% 1.51598**3+1.51598 ~ 5 ; 1/D((5-x**3)/x,1.51598) ~ -.192028
? H C On the curve $x^3 + y^3 = 6xy$ with $x > 0$ and $y > 0$, $\dfrac{dy}{dx} = \dfrac{2y - x^2}{y^2 - 2x}$. What is the greatest $y$-value on this part of the curve? ;; $3.175$ ;; $2.520$ ;; $3.000$ ;; $4.000$ ;; $\dfrac{dy}{dx} = 0$ when $y = \dfrac{x^2}{2}$. Put this in the equation: $x^3 + \dfrac{x^6}{8} = 3x^3$, so $x^3 = 16$ and $x \approx 2.520$. Then $y \approx 3.175$. %% 2.519842**3+3.174802**3 ~ 6*2.519842*3.174802 ; 2.519842**2/2 ~ 3.174802
? H N A curve satisfies $y^3 + 3y = x^3 + 3x$. Which statement is true? ;; The curve is always increasing and has no horizontal or vertical tangent line ;; The curve has a horizontal tangent line at $x = 0$ ;; The curve has a vertical tangent line at $y = 0$ ;; The curve is decreasing for $x < 0$ ;; $\dfrac{dy}{dx} = \dfrac{3x^2 + 3}{3y^2 + 3} = \dfrac{x^2 + 1}{y^2 + 1}$. The top and the bottom are always positive, so the slope is always positive and always exists. %% d(x**3+3*x) ~ 3*(x**2+1)
? H N For a curve, $\dfrac{dy}{dx} = \dfrac{2 - x}{y}$. The curve passes through $(2, 3)$. What does it have at this point? ;; A relative maximum, because $\dfrac{d^2y}{dx^2} = -\dfrac{1}{3}$ ;; A relative minimum, because $\dfrac{d^2y}{dx^2} = \dfrac{1}{3}$ ;; A vertical tangent line ;; A point of inflection, because $\dfrac{dy}{dx} = 0$ ;; At $(2, 3)$, $y' = 0$. $y'' = \dfrac{-y - (2 - x)y'}{y^2} = \dfrac{-3}{9} = -\dfrac{1}{3} < 0$, so the point is a relative maximum. %% D(sqrt(4*x-x**2+5),2) ~ 0 ; diff(sqrt(4*x-x**2+5),x,2).subs(x,2) ~ -R(1,3)
