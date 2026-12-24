# 3.1 The Chain Rule | more
? L N $\dfrac{d}{dx}\left[(3x + 1)^5\right] =$ ;; $15(3x + 1)^4$ ;; $5(3x + 1)^4$ ;; $15x(3x + 1)^4$ ;; $5(3)^4$ ;; Outside: $5(3x + 1)^4$. Inside: the derivative of $3x + 1$ is $3$. Multiply: $15(3x + 1)^4$. %% d((3*x+1)**5) ~ 15*(3*x+1)**4
? L N If $f(x) = \sin(4x)$, then $f'(0) =$ ;; $4$ ;; $1$ ;; $0$ ;; $-4$ ;; $f'(x) = 4\cos(4x)$, and $\cos 0 = 1$. %% D(sin(4*x),0) ~ 4
? M N The graphs of $f$ and $g$ are made of line segments.[[chain f and g]]If $h(x) = f(g(x))$, what is $h'(6)$? ;; $-\dfrac{1}{2}$ ;; $\dfrac{1}{2}$ ;; $2$ ;; $-1$ ;; $g(6) = 3$ and $g'(6) = -1$. At $x = 3$ the slope of $f$ is $\dfrac{4 - 2}{6 - 2} = \dfrac{1}{2}$. So $h'(6) = f'(3)\,g'(6) = -\dfrac{1}{2}$. %% (4-2)/(6-2)*(1-5)/(8-4) ~ -.5
? M N $\dfrac{d}{dx}\left[\tan^2 x\right] =$ ;; $2\tan x\sec^2 x$ ;; $2\tan x$ ;; $\sec^4 x$ ;; $2\sec^2 x$ ;; $\tan^2 x$ means $(\tan x)^2$. The outside is a square, and the inside is $\tan x$, with derivative $\sec^2 x$. %% d(tan(x)**2) ~ 2*tan(x)*sec(x)**2
? M N A student writes $\dfrac{d}{dx}\left[e^{x^2}\right] = x^2e^{x^2 - 1} \cdot 2x$. What is wrong? ;; The student used the power rule on an exponential function; the answer is $2xe^{x^2}$ ;; The student should not multiply by $2x$; the answer is $e^{x^2}$ ;; The student should multiply by $x^2$, not by $2x$; the answer is $x^2e^{x^2}$ ;; Nothing is wrong ;; The power rule is for a variable raised to a fixed number. Here the variable is in the exponent, so the outside derivative is $e^{x^2}$ again. %% d(exp(x**2)) ~ 2*x*exp(x**2)
? M N Selected values of differentiable functions $f$ and $g$ are given.¶¶| $x$ | $1$ | $2$ | $3$ |¶|---|---|---|---|¶| $f(x)$ | $3$ | $1$ | $2$ |¶| $f'(x)$ | $-2$ | $5$ | $4$ |¶| $g(x)$ | $2$ | $3$ | $1$ |¶| $g'(x)$ | $6$ | $-1$ | $7$ |¶¶If $h(x) = g(f(x))$, what is $h'(1)$? ;; $-14$ ;; $-12$ ;; $30$ ;; $7$ ;; $h'(1) = g'(f(1)) \cdot f'(1) = g'(3) \cdot (-2) = 7(-2) = -14$. $30$ is the derivative of $f(g(x))$, which is a different function. %% 7*(-2) ~ -14
? M C The temperature in a greenhouse is $T(t) = 68 + 10\sin\left(\dfrac{\pi t}{12}\right)$ degrees Fahrenheit, where $t$ is in hours. How fast is the temperature changing at $t = 5$, in degrees per hour? ;; $0.678$ ;; $2.588$ ;; $77.659$ ;; $0.259$ ;; $T'(t) = 10 \cdot \dfrac{\pi}{12}\cos\left(\dfrac{\pi t}{12}\right)$, so $T'(5) \approx 0.678$. $2.588$ comes from forgetting the inside derivative $\dfrac{\pi}{12}$. %% D(68+10*sin(pi*x/12),5) ~ .677587
? H C Let $f(x) = \sin(x^2)$. For which $x$ in $0 < x < 1$ does the graph of $f$ have a tangent line with slope $1$? ;; $0.519$ ;; $0.500$ ;; $0.707$ ;; $0.841$ ;; Solve $f'(x) = 2x\cos(x^2) = 1$ with a calculator: $x \approx 0.519$. The answer is not $0.500$, because $\cos(x^2)$ is not exactly $1$. %% D(sin(x**2),.518652) ~ 1
? H N $f$ is differentiable, $h(x) = f(x^2)$ and $h'(3) = 12$. Which value must be known, and what is it? ;; $f'(9) = 2$ ;; $f'(3) = 2$ ;; $f'(9) = 12$ ;; $f'(3) = 4$ ;; $h'(x) = f'(x^2) \cdot 2x$. At $x = 3$: $12 = f'(9) \cdot 6$, so $f'(9) = 2$. The outside derivative is taken at $x^2 = 9$. %% 12/D(x**2,3) ~ 2
? H N If $f(x) = \sin^3(2x)$, then $f'\!\left(\dfrac{\pi}{12}\right) =$ ;; $\dfrac{3\sqrt{3}}{4}$ ;; $\dfrac{3\sqrt{3}}{8}$ ;; $\dfrac{3}{4}$ ;; $\dfrac{3}{2}$ ;; There are three layers: $f'(x) = 3\sin^2(2x) \cdot \cos(2x) \cdot 2$. At $\frac{\pi}{12}$: $6 \cdot \frac{1}{4} \cdot \frac{\sqrt{3}}{2} = \frac{3\sqrt{3}}{4}$. %% D(sin(2*x)**3,pi/12) ~ 3*sqrt(3)/4
! N The chain rule with a table
Functions $f$ and $g$ are differentiable. Some of their values are shown.

| $x$ | $f(x)$ | $f'(x)$ | $g(x)$ | $g'(x)$ |
|---|---|---|---|---|
| $1$ | $4$ | $-3$ | $2$ | $5$ |
| $2$ | $9$ | $-2$ | $1$ | $3$ |

**Part A** Let $h(x) = f(g(x))$. Find $h'(1)$. Show your work.

**Part B** Let $k(x) = \sqrt{f(x)}$. Find $k'(2)$.

**Part C** Write an equation of the line tangent to the graph of $h$ at $x = 1$.
- A: Shows the chain rule, f'(g(1)) times g'(1)
- A: -10
- B: -1/3
- C: A correct tangent line, for example y = 9 - 10(x - 1)
>
**A** $h'(1) = f'(g(1)) \cdot g'(1) = f'(2) \cdot 5 = (-2)(5) = -10$.

**B** $k'(x) = \dfrac{f'(x)}{2\sqrt{f(x)}}$, so $k'(2) = \dfrac{-2}{2\sqrt{9}} = -\dfrac{1}{3}$.

**C** $h(1) = f(g(1)) = f(2) = 9$, so $y = 9 - 10(x - 1)$.
%% D(9-2*((2+5*(x-1))-2),1) ~ -10 ; D(sqrt(9-2*(x-2)),2) ~ -1/3
# 3.2 Implicit Differentiation | more
? L N If $y$ is a function of $x$, then $\dfrac{d}{dx}\left[y^4\right] =$ ;; $4y^3\dfrac{dy}{dx}$ ;; $4y^3$ ;; $4x^3$ ;; $4\left(\dfrac{dy}{dx}\right)^3$ ;; $y$ is an inside function, so the chain rule gives an extra factor $\dfrac{dy}{dx}$.
? L N If $y^3 = x$, then $\dfrac{dy}{dx} =$ ;; $\dfrac{1}{3y^2}$ ;; $3y^2$ ;; $\dfrac{x}{3y^2}$ ;; $\dfrac{1}{3x^2}$ ;; Take the derivative of both sides: $3y^2\dfrac{dy}{dx} = 1$. Then divide. %% d(x**R(1,3)) ~ 1/(3*(x**R(1,3))**2)
? M N The graph of $x^2 + 4y^2 = 20$ is shown.[[ellipse x^2 + 4y^2 = 20]]What is the slope of the line tangent to the curve at $P(2, 2)$? ;; $-\dfrac{1}{4}$ ;; $-1$ ;; $\dfrac{1}{4}$ ;; $-4$ ;; $2x + 8y\dfrac{dy}{dx} = 0$, so $\dfrac{dy}{dx} = -\dfrac{x}{4y} = -\dfrac{2}{8}$. On the graph the curve falls slowly at $P$, which agrees. %% D(sqrt((20-x**2)/4),2) ~ -.25
? M N If $y$ is a function of $x$, then $\dfrac{d}{dx}\left[xy^2\right] =$ ;; $y^2 + 2xy\dfrac{dy}{dx}$ ;; $2y\dfrac{dy}{dx}$ ;; $2xy\dfrac{dy}{dx}$ ;; $y^2 + 2xy$ ;; $xy^2$ is a product, so use the product rule. The derivative of $y^2$ is $2y\dfrac{dy}{dx}$. %% d(x*sin(x)**2) ~ sin(x)**2+2*x*sin(x)*cos(x)
? M N To find $\dfrac{dy}{dx}$ for $x^2 + xy = 6$, a student writes $2x + \dfrac{dy}{dx} = 0$. What is the correct result? ;; $\dfrac{dy}{dx} = -\dfrac{2x + y}{x}$, because $xy$ needs the product rule ;; $\dfrac{dy}{dx} = -2x$, so the student is correct ;; $\dfrac{dy}{dx} = 6 - 2x$, because the right side stays $6$ ;; $\dfrac{dy}{dx} = -\dfrac{2x}{y}$, because $xy$ gives $y\dfrac{dy}{dx}$ ;; $\dfrac{d}{dx}[xy] = y + x\dfrac{dy}{dx}$. So $2x + y + x\dfrac{dy}{dx} = 0$. Now solve for $\dfrac{dy}{dx}$. %% d((6-x**2)/x) ~ -(2*x+(6-x**2)/x)/x
? M N If $e^y = x + y$, then $\dfrac{dy}{dx} =$ ;; $\dfrac{1}{e^y - 1}$ ;; $\dfrac{1}{e^y}$ ;; $\dfrac{1}{e^y + 1}$ ;; $\dfrac{2}{e^y}$ ;; $e^y\dfrac{dy}{dx} = 1 + \dfrac{dy}{dx}$. Collect the $\dfrac{dy}{dx}$ terms: $\dfrac{dy}{dx}(e^y - 1) = 1$. %% 1/d(exp(x)-x) ~ 1/(exp(x)-1)
? M C The point $(2, k)$ is on the curve $y^3 + y = x^2$. What is the slope of the tangent line at this point? ;; $0.597$ ;; $1.379$ ;; $0.701$ ;; $4.000$ ;; First solve $k^3 + k = 4$ with a calculator: $k \approx 1.379$. Then $\dfrac{dy}{dx} = \dfrac{2x}{3y^2 + 1} \approx \dfrac{4}{6.703} \approx 0.597$. %% 1.378797**3+1.378797 ~ 4 ; 2*2/(3*1.378797**2+1) ~ .596726
? H C On the curve $xy + \ln y = 2$, what is $\dfrac{dy}{dx}$ at the point where $x = 1$? ;; $-0.948$ ;; $-2.425$ ;; $1.557$ ;; $-0.642$ ;; At $x = 1$, solve $y + \ln y = 2$: $y \approx 1.557$. Then $y + x\dfrac{dy}{dx} + \dfrac{1}{y}\dfrac{dy}{dx} = 0$, so $\dfrac{dy}{dx} = \dfrac{-y}{x + \frac{1}{y}} \approx -0.948$. %% 1.557146+log(1.557146) ~ 2 ; 1/D((2-log(x))/x,1.557146) ~ -.948207
? H N The graph of $y^2 = x^3 - 3x + 3$ is shown.[[cubic y^2 = x^3 - 3x + 3]]At how many points is the line tangent to the curve horizontal? ;; $4$ ;; $2$ ;; $1$ ;; $0$ ;; $\dfrac{dy}{dx} = \dfrac{3x^2 - 3}{2y}$ is $0$ when $x = \pm 1$. For $x = 1$, $y = \pm 1$. For $x = -1$, $y = \pm\sqrt{5}$. That makes $4$ points. %% D(sqrt(x**3-3*x+3),1) ~ 0 ; D(sqrt(x**3-3*x+3),-1) ~ 0
? H N At which points does the curve $x^2 + xy + y^2 = 3$ have a **vertical** tangent line? ;; $(2, -1)$ and $(-2, 1)$ ;; $(1, -2)$ and $(-1, 2)$ ;; $(1, 1)$ and $(-1, -1)$ ;; $(2, -1)$ only ;; $\dfrac{dy}{dx} = -\dfrac{2x + y}{x + 2y}$. The bottom is $0$ when $x = -2y$. Then $4y^2 - 2y^2 + y^2 = 3$, so $y = \pm 1$. %% 2**2+2*(-1)+(-1)**2 ~ 3 ; 2+2*(-1) ~ 0
! N Tangent lines to an implicit curve
Consider the curve $x^2y + y^2 = 12$.

**Part A** Show that $\dfrac{dy}{dx} = \dfrac{-2xy}{x^2 + 2y}$.

**Part B** Write an equation of the line tangent to the curve at the point $(2, 2)$.

**Part C** Find the coordinates of the point with $y > 0$ where the line tangent to the curve is horizontal.
- A: Differentiates both sides correctly, using the product rule for x^2 y and the chain rule for y^2
- A: Collects the dy/dx terms and reaches the given answer
- B: A correct tangent line, for example y = 2 - (x - 2)
- C: The point (0, 2 sqrt(3)), with x = 0 from the top of dy/dx
>
**A** $2xy + x^2\dfrac{dy}{dx} + 2y\dfrac{dy}{dx} = 0$. So $\dfrac{dy}{dx}(x^2 + 2y) = -2xy$, and $\dfrac{dy}{dx} = \dfrac{-2xy}{x^2 + 2y}$.

**B** At $(2, 2)$ the slope is $\dfrac{-8}{8} = -1$, so $y = 2 - (x - 2) = 4 - x$.

**C** The top is $0$ when $x = 0$ or $y = 0$, and here $y > 0$, so $x = 0$. Then $y^2 = 12$ and $y = 2\sqrt{3}$. The bottom is $4\sqrt{3} \ne 0$. The point is $(0, 2\sqrt{3})$.
%% D((-x**2+sqrt(x**4+48))/2,2) ~ -1 ; (2*sqrt(3))**2 ~ 12
# 3.3 Differentiating Inverse Functions | more
? L N The graph of $f$ passes through $(4, -1)$, and its slope there is $\dfrac{2}{3}$. $f$ has an inverse. What do we know about the graph of $f^{-1}$? ;; At $(-1, 4)$ its slope is $\dfrac{3}{2}$ ;; At $(4, -1)$ its slope is $\dfrac{3}{2}$ ;; At $(-1, 4)$ its slope is $-\dfrac{3}{2}$ ;; At $(-1, 4)$ its slope is $\dfrac{2}{3}$ ;; For an inverse, swap the coordinates and take the reciprocal of the slope. Do not change the sign. %% 1/(R(2,3)) ~ R(3,2)
? L N The graph of $f$ and its tangent line at $x = 4$ are shown.[[inverse f]]What is $(f^{-1})'(2)$? ;; $4$ ;; $\dfrac{1}{4}$ ;; $2$ ;; $-4$ ;; The tangent line passes through $(0, 1)$ and $(4, 2)$, so $f'(4) = \dfrac{1}{4}$. Since $f(4) = 2$, $(f^{-1})'(2) = \dfrac{1}{f'(4)} = 4$. %% 1/((2-1)/(4-0)) ~ 4 ; D(x**2,2) ~ 4
? M N $f(x) = x^3 + 2x - 1$ and $g = f^{-1}$. What is $g'(2)$? ;; $\dfrac{1}{5}$ ;; $\dfrac{1}{14}$ ;; $5$ ;; $\dfrac{1}{2}$ ;; $f(1) = 2$, so $g(2) = 1$. $f'(x) = 3x^2 + 2$ and $f'(1) = 5$. $\dfrac{1}{14}$ comes from using $f'(2)$. %% 1+2-1 ~ 2 ; 1/D(x**3+2*x-1,1) ~ .2
? M N $f(x) = e^{2x} + x$ and $g = f^{-1}$. What is $g'(1)$? ;; $\dfrac{1}{3}$ ;; $\dfrac{1}{2e^2 + 1}$ ;; $\dfrac{1}{2}$ ;; $3$ ;; $f(0) = 1$, so $g(1) = 0$. $f'(x) = 2e^{2x} + 1$ and $f'(0) = 3$. %% 1/D(exp(2*x)+x,0) ~ R(1,3)
? M N $f$ is differentiable and strictly decreasing. Some of its values are shown.¶¶| $x$ | $0$ | $2$ | $5$ |¶|---|---|---|---|¶| $f(x)$ | $9$ | $5$ | $2$ |¶| $f'(x)$ | $-3$ | $-\frac{1}{2}$ | $-4$ |¶¶What is $(f^{-1})'(5)$? ;; $-2$ ;; $-\dfrac{1}{4}$ ;; $2$ ;; $-\dfrac{1}{2}$ ;; $f(2) = 5$, so $(f^{-1})'(5) = \dfrac{1}{f'(2)} = \dfrac{1}{-1/2} = -2$. $-\dfrac{1}{4}$ comes from using $f'(5)$. %% 1/(-R(1,2)) ~ -2
? M N $f$ is increasing, $f(3) = 7$ and $f(1) = 3$. A student writes $(f^{-1})'(3) = \dfrac{1}{f'(3)}$. What should the student write? ;; $\dfrac{1}{f'(1)}$ ;; $\dfrac{1}{f'(7)}$ ;; $\dfrac{1}{f(1)}$ ;; $-\dfrac{f'(3)}{(f(3))^2}$ ;; The formula is $\dfrac{1}{f'(f^{-1}(3))}$. We need the $x$ with $f(x) = 3$, and that is $x = 1$. The last choice is the derivative of $\dfrac{1}{f(x)}$, which is not the inverse function.
? M C $f(x) = x^3 + x$ and $g = f^{-1}$. What is $g'(5)$? ;; $0.127$ ;; $0.013$ ;; $1.516$ ;; $7.895$ ;; Solve $x^3 + x = 5$ with a calculator: $x \approx 1.516$. Then $g'(5) = \dfrac{1}{3(1.516)^2 + 1} \approx 0.127$. %% 1.51598**3+1.51598 ~ 5 ; 1/D(x**3+x,1.51598) ~ .126669
? H C $f(x) = x + \ln x$ and $g = f^{-1}$. The line tangent to the graph of $g$ at $x = 3$ crosses the $y$-axis at which value of $y$? ;; $0.143$ ;; $-0.042$ ;; $2.208$ ;; $0.688$ ;; Solve $x + \ln x = 3$: $g(3) \approx 2.2079$. Then $g'(3) = \dfrac{1}{1 + \frac{1}{2.2079}} \approx 0.6883$. At $x = 0$: $y \approx 2.2079 - 3(0.6883) \approx 0.143$. %% 2.20794+log(2.20794) ~ 3 ; 2.20794-3/D(x+log(x),2.20794) ~ .14312
? H N $f(4) = 6$, $f'(4) = \dfrac{1}{2}$ and $g = f^{-1}$. If $h(x) = \left(g(x)\right)^2$, then $h'(6) =$ ;; $16$ ;; $4$ ;; $8$ ;; $24$ ;; $h'(6) = 2g(6) \cdot g'(6)$. Here $g(6) = 4$ and $g'(6) = \dfrac{1}{1/2} = 2$, so $h'(6) = 2(4)(2) = 16$. %% D((4+(x-6)/R(1,2))**2,6) ~ 16
? H N $f(x) = x^3 + kx + 1$, where $k > 0$, and $g = f^{-1}$. If $g'(1) = \dfrac{1}{4}$, what is $k$? ;; $4$ ;; $1$ ;; $\dfrac{1}{4}$ ;; $3$ ;; $f(0) = 1$, so $g(1) = 0$. Then $g'(1) = \dfrac{1}{f'(0)} = \dfrac{1}{k}$, so $k = 4$. $k = 1$ comes from using $f'(1) = 3 + k$. %% 1/D(x**3+4*x+1,0) ~ .25
! N The derivative of an inverse function
Let $f(x) = x^3 + 3x - 2$, and let $g$ be the inverse function of $f$.

**Part A** Use $f'(x)$ to explain why $f$ has an inverse function.

**Part B** Find $g(2)$ and $g'(2)$.

**Part C** Write an equation of the line tangent to the graph of $g$ at $x = 2$.
- A: f'(x) = 3x^2 + 3 is always positive, so f is always increasing (one-to-one)
- B: g(2) = 1
- B: g'(2) = 1/6
- C: A correct tangent line, for example y = 1 + (x - 2)/6
>
**A** $f'(x) = 3x^2 + 3 > 0$ for every $x$. So $f$ is always increasing, no two $x$-values give the same $y$-value, and $f$ has an inverse.

**B** $f(1) = 1 + 3 - 2 = 2$, so $g(2) = 1$. Then $g'(2) = \dfrac{1}{f'(1)} = \dfrac{1}{6}$.

**C** The point is $(2, 1)$ and the slope is $\dfrac{1}{6}$: $y = 1 + \dfrac{1}{6}(x - 2)$.
%% 1+3-2 ~ 2 ; 1/D(x**3+3*x-2,1) ~ R(1,6)
# 3.4 Differentiating Inverse Trigonometric Functions | more
? L N If $f(x) = \arcsin x$, then $f'\!\left(\dfrac{1}{2}\right) =$ ;; $\dfrac{2\sqrt{3}}{3}$ ;; $\dfrac{4}{3}$ ;; $\dfrac{\sqrt{3}}{2}$ ;; $\dfrac{4}{5}$ ;; $\dfrac{1}{\sqrt{1 - \frac{1}{4}}} = \dfrac{2}{\sqrt{3}} = \dfrac{2\sqrt{3}}{3}$. %% D(asin(x),R(1,2)) ~ 2*sqrt(3)/3
? L N $\dfrac{d}{dx}\left[\arctan(3x)\right] =$ ;; $\dfrac{3}{1 + 9x^2}$ ;; $\dfrac{1}{1 + 9x^2}$ ;; $\dfrac{3}{1 + 3x^2}$ ;; $\dfrac{3}{\sqrt{1 - 9x^2}}$ ;; $u = 3x$, so $u^2 = 9x^2$ and $u' = 3$. %% d(atan(3*x)) ~ 3/(1+9*x**2)
? M N The graph of $y = \arctan x$ is shown. The tangent lines at $P$ and $Q$ both have slope $\dfrac{1}{2}$.[[atan y = arctan x]]What are the $x$-coordinates of $P$ and $Q$? ;; $1$ and $-1$ ;; $2$ and $-2$ ;; $\dfrac{1}{2}$ and $-\dfrac{1}{2}$ ;; $\dfrac{\pi}{4}$ and $-\dfrac{\pi}{4}$ ;; $\dfrac{1}{1 + x^2} = \dfrac{1}{2}$ gives $x^2 = 1$, so $x = \pm 1$. $\pm\dfrac{\pi}{4}$ are the $y$-coordinates. %% D(atan(x),1) ~ .5 ; D(atan(x),-1) ~ .5
? M N For $-1 < x < 1$, $\dfrac{d}{dx}\left[\arcsin x + \arccos x\right] =$ ;; $0$ ;; $\dfrac{2}{\sqrt{1 - x^2}}$ ;; $1$ ;; $\dfrac{\pi}{2}$ ;; The two derivatives are $\dfrac{1}{\sqrt{1 - x^2}}$ and $-\dfrac{1}{\sqrt{1 - x^2}}$. In fact the sum is always $\dfrac{\pi}{2}$, a constant. %% d(asin(x)+acos(x)) ~ 0
? M N A student writes $\dfrac{d}{dx}\left[\tan^{-1}x\right] = -\csc^2 x$. What was the mistake? ;; The student read $\tan^{-1}x$ as $\dfrac{1}{\tan x}$, but it means $\arctan x$ ;; The student forgot to use the chain rule on $x$ ;; The sign is wrong; the answer is $\csc^2 x$ ;; There is no mistake ;; $\tan^{-1}x$ is the inverse function $\arctan x$, with derivative $\dfrac{1}{1 + x^2}$. $\dfrac{1}{\tan x} = \cot x$ has derivative $-\csc^2 x$. %% d(atan(x)) ~ 1/(1+x**2)
? M N If $f(x) = \ln(\arctan x)$, then $f'(1) =$ ;; $\dfrac{2}{\pi}$ ;; $\dfrac{4}{\pi}$ ;; $\dfrac{1}{2}$ ;; $\dfrac{\pi}{8}$ ;; $f'(x) = \dfrac{1}{\arctan x} \cdot \dfrac{1}{1 + x^2}$. At $x = 1$: $\dfrac{4}{\pi} \cdot \dfrac{1}{2} = \dfrac{2}{\pi}$. %% D(log(atan(x)),1) ~ 2/pi
? M C If $f(x) = x^2\arctan x$, what is $f'(1.5)$? ;; $3.641$ ;; $2.211$ ;; $0.923$ ;; $2.948$ ;; $f'(x) = 2x\arctan x + \dfrac{x^2}{1 + x^2}$, so $f'(1.5) \approx 2.948 + 0.692 = 3.641$. $2.211$ is $f(1.5)$. %% D(x**2*atan(x),1.5) ~ 3.64069
? H C At which $x$ do the graphs of $y = \arctan x$ and $y = \dfrac{1}{2}x^2$ have parallel tangent lines? ;; $0.682$ ;; $1.372$ ;; $1.000$ ;; $0.500$ ;; Set the slopes equal: $\dfrac{1}{1 + x^2} = x$. A calculator gives $x \approx 0.682$. $1.372$ is where the two graphs cross. %% D(atan(x),.682328) ~ D(x**2/2,.682328)
? H N Which is an equation of the line tangent to the graph of $y = \arcsin\left(\dfrac{x}{2}\right)$ at $x = 1$? ;; $y = \dfrac{\pi}{6} + \dfrac{1}{\sqrt{3}}(x - 1)$ ;; $y = \dfrac{\pi}{6} + \dfrac{2}{\sqrt{3}}(x - 1)$ ;; $y = \dfrac{\pi}{3} + \dfrac{1}{\sqrt{3}}(x - 1)$ ;; $y = \dfrac{1}{2} + \dfrac{1}{\sqrt{3}}(x - 1)$ ;; The point is $\left(1, \arcsin\frac{1}{2}\right) = \left(1, \frac{\pi}{6}\right)$. The slope is $\dfrac{1}{\sqrt{1 - \frac{1}{4}}} \cdot \dfrac{1}{2} = \dfrac{1}{\sqrt{3}}$. Remember the factor $\frac{1}{2}$. %% D(asin(x/2),1) ~ 1/sqrt(3) ; asin(R(1,2)) ~ pi/6
? H N For $x < 1$, $\dfrac{d}{dx}\left[\arctan\left(\dfrac{1 + x}{1 - x}\right)\right] =$ ;; $\dfrac{1}{1 + x^2}$ ;; $\dfrac{2}{1 + x^2}$ ;; $\dfrac{2}{(1 - x)^2}$ ;; $\dfrac{(1 - x)^2}{2(1 + x^2)}$ ;; The inside derivative is $\dfrac{2}{(1 - x)^2}$. Then $\dfrac{1}{1 + \left(\frac{1 + x}{1 - x}\right)^2} \cdot \dfrac{2}{(1 - x)^2} = \dfrac{2}{(1 - x)^2 + (1 + x)^2} = \dfrac{2}{2 + 2x^2}$. %% d(atan((1+x)/(1-x))) ~ 1/(1+x**2)
! N A function with arctangent
Let $f(x) = x - 2\arctan x$.

**Part A** Find $f'(x)$.

**Part B** Find all $x$-values where the graph of $f$ has a horizontal tangent line.

**Part C** Write an equation of the line tangent to the graph of $f$ at $x = 0$.
- A: f'(x) = 1 - 2/(1 + x^2)
- B: Sets the derivative equal to 0
- B: x = -1 and x = 1
- C: y = -x
>
**A** $f'(x) = 1 - \dfrac{2}{1 + x^2}$.

**B** $1 = \dfrac{2}{1 + x^2}$ gives $1 + x^2 = 2$, so $x = -1$ and $x = 1$.

**C** $f(0) = 0$ and $f'(0) = 1 - 2 = -1$, so $y = -x$.
%% D(x-2*atan(x),1) ~ 0 ; D(x-2*atan(x),-1) ~ 0 ; D(x-2*atan(x),0) ~ -1
# 3.5 Selecting Procedures for Calculating Derivatives | more
? L N Which rules, in order, are needed to differentiate $f(x) = \sqrt{xe^x}$ as it is written? ;; Chain rule first, then product rule ;; Product rule first, then chain rule ;; Quotient rule only ;; Product rule only ;; The last operation is the square root, so the square root is the outside function. Its inside, $xe^x$, is a product.
? L N Which function can be differentiated **without** the chain rule, just as it is written? ;; $x^2e^x$ ;; $e^{x^2}$ ;; $\sin(2x)$ ;; $\ln(x^2 + 1)$ ;; $x^2e^x$ is a product of two basic functions. The others all have a function inside another function.
? M N The graphs of $f$ and $g$ are made of line segments.[[chain f and g]]If $h(x) = \left[f(x)\right]^2 g(x)$, what is $h'(7)$? ;; $-20$ ;; $-16$ ;; $8$ ;; $-12$ ;; At $x = 7$: $f = 2$, $f' = -2$, $g = 2$ and $g' = -1$. $h' = 2f f' g + f^2 g' = 2(2)(-2)(2) + 4(-1) = -20$. %% D((2-2*(x-7))**2*(2-(x-7)),7) ~ -20
? M N $\dfrac{d}{dx}\left[xe^{-2x}\right] =$ ;; $e^{-2x}(1 - 2x)$ ;; $e^{-2x}(1 + x)$ ;; $-2e^{-2x}$ ;; $e^{-2x}(1 + 2x)$ ;; Product rule: $1 \cdot e^{-2x} + x \cdot (-2e^{-2x})$. The $-2$ comes from the chain rule. %% d(x*exp(-2*x)) ~ exp(-2*x)*(1-2*x)
? M N For $x > 0$, $\dfrac{d}{dx}\left[\ln\left(x^2e^{3x}\right)\right] =$ ;; $\dfrac{2}{x} + 3$ ;; $\dfrac{1}{x^2e^{3x}}$ ;; $\dfrac{2}{x} + 3x$ ;; $\dfrac{6}{x}$ ;; Use log rules first: $\ln(x^2) + \ln(e^{3x}) = 2\ln x + 3x$. This is much faster than the chain and product rules. %% d(log(x**2*exp(3*x))) ~ 2/x+3
? M N If $y = xe^y$, then $\dfrac{dy}{dx} =$ ;; $\dfrac{e^y}{1 - xe^y}$ ;; $e^y$ ;; $\dfrac{e^y}{1 + xe^y}$ ;; $e^y + xe^y$ ;; $y$ is on both sides, so use implicit differentiation: $y' = e^y + xe^y y'$. Then $y'(1 - xe^y) = e^y$. %% 1/d(x*exp(-x)) ~ exp(x)/(1-x)
? M C If $f(x) = e^{-x}\cos(2x)$, what is $f'(1)$? ;; $-0.516$ ;; $-0.153$ ;; $0.669$ ;; $-0.822$ ;; $f'(x) = -e^{-x}\cos(2x) - 2e^{-x}\sin(2x)$, so $f'(1) \approx 0.153 - 0.669 = -0.516$. $-0.153$ is $f(1)$. %% D(exp(-x)*cos(2*x),1) ~ -.515932
? H C For $0 < x < 3$, what is the largest $x$ at which the graph of $f(x) = \sin x \ln x$ has a horizontal tangent line? ;; $2.128$ ;; $0.352$ ;; $1.571$ ;; $1.000$ ;; $f'(x) = \cos x\ln x + \dfrac{\sin x}{x}$. A calculator shows zeros of $f'$ at $x \approx 0.352$ and $x \approx 2.128$. $f(1) = 0$, but $f'(1)$ is not $0$. %% D(sin(x)*log(x),2.127616) ~ 0 ; D(sin(x)*log(x),.352215) ~ 0
? H N $f(4) = 3$ and $f'(4) = 5$. If $h(x) = \dfrac{f(x^2)}{x}$, then $h'(2) =$ ;; $\dfrac{37}{4}$ ;; $\dfrac{7}{4}$ ;; $\dfrac{43}{4}$ ;; $20$ ;; $h'(x) = \dfrac{x \cdot f'(x^2) \cdot 2x - f(x^2)}{x^2}$. At $x = 2$: $\dfrac{2(5)(4) - 3}{4} = \dfrac{37}{4}$. $\dfrac{7}{4}$ comes from forgetting the $2x$. %% D((3+5*(x**2-4))/x,2) ~ R(37,4)
? H N $f(0) = 2$, $f'(0) = 6$, and $y = f(x)e^{kx}$, where $k$ is a constant. The graph of $y$ has a horizontal tangent line at $x = 0$. What is $k$? ;; $-3$ ;; $3$ ;; $-6$ ;; $-\dfrac{1}{3}$ ;; $y' = f'(x)e^{kx} + kf(x)e^{kx}$. At $x = 0$: $6 + 2k = 0$, so $k = -3$. %% D((2+6*x)*exp(-3*x),0) ~ 0
! N Choosing and combining rules
Let $f(x) = xe^{-x^2/2}$.

**Part A** Find $f'(x)$. Name the rules you use.

**Part B** Find all $x$-values where the graph of $f$ has a horizontal tangent line.

**Part C** For $x > 0$, let $g(x) = \ln(f(x))$. Find $g'(2)$.
- A: Uses the product rule and the chain rule
- A: f'(x) = e^(-x^2/2) (1 - x^2), or an equal expression
- B: x = -1 and x = 1
- C: -3/2
>
**A** By the product rule, with the chain rule for the exponential, $f'(x) = e^{-x^2/2} + x \cdot e^{-x^2/2}(-x) = e^{-x^2/2}(1 - x^2)$.

**B** $e^{-x^2/2}$ is never $0$, so $1 - x^2 = 0$ and $x = -1$ or $x = 1$.

**C** $g(x) = \ln x - \dfrac{x^2}{2}$, so $g'(x) = \dfrac{1}{x} - x$ and $g'(2) = \dfrac{1}{2} - 2 = -\dfrac{3}{2}$.
%% d(x*exp(-x**2/2)) ~ exp(-x**2/2)*(1-x**2) ; D(log(x*exp(-x**2/2)),2) ~ -1.5
# 3.6 Calculating Higher-Order Derivatives | more
? L N If $y = e^{3x}$, then $\dfrac{d^2y}{dx^2} =$ ;; $9e^{3x}$ ;; $3e^{3x}$ ;; $6e^{3x}$ ;; $e^{3x}$ ;; Each derivative multiplies by $3$: first $3e^{3x}$, then $9e^{3x}$. %% diff(exp(3*x),x,2) ~ 9*exp(3*x)
? L N The graph of $f'$, the derivative of $f$, is shown.[[fprime f']]What is $f''(6)$? ;; $-2$ ;; $0$ ;; $2$ ;; $f''(6)$ does not exist ;; $f''$ is the slope of the graph of $f'$. Near $x = 6$ the slope is $\dfrac{-4 - 2}{8 - 5} = -2$. $0$ is the height, $f'(6)$. %% (-4-2)/(8-5) ~ -2
? M N The graphs of $f$, $f'$ and $f''$ are shown, labeled $A$, $B$ and $C$ in some order.[[three f, its first derivative and its second derivative]]Which is correct? ;; $C$ is $f$, $A$ is $f'$, $B$ is $f''$ ;; $A$ is $f$, $B$ is $f'$, $C$ is $f''$ ;; $B$ is $f$, $A$ is $f'$, $C$ is $f''$ ;; $C$ is $f$, $B$ is $f'$, $A$ is $f''$ ;; $C$ has horizontal tangents at $x = \pm 1$, and $A$ is $0$ there, so $A$ is the derivative of $C$. $A$ has a horizontal tangent at $x = 0$, and $B$ is $0$ there. %% d(x**3/3-x) ~ x**2-1 ; d(x**2-1) ~ 2*x
? M N A particle moves on a line with position $s(t) = t^3 - 6t^2$ for $t > 0$. What is its acceleration at the moment when its velocity is $0$? ;; $12$ ;; $0$ ;; $-12$ ;; $-32$ ;; $v(t) = 3t^2 - 12t = 0$ gives $t = 4$. $a(t) = 6t - 12$, so $a(4) = 12$. Zero velocity does not mean zero acceleration. %% D(x**3-6*x**2,4) ~ 0 ; diff(x**3-6*x**2,x,2).subs(x,4) ~ 12
? M N If $f(x) = x\ln x$, then $f''(x) =$ ;; $\dfrac{1}{x}$ ;; $\ln x + 1$ ;; $-\dfrac{1}{x^2}$ ;; $1 + \dfrac{1}{x}$ ;; $f'(x) = \ln x + 1$, and its derivative is $\dfrac{1}{x}$. %% diff(x*log(x),x,2) ~ 1/x
? M N If $y = \tan x$, then $\dfrac{d^2y}{dx^2} =$ ;; $2\sec^2 x\tan x$ ;; $2\sec x$ ;; $\sec^2 x\tan^2 x$ ;; $2\sec x\tan x$ ;; $y' = (\sec x)^2$. By the chain rule, $y'' = 2\sec x \cdot (\sec x\tan x)$. %% diff(tan(x),x,2) ~ 2*sec(x)**2*tan(x)
? M C If $f(x) = \sin(x^2)$, what is $f''(1)$? ;; $-2.285$ ;; $1.081$ ;; $-0.841$ ;; $-3.366$ ;; $f'(x) = 2x\cos(x^2)$ and $f''(x) = 2\cos(x^2) - 4x^2\sin(x^2)$. So $f''(1) \approx 1.081 - 3.366 = -2.285$. $1.081$ is $f'(1)$. %% diff(sin(x**2),x,2).subs(x,1) ~ -2.28528
? H C Let $f(x) = e^x - x^3$. What is the largest $x$ for which $f''(x) = 0$? ;; $2.833$ ;; $3.733$ ;; $0.204$ ;; $0.910$ ;; $f''(x) = e^x - 6x$. A calculator gives zeros at $x \approx 0.204$ and $x \approx 2.833$. $3.733$ is where $f'(x) = 0$, not $f''(x)$. %% diff(exp(x)-x**3,x,2).subs(x,2.833148) ~ 0 ; diff(exp(x)-x**3,x,2).subs(x,.2044814) ~ 0 ; D(exp(x)-x**3,3.733079) ~ 0
? H N $\dfrac{dy}{dx} = xy$, and the graph of $y$ passes through $(1, 2)$. What is $\dfrac{d^2y}{dx^2}$ at this point? ;; $4$ ;; $2$ ;; $1$ ;; $3$ ;; By the product rule, $\dfrac{d^2y}{dx^2} = y + x\dfrac{dy}{dx}$. At $(1, 2)$, $\dfrac{dy}{dx} = 2$, so $\dfrac{d^2y}{dx^2} = 2 + 1(2) = 4$. %% diff(2*exp((x**2-1)/2),x,2).subs(x,1) ~ 4
? H N Let $f(x) = xe^x$. What is the $10$th derivative, $f^{(10)}(x)$? ;; $(x + 10)e^x$ ;; $x^{10}e^x$ ;; $10xe^x$ ;; $(10x + 1)e^x$ ;; $f'(x) = (x + 1)e^x$ and $f''(x) = (x + 2)e^x$. Each derivative adds one more $e^x$, so the pattern gives $(x + 10)e^x$. %% diff(x*exp(x),x,10) ~ (x+10)*exp(x)
