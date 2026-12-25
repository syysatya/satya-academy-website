# 7.1 Modeling Situations with Differential Equations | more
? L N The radius $r$ of a circular ink stain grows at a rate that is inversely proportional to the radius. If $k$ is a positive constant, which equation says this? ;; $\dfrac{dr}{dt} = \dfrac{k}{r}$ ;; $\dfrac{dr}{dt} = kr$ ;; $\dfrac{dr}{dt} = \dfrac{k}{t}$ ;; $r = \dfrac{k}{t}$ ;; "Rate" is $\frac{dr}{dt}$. "Inversely proportional to the radius" means $k$ divided by $r$.
? L N The volume $V$ of water in a leaking tank, in liters, satisfies $\dfrac{dV}{dt} = -0.05V$, where $t$ is in hours. Which sentence describes this model? ;; At each instant, the tank loses water at a rate of $5\%$ of its current volume per hour ;; The tank loses $0.05$ liter every hour ;; The tank loses $5\%$ of its first volume every hour ;; The tank gains water at a rate proportional to $V$ ;; The rate is $-0.05$ times the volume **now**, so the loss gets slower as $V$ gets smaller.
? M N A school has $800$ students. A rumor spreads at a rate proportional to the product of the number $N$ who have heard it and the number who have not. If $k > 0$, which equation models this? ;; $\dfrac{dN}{dt} = kN(800 - N)$ ;; $\dfrac{dN}{dt} = k(800 - N)$ ;; $\dfrac{dN}{dt} = 800kN$ ;; $\dfrac{dN}{dt} = \dfrac{kN}{800 - N}$ ;; The number who have not heard it is $800 - N$. "Product" means multiply the two numbers.
? M N The table shows a quantity $y$ and its rate of change.¶¶| $y$ | $2$ | $4$ | $6$ |¶|---|---|---|---|¶| $\dfrac{dy}{dt}$ | $12$ | $6$ | $4$ |¶¶Which differential equation fits all three columns? ;; $\dfrac{dy}{dt} = \dfrac{24}{y}$ ;; $\dfrac{dy}{dt} = 6y$ ;; $\dfrac{dy}{dt} = 18 - 3y$ ;; $\dfrac{dy}{dt} = \dfrac{48}{y^2}$ ;; $y \cdot \frac{dy}{dt}$ is $24$ in every column, so the rate is inversely proportional to $y$. The other choices fit the first column but not the last. %% 24/2 ~ 12 ; 24/4 ~ 6 ; 24/6 ~ 4
? M N A drug enters the blood at a constant rate of $5$ mg per hour. It leaves at a rate proportional to the amount $A$ in the blood. When $A = 20$ mg, the drug leaves at $4$ mg per hour. Which equation models $A$? ;; $\dfrac{dA}{dt} = 5 - \dfrac{A}{5}$ ;; $\dfrac{dA}{dt} = 5 - 4A$ ;; $\dfrac{dA}{dt} = 5 + \dfrac{A}{5}$ ;; $\dfrac{dA}{dt} = \dfrac{A}{5} - 5$ ;; Rate of change $=$ rate in $-$ rate out. Rate out is $kA$ with $4 = 20k$, so $k = \frac{1}{5}$. %% Rational(4,20) ~ 1/Integer(5)
? M N "The rate of change of $W$ is proportional to the square of the difference between $50$ and $W$." A student writes $\dfrac{dW}{dt} = k(50^2 - W^2)$. What should the student write? ;; $\dfrac{dW}{dt} = k(50 - W)^2$ ;; The student's equation is correct ;; $\dfrac{dW}{dt} = (50 - kW)^2$ ;; $\dfrac{dW}{dt} = 50 - kW^2$ ;; "The square of the difference" means subtract first, then square. $50^2 - W^2$ is the difference of the squares.
? M C The rate of change of the area $A$ of an oil spill is proportional to $\sqrt{A}$. When $A = 12.5$ km², the area grows at $2.4$ km² per day. How fast does it grow when $A = 30$ km²? ;; $3.718$ km² per day ;; $5.760$ km² per day ;; $1.549$ km² per day ;; $13.824$ km² per day ;; $k = \dfrac{2.4}{\sqrt{12.5}} \approx 0.6788$, so the rate is $0.6788\sqrt{30} \approx 3.718$. %% 2.4/sqrt(12.5)*sqrt(30) ~ 3.718
? H N A snowball is always a sphere. Its volume decreases at a rate proportional to its surface area. If $k > 0$, which differential equation must the radius $r$ satisfy? ;; $\dfrac{dr}{dt} = -k$ ;; $\dfrac{dr}{dt} = -kr$ ;; $\dfrac{dr}{dt} = -kr^2$ ;; $\dfrac{dr}{dt} = -\dfrac{k}{r}$ ;; $\frac{dV}{dt} = -k(4\pi r^2)$. Also $V = \frac{4}{3}\pi r^3$ gives $\frac{dV}{dt} = 4\pi r^2\frac{dr}{dt}$. Divide by $4\pi r^2$. %% d(4*pi*x**3/3) ~ 4*pi*x**2
? H N Without fishing, a fish population $P$ would grow at a rate proportional to $P$. Fishing removes $200$ fish per year. When $P = 1000$, the population is growing at $50$ fish per year. Which equation models $P$? ;; $\dfrac{dP}{dt} = 0.25P - 200$ ;; $\dfrac{dP}{dt} = 0.05P - 200$ ;; $\dfrac{dP}{dt} = 0.25(P - 200)$ ;; $\dfrac{dP}{dt} = 0.05P$ ;; $\frac{dP}{dt} = kP - 200$. At $P = 1000$: $50 = 1000k - 200$, so $k = 0.25$. %% (50+200)/1000 ~ .25
? H C The rate of change of a population $P$ is $kP(500 - P)$. When $P = 100$, the rate is $24$ per day. For which values of $P$ is the rate $30$ per day? ;; $P \approx 138.197$ and $P \approx 361.803$ ;; $P = 125$ only ;; $P = 125$ and $P = 375$ ;; $P = 100$ and $P = 400$ ;; $24 = k(100)(400)$ gives $k = 0.0006$. Then solve $0.0006P(500 - P) = 30$ with a calculator. The rate is not proportional to $P$, so $125$ is wrong. %% 24/40000*138.197*(500-138.197) ~ 30 ; 24/40000*361.803*(500-361.803) ~ 30
! N Writing and using a model
A video is shared in a town of $1200$ people. Let $N(t)$ be the number of people who have seen it after $t$ days. The rate of change of $N$ is proportional to the number of people who have **not** seen it. When $N = 200$, the rate is $50$ people per day.

**Part A** Write a differential equation for $N$ that contains a constant $k$.

**Part B** Find $k$. Then find how fast $N$ is changing when $N = 800$. Include units.

**Part C** As $N$ grows toward $1200$, is the rate increasing or decreasing? Use your equation to explain.
- A: dN/dt = k(1200 - N)
- B: k = 1/20 (or 0.05)
- B: 20 people per day, with units
- C: Decreasing, because the factor 1200 - N gets smaller as N grows (and k is positive)
>
**A** $\dfrac{dN}{dt} = k(1200 - N)$.

**B** $50 = k(1000)$, so $k = 0.05$. At $N = 800$: $0.05(400) = 20$ people per day.

**C** Decreasing. As $N$ grows, $1200 - N$ gets smaller, and $k$ is positive, so $k(1200 - N)$ gets smaller.
%% 50/1000*(1200-800) ~ 20
# 7.2 Verifying Solutions for Differential Equations | more
? L N Which function is a solution of $y'' = -9y$? ;; $y = \sin(3x)$ ;; $y = \sin(9x)$ ;; $y = e^{3x}$ ;; $y = e^{-3x}$ ;; $y' = 3\cos(3x)$ and $y'' = -9\sin(3x) = -9y$. For $e^{3x}$ and $e^{-3x}$, $y'' = +9y$. %% diff(sin(3*x),x,2) ~ -9*sin(3*x)
? L N The general solution of $\dfrac{dy}{dx} = 2x$ is $y = x^2 + C$. Which particular solution passes through $(1, 5)$? ;; $y = x^2 + 4$ ;; $y = x^2 + 5$ ;; $y = x^2 + 1$ ;; $y = 5x^2$ ;; $5 = 1^2 + C$, so $C = 4$. %% 1+4 ~ 5
? M N To test $y = x^2 + 1$ in $\dfrac{dy}{dx} = y$, a student uses $x = 1$: $\dfrac{dy}{dx} = 2$ and $y = 2$. The student says $y = x^2 + 1$ is a solution. What is wrong? ;; The two sides must be equal for every $x$, not only at $x = 1$ ;; The derivative at $x = 1$ is not $2$ ;; The student should test $x = 0$ instead, and nothing else ;; Nothing is wrong ;; $2x = x^2 + 1$ is true only at $x = 1$. At $x = 0$ the sides are $0$ and $1$, so it is not a solution.
? M N For every constant $C$, $y = \dfrac{C}{x}$ is a solution of which differential equation? ;; $\dfrac{dy}{dx} = -\dfrac{y}{x}$ ;; $\dfrac{dy}{dx} = \dfrac{y}{x}$ ;; $\dfrac{dy}{dx} = -\dfrac{1}{x^2}$ ;; $\dfrac{dy}{dx} = -y^2$ ;; $\frac{dy}{dx} = -\frac{C}{x^2} = -\frac{1}{x}\cdot\frac{C}{x} = -\frac{y}{x}$. The equations with $-\frac{1}{x^2}$ and $-y^2$ do not work for every $C$. %% d(7/x) ~ -(7/x)/x
? M N The curve $x^2 - xy = 6$ is a solution of which differential equation? ;; $\dfrac{dy}{dx} = \dfrac{2x - y}{x}$ ;; $\dfrac{dy}{dx} = \dfrac{y - 2x}{x}$ ;; $\dfrac{dy}{dx} = 2x - y$ ;; $\dfrac{dy}{dx} = 2$ ;; Differentiate with the product rule: $2x - y - x\frac{dy}{dx} = 0$. Then solve for $\frac{dy}{dx}$. %% d(x-6/x) ~ (2*x-(x-6/x))/x
? M N The function $y = xe^x$ is a solution of which differential equation? ;; $y'' - 2y' + y = 0$ ;; $y'' + 2y' + y = 0$ ;; $y'' - y = 0$ ;; $y' - y = 0$ ;; $y' = (x + 1)e^x$ and $y'' = (x + 2)e^x$. Then $(x + 2) - 2(x + 1) + x = 0$. %% diff(x*exp(x),x,2)-2*d(x*exp(x))+x*exp(x) ~ 0
? M C The function $y = 2e^{-0.3x} + \cos x$ is a solution of $\dfrac{dy}{dx} + 0.3y = g(x)$. What is $g(2)$? ;; $-1.034$ ;; $-0.784$ ;; $-0.909$ ;; $0.784$ ;; $\frac{dy}{dx} = -0.6e^{-0.3x} - \sin x$. The $e^{-0.3x}$ terms cancel, so $g(x) = -\sin x + 0.3\cos x$ and $g(2) \approx -1.034$. %% (d(2*exp(-.3*x)+cos(x))+.3*(2*exp(-.3*x)+cos(x))).subs(x,2) ~ -1.0341
? H N For which values of $p$ is $y = x^p$, with $x > 0$, a solution of $x^2y'' + xy' - 4y = 0$? ;; $p = 2$ and $p = -2$ ;; $p = 2$ only ;; $p = 4$ and $p = -1$ ;; $p = 0$ and $p = 4$ ;; Every term has $x^p$: $p(p - 1) + p - 4 = p^2 - 4 = 0$. %% x**2*diff(x**-2,x,2)+x*d(x**-2)-4*x**-2 ~ 0 ; x**2*2+x*2*x-4*x**2 ~ 0
? H N Let $y = f(x)$ be a solution of $\dfrac{dy}{dx} = x^2 + y^2$ with $f(1) = 2$. What is $f''(1)$? ;; $22$ ;; $20$ ;; $6$ ;; $5$ ;; $\frac{d^2y}{dx^2} = 2x + 2y\frac{dy}{dx}$. At $(1, 2)$, $\frac{dy}{dx} = 5$, so $f''(1) = 2 + 4(5) = 22$. Do not forget the chain rule on $y^2$. %% 2*1+2*2*(1**2+2**2) ~ 22
? H C For every $C$, $y = x^2 - 2x + 2 + Ce^{-x}$ is a solution of $\dfrac{dy}{dx} = x^2 - y$. If $f$ is the solution with $f(0.5) = 3$, what is $f(2)$? ;; $2.390$ ;; $2.237$ ;; $4.885$ ;; $9.843$ ;; $3 = 1.25 + Ce^{-0.5}$, so $C \approx 2.8853$. Then $f(2) = 2 + 2.8853e^{-2} \approx 2.390$. %% 2+1.75*exp(.5)*exp(-2) ~ 2.3905 ; d(x**2-2*x+2+3*exp(-x)) ~ x**2-(x**2-2*x+2+3*exp(-x))
! N Checking a family of solutions
Consider the differential equation $x\dfrac{dy}{dx} = 2y + x^3$ for $x > 0$.

**Part A** Show that $y = x^3 + Cx^2$ is a solution for every constant $C$.

**Part B** Find the particular solution of this form that passes through $(2, 4)$.

**Part C** Is $y = x^3 + 5$ also a solution? Justify your answer.
- A: Finds dy/dx = 3x^2 + 2Cx
- A: Substitutes and shows that both sides equal 3x^3 + 2Cx^2
- B: C = -1, so y = x^3 - x^2
- C: No, because the left side is 3x^3 and the right side is 3x^3 + 10, which are never equal
>
**A** $\dfrac{dy}{dx} = 3x^2 + 2Cx$. Left: $x(3x^2 + 2Cx) = 3x^3 + 2Cx^2$. Right: $2(x^3 + Cx^2) + x^3 = 3x^3 + 2Cx^2$. They are equal for every $x$.

**B** $4 = 8 + 4C$, so $C = -1$ and $y = x^3 - x^2$.

**C** No. Left: $x(3x^2) = 3x^3$. Right: $2(x^3 + 5) + x^3 = 3x^3 + 10$. They are not equal.
%% x*d(x**3-x**2) ~ 2*(x**3-x**2)+x**3 ; 2**3-2**2 ~ 4
# 7.3 Sketching Slope Fields | more
? L N In the slope field of $\dfrac{dy}{dx} = \dfrac{x^2}{y}$, what is the slope of the segment at $(-2, 4)$? ;; $1$ ;; $-1$ ;; $-\dfrac{1}{2}$ ;; $2$ ;; $\frac{(-2)^2}{4} = \frac{4}{4} = 1$. The square makes the top positive. %% Integer(-2)**2/4 ~ 1
? L N In a slope field, all segments in the same **column** are parallel, but different columns have different slopes. Which could be the differential equation? ;; $\dfrac{dy}{dx} = \cos x$ ;; $\dfrac{dy}{dx} = \cos y$ ;; $\dfrac{dy}{dx} = xy$ ;; $\dfrac{dy}{dx} = 2$ ;; In one column $x$ is the same, so the slope must depend on $x$ only. With $\frac{dy}{dx} = 2$ all columns look the same.
? M N The slope field of a differential equation is shown.[[xy the slope field]]Which could be the differential equation? ;; $\dfrac{dy}{dx} = xy$ ;; $\dfrac{dy}{dx} = -xy$ ;; $\dfrac{dy}{dx} = x^2y$ ;; $\dfrac{dy}{dx} = x + y$ ;; Segments are flat on both axes, so $x$ and $y$ are factors. Slopes are positive in Quadrant I and negative in Quadrant II, so the sign changes with $x$. That is $xy$.
? M N Four slope fields are shown.[[four four slope fields]]Which one is the slope field of $\dfrac{dy}{dx} = x - y$? ;; Graph B ;; Graph A ;; Graph C ;; Graph D ;; Slopes must be $0$ on the line $y = x$, which leaves B and C. At $(2, 0)$ the slope must be $2$, which is positive. That is Graph B. %% 2-0 ~ 2
? M N Some slopes from a slope field are in the table.¶¶| Point | $(0, 1)$ | $(1, 1)$ | $(2, 1)$ | $(1, 3)$ |¶|---|---|---|---|---|¶| Slope | $-1$ | $0$ | $3$ | $-2$ |¶¶Which could be the differential equation? ;; $\dfrac{dy}{dx} = x^2 - y$ ;; $\dfrac{dy}{dx} = x - y$ ;; $\dfrac{dy}{dx} = x^2 - y^2$ ;; $\dfrac{dy}{dx} = y - x^2$ ;; Test every point. $x - y$ fails at $(2, 1)$, and $x^2 - y^2$ gives $-8$ at $(1, 3)$. %% 2**2-1 ~ 3 ; 1-3 ~ -2
? M N For $\dfrac{dy}{dx} = \dfrac{x}{y}$, a student draws a horizontal segment at $(2, 0)$. Which statement is correct? ;; The slope is undefined at $(2, 0)$, so a horizontal segment is wrong ;; The segment is correct, because $\frac{2}{0} = 0$ ;; The segment should have slope $2$ ;; The segment should have slope $\frac{1}{2}$ ;; At $(2, 0)$ we divide by $0$. The slope is undefined. Horizontal means slope $0$, which happens when the **top** is $0$.
? M C In the slope field of $\dfrac{dy}{dx} = y^2 - e^x$, at which point on the line $x = 1.2$ with $y > 0$ is the segment horizontal? ;; $(1.2, 1.822)$ ;; $(1.2, 3.320)$ ;; $(1.2, 1.095)$ ;; $(1.2, 0.182)$ ;; $y^2 = e^{1.2}$, so $y = \sqrt{e^{1.2}} \approx 1.822$. %% sqrt(exp(1.2)) ~ 1.8221
? H N In the slope field of $\dfrac{dy}{dx} = x^2 + y$, the points where the segments have slope $1$ form ;; the parabola $y = 1 - x^2$ ;; the parabola $y = x^2 + 1$ ;; the horizontal line $y = 1$ ;; the circle $x^2 + y^2 = 1$ ;; Set the slope equal to $1$: $x^2 + y = 1$, so $y = 1 - x^2$. %% x**2+(1-x**2) ~ 1
? H N A slope field has segments of the same slope along every line of the form $y = x + c$. The segments on $y = x - 1$ are horizontal. Which could be the differential equation? ;; $\dfrac{dy}{dx} = y - x + 1$ ;; $\dfrac{dy}{dx} = y - x - 1$ ;; $\dfrac{dy}{dx} = x + y + 1$ ;; $\dfrac{dy}{dx} = \dfrac{y + 1}{x}$ ;; On $y = x + c$, $y - x + 1 = c + 1$ is constant, and it is $0$ when $c = -1$. The choice $\frac{y + 1}{x}$ is also $1$ on $y = x - 1$, not $0$. %% (x-1)-x+1 ~ 0 ; ((x-1)+1)/x ~ 1
? H C In the slope field of $\dfrac{dy}{dx} = \cos x - \dfrac{y}{2}$, at which point on the line $y = 2x$ is the segment horizontal? ;; $(0.739, 1.478)$ ;; $(0.739, 0.739)$ ;; $(0.450, 0.900)$ ;; $(0.785, 1.571)$ ;; Put $y = 2x$: $\cos x - x = 0$. A calculator in radian mode gives $x \approx 0.739$, and $y = 2x \approx 1.478$. %% cos(.739085)-2*.739085/2+1 ~ 1 ; 2*.739085 ~ 1.478
! N Building a slope field by hand
Consider the differential equation $\dfrac{dy}{dx} = x(2 - y)$.

**Part A** Find the slopes of the segments at $(0, 1)$, $(1, 1)$, $(-1, 1)$ and $(1, 3)$.

**Part B** Describe all points in the $xy$-plane where the segments are horizontal.

**Part C** Describe all points where the slopes are positive. Then explain why the segments at $(a, b)$ and $(-a, b)$ always have opposite slopes.
- A: Slopes 0, 1, -1 and -1 in order
- B: All points with x = 0 or y = 2
- C: Positive when x > 0 and y < 2, or when x < 0 and y > 2
- C: Replacing a by -a changes a(2 - b) into -a(2 - b), so the slope changes sign
>
**A** $0(1) = 0$, $1(1) = 1$, $-1(1) = -1$, $1(-1) = -1$.

**B** $x(2 - y) = 0$ when $x = 0$ (the $y$-axis) or $y = 2$ (a horizontal line).

**C** The factors must have the same sign: $x > 0$ and $y < 2$, or $x < 0$ and $y > 2$. At $(a, b)$ the slope is $a(2 - b)$. At $(-a, b)$ it is $-a(2 - b)$, the opposite.
%% 1*(2-3) ~ -1 ; -1*(2-1) ~ -1
# 7.4 Reasoning Using Slope Fields | more
? L N Which lines are constant solutions of $\dfrac{dy}{dx} = (y - 1)(y + 4)$? ;; $y = 1$ and $y = -4$ ;; $y = -1$ and $y = 4$ ;; $y = 1$ only ;; $x = 1$ and $x = -4$ ;; A constant solution needs $\frac{dy}{dx} = 0$ for every $x$, so $y - 1 = 0$ or $y + 4 = 0$.
? L N The slope field of a differential equation is shown.[[stable the slope field]]If $y(0) = 2$, what is $\displaystyle\lim_{x \to \infty} y(x)$? ;; $1$ ;; $3$ ;; $2$ ;; $0$ ;; Between $y = 1$ and $y = 3$ all slopes are negative. The solution falls and levels off at the flat row $y = 1$.
? M N The slope field of a differential equation is shown. The pattern continues above and below the picture.[[stable the slope field]]Which starting value gives a solution that increases without bound as $x$ increases? ;; $y(0) = 3.5$ ;; $y(0) = 3$ ;; $y(0) = 2.5$ ;; $y(0) = 0$ ;; Above $y = 3$ the slopes are positive and get steeper. From $3$ the solution stays at $3$. From $2.5$ and from $0$ it approaches $1$.
? M N The slope field of $\dfrac{dy}{dx} = x - y$ is shown with a solution curve through $(0, 1)$.[[path the slope field and a solution]]The lowest point of this curve must lie on which line? ;; $y = x$ ;; $y = 0$ ;; $y = -x$ ;; $y = x - 1$ ;; At the lowest point the tangent is horizontal, so $x - y = 0$ and $y = x$. %% log(2)-1+2*exp(-log(2)) ~ log(2)
? M N Which statement must be true for every solution of $\dfrac{dy}{dx} = x^2 + y^2 + 1$? ;; The solution is increasing wherever it is defined ;; The solution is concave up wherever it is defined ;; The solution has a relative minimum at $x = 0$ ;; The solution approaches a constant as $x$ increases ;; $x^2 + y^2 + 1 \ge 1$, so the slope is always positive. The slope is never $0$, so there is no minimum.
? M N For $\dfrac{dy}{dx} = y(4 - y)$, a student's sketch starts at $(0, 1)$, rises, crosses the line $y = 4$ and keeps rising. What is wrong with the sketch? ;; The curve must level off toward $y = 4$, because slopes are $0$ on $y = 4$ and negative above it ;; The curve must fall from $(0, 1)$ ;; The curve must stop rising at $y = 2$ ;; The curve must be a straight line ;; $y = 4$ is a solution itself, and the curve from $(0, 1)$ approaches it but does not cross it. At $y = 2$ the curve is steepest, not flat.
? M C Let $y$ be the solution of $\dfrac{dy}{dx} = 4 - y - e^{y}$ with $y(0) = 0$. What is $\displaystyle\lim_{x \to \infty} y(x)$? ;; $1.074$ ;; $1.386$ ;; $3.000$ ;; $4.000$ ;; The slope is positive at $y = 0$ and becomes $0$ where $4 - y - e^y = 0$. A calculator gives $y \approx 1.074$. The solution rises toward this value. %% 1.07373+exp(1.07373) ~ 4
? H N In which region are solutions of $\dfrac{dy}{dx} = 2x - y$ concave up? ;; $y > 2x - 2$ ;; $y < 2x - 2$ ;; $y > 2x$ ;; $y < 2x$ ;; $\frac{d^2y}{dx^2} = 2 - \frac{dy}{dx} = 2 - 2x + y$. This is positive when $y > 2x - 2$. The region $y < 2x$ is where solutions are **increasing**. %% d(2*x-2+3*exp(-x)) ~ 2*x-(2*x-2+3*exp(-x))
? H N Consider $\dfrac{dy}{dx} = (y - 2)^2$. Which statement about its solutions is true? ;; If $y(0) < 2$, the solution increases toward $2$ ;; If $y(0) > 2$, the solution decreases toward $2$ ;; Every solution approaches $2$ as $x$ increases ;; If $y(0) < 2$, the solution decreases without bound ;; The square is never negative, so no solution decreases. Below $2$ the solution rises toward $2$. Above $2$ it rises **away** from $2$. %% d(2-1/(x+1)) ~ (-1/(x+1))**2
? H C A solution of $\dfrac{dy}{dx} = e^{-x} - y$ has a horizontal tangent at $x = 1.3$. Which is true at that point? ;; $y \approx 0.273$, and the solution has a relative maximum ;; $y \approx 0.273$, and the solution has a relative minimum ;; $y \approx 3.669$, and the solution has a relative maximum ;; $y \approx 3.669$, and the solution has a relative minimum ;; $y = e^{-1.3} \approx 0.273$. $\frac{d^2y}{dx^2} = -e^{-x} - \frac{dy}{dx} = -e^{-1.3} - 0 < 0$, so it is a maximum. %% exp(-1.3) ~ .27253
! N Reading a slope field and a solution
The slope field of $\dfrac{dy}{dx} = x - y$ is shown. The curve is the solution $y = f(x)$ with $f(0) = 1$.

![Graph of the slope field and the solution f](/course-img/ap-calc/u7-path.svg)

**Part A** Find the slope of the graph of $f$ at $(0, 1)$.

**Part B** Show that the line $y = x - 1$ is also a solution of the differential equation.

**Part C** Find $\dfrac{d^2y}{dx^2}$ in terms of $x$ and $y$. Then show that $f$ has a relative minimum at the point where its graph meets the line $y = x$.
- A: -1
- B: Shows that dy/dx = 1 and x - (x - 1) = 1
- C: Second derivative is 1 - x + y (from 1 - dy/dx)
- C: On y = x, dy/dx = 0 and the second derivative is 1, which is positive, so it is a relative minimum
>
**A** $0 - 1 = -1$.

**B** For $y = x - 1$, $\dfrac{dy}{dx} = 1$, and $x - y = x - (x - 1) = 1$. The two sides are equal for every $x$.

**C** $\dfrac{d^2y}{dx^2} = 1 - \dfrac{dy}{dx} = 1 - (x - y) = 1 - x + y$. On $y = x$, $\dfrac{dy}{dx} = 0$ and $\dfrac{d^2y}{dx^2} = 1 > 0$. By the second derivative test, it is a relative minimum.
%% diff(x-1+2*exp(-x),x,2) ~ 1-x+(x-1+2*exp(-x))
# 7.5 Approximating Solutions Using Euler's Method | more
? L N Let $\dfrac{dy}{dx} = 3x - y$ with $y(1) = 2$. One step of Euler's method with $\Delta x = 0.5$ gives $y(1.5) \approx$ ;; $2.5$ ;; $3$ ;; $1.5$ ;; $3.25$ ;; The slope at $(1, 2)$ is $3 - 2 = 1$, so $y \approx 2 + 0.5(1) = 2.5$. %% 2+.5*(3*1-2) ~ 2.5
? L N Euler's method starts at $x = 2$ and uses four steps of equal size to approximate $y(3.2)$. What is $\Delta x$? ;; $0.3$ ;; $0.4$ ;; $0.8$ ;; $1.2$ ;; $\Delta x = \dfrac{3.2 - 2}{4} = 0.3$. %% (3.2-2)/4 ~ .3
? M N Let $\dfrac{dy}{dx} = xy$ with $y(1) = 2$. Euler's method with two steps of equal size gives $y(2) \approx$ ;; $5.25$ ;; $4$ ;; $4.5$ ;; $6$ ;; Step 1: $2 + 0.5(1 \cdot 2) = 3$. Step 2: $3 + 0.5(1.5 \cdot 3) = 5.25$. %% 3+.5*(1.5*(2+.5*1*2)) ~ 5.25
? M N The graph shows the solution of a differential equation with $y(0) = 1$, and the points from Euler's method with two steps.[[euler the solution and the Euler points]]Why is Euler's approximation of $y(2)$ too small? ;; The solution is concave up, so each step follows a line that rises too slowly ;; The solution is increasing, and Euler is always too small for an increasing function ;; The solution is concave down, so tangent lines are below it ;; The step size is negative ;; Along a concave up curve the slope keeps growing, but Euler keeps the old slope for the whole step. Increasing or decreasing does not decide this.
? M N For $\dfrac{dy}{dx} = x + 2y$, $y(0) = 1$, a student uses two steps of $0.5$ and writes $y(0.5) \approx 1 + 0.5(2) = 2$ and $y(1) \approx 2 + 0.5(2) = 3$. What is the error? ;; The second step must use the slope at $(0.5, 2)$, which is $4.5$ ;; The first slope is not $2$ ;; The second step must use the slope at $(1, 2)$, which is $5$ ;; The step size should be $1$ ;; Find a new slope for every step, at the **old** point. The correct result is $2 + 0.5(4.5) = 4.25$. %% .5+2*2 ~ 4.5 ; 2+.5*4.5 ~ 4.25
? M N Let $\dfrac{dy}{dx} = ky$ with $k > 0$ and $y(0) = 4$. Euler's method with two steps of $0.5$ gives $y(1) \approx 9$. What is $k$? ;; $1$ ;; $\dfrac{5}{4}$ ;; $\dfrac{1}{2}$ ;; $\ln\dfrac{9}{4}$ ;; Each step multiplies $y$ by $1 + 0.5k$. So $4(1 + 0.5k)^2 = 9$, $1 + 0.5k = 1.5$ and $k = 1$. %% 4*(1+.5*1)**2 ~ 9
? M C Let $\dfrac{dy}{dx} = \sin(xy)$ with $y(1) = 1$. Euler's method with two steps of $0.1$ gives $y(1.2) \approx$ ;; $1.177$ ;; $1.168$ ;; $1.084$ ;; $1.186$ ;; $1 + 0.1\sin 1 \approx 1.08415$. Then $1.08415 + 0.1\sin(1.1 \cdot 1.08415) \approx 1.177$. Use radian mode. %% (1+.1*sin(1.0))+.1*sin(1.1*(1+.1*sin(1.0))) ~ 1.1771
? H N Let $\dfrac{dy}{dx} = 2x - y$ with $y(2) = 3$. Euler's method, starting at $x = 2$ with two steps of equal size, gives $y(1) \approx$ ;; $2.25$ ;; $2$ ;; $2.5$ ;; $3.75$ ;; $\Delta x = -0.5$. Step 1: $3 - 0.5(1) = 2.5$. Step 2: the slope at $(1.5, 2.5)$ is $0.5$, so $2.5 - 0.5(0.5) = 2.25$. %% 2.5-.5*(2*1.5-2.5) ~ 2.25
? H N The table shows values of $f'$ for a function with $f(0) = 2$. The graph of $f$ is concave down on $[0, 1.2]$.¶¶| $x$ | $0$ | $0.4$ | $0.8$ | $1.2$ |¶|---|---|---|---|---|¶| $f'(x)$ | $5$ | $4$ | $2$ | $1$ |¶¶Euler's method with three equal steps approximates $f(1.2)$. Which is true? ;; The approximation is $6.4$, and it is an overestimate ;; The approximation is $6.4$, and it is an underestimate ;; The approximation is $4.8$, and it is an overestimate ;; The approximation is $4.8$, and it is an underestimate ;; $2 + 0.4(5 + 4 + 2) = 6.4$. The slopes decrease, so the slope at the start of each step is too large. $4.8$ uses the slopes at the right ends. %% 2+.4*(5+4+2) ~ 6.4 ; 2+.4*(4+2+1) ~ 4.8
? H C Let $\dfrac{dy}{dx} = 0.8y$ with $y(0) = 5$. Euler's method with four equal steps approximates $y(1)$. By how much is the approximation smaller than the exact value of $y(1)$? ;; $0.760$ ;; $1.328$ ;; $2.128$ ;; $0.128$ ;; Euler: $5(1 + 0.25 \cdot 0.8)^4 = 5(1.2)^4 = 10.368$. Exact: $5e^{0.8} \approx 11.128$. The difference is about $0.760$. %% 5*exp(.8)-5*1.2**4 ~ .7597
! N Euler's method and concavity
Let $y = f(x)$ be the solution of $\dfrac{dy}{dx} = 2y - 4x$ with $f(0) = 2$.

**Part A** Use Euler's method, starting at $x = 0$ with two steps of equal size, to approximate $f(1)$. Show the work for each step.

**Part B** Show that $\dfrac{d^2y}{dx^2} = 4y - 8x - 4$.

**Part C** It is known that $\dfrac{d^2y}{dx^2} > 0$ on the solution curve for $0 \le x \le 1$. Is your answer in Part A an underestimate or an overestimate of $f(1)$? Give a reason.
- A: First step: f(0.5) is approximately 2 + 0.5(4) = 4
- A: Second step: f(1) is approximately 4 + 0.5(6) = 7
- B: Differentiates to get 2(dy/dx) - 4 and substitutes 2y - 4x for dy/dx
- C: Underestimate, because the solution is concave up
>
**A** Slope at $(0, 2)$ is $4$: $f(0.5) \approx 2 + 0.5(4) = 4$. Slope at $(0.5, 4)$ is $8 - 2 = 6$: $f(1) \approx 4 + 0.5(6) = 7$.

**B** $\dfrac{d^2y}{dx^2} = 2\dfrac{dy}{dx} - 4 = 2(2y - 4x) - 4 = 4y - 8x - 4$.

**C** Underestimate. The solution is concave up, so tangent lines lie below the curve and the slope used in each step is too small.
%% 4+.5*(2*4-4*.5) ~ 7 ; d(2*x+1+exp(2*x)) ~ 2*(2*x+1+exp(2*x))-4*x ; diff(2*x+1+exp(2*x),x,2) ~ 4*(2*x+1+exp(2*x))-8*x-4
# 7.6 Finding General Solutions Using Separation of Variables | more
? L N Which is a correct first step for solving $\dfrac{dy}{dx} = \dfrac{x^2}{y + 1}$? ;; $(y + 1)\,dy = x^2\,dx$ ;; $\dfrac{dy}{y + 1} = x^2\,dx$ ;; $y\,dy = (x^2 - 1)\,dx$ ;; $(y + 1)\,dy = \dfrac{dx}{x^2}$ ;; Multiply both sides by $(y + 1)$ and by $dx$. All of $y + 1$ moves together.
? L N The general solution of $\dfrac{dy}{dx} = \dfrac{1}{3y^2}$ is ;; $y = \sqrt[3]{x + C}$ ;; $y = \sqrt[3]{x} + C$ ;; $y = (x + C)^3$ ;; $y = \dfrac{1}{3}\ln|y^2| + C$ ;; $\int 3y^2\,dy = \int dx$ gives $y^3 = x + C$. Then take the cube root of the whole right side. %% d((x+2)**R(1,3)) ~ 1/(3*((x+2)**R(1,3))**2)
? M N The graph shows some members of a family of curves, $y = Cx^2$.[[family the family of curves]]This family is the general solution, for $x \neq 0$, of which differential equation? ;; $\dfrac{dy}{dx} = \dfrac{2y}{x}$ ;; $\dfrac{dy}{dx} = \dfrac{y}{x}$ ;; $\dfrac{dy}{dx} = 2x$ ;; $\dfrac{dy}{dx} = \dfrac{x}{2y}$ ;; $\int\frac{dy}{y} = \int\frac{2}{x}\,dx$ gives $\ln|y| = 2\ln|x| + C_1$, so $y = Cx^2$. For $\frac{dy}{dx} = 2x$ the curves are $y = x^2 + C$. %% d(5*x**2) ~ 2*(5*x**2)/x
? M N A student solves $\dfrac{dy}{dx} = xy$ with $y > 0$ and writes: $\ln y = \dfrac{x^2}{2}$, then $y = e^{x^2/2}$, then $y = e^{x^2/2} + C$. What is wrong? ;; The constant must be added when integrating, which gives $y = Ae^{x^2/2}$ ;; The variables cannot be separated ;; The antiderivative of $\frac{1}{y}$ is not $\ln y$ ;; Nothing is wrong ;; With $C$ in the right place, $\ln y = \frac{x^2}{2} + C$ and $y = e^Ce^{x^2/2}$. The constant multiplies; it is not added at the end. %% d(3*exp(x**2/2)) ~ x*3*exp(x**2/2)
? M N The general solution of $\dfrac{dy}{dx} = 2x(1 + y^2)$ is ;; $y = \tan(x^2 + C)$ ;; $y = \tan(x^2) + C$ ;; $y = \arctan(x^2 + C)$ ;; $y = Ce^{x^2} - 1$ ;; $\int\frac{dy}{1 + y^2} = \int 2x\,dx$ gives $\arctan y = x^2 + C$. %% d(tan(x**2+.2)) ~ 2*x*(1+tan(x**2+.2)**2)
? M N For $y > 0$ and $\dfrac{x^2}{2} + C > 0$, the general solution of $\dfrac{dy}{dx} = 2x\sqrt{y}$ is ;; $y = \left(\dfrac{x^2}{2} + C\right)^2$ ;; $y = \dfrac{x^4}{4} + C$ ;; $y = (x^2 + C)^2$ ;; $y = Ce^{x^2}$ ;; $\int y^{-1/2}\,dy = \int 2x\,dx$ gives $2\sqrt{y} = x^2 + C_1$. Divide by $2$, then square the whole side. %% d((x**2/2+3)**2) ~ 2*x*(x**2/2+3)
? M C The general solution of $\dfrac{dy}{dx} = xe^{-y}$ is $y = \ln\left(\dfrac{x^2}{2} + C\right)$. What is $C$ for the solution through $(1.4, 2.1)$? ;; $7.186$ ;; $1.120$ ;; $8.166$ ;; $9.146$ ;; $e^{2.1} = \frac{1.4^2}{2} + C$, so $C \approx 8.166 - 0.98 = 7.186$. %% exp(2.1)-1.4**2/2 ~ 7.1862
? H N The general solution of $\dfrac{dy}{dx} = \dfrac{xy}{x^2 + 4}$ is ;; $y = A\sqrt{x^2 + 4}$ ;; $y = A(x^2 + 4)$ ;; $y = \sqrt{x^2 + 4} + C$ ;; $y = \dfrac{A}{\sqrt{x^2 + 4}}$ ;; $\ln|y| = \frac{1}{2}\ln(x^2 + 4) + C$. The $\frac{1}{2}$ becomes a square root, and $e^C$ becomes a factor. %% d(3*sqrt(x**2+4)) ~ x*3*sqrt(x**2+4)/(x**2+4)
? H N The general solution of $\dfrac{dy}{dx} = xy + 2x - y - 2$ is ;; $y = Ae^{x^2/2 - x} - 2$ ;; $y = Ae^{x^2/2 - x} + 2$ ;; $y = Ae^{x^2/2 + x} - 2$ ;; It cannot be found, because the equation is not separable ;; Factor by grouping: $x(y + 2) - (y + 2) = (x - 1)(y + 2)$. Then $\ln|y + 2| = \frac{x^2}{2} - x + C$. %% d(3*exp(x**2/2-x)-2) ~ x*(3*exp(x**2/2-x)-2)+2*x-(3*exp(x**2/2-x)-2)-2
? H C Let $y$ be any solution of $\dfrac{dy}{dx} = \dfrac{y}{x^2 + 1}$ with $y(0) \ne 0$. What is $\dfrac{y(2)}{y(0)}$? ;; $3.026$ ;; $5.000$ ;; $1.107$ ;; $7.389$ ;; $\ln|y| = \arctan x + C$, so $y = Ae^{\arctan x}$. The ratio is $e^{\arctan 2} \approx 3.026$ for every $A$. %% exp(I(1/(x**2+1),0,2)) ~ 3.0257
! N Finding every solution
Consider the differential equation $\dfrac{dy}{dx} = 2x(y - 3)^2$.

**Part A** Separate the variables and find an antiderivative of each side, for $y \ne 3$.

**Part B** Solve for $y$ to find the general solution for $y \ne 3$.

**Part C** Show that $y = 3$ is also a solution. Why did the method in Part A not find it?
- A: Separates correctly: dy/(y - 3)^2 = 2x dx
- A: Antiderivatives -1/(y - 3) and x^2, with + C
- B: y = 3 - 1/(x^2 + C)
- C: For y = 3 both sides are 0, and the method missed it because it divides by (y - 3)^2, which is 0 when y = 3
>
**A** $\displaystyle\int\dfrac{dy}{(y - 3)^2} = \int 2x\,dx$, so $-\dfrac{1}{y - 3} = x^2 + C$.

**B** $y - 3 = -\dfrac{1}{x^2 + C}$, so $y = 3 - \dfrac{1}{x^2 + C}$.

**C** If $y = 3$, then $\dfrac{dy}{dx} = 0$ and $2x(3 - 3)^2 = 0$, so it is a solution. In Part A we divided by $(y - 3)^2$. That is not allowed when $y = 3$, so this solution was lost.
%% d(3-1/(x**2+2)) ~ 2*x*(1/(x**2+2))**2
# 7.7 Finding Particular Solutions Using Initial Conditions and Separation of Variables | more
? L N If $\dfrac{dy}{dx} = 2y$ and $y(0) = -3$, then $y =$ ;; $-3e^{2x}$ ;; $3e^{2x}$ ;; $e^{2x} - 4$ ;; $-3e^{x^2}$ ;; $y = Ae^{2x}$ and $A = y(0) = -3$. The initial value is negative, so the solution stays negative. %% d(-3*exp(2*x)) ~ 2*(-3*exp(2*x))
? L N If $\dfrac{dy}{dx} = \dfrac{3x^2}{2y}$ and $y(0) = 2$, then $y =$ ;; $\sqrt{x^3 + 4}$ ;; $\sqrt{x^3} + 2$ ;; $\sqrt{x^3 + 2}$ ;; $-\sqrt{x^3 + 4}$ ;; $\int 2y\,dy = \int 3x^2\,dx$ gives $y^2 = x^3 + C$, and $C = 2^2 = 4$. Since $y(0) > 0$, use the positive root. %% d(sqrt(x**3+4)) ~ 3*x**2/(2*sqrt(x**3+4))
? M N If $\dfrac{dy}{dx} = 2xe^{-y}$ and $y(0) = 0$, then $y =$ ;; $\ln(x^2 + 1)$ ;; $\ln(x^2) + 1$ ;; $x^2$ ;; $-\ln(1 - x^2)$ ;; $\int e^y\,dy = \int 2x\,dx$ gives $e^y = x^2 + C$. At $(0, 0)$, $1 = 0 + C$. %% d(log(x**2+1)) ~ 2*x*exp(-log(x**2+1))
? M N To solve $\dfrac{dy}{dx} = -\dfrac{x}{y}$ with $y(0) = -3$, a student correctly finds $x^2 + y^2 = 9$ and then writes $y = \sqrt{9 - x^2}$. What is wrong? ;; The initial value is negative, so the solution is $y = -\sqrt{9 - x^2}$ ;; The constant should be $-9$ ;; The solution should be $y = \pm\sqrt{9 - x^2}$ ;; Nothing is wrong ;; A particular solution is one function. Only the negative root gives $y(0) = -3$. %% d(-sqrt(9-x**2)) ~ -x/(-sqrt(9-x**2))
? M N Let $\dfrac{dy}{dx} = \dfrac{y + 1}{x}$ for $x > 0$, with $y(2) = 5$. What is $y(4)$? ;; $11$ ;; $12$ ;; $10$ ;; $8$ ;; $\ln|y + 1| = \ln x + C$, so $y + 1 = Ax$. At $(2, 5)$, $6 = 2A$ and $A = 3$. So $y = 3x - 1$ and $y(4) = 11$. %% d(3*x-1) ~ ((3*x-1)+1)/x ; 3*2-1 ~ 5 ; 3*4-1 ~ 11
? M N If $\dfrac{dy}{dx} = y\sec^2 x$ and $y(0) = 4$, then for $-\dfrac{\pi}{2} < x < \dfrac{\pi}{2}$, $y =$ ;; $4e^{\tan x}$ ;; $e^{\tan x} + 3$ ;; $4e^{\sec x}$ ;; $e^{4\tan x}$ ;; $\ln|y| = \tan x + C$ and $C = \ln 4$, so $y = 4e^{\tan x}$. %% d(4*exp(tan(x))) ~ 4*exp(tan(x))/cos(x)**2
? M C Let $\dfrac{dy}{dx} = \dfrac{\cos x}{y^2}$ with $y(0) = 1.5$. What is $y(2)$? ;; $1.827$ ;; $1.624$ ;; $2.409$ ;; $6.103$ ;; $\frac{y^3}{3} = \sin x + C$, so $y^3 = 3\sin x + 1.5^3$. Then $y(2) = \sqrt[3]{3\sin 2 + 3.375} \approx 1.827$. %% (3*sin(2.0)+1.5**3)**(1/3) ~ 1.8274
? H N The solution of $\dfrac{dy}{dx} = y^2$ with $y(1) = 1$ is $y = \dfrac{1}{2 - x}$. What is the largest open interval on which this particular solution is valid? ;; $x < 2$ ;; $x > 2$ ;; All real numbers except $2$ ;; All real numbers ;; A solution must be differentiable on one interval that contains the initial point $x = 1$. The function is undefined at $x = 2$, so the interval is $x < 2$. %% d(1/(2-x)) ~ (1/(2-x))**2
? H N Let $\dfrac{dy}{dx} = xy^3$ with $y(0) = 1$. What is $y\left(\dfrac{1}{2}\right)$? ;; $\dfrac{2}{\sqrt{3}}$ ;; $\dfrac{\sqrt{3}}{2}$ ;; $\dfrac{4}{3}$ ;; $e^{1/8}$ ;; $-\frac{1}{2y^2} = \frac{x^2}{2} - \frac{1}{2}$, so $\frac{1}{y^2} = 1 - x^2$ and $y = \frac{1}{\sqrt{1 - x^2}}$. At $\frac{1}{2}$ this is $\frac{1}{\sqrt{3/4}}$. %% d(1/sqrt(1-x**2)) ~ x*(1/sqrt(1-x**2))**3 ; 1/sqrt(1-.25) ~ 2/sqrt(3)
? H C Let $\dfrac{dy}{dx} = ye^{-x^2}$ with $y(0) = 3$. What is $y(1)$? ;; $6.331$ ;; $3.747$ ;; $4.104$ ;; $2.240$ ;; $\ln y - \ln 3 = \displaystyle\int_0^1 e^{-t^2}\,dt \approx 0.7468$. The integral needs a calculator. So $y(1) = 3e^{0.7468} \approx 6.331$. %% 3*exp(I(exp(-x**2),0,1)) ~ 6.331
! N A particular solution with a logarithm
Let $y = f(x)$ be the particular solution of $\dfrac{dy}{dx} = 6x^2e^{-y}$ with $f(1) = 0$.

**Part A** Write an equation of the line tangent to the graph of $f$ at $(1, 0)$.

**Part B** Use separation of variables to find $f(x)$.

**Part C** Find the value of $x$ for which $f(x) = \ln 15$.
- A: y = 6(x - 1)
- B: Separates and integrates: e^y = 2x^3 + C
- B: Uses f(1) = 0 to get C = -1 and solves: y = ln(2x^3 - 1)
- C: x = 2
>
**A** The slope at $(1, 0)$ is $6(1)e^0 = 6$, so $y = 6(x - 1)$.

**B** $\displaystyle\int e^y\,dy = \int 6x^2\,dx$, so $e^y = 2x^3 + C$. At $(1, 0)$: $1 = 2 + C$, so $C = -1$. Then $y = \ln(2x^3 - 1)$.

**C** $2x^3 - 1 = 15$, so $x^3 = 8$ and $x = 2$.
%% D(log(2*x**3-1),1) ~ 6 ; d(log(2*x**3-1)) ~ 6*x**2/(2*x**3-1) ; 2*2**3-1 ~ 15
# 7.8 Exponential Models with Differential Equations | more
? L N The function $y = 12e^{0.5t}$ is the solution of which problem? ;; $\dfrac{dy}{dt} = 0.5y$, $y(0) = 12$ ;; $\dfrac{dy}{dt} = 12y$, $y(0) = 0.5$ ;; $\dfrac{dy}{dt} = 0.5t$, $y(0) = 12$ ;; $\dfrac{dy}{dt} = 0.5y$, $y(0) = 6$ ;; $\frac{dy}{dt} = 6e^{0.5t} = 0.5y$, and $y(0) = 12e^0 = 12$. %% d(12*exp(t/2),t) ~ 12*exp(t/2)/2
? L N A quantity satisfies $\dfrac{dy}{dt} = ky$. It starts at $10$ and triples every $4$ hours. How much is there at $t = 12$ hours? ;; $270$ ;; $90$ ;; $120$ ;; $810$ ;; $12$ hours is $3$ tripling times: $10 \cdot 3^3 = 270$. %% 10*exp(log(3)/4*12) ~ 270
? M N The graph shows a quantity $y$ that satisfies $\dfrac{dy}{dt} = ky$, with $t$ in days.[[decay y]]What is $k$? ;; $-\dfrac{\ln 2}{3}$ ;; $\dfrac{\ln 2}{3}$ ;; $-3\ln 2$ ;; $-\dfrac{40}{3}$ ;; The amount goes from $80$ to $40$ to $20$, so the half-life is $3$ days. $\frac{1}{2} = e^{3k}$ gives $k = -\frac{\ln 2}{3}$. %% 80*exp(-log(2)/3*6) ~ 20
? M N A quantity $y$ satisfies $\dfrac{dy}{dt} = ky$.¶¶| $t$ | $0$ | $2$ | $4$ | $6$ |¶|---|---|---|---|---|¶| $y$ | $5$ | $15$ | $45$ | $135$ |¶¶What is $\dfrac{dy}{dt}$ at $t = 4$? ;; $\dfrac{45\ln 3}{2}$ ;; $45\ln 3$ ;; $30$ ;; $90\ln 3$ ;; $y$ triples every $2$ units, so $e^{2k} = 3$ and $k = \frac{\ln 3}{2}$. The rate is $ky = \frac{\ln 3}{2} \cdot 45$. The value $30$ is only an average rate. %% D(5*exp(log(3)/2*t),4,t) ~ 45*log(3)/2
? M N A hot drink satisfies $\dfrac{dH}{dt} = k(H - 20)$ with $H(0) = 90$. A student writes $H = 90e^{kt}$. What is the correct solution? ;; $H = 20 + 70e^{kt}$ ;; $H = 20 + 90e^{kt}$ ;; $H = 90e^{kt} - 20$ ;; The student is correct ;; $90e^{kt}$ solves $\frac{dH}{dt} = kH$. Here the **difference** $H - 20$ is exponential and starts at $70$. %% d(20+70*exp(-t/5),t) ~ -(20+70*exp(-t/5)-20)/5
? M C A radioactive sample loses $12\%$ of its mass in $5$ years. The mass satisfies $\dfrac{dm}{dt} = km$. What is its half-life? ;; $27.111$ years ;; $20.833$ years ;; $28.881$ years ;; $1.635$ years ;; $88\%$ is left, so $0.88 = e^{5k}$ and $k \approx -0.02557$. The half-life is $\frac{\ln 0.5}{k} \approx 27.111$. The loss is not the same every year. %% 5*log(.5)/log(.88) ~ 27.111
? M C A population satisfies $\dfrac{dP}{dt} = 0.035P$ with $P(0) = 1200$, where $t$ is in years. When is the population growing at $60$ per year? ;; $t \approx 10.191$ ;; $t \approx 14.286$ ;; $t \approx 5.000$ ;; $t \approx 0.357$ ;; $60 = 0.035P$ gives $P \approx 1714.286$. Then $1200e^{0.035t} = 1714.286$, so $t = \frac{\ln(1.42857)}{0.035} \approx 10.191$. %% D(1200*exp(.035*t),10.191,t) ~ 60
? H N A quantity satisfies $\dfrac{dy}{dt} = ky$, with $y(2) = 12$ and $y(5) = 96$. What is $y(0)$? ;; $3$ ;; $6$ ;; $\dfrac{3}{2}$ ;; $-44$ ;; From $t = 2$ to $t = 5$, $y$ is multiplied by $8 = 2^3$, so it doubles every $1$ unit. Go back $2$ units: $\frac{12}{4} = 3$. %% 3*2**2 ~ 12 ; 3*2**5 ~ 96
? H N Population $A$ starts at $100$ and doubles every $3$ days. Population $B$ starts at $400$ and doubles every $6$ days. Both grow exponentially. After how many days are they equal? ;; $12$ ;; $6$ ;; $4$ ;; $24$ ;; $100 \cdot 2^{t/3} = 400 \cdot 2^{t/6}$ gives $2^{t/6} = 4$, so $\frac{t}{6} = 2$. %% 100*2**(12/3) ~ 400*2**(12/6)
? H C Coffee satisfies $\dfrac{dH}{dt} = k(H - 21)$, where $H$ is in °C and $t$ is in minutes. $H(0) = 90$ and $H(5) = 74$. When is $H = 50$? ;; $t \approx 16.428$ ;; $t \approx 12.500$ ;; $t \approx 15.014$ ;; $t \approx 11.428$ ;; $H - 21 = 69e^{kt}$. $53 = 69e^{5k}$ gives $k \approx -0.05276$. Then $29 = 69e^{kt}$ gives $t \approx 16.428$. Work with $H - 21$, not $H$. %% 5*log(29/69)/log(53/69) ~ 16.428 ; 5*log(50/90)/log(74/90) ~ 15.014
# 7.9 Logistic Models with Differential Equations | more
? L N Which equation is a logistic model with carrying capacity $50$? ;; $\dfrac{dP}{dt} = 0.2P\left(1 - \dfrac{P}{50}\right)$ ;; $\dfrac{dP}{dt} = 50P(1 - P)$ ;; $\dfrac{dP}{dt} = 0.2(50 - P)$ ;; $\dfrac{dP}{dt} = 0.2P(1 - 50P)$ ;; The factor $1 - \frac{P}{50}$ is $0$ at $P = 50$. The equation $0.2(50 - P)$ is not logistic, because the factor $P$ is missing.
? L N A logistic population is $P(t) = \dfrac{800}{1 + 7e^{-0.2t}}$. What is $P(0)$? ;; $100$ ;; $800$ ;; $400$ ;; $7$ ;; $e^0 = 1$, so $P(0) = \frac{800}{1 + 7} = 100$. The number $800$ is the limit as $t \to \infty$. %% 800/(1+7*exp(0)) ~ 100
? M N The graph shows $\dfrac{dP}{dt}$ as a function of $P$ for a logistic model $\dfrac{dP}{dt} = kP\left(1 - \dfrac{P}{L}\right)$.[[rate dP/dt as a function of P]]What is $k$? ;; $0.6$ ;; $0.3$ ;; $12$ ;; $0.15$ ;; $\frac{dP}{dt} = 0$ at $P = 80$, so $L = 80$. At $P = 40$: $12 = k(40)\left(\frac{1}{2}\right)$, so $k = 0.6$. %% 12/(40*(1-40/80)) ~ .6
? M N The graph shows a logistic population $P(t)$ with its horizontal asymptote. The marked point is the point of inflection.[[logistic P]]If $\dfrac{dP}{dt} = 0.5P\left(1 - \dfrac{P}{L}\right)$, what is the greatest value of $\dfrac{dP}{dt}$? ;; $75$ ;; $150$ ;; $300$ ;; $37.5$ ;; $L = 600$ and growth is fastest at $P = 300$: $0.5(300)\left(1 - \frac{300}{600}\right) = 75$. %% .5*300*(1-300/600) ~ 75 ; D(600/(1+exp(2-t/2)),4,t) ~ 75
? M N Which function is the solution of $\dfrac{dP}{dt} = 0.4P\left(1 - \dfrac{P}{90}\right)$ with $P(0) = 30$? ;; $P = \dfrac{90}{1 + 2e^{-0.4t}}$ ;; $P = \dfrac{90}{1 + 3e^{-0.4t}}$ ;; $P = \dfrac{90}{1 + 2e^{0.4t}}$ ;; $P = 30e^{0.4t}$ ;; $P(0) = \frac{90}{1 + b} = 30$ gives $b = 2$. The exponent must be negative so that $P \to 90$. %% d(90/(1+2*exp(-.4*t)),t) ~ .4*90/(1+2*exp(-.4*t))*(1-1/(1+2*exp(-.4*t))) ; 90/(1+2) ~ 30
? M N A logistic population has carrying capacity $400$. For which value of $P(0)$ does the graph of $P$ have a point of inflection at some $t > 0$? ;; $150$ ;; $250$ ;; $400$ ;; $500$ ;; The inflection is at $P = 200$. The population must **pass** through $200$, so it must start between $0$ and $200$.
? M C A logistic population is $P(t) = \dfrac{1200}{1 + 9e^{-0.6t}}$. At what time is it growing fastest? ;; $t \approx 3.662$ ;; $t \approx 2.197$ ;; $t \approx 1.318$ ;; $t \approx 7.324$ ;; It grows fastest at $P = 600$. Then $1 + 9e^{-0.6t} = 2$, so $t = \frac{\ln 9}{0.6} \approx 3.662$. %% 1200/(1+9*exp(-.6*3.66204)) ~ 600
? H N If $\dfrac{dP}{dt} = P(6 - P)$, what is $\dfrac{d^2P}{dt^2}$ when $P = 2$? ;; $16$ ;; $2$ ;; $8$ ;; $-16$ ;; $\frac{d^2P}{dt^2} = (6 - 2P)\frac{dP}{dt}$. At $P = 2$, $\frac{dP}{dt} = 8$, so the answer is $2 \cdot 8 = 16$. Do not forget the factor $\frac{dP}{dt}$. %% (D(6*x-x**2,2))*(2*(6-2)) ~ 16
? H N A population follows $\dfrac{dP}{dt} = kP\left(1 - \dfrac{P}{L}\right)$. When $P = 100$ the rate is $36$ per year, and when $P = 200$ the rate is $48$ per year. What is $L$? ;; $400$ ;; $300$ ;; $500$ ;; $600$ ;; Divide each rate by $P$: $0.36 = k\left(1 - \frac{100}{L}\right)$ and $0.24 = k\left(1 - \frac{200}{L}\right)$. The ratio gives $\frac{L - 100}{L - 200} = 1.5$, so $L = 400$. %% .48*100*(1-100/400) ~ 36 ; .48*200*(1-200/400) ~ 48
? H C A rumor spreads logistically among $1000$ people. At $t = 0$ days, $20$ people know it. At $t = 3$ days, $100$ people know it. When do $500$ people know it? ;; $t \approx 6.890$ ;; $t \approx 6.000$ ;; $t \approx 18.000$ ;; $t \approx 3.892$ ;; $P = \frac{1000}{1 + 49e^{-kt}}$. $P(3) = 100$ gives $49e^{-3k} = 9$, so $k \approx 0.56486$. At $P = 500$, $49e^{-kt} = 1$ and $t = \frac{\ln 49}{k} \approx 6.890$. $6.000$ comes from exponential growth. %% log(49)/(log(49/9)/3) ~ 6.8899 ; 3*log(25)/log(5) ~ 6
! N A logistic fish population
The number of fish in a lake is modeled by $\dfrac{dP}{dt} = 0.4P\left(1 - \dfrac{P}{500}\right)$, where $t$ is in months and $P(0) = 100$.

**Part A** Find $\displaystyle\lim_{t \to \infty} P(t)$.

**Part B** For what value of $P$ is the population growing fastest? How fast is it growing then? Include units.

**Part C** For which values of $P$ is the graph of $P(t)$ concave up, and for which is it concave down? Give a reason.
- A: 500
- B: Growing fastest at P = 250
- B: 50 fish per month, with units
- C: Concave up for 100 < P < 250, where the rate dP/dt is increasing, and concave down for 250 < P < 500, where the rate is decreasing
>
**A** The carrying capacity is $500$, so the limit is $500$.

**B** At half of $500$, $P = 250$. The rate is $0.4(250)\left(1 - \dfrac{1}{2}\right) = 50$ fish per month.

**C** $P$ increases from $100$ toward $500$. For $100 < P < 250$ the rate $\dfrac{dP}{dt}$ is increasing, so the graph is concave up. For $250 < P < 500$ the rate is decreasing, so it is concave down.
%% .4*250*(1-250/500) ~ 50 ; D(.4*x*(1-x/500),250) ~ 0
