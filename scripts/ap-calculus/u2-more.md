# 2.1 Defining Average and Instantaneous Rates of Change at a Point | more
? L N The graph of $f$ is shown.[[parab f]]What is the average rate of change of $f$ on $[0, 2]$? ;; $2$ ;; $4$ ;; $\dfrac{1}{2}$ ;; $3$ ;; Read $f(0) = 1$ and $f(2) = 5$. Then $\dfrac{5 - 1}{2 - 0} = 2$. %% (5-1)/2 ~ 2
? L N The volume of water in a pool, in gallons, is recorded at four times.¶¶| $t$ (min) | $0$ | $3$ | $5$ | $10$ |¶|---|---|---|---|---|¶| $V(t)$ | $120$ | $96$ | $84$ | $61$ |¶¶What is the average rate of change of $V$ on $3 \le t \le 10$? ;; $-5$ gallons per minute ;; $5$ gallons per minute ;; $-35$ gallons per minute ;; $-5.9$ gallons per minute ;; $\dfrac{V(10) - V(3)}{10 - 3} = \dfrac{61 - 96}{7} = -5$. The volume is falling, so the rate is negative. %% (61-96)/7 ~ -5
? M N The graph of $f$ is shown.[[parab f]]On which interval is the average rate of change of $f$ equal to $0$? ;; $[1, 3]$ ;; $[0, 2]$ ;; $[0, 3]$ ;; $[2, 4]$ ;; $f(1) = f(3) = 4$, so the secant line through these points is horizontal. The other averages are $2$, $1$ and $-2$. %% (4-4)/2 ~ 0 ; (4-1)/3 ~ 1 ; (1-5)/2 ~ -2
? M N For $f(x) = \dfrac{1}{x}$ and $h > 0$, what is the average rate of change of $f$ on $[2, 2 + h]$? ;; $-\dfrac{1}{2(2 + h)}$ ;; $\dfrac{1}{2(2 + h)}$ ;; $-\dfrac{1}{2 + h}$ ;; $-\dfrac{h}{2(2 + h)}$ ;; $\dfrac{1}{2 + h} - \dfrac{1}{2} = \dfrac{-h}{2(2 + h)}$. Now divide by $h$. %% (1/(2+t)-R(1,2))/t ~ -1/(2*(2+t))
? M N A function $f$ satisfies $\dfrac{f(5) - f(2)}{5 - 2} = 4$. Which statement must be true? ;; The line through $(2, f(2))$ and $(5, f(5))$ has slope $4$ ;; The line tangent to the graph of $f$ at $x = 2$ has slope $4$ ;; $f$ is increasing at every point of $[2, 5]$ ;; $f(5) = 4f(2)$ ;; The quotient is the slope of a secant line. It uses only the two endpoints, so it does not tell us what happens between them.
? M N A student finds the instantaneous rate of change of $f(x) = x^2 + x$ at $x = 2$.¶¶Step 1: $\dfrac{f(2 + h) - f(2)}{h}$¶¶Step 2: $\dfrac{(2 + h)^2 + (2 + h) - 6}{h}$¶¶Step 3: $\dfrac{h^2 + 5h}{h} = h + 5$¶¶Step 4: The instantaneous rate of change is $h + 5$.¶¶Where is the first mistake? ;; Step 4 ;; Step 1 ;; Step 2 ;; Step 3 ;; $h + 5$ is the average rate on an interval of length $h$. The student must still take the limit as $h \to 0$, which gives $5$. %% limit(((2+t)**2+(2+t)-6)/t,t,0) ~ 5
? M C The depth of water at a dock is $H(t) = 3 + 2.5\cos(0.5t)$ meters, where $t$ is in hours. What is the average rate of change of $H$ on $[1, 4]$, in meters per hour? ;; $-1.078$ ;; $1.078$ ;; $-3.234$ ;; $-0.995$ ;; $\dfrac{H(4) - H(1)}{3} = \dfrac{2.5(\cos 2 - \cos 0.5)}{3} \approx -1.078$. Use radian mode, and divide by $3$. %% 2.5*(cos(2)-cos(.5))/3 ~ -1.0781
? H C The average rate of change of $f(x) = e^{0.3x}$ on $[0, b]$ is $1$, where $b > 0$. What is $b$? ;; $6.882$ ;; $4.013$ ;; $2.310$ ;; $0.350$ ;; Solve $\dfrac{e^{0.3b} - 1}{b} = 1$ with a calculator. $4.013$ is where the instantaneous rate, not the average rate, is $1$. %% (exp(.3*6.8819)-1)/6.8819 ~ 1
? H N $f$ is a function with $\displaystyle\lim_{h \to 0} \dfrac{f(5 + h) - f(5)}{h} = -3$. Which statement must be true? ;; The average rate of change of $f$ on $[5, 5 + h]$ gets close to $-3$ as $h \to 0^+$ ;; The average rate of change of $f$ on $[5, 6]$ is $-3$ ;; $f(5.1) = f(5) - 0.3$ exactly ;; $f(5) = -3$ ;; The limit is about what the average rates approach. It does not give the exact average rate on any one interval, and it does not give the value $f(5)$.
? H N A car's average velocity is $5$ m/s on $0 \le t \le 4$ and $10$ m/s on $4 \le t \le 10$, with $t$ in seconds. What is its average velocity on $0 \le t \le 10$? ;; $8$ m/s ;; $7.5$ m/s ;; $15$ m/s ;; $7$ m/s ;; The displacements are $5(4) = 20$ m and $10(6) = 60$ m. So $\dfrac{80}{10} = 8$ m/s. We cannot simply average $5$ and $10$, because the times are different. %% (5*4+10*6)/10 ~ 8
! N Average rate, instantaneous rate and the tangent line
Water drains from a tank. The volume left after $t$ minutes is $V(t) = 2(10 - t)^2$ gallons, for $0 \le t \le 10$.

**Part A** Find the average rate of change of $V$ on $0 \le t \le 4$. Include units.

**Part B** Write the instantaneous rate of change of $V$ at $t = 4$ as a limit, and find its value from the limit.

**Part C** Write an equation of the line tangent to the graph of $V$ at $t = 4$.
- A: -32 gallons per minute, with units
- B: Writes a correct limit of a difference quotient at t = 4
- B: -24
- C: A correct tangent line, for example y = 72 - 24(t - 4)
>
**A** $\dfrac{V(4) - V(0)}{4} = \dfrac{72 - 200}{4} = -32$ gallons per minute.

**B** $\displaystyle\lim_{h \to 0} \dfrac{2(6 - h)^2 - 72}{h} = \lim_{h \to 0} \dfrac{-24h + 2h^2}{h} = \lim_{h \to 0} (-24 + 2h) = -24$ gallons per minute.

**C** The point is $(4, 72)$ and the slope is $-24$: $y = 72 - 24(t - 4)$.
%% (2*6**2-2*10**2)/4 ~ -32 ; limit((2*(6-t)**2-72)/t,t,0) ~ -24
# 2.2 Defining the Derivative of a Function and Using Derivative Notation | more
? L N The graph of $f$ is made of three line segments.[[pieces f]]What is $f'(0)$? ;; $0$ ;; $4$ ;; $1$ ;; $f'(0)$ does not exist ;; Near $x = 0$ the graph is a horizontal line, so its slope is $0$. The value $f(0) = 4$ is the height, not the slope. %% (4-4)/3 ~ 0
? L N Let $y = f(x)$. Which of the following does **not** mean the derivative of $f$ at $x = 3$? ;; $\dfrac{f(3)}{dx}$ ;; $f'(3)$ ;; $\left.\dfrac{dy}{dx}\right|_{x = 3}$ ;; $y'(3)$ ;; $f'(3)$, $y'(3)$ and $\frac{dy}{dx}$ at $x = 3$ are three ways to write the same number. $\frac{f(3)}{dx}$ has no meaning.
? M N $\displaystyle\lim_{h \to 0} \dfrac{(2 + h)^5 - 32}{h}$ equals $f'(a)$ for which function $f$ and number $a$? ;; $f(x) = x^5$ and $a = 2$ ;; $f(x) = x^5$ and $a = 32$ ;; $f(x) = (2 + x)^5$ and $a = 2$ ;; $f(x) = x^5 - 32$ and $a = 0$ ;; Match it with $\dfrac{f(a + h) - f(a)}{h}$: $f(2 + h) = (2 + h)^5$ and $f(2) = 32$. %% limit(((2+t)**5-32)/t,t,0) ~ D(x**5,2)
? M N The graph of $f$ is made of three line segments.[[pieces f]]From left to right, what are the values of $f'(x)$ on the three segments? ;; $1$, $0$, $-2$ ;; $1$, $4$, $-2$ ;; $1$, $0$, $-\dfrac{1}{2}$ ;; $-1$, $0$, $2$ ;; The slopes are $\dfrac{4 - 1}{-1 - (-4)} = 1$, then $0$, then $\dfrac{-2 - 4}{5 - 2} = -2$. %% (4-1)/(-1+4) ~ 1 ; (-2-4)/(5-2) ~ -2
? M N Let $f(x) = \sqrt{x + 1}$. For $h \ne 0$, which expression equals $\dfrac{f(x + h) - f(x)}{h}$? ;; $\dfrac{1}{\sqrt{x + h + 1} + \sqrt{x + 1}}$ ;; $\dfrac{1}{\sqrt{x + h + 1} - \sqrt{x + 1}}$ ;; $\dfrac{h}{\sqrt{x + h + 1} + \sqrt{x + 1}}$ ;; $\dfrac{\sqrt{h}}{h}$ ;; Multiply top and bottom by the conjugate. The top becomes $(x + h + 1) - (x + 1) = h$, which cancels the $h$ below. %% (sqrt(x+t+1)-sqrt(x+1))/t ~ 1/(sqrt(x+t+1)+sqrt(x+1))
? M N $f(3) = -1$ and $f'(3) = 4$. Where does the line tangent to the graph of $f$ at $x = 3$ cross the $y$-axis? ;; $y = -13$ ;; $y = 11$ ;; $y = -1$ ;; $y = 13$ ;; The tangent line is $y = -1 + 4(x - 3)$. At $x = 0$, $y = -1 - 12 = -13$. %% -1+4*(0-3) ~ -13
? M C What is $\displaystyle\lim_{h \to 0} \dfrac{e^{(1.5 + h)^2} - e^{2.25}}{h}$? ;; $28.463$ ;; $9.488$ ;; $14.232$ ;; $0$ ;; This limit is $f'(1.5)$ for $f(x) = e^{x^2}$. The derivative tool on the calculator gives about $28.463$. The value $f(1.5)$ is $9.488$. %% limit((exp((R(3,2)+t)**2)-exp(R(9,4)))/t,t,0) ~ 28.4632
? H C Let $f(x) = x^x$ for $x > 0$. The line tangent to the graph of $f$ at $x = 2$ crosses the $y$-axis at which value of $y$? ;; $-9.545$ ;; $6.773$ ;; $4$ ;; $17.545$ ;; $f(2) = 4$, and the calculator gives $f'(2) \approx 6.7726$. At $x = 0$: $y = 4 + 6.7726(0 - 2) \approx -9.545$. %% 4-2*D(x**x,2) ~ -9.5452
? H N For all $h$, $f(3 + h) - f(3) = 4h + 5h^2 - h^3$. What is $f'(3)$? ;; $4$ ;; $5$ ;; $8$ ;; $0$ ;; Divide by $h$ first: $4 + 5h - h^2$. As $h \to 0$ this approaches $4$. %% limit((4*t+5*t**2-t**3)/t,t,0) ~ 4
? H N The line **normal** to the graph of $f$ at $x = 1$ passes through $(1, 2)$ and $(5, 0)$. What is $f'(1)$? ;; $2$ ;; $-\dfrac{1}{2}$ ;; $\dfrac{1}{2}$ ;; $-2$ ;; The normal line has slope $\dfrac{0 - 2}{5 - 1} = -\dfrac{1}{2}$. The tangent line is perpendicular to it, so its slope is $2$. %% -1/((0-2)/(5-1)) ~ 2
! N The limit definition of the derivative
Let $f(x) = 2x^2 - 3x$.

**Part A** Use the limit definition of the derivative to find $f'(x)$. Show your steps.

**Part B** Write an equation of the line tangent to the graph of $f$ at $x = 1$.

**Part C** Find $\displaystyle\lim_{h \to 0} \dfrac{f(4 + h) - f(4)}{h}$. Explain what this number means on the graph of $f$.
- A: Sets up the correct difference quotient with a limit as h approaches 0
- A: f'(x) = 4x - 3, found from the limit
- B: A correct tangent line, for example y = x - 2
- C: 13, and explains that it is the slope of the tangent line (the slope of the graph) at x = 4
>
**A** $f'(x) = \displaystyle\lim_{h \to 0} \dfrac{2(x + h)^2 - 3(x + h) - 2x^2 + 3x}{h} = \lim_{h \to 0} \dfrac{4xh + 2h^2 - 3h}{h} = \lim_{h \to 0} (4x + 2h - 3) = 4x - 3$.

**B** $f(1) = -1$ and $f'(1) = 1$, so $y = -1 + 1(x - 1) = x - 2$.

**C** The limit is $f'(4) = 4(4) - 3 = 13$. It is the slope of the line tangent to the graph of $f$ at $x = 4$.
%% limit((2*(x+t)**2-3*(x+t)-2*x**2+3*x)/t,t,0) ~ 4*x-3 ; D(2*x**2-3*x,4) ~ 13 ; D(2*x**2-3*x,1) ~ 1
# 2.3 Estimating Derivatives of a Function at a Point | more
? L N The graph of $f$ and its tangent line at $x = 2$ are shown.[[tangent f]]What is $f'(2)$? ;; $-\dfrac{3}{2}$ ;; $\dfrac{3}{2}$ ;; $3$ ;; $-\dfrac{2}{3}$ ;; $f'(2)$ is the slope of the tangent line. It passes through $(0, 6)$ and $(4, 0)$, so the slope is $\dfrac{0 - 6}{4 - 0} = -\dfrac{3}{2}$. %% (0-6)/4 ~ -1.5 ; D(6/x,2) ~ -1.5
? L N The graph of $f$ is shown with four points marked.[[order f]]At which point is the derivative of $f$ equal to $0$? ;; $B$ ;; $A$ ;; $C$ ;; $D$ ;; At $B$ the graph is at the top of a hill, so the tangent line is horizontal and its slope is $0$. %% D(2+2*sin(pi*x/4),2) ~ 0
? M N The graph of $f$ is shown with four points marked. Let $m_A$, $m_B$, $m_C$, $m_D$ be the slopes of the tangent lines at these points.[[order f]]Which order is correct, from smallest to largest? ;; $m_C < m_D < m_B < m_A$ ;; $m_D < m_C < m_A < m_B$ ;; $m_B < m_D < m_A < m_C$ ;; $m_A < m_B < m_D < m_C$ ;; The graph falls at $C$ and $D$, and it is steeper at $C$, so $m_C$ is the most negative. $m_B = 0$ and $m_A > 0$. Do not confuse slope with height.
? M N The temperature of a drink is recorded.¶¶| $t$ (min) | $0$ | $4$ | $6$ | $11$ |¶|---|---|---|---|---|¶| $T(t)$ ($^\circ$C) | $90$ | $74$ | $68$ | $58$ |¶¶Which is the best estimate of $T'(5)$ from the table? ;; $-3$ degrees Celsius per minute ;; $-3$ degrees Celsius ;; $71$ degrees Celsius per minute ;; $-6$ degrees Celsius per minute ;; Use the closest times around $5$: $\dfrac{68 - 74}{6 - 4} = -3$. The units are degrees per minute, because we divide degrees by minutes. %% (68-74)/2 ~ -3
? M N $W(t)$ is the number of gallons of water in a tank after $t$ hours. What does $W'(8) = -4.2$ mean? ;; At $t = 8$, the amount of water is decreasing at a rate of $4.2$ gallons per hour ;; During the first $8$ hours, the tank loses $4.2$ gallons ;; At $t = 8$, there are $4.2$ gallons less than at $t = 0$ ;; Between $t = 0$ and $t = 8$, the tank loses an average of $4.2$ gallons per hour ;; A derivative is a rate at one instant. The minus sign means the amount is decreasing, and the units are gallons per hour.
? M C Let $f(x) = \sqrt{x}\cos x$. What is $f'(2)$? ;; $-1.433$ ;; $-0.589$ ;; $1.433$ ;; $-1.286$ ;; Use the calculator's derivative at $x = 2$ in radian mode. $-0.589$ is the value $f(2)$, not the derivative. %% D(sqrt(x)*cos(x),2) ~ -1.43307
? H C Let $f(x) = \sin x + 0.2x^2$. For which $x$ in $0 < x < 6$ is $f'(x) = 1.5$? ;; $4.435$ ;; $1.581$ ;; $1.500$ ;; $0.412$ ;; Graph the derivative of $f$ and the line $y = 1.5$, and find where they meet. $1.581$ solves $f(x) = 1.5$, which is a different question. %% D(sin(x)+.2*x**2,4.43489) ~ 1.5
? M N Values of a differentiable function $f$ are $f(1.99) = 4.96$, $f(2) = 5$ and $f(2.01) = 5.06$. Using $x = 1.99$ and $x = 2.01$, what is the estimate of $f'(2)$? ;; $5$ ;; $10$ ;; $0.10$ ;; $4$ ;; $\dfrac{5.06 - 4.96}{2.01 - 1.99} = \dfrac{0.10}{0.02} = 5$. Divide by the full distance $0.02$, not by $0.01$. %% (5.06-4.96)/(2.01-1.99) ~ 5
? H N $f$ is differentiable. Which information is enough to find the **exact** value of $f'(2)$? ;; An equation of the line tangent to the graph of $f$ at $x = 2$ ;; The values $f(1.999)$, $f(2)$ and $f(2.001)$ ;; The average rate of change of $f$ on $[1, 3]$ ;; An equation of the secant line through $(2, f(2))$ and $(2.001, f(2.001))$ ;; The slope of the tangent line is exactly $f'(2)$. Values at nearby points and secant slopes give only an estimate, even if the points are very close.
? H N The number of people in a park, $P(t)$, is recorded $t$ hours after noon.¶¶| $t$ | $0$ | $2$ | $5$ | $6$ | $10$ |¶|---|---|---|---|---|---|¶| $P(t)$ | $30$ | $90$ | $150$ | $190$ | $270$ |¶¶$P'(t)$ is estimated at the middle of each time interval in the table. At which time is the estimate greatest? ;; $t = 5.5$ ;; $t = 8$ ;; $t = 1$ ;; $t = 3.5$ ;; The slopes are $\dfrac{60}{2} = 30$, $\dfrac{60}{3} = 20$, $\dfrac{40}{1} = 40$ and $\dfrac{80}{4} = 20$. The largest, $40$, is on $[5, 6]$. The biggest change ($80$) is not the biggest rate. %% (190-150)/1 ~ 40 ; (270-190)/4 ~ 20 ; (90-30)/2 ~ 30 ; (150-90)/3 ~ 20
! C A derivative from a table and from a model
The temperature of a cup of coffee, in degrees Celsius, is measured $t$ minutes after it is poured.

| $t$ (min) | $0$ | $3$ | $7$ | $12$ |
|---|---|---|---|---|
| $H(t)$ | $88$ | $73$ | $61$ | $52$ |

**Part A** Use the table to estimate $H'(5)$. Show your work and include units.

**Part B** Explain the meaning of your answer to Part A in this context.

**Part C** The temperature is also modeled by $M(t) = 22 + 66e^{-0.08t}$. Find $M'(5)$. At $t = 5$, is the coffee cooling faster in the model or in the estimate from Part A? Give a reason.
- A: Shows (61 - 73)/(7 - 3) and gives -3 degrees Celsius per minute
- B: At t = 5 minutes the temperature is falling at about 3 degrees Celsius per minute
- C: M'(5) is about -3.539
- C: Faster in the model, because 3.539 > 3 and both rates are negative
>
**A** $H'(5) \approx \dfrac{H(7) - H(3)}{7 - 3} = \dfrac{61 - 73}{4} = -3$ degrees Celsius per minute.

**B** Five minutes after the coffee is poured, its temperature is decreasing at about $3$ degrees Celsius per minute.

**C** The calculator gives $M'(5) \approx -3.539$. The coffee cools faster in the model, because its rate has the larger size: $3.539 > 3$.
%% (61-73)/4 ~ -3 ; D(22+66*exp(-.08*x),5) ~ -3.5393
# 2.4 Connecting Differentiability and Continuity | more
? L N The graph of $f$ is shown.[[nondiff f]]Why is $f$ not differentiable at $x = 2$? ;; $f$ is not continuous at $x = 2$ ;; The graph has a corner at $x = 2$ ;; The graph has a vertical tangent line at $x = 2$ ;; $f(2)$ is not defined ;; The graph jumps from height $2$ to height $-1$. A function must be continuous at a point to be differentiable there. The filled dot shows that $f(2) = -1$ is defined.
? L N $f$ is **not** continuous at $x = 5$. Which statement must be true? ;; $f'(5)$ does not exist ;; $f(5)$ does not exist ;; $\displaystyle\lim_{x \to 5} f(x)$ does not exist ;; The graph of $f$ has a corner at $x = 5$ ;; If $f$ were differentiable at $5$, it would be continuous at $5$. The value or the limit can still exist, for example when the point is in the wrong place.
? M N The graph of $f$ is shown for $-6 \le x \le 6$.[[nondiff f]]At which values of $x$ in $-6 < x < 6$ is $f$ continuous but **not** differentiable? ;; $-2$ and $0$ ;; $-2$ only ;; $2$ and $4$ ;; $-2$, $0$, $2$ and $4$ ;; At $-2$ there is a corner, and at $0$ the tangent line is vertical. At $2$ and $4$ the graph is not even continuous.
? M N At which values of $x$ is $f(x) = |x^2 - 9|$ **not** differentiable? ;; $-3$ and $3$ ;; $0$ only ;; $3$ only ;; $-3$, $0$ and $3$ ;; The graph has corners where $x^2 - 9$ changes sign. Near $x = 3$ the slopes are $-6$ and $6$. At $x = 0$ the graph is smooth, with slope $0$. %% D(9-x**2,3) ~ -6 ; D(x**2-9,3) ~ 6
? M N $f(x) = \begin{cases} x^2 - 1, & x < 2 \\ 4x - 5, & x \ge 2 \end{cases}$. Which statement is true? ;; $f$ is differentiable at $x = 2$ and $f'(2) = 4$ ;; $f$ is differentiable at $x = 2$ and $f'(2) = 3$ ;; $f$ is continuous but not differentiable at $x = 2$ ;; $f$ is not continuous at $x = 2$ ;; Values: $2^2 - 1 = 3$ and $4(2) - 5 = 3$. Slopes: $2(2) = 4$ and $4$. Both match, so $f'(2) = 4$. %% 2**2-1 ~ 4*2-5 ; D(x**2-1,2) ~ D(4*x-5,2)
? M N $f(x) = \begin{cases} x^2 + 1, & x \le 1 \\ 3x - 1, & x > 1 \end{cases}$. A student says: "Both pieces are polynomials, so $f$ is differentiable everywhere." What is wrong? ;; The pieces meet at $x = 1$, but their slopes there are $2$ and $3$, so there is a corner ;; The pieces do not meet at $x = 1$, so there is a jump ;; Some polynomials are not differentiable ;; Nothing is wrong ;; Both pieces give $2$ at $x = 1$, so $f$ is continuous. The slopes $2(1) = 2$ and $3$ are different, so $f'(1)$ does not exist. %% 1+1 ~ 3-1 ; D(x**2+1,1) ~ 2
? M C At which values of $x$ is $f(x) = |e^x - 3x|$ **not** differentiable? ;; $0.619$ and $1.512$ ;; $1.099$ only ;; $0.619$, $1.099$ and $1.512$ ;; $f$ is differentiable for all $x$ ;; Corners appear where $e^x - 3x$ changes sign. Use the calculator to solve $e^x - 3x = 0$. At $x = 1.099$ the graph of $e^x - 3x$ only has a horizontal tangent. %% exp(.61906) ~ 3*.61906 ; exp(1.51213) ~ 3*1.51213
? H C $f(x) = \begin{cases} a\ln x, & 0 < x \le 2 \\ x^2 + b, & x > 2 \end{cases}$ is differentiable at $x = 2$. What is $b$? ;; $1.545$ ;; $5.545$ ;; $-1.227$ ;; $8$ ;; Slopes: $\dfrac{a}{2} = 2(2)$, so $a = 8$. Values: $8\ln 2 = 4 + b$, so $b = 8\ln 2 - 4 \approx 1.545$. %% D(8*log(x),2) ~ D(x**2,2) ; 8*log(2)-4 ~ 1.5452
? H N $f(1) = 2$, $\displaystyle\lim_{h \to 0^-} \dfrac{f(1 + h) - f(1)}{h} = 3$ and $\displaystyle\lim_{h \to 0^+} \dfrac{f(1 + h) - f(1)}{h} = 5$. Which statement is true? ;; $f$ is continuous but not differentiable at $x = 1$ ;; $f$ is differentiable at $x = 1$ and $f'(1) = 4$ ;; $f$ is not continuous at $x = 1$ ;; $f$ is differentiable at $x = 1$ and $f'(1) = 2$ ;; The slopes from the left and right are different, so $f'(1)$ does not exist. Each limit exists, so $f(1 + h) - f(1) \to 0$ from both sides, and $f$ is continuous.
? H N At which values of $x$ is $f(x) = (x - 3)\,|x - 3| + |x|$ **not** differentiable? ;; $0$ only ;; $3$ only ;; $0$ and $3$ ;; $f$ is differentiable for all $x$ ;; Near $x = 3$, $(x - 3)|x - 3|$ is $-(x - 3)^2$ on the left and $(x - 3)^2$ on the right. Both have slope $0$ at $3$, so there is no corner. $|x|$ gives a corner at $0$. %% D(-(x-3)**2,3) ~ D((x-3)**2,3)
! N Continuity and differentiability of a piecewise function
Let $f(x) = \begin{cases} ax^2 + 1, & x \le 2 \\ 4x + b, & x > 2 \end{cases}$ where $a$ and $b$ are constants.

**Part A** Let $a = 2$. Find the value of $b$ that makes $f$ continuous at $x = 2$.

**Part B** For $a = 2$ and your value of $b$, is $f$ differentiable at $x = 2$? Give a reason.

**Part C** Find the values of $a$ and $b$ that make $f$ differentiable at $x = 2$.
- A: b = 1
- B: No, because the slope from the left is 8 and the slope from the right is 4
- C: Sets the slopes equal, 4a = 4, so a = 1
- C: Uses continuity to get b = -3
>
**A** The left value is $2(4) + 1 = 9$ and the right-hand limit is $8 + b$. So $8 + b = 9$ and $b = 1$.

**B** No. The slope from the left is $2(2)(2) = 8$ and the slope from the right is $4$. They are not equal, so the graph has a corner.

**C** Slopes: $2a(2) = 4$, so $a = 1$. Values: $1(4) + 1 = 8 + b$, so $b = -3$.
%% 2*4+1 ~ 4*2+1 ; D(2*x**2+1,2) ~ 8 ; D(x**2+1,2) ~ 4 ; 4+1 ~ 4*2-3
# 2.5 Applying the Power Rule | more
? L N If $f(x) = x^7$, then $f'(-1) =$ ;; $7$ ;; $-7$ ;; $-1$ ;; $6$ ;; $f'(x) = 7x^6$, and $(-1)^6 = 1$. So $f'(-1) = 7$. %% D(x**7,-1) ~ 7
? L N $f(x) = x^n$, where $n$ is a positive integer. The graph of $f'$ is shown.[[dpower f']]What is $n$? ;; $3$ ;; $2$ ;; $4$ ;; $6$ ;; $f'(x) = nx^{n - 1}$, so $f'(1) = n$. The graph passes through $(1, 3)$, so $n = 3$ and $f'(x) = 3x^2$. %% D(x**3,1) ~ 3 ; D(x**3,-1) ~ 3
? M N If $f(x) = \sqrt[3]{x^2}$, then $f'(8) =$ ;; $\dfrac{1}{3}$ ;; $\dfrac{4}{3}$ ;; $\dfrac{8}{3}$ ;; $\dfrac{1}{2}$ ;; $f(x) = x^{2/3}$, so $f'(x) = \frac{2}{3}x^{-1/3}$. Then $8^{-1/3} = \frac{1}{2}$ and $\frac{2}{3} \cdot \frac{1}{2} = \frac{1}{3}$. %% D(x**R(2,3),8) ~ R(1,3)
? M N $\dfrac{d}{dx}\left[x^3\sqrt{x}\right] =$ ;; $\dfrac{7}{2}x^{5/2}$ ;; $\dfrac{3}{2}x^{3/2}$ ;; $\dfrac{7}{2}x^{7/2}$ ;; $\dfrac{3}{2}x^{1/2}$ ;; Write one power first: $x^3 \cdot x^{1/2} = x^{7/2}$. We cannot multiply the two separate derivatives. %% d(x**3*sqrt(x)) ~ R(7,2)*x**R(5,2)
? M N A student writes $\dfrac{d}{dx}\left[\dfrac{1}{x^3}\right] = \dfrac{1}{3x^2}$. What is the correct answer, and what was the mistake? ;; $-\dfrac{3}{x^4}$; the student took the derivative of the bottom only, instead of writing $x^{-3}$ first ;; $-\dfrac{3}{x^2}$; the student forgot the minus sign and put the $3$ in the wrong place ;; $\dfrac{3}{x^4}$; the student should add $1$ to the power ;; $\dfrac{1}{3x^2}$; there is no mistake ;; $\dfrac{1}{x^3} = x^{-3}$, so the derivative is $-3x^{-4} = -\dfrac{3}{x^4}$. The power goes from $-3$ to $-4$. %% d(1/x**3) ~ -3/x**4
? M N What is the slope of the line **normal** to the graph of $y = \sqrt{x}$ at $x = 4$? ;; $-4$ ;; $\dfrac{1}{4}$ ;; $-\dfrac{1}{4}$ ;; $4$ ;; $y' = \dfrac{1}{2\sqrt{x}}$, which is $\dfrac{1}{4}$ at $x = 4$. The normal slope is the negative reciprocal, $-4$. %% -1/D(sqrt(x),4) ~ -4
? M C Let $f(x) = x^{2.4}$ for $x > 0$. For which $x$ is $f'(x) = 10$? ;; $2.771$ ;; $2.610$ ;; $4.167$ ;; $5.179$ ;; $2.4x^{1.4} = 10$, so $x = \left(\dfrac{10}{2.4}\right)^{1/1.4} \approx 2.771$. $2.610$ solves $f(x) = 10$ instead. %% D(x**2.4,2.77144) ~ 10
? H C For which $x > 0$ do the graphs of $f(x) = x^3$ and $g(x) = \sqrt{x}$ have parallel tangent lines at the same $x$? ;; $0.488$ ;; $1.000$ ;; $0.408$ ;; $0.167$ ;; Set the slopes equal: $3x^2 = \dfrac{1}{2\sqrt{x}}$, so $x^{5/2} = \dfrac{1}{6}$ and $x \approx 0.488$. At $x = 1$ the graphs meet, but the slopes are $3$ and $\frac{1}{2}$. %% D(x**3,.488359) ~ D(sqrt(x),.488359)
? H N Two lines through the point $(0, -9)$ are tangent to the graph of $y = x^2$. What are the $x$-coordinates of the points where they touch the graph? ;; $-3$ and $3$ ;; $-9$ and $9$ ;; $-\dfrac{9}{2}$ and $\dfrac{9}{2}$ ;; $-\sqrt{3}$ and $\sqrt{3}$ ;; The tangent line at $x = a$ is $y = a^2 + 2a(x - a) = 2ax - a^2$. It passes through $(0, -9)$ when $a^2 = 9$. %% 3**2+D(x**2,3)*(0-3) ~ -9 ; 9+D(x**2,-3)*(0+3) ~ -9
? H N $f(x) = x^n$, where $n$ is a constant, and $f'(2) = 4f(2)$. What is $n$? ;; $8$ ;; $4$ ;; $2$ ;; $16$ ;; $n \cdot 2^{n - 1} = 4 \cdot 2^n$. Divide by $2^{n - 1}$: $n = 4 \cdot 2 = 8$. %% D(x**8,2) ~ 4*2**8
! N Tangent lines to a power function
Let $f(x) = x^3$.

**Part A** Write an equation of the line tangent to the graph of $f$ at $x = 2$.

**Part B** Find all points on the graph of $f$ where the tangent line is perpendicular to the line $x + 3y = 6$.

**Part C** Can a line tangent to the graph of $f$ have a negative slope? Give a reason.
- A: A correct tangent line, for example y = 8 + 12(x - 2)
- B: Uses the perpendicular slope 3, so 3x^2 = 3
- B: Both points (1, 1) and (-1, -1)
- C: No, because f'(x) = 3x^2 is never negative
>
**A** $f(2) = 8$ and $f'(2) = 3(4) = 12$, so $y = 8 + 12(x - 2)$.

**B** The line $x + 3y = 6$ has slope $-\frac{1}{3}$, so the tangent line needs slope $3$. Then $3x^2 = 3$ and $x = \pm 1$. The points are $(1, 1)$ and $(-1, -1)$.

**C** No. $f'(x) = 3x^2 \ge 0$ for every $x$, so no tangent line has a negative slope.
%% D(x**3,2) ~ 12 ; D(x**3,-1) ~ -1/(-1/3) ; D(x**3,1) ~ 3
# 2.6 Derivative Rules: Constant, Sum, Difference, and Constant Multiple | more
? L N $\dfrac{d}{dx}\left[6\sqrt{x} - \dfrac{2}{x}\right] =$ ;; $\dfrac{3}{\sqrt{x}} + \dfrac{2}{x^2}$ ;; $\dfrac{3}{\sqrt{x}} - \dfrac{2}{x^2}$ ;; $\dfrac{6}{\sqrt{x}} + \dfrac{2}{x^2}$ ;; $3\sqrt{x} + \dfrac{2}{x^2}$ ;; $6x^{1/2}$ gives $3x^{-1/2}$. $-2x^{-1}$ gives $+2x^{-2}$, because $(-2)(-1) = 2$. %% d(6*sqrt(x)-2/x) ~ 3/sqrt(x)+2/x**2
? L N A particle moves on a line with position $s(t) = t^3 - 6t$. What is its velocity at $t = 2$? ;; $6$ ;; $-4$ ;; $12$ ;; $0$ ;; Velocity is the derivative of position: $s'(t) = 3t^2 - 6$, so $s'(2) = 6$. $-4$ is the position. %% D(x**3-6*x,2) ~ 6
? M N The graphs of $f$ and $g$ are made of line segments.[[lines f and g]]If $h(x) = 3f(x) - 2g(x)$, what is $h'(2)$? ;; $8$ ;; $4$ ;; $6$ ;; $1$ ;; The slopes at $x = 2$ are $f'(2) = 2$ and $g'(2) = -1$. So $h'(2) = 3(2) - 2(-1) = 8$. $6$ is the value $h(2)$. %% 3*(6-0)/3-2*(1-5)/4 ~ 8
? M N $\dfrac{d}{dx}\left[(2x - 1)^2\right] =$ ;; $8x - 4$ ;; $4x - 2$ ;; $8x$ ;; $8x + 4$ ;; Expand first: $4x^2 - 4x + 1$. The derivative is $8x - 4$. The answer $4x - 2$ uses the power rule as if the inside were just $x$. %% d((2*x-1)**2) ~ 8*x-4
? M N Which is an equation of the line tangent to the graph of $y = x^3 - 2x + 4$ at $x = 1$? ;; $y = x + 2$ ;; $y = x + 3$ ;; $y = 3x$ ;; $y = -x + 4$ ;; At $x = 1$, $y = 3$ and $y' = 3(1)^2 - 2 = 1$. So $y = 3 + 1(x - 1) = x + 2$. %% D(x**3-2*x+4,1) ~ 1 ; 1-2+4 ~ 1+2
? M N Which function has derivative $6x^2 - 4$? ;; $f(x) = 2x^3 - 4x + 9$ ;; $f(x) = 6x^3 - 4x$ ;; $f(x) = 12x$ ;; $f(x) = 2x^3 - 4$ ;; The derivative of $2x^3$ is $6x^2$, the derivative of $-4x$ is $-4$, and the constant $9$ has derivative $0$. %% d(2*x**3-4*x+9) ~ 6*x**2-4
? M C The graph of $f(x) = 0.2x^4 - 1.5x^2 + x$ has three horizontal tangent lines. What is the largest $x$-value where this happens? ;; $1.741$ ;; $0.344$ ;; $2.310$ ;; $1.118$ ;; Solve $f'(x) = 0.8x^3 - 3x + 1 = 0$ with a calculator: $x \approx -2.086$, $0.344$ and $1.741$. $2.310$ is a zero of $f$, not of $f'$. %% D(.2*x**4-1.5*x**2+x,1.741306) ~ 0 ; D(.2*x**4-1.5*x**2+x,.344208) ~ 0
? H C Let $f(x) = x^{2.5} - 2x$. For which $x$ in $(0, 3)$ is $f'(x)$ equal to the average rate of change of $f$ on $[0, 3]$? ;; $1.629$ ;; $1.500$ ;; $2.078$ ;; $1.442$ ;; The average rate is $\dfrac{3^{2.5} - 6}{3} \approx 3.196$. Solve $2.5x^{1.5} - 2 = 3.196$ to get $x \approx 1.629$. The middle of the interval, $1.5$, does not work here. %% D(x**2.5-2*x,1.628651) ~ (3**2.5-6)/3
? H N The graph of $f(x) = ax^2 + bx$ passes through $(1, 4)$, and its tangent line there has slope $7$. What are $a$ and $b$? ;; $a = 3$ and $b = 1$ ;; $a = 1$ and $b = 3$ ;; $a = 7$ and $b = -3$ ;; $a = -3$ and $b = 7$ ;; $f(1) = a + b = 4$ and $f'(1) = 2a + b = 7$. Subtract: $a = 3$, and then $b = 1$. %% 3+1 ~ 4 ; D(3*x**2+x,1) ~ 7
? H N The graph of $f(x) = x^3 + px^2 + 12x$, with $p > 0$, has exactly one horizontal tangent line. What is $p$? ;; $6$ ;; $12$ ;; $3$ ;; $36$ ;; $f'(x) = 3x^2 + 2px + 12$ must have exactly one zero, so its discriminant is $0$: $4p^2 - 144 = 0$ and $p = 6$. %% (2*6)**2-4*3*12 ~ 0
! N Slopes of a cubic function
Let $f(x) = x^3 - 3x^2 - 9x + 5$.

**Part A** Find $f'(x)$.

**Part B** Find the $x$-values where the graph of $f$ has a horizontal tangent line.

**Part C** Let $g(x) = f(x) + kx$, where $k$ is a constant. Find all values of $k$ for which the graph of $g$ has **no** horizontal tangent line.
- A: f'(x) = 3x^2 - 6x - 9
- B: x = -1 and x = 3
- C: Uses g'(x) = 3x^2 - 6x - 9 + k and the condition that g'(x) = 0 has no real solution
- C: k > 12
>
**A** $f'(x) = 3x^2 - 6x - 9$.

**B** $3x^2 - 6x - 9 = 3(x - 3)(x + 1) = 0$, so $x = -1$ and $x = 3$.

**C** $g'(x) = 3x^2 - 6x - 9 + k$ must never be $0$. The discriminant must be negative: $36 - 12(k - 9) < 0$, so $k > 12$.
%% d(x**3-3*x**2-9*x+5) ~ 3*(x-3)*(x+1) ; 36-12*(12-9) ~ 0
# 2.7 Derivatives of cos x, sin x, e^x, and ln x | more
? L N If $f(x) = 5e^x - 2\sin x$, then $f'(0) =$ ;; $3$ ;; $5$ ;; $7$ ;; $-2$ ;; $f'(x) = 5e^x - 2\cos x$, and $f'(0) = 5(1) - 2(1) = 3$. %% D(5*exp(x)-2*sin(x),0) ~ 3
? L N $\displaystyle\lim_{h \to 0} \dfrac{\cos\left(\frac{\pi}{2} + h\right) - \cos\frac{\pi}{2}}{h} =$ ;; $-1$ ;; $1$ ;; $0$ ;; The limit does not exist ;; This is the derivative of $\cos x$ at $x = \frac{\pi}{2}$: $-\sin\frac{\pi}{2} = -1$. %% limit(cos(pi/2+t)/t,t,0) ~ -1
? M N The graph shows $y = \ln x$ and a line through the origin that is tangent to it at the point $P$.[[lntan y = ln x]]What is the $x$-coordinate of $P$? ;; $e$ ;; $1$ ;; $2$ ;; $e^2$ ;; At $x = a$ the tangent slope is $\dfrac{1}{a}$. The slope from the origin to $P$ is $\dfrac{\ln a}{a}$. So $\ln a = 1$ and $a = e$. %% D(log(x),E) ~ log(E)/E
? M N If $f(x) = \ln\left(x^3\right)$ for $x > 0$, then $f'(x) =$ ;; $\dfrac{3}{x}$ ;; $\dfrac{1}{x^3}$ ;; $\dfrac{3}{x^3}$ ;; $\dfrac{1}{3x^2}$ ;; Use a log rule first: $\ln(x^3) = 3\ln x$. Its derivative is $\dfrac{3}{x}$. %% d(log(x**3)) ~ 3/x
? M N $\dfrac{d}{dx}\left[e^3 + x\ln 5\right] =$ ;; $\ln 5$ ;; $3e^2 + \ln 5$ ;; $e^3 + \ln 5$ ;; $\dfrac{x}{5}$ ;; $e^3$ is just a number, so its derivative is $0$. $\ln 5$ is a number multiplied by $x$, so the derivative of $x\ln 5$ is $\ln 5$. %% d(E**3+x*log(5)) ~ log(5)
? M N At which $x$ is the line tangent to $y = e^x$ parallel to the line $y = 5x$? ;; $\ln 5$ ;; $5$ ;; $e^5$ ;; $\dfrac{1}{5}$ ;; The slope of $y = e^x$ is $e^x$. Set $e^x = 5$, so $x = \ln 5$. %% D(exp(x),log(5)) ~ 5
? M C The number of hours of daylight in a city is modeled by $L(t) = 12 + 2.8\sin t$, where $t$ measures the time of year in radians. What is the rate of change of $L$ at $t = 2$? ;; $-1.165$ ;; $1.165$ ;; $14.546$ ;; $2.798$ ;; $L'(t) = 2.8\cos t$, so $L'(2) \approx -1.165$. $2.798$ comes from degree mode, and $14.546$ is the value $L(2)$. %% D(12+2.8*sin(x),2) ~ -1.16521
? H C For $0 < x < 3$, at which $x$ does the graph of $f(x) = e^x - 4\sin x$ have a horizontal tangent line? ;; $0.905$ ;; $0.371$ ;; $1.365$ ;; $1.571$ ;; Solve $f'(x) = e^x - 4\cos x = 0$ with a calculator: $x \approx 0.905$. The numbers $0.371$ and $1.365$ are zeros of $f$, not of $f'$. %% D(exp(x)-4*sin(x),.904788) ~ 0
? H N $f(x) = a\sin x + b\cos x$, with $f(0) = 3$ and $f'(0) = -2$. What is $f'\!\left(\dfrac{\pi}{2}\right)$? ;; $-3$ ;; $3$ ;; $-2$ ;; $2$ ;; $f(0) = b = 3$. $f'(x) = a\cos x - b\sin x$, so $f'(0) = a = -2$. Then $f'\left(\frac{\pi}{2}\right) = -b = -3$. %% D(-2*sin(x)+3*cos(x),pi/2) ~ -3
? H N For which $x$ in $[0, 2\pi]$ do the graphs of $y = \sin x$ and $y = \cos x$ have parallel tangent lines at the same $x$? ;; $\dfrac{3\pi}{4}$ and $\dfrac{7\pi}{4}$ ;; $\dfrac{\pi}{4}$ and $\dfrac{5\pi}{4}$ ;; $\dfrac{3\pi}{4}$ only ;; $\dfrac{\pi}{2}$ and $\dfrac{3\pi}{2}$ ;; Set the slopes equal: $\cos x = -\sin x$, so $\tan x = -1$. At $\frac{\pi}{4}$ and $\frac{5\pi}{4}$ the graphs meet, but their slopes are different. %% D(sin(x),3*pi/4) ~ D(cos(x),3*pi/4) ; D(sin(x),7*pi/4) ~ D(cos(x),7*pi/4)
! N Tangent lines to an exponential curve
Let $f(x) = e^x - 2x$.

**Part A** Write an equation of the line tangent to the graph of $f$ at $x = 0$.

**Part B** Find the exact coordinates of the point where the graph of $f$ has a horizontal tangent line.

**Part C** Explain why every line tangent to the graph of $f$ has a slope greater than $-2$.
- A: A correct tangent line, for example y = 1 - x
- B: Sets e^x - 2 = 0 and gets x = ln 2
- B: y = 2 - 2 ln 2
- C: The slope is e^x - 2, and e^x is always greater than 0
>
**A** $f(0) = 1$ and $f'(x) = e^x - 2$, so $f'(0) = -1$. The line is $y = 1 - x$.

**B** $e^x - 2 = 0$ gives $x = \ln 2$. Then $f(\ln 2) = 2 - 2\ln 2$, so the point is $(\ln 2,\ 2 - 2\ln 2)$.

**C** The slope of the tangent line at $x$ is $f'(x) = e^x - 2$. Since $e^x > 0$ for every $x$, the slope is always greater than $-2$.
%% D(exp(x)-2*x,0) ~ -1 ; D(exp(x)-2*x,log(2)) ~ 0 ; exp(log(2))-2*log(2) ~ 2-2*log(2)
# 2.8 The Product Rule | more
? L N $\dfrac{d}{dx}\left[x^2\sin x\right] =$ ;; $2x\sin x + x^2\cos x$ ;; $2x\cos x$ ;; $2x\sin x - x^2\cos x$ ;; $x^2\cos x$ ;; First times derivative of second, plus second times derivative of first: $x^2\cos x + 2x\sin x$. %% d(x**2*sin(x)) ~ 2*x*sin(x)+x**2*cos(x)
? L N $f(3) = 2$, $f'(3) = 5$, $g(3) = -1$ and $g'(3) = 4$. If $p(x) = f(x)g(x)$, then $p'(3) =$ ;; $3$ ;; $20$ ;; $13$ ;; $-2$ ;; $p'(3) = f'(3)g(3) + f(3)g'(3) = 5(-1) + 2(4) = 3$. $20$ comes from multiplying the two derivatives. %% 5*(-1)+2*4 ~ 3
? M N The graphs of $f$ and $g$ are made of line segments.[[lines f and g]]If $p(x) = f(x)g(x)$, what is $p'(2)$? ;; $2$ ;; $-2$ ;; $10$ ;; $12$ ;; At $x = 2$: $f = 4$, $f' = 2$, $g = 3$ and $g' = -1$. So $p'(2) = 2(3) + 4(-1) = 2$. %% D((2*x)*(5-x),2) ~ 2
? M N A student writes $\dfrac{d}{dx}\left[e^x\ln x\right] = e^x \cdot \dfrac{1}{x}$. What is the correct derivative? ;; $e^x\ln x + \dfrac{e^x}{x}$ ;; $\dfrac{e^x}{x}$, so the student is correct ;; $e^x\ln x - \dfrac{e^x}{x}$ ;; $xe^{x - 1}\ln x + \dfrac{e^x}{x}$ ;; The derivative of a product is not the product of the derivatives. Use the product rule: $(e^x)\ln x + e^x\left(\dfrac{1}{x}\right)$. %% d(exp(x)*log(x)) ~ exp(x)*log(x)+exp(x)/x
? M N At which $x$-values does the graph of $f(x) = x^2e^x$ have a horizontal tangent line? ;; $-2$ and $0$ ;; $0$ only ;; $0$ and $2$ ;; $-2$ only ;; $f'(x) = 2xe^x + x^2e^x = xe^x(x + 2)$. Since $e^x$ is never $0$, $x = 0$ or $x = -2$. %% D(x**2*exp(x),-2) ~ 0 ; D(x**2*exp(x),0) ~ 0
? M C If $f(x) = x^2\cos x$, what is $f'(3)$? ;; $-7.210$ ;; $-8.910$ ;; $-0.847$ ;; $-4.670$ ;; $f'(3) = 6\cos 3 - 9\sin 3 \approx -7.210$. $-8.910$ is $f(3)$, and $-0.847$ comes from multiplying the two derivatives. %% D(x**2*cos(x),3) ~ -7.21004
? M N A farm has $200$ trees, and each tree gives $50$ kg of fruit a year. The number of trees is growing by $10$ per year, and the fruit per tree is falling by $2$ kg per year. At this moment, how fast is the total yearly harvest changing? ;; It is increasing by $100$ kg per year, each year ;; It is decreasing by $20$ kg per year, each year ;; It is increasing by $900$ kg per year, each year ;; It is increasing by $500$ kg per year, each year ;; Harvest $= (\text{trees})(\text{kg per tree})$. By the product rule the rate is $10(50) + 200(-2) = 100$. %% D((200+10*x)*(50-2*x),0) ~ 100
? H C What is the smallest $x > 0$ at which the graph of $f(x) = x\sin x$ has a horizontal tangent line? ;; $2.029$ ;; $1.571$ ;; $3.142$ ;; $0.860$ ;; $f'(x) = \sin x + x\cos x$. A calculator gives the first positive zero of $f'$ at $x \approx 2.029$. $1.571$ is where $\cos x = 0$, and $3.142$ is where $f(x) = 0$. %% D(x*sin(x),2.028758) ~ 0
? H N The line tangent to the graph of $g$ at $x = 2$ is $y = 3x - 1$. If $f(x) = x\,g(x)$, then $f'(2) =$ ;; $11$ ;; $3$ ;; $6$ ;; $13$ ;; The tangent line gives $g(2) = 3(2) - 1 = 5$ and $g'(2) = 3$. Then $f'(2) = g(2) + 2g'(2) = 5 + 6 = 11$. %% D(x*(3*x-1),2) ~ 11
? H N If $f(x) = xe^x\sin x$, then $f'(\pi) =$ ;; $-\pi e^\pi$ ;; $\pi e^\pi$ ;; $0$ ;; $-e^\pi$ ;; For three factors, take the derivative of one at a time: $e^x\sin x + xe^x\sin x + xe^x\cos x$. At $\pi$, $\sin\pi = 0$ and $\cos\pi = -1$, so only $-\pi e^\pi$ is left. %% D(x*exp(x)*sin(x),pi) ~ -pi*exp(pi)
! N The product rule with a table
Functions $f$ and $g$ are differentiable. Some of their values are shown.

| $x$ | $f(x)$ | $f'(x)$ | $g(x)$ | $g'(x)$ |
|---|---|---|---|---|
| $1$ | $3$ | $-2$ | $4$ | $5$ |
| $4$ | $6$ | $1$ | $-1$ | $2$ |

**Part A** Let $p(x) = f(x)g(x)$. Find $p'(1)$. Show your work.

**Part B** Let $q(x) = \sqrt{x}\,f(x)$. Find $q'(4)$.

**Part C** Write an equation of the line tangent to the graph of $p$ at $x = 1$.
- A: Shows the product rule, (-2)(4) + (3)(5)
- A: 7
- B: 7/2
- C: A correct tangent line, for example y = 12 + 7(x - 1)
>
**A** $p'(1) = f'(1)g(1) + f(1)g'(1) = (-2)(4) + (3)(5) = 7$.

**B** $q'(x) = \dfrac{1}{2\sqrt{x}}f(x) + \sqrt{x}\,f'(x)$, so $q'(4) = \dfrac{1}{4}(6) + 2(1) = \dfrac{7}{2}$.

**C** $p(1) = 3 \cdot 4 = 12$, so $y = 12 + 7(x - 1)$.
%% D((3-2*(x-1))*(4+5*(x-1)),1) ~ 7 ; D(sqrt(x)*(6+(x-4)),4) ~ 3.5
# 2.9 The Quotient Rule | more
? L N $\dfrac{d}{dx}\left[\dfrac{\sin x}{x}\right] =$ ;; $\dfrac{x\cos x - \sin x}{x^2}$ ;; $\dfrac{\sin x - x\cos x}{x^2}$ ;; $\cos x$ ;; $\dfrac{x\cos x + \sin x}{x^2}$ ;; Bottom times derivative of top, minus top times derivative of bottom, over the bottom squared. %% d(sin(x)/x) ~ (x*cos(x)-sin(x))/x**2
? L N If $f(x) = \dfrac{2}{x + 3}$, then $f'(x) =$ ;; $-\dfrac{2}{(x + 3)^2}$ ;; $\dfrac{2}{(x + 3)^2}$ ;; $2$ ;; $-\dfrac{2}{x + 3}$ ;; $\dfrac{(x + 3)(0) - 2(1)}{(x + 3)^2} = -\dfrac{2}{(x + 3)^2}$. The derivative of the constant $2$ is $0$. %% d(2/(x+3)) ~ -2/(x+3)**2
? M N The graphs of $f$ and $g$ are made of line segments.[[lines f and g]]If $q(x) = \dfrac{f(x)}{g(x)}$, what is $q'(2)$? ;; $\dfrac{10}{9}$ ;; $\dfrac{2}{9}$ ;; $-2$ ;; $-\dfrac{10}{9}$ ;; At $x = 2$: $f = 4$, $f' = 2$, $g = 3$ and $g' = -1$. So $q'(2) = \dfrac{3(2) - 4(-1)}{3^2} = \dfrac{10}{9}$. %% D(2*x/(5-x),2) ~ R(10,9)
? M N To find the derivative of $h = \dfrac{f}{g}$, a student uses $\dfrac{f\,g' - g\,f'}{g^2}$ by mistake. How does the student's answer compare with $h'$? ;; It has the opposite sign ;; It is the reciprocal of $h'$ ;; It is the same as $h'$ ;; It is the derivative of $\dfrac{g}{f}$ ;; The correct top is $g\,f' - f\,g'$. The student changed the order, so every answer is $-h'$. In subtraction the order matters. %% (x**2*cos(x)-sin(x)*2*x)/sin(x)**2 ~ -d(x**2/sin(x))
? M N If $f(x) = \dfrac{x^2 - 9}{x + 3}$, then $f'(1) =$ ;; $1$ ;; $2$ ;; $-2$ ;; $\dfrac{1}{2}$ ;; For $x \ne -3$, $f(x) = \dfrac{(x - 3)(x + 3)}{x + 3} = x - 3$, so $f'(x) = 1$. Simplifying first saves time. $2$ comes from dividing the two derivatives. %% D((x**2-9)/(x+3),1) ~ 1
? M N Which is an equation of the line tangent to the graph of $y = \dfrac{2x + 1}{x - 1}$ at $x = 2$? ;; $y = -3x + 11$ ;; $y = 3x - 1$ ;; $y = -3x + 5$ ;; $y = 2x + 1$ ;; $y' = \dfrac{2(x - 1) - (2x + 1)}{(x - 1)^2} = \dfrac{-3}{(x - 1)^2}$, which is $-3$ at $x = 2$. The point is $(2, 5)$, so $y = 5 - 3(x - 2)$. %% D((2*x+1)/(x-1),2) ~ -3 ; 5 ~ -3*2+11
? M C If $f(x) = \dfrac{e^x}{x^2 + 1}$, what is $f'(3)$? ;; $0.803$ ;; $2.009$ ;; $3.348$ ;; $-0.803$ ;; $f'(3) = \dfrac{10e^3 - 6e^3}{100} \approx 0.803$. $2.009$ is $f(3)$, and $3.348$ comes from dividing the two derivatives. %% D(exp(x)/(x**2+1),3) ~ .803421
? H C At which $x > 0$ does the graph of $f(x) = \dfrac{\ln x}{x^2 + 1}$ have a horizontal tangent line? ;; $1.895$ ;; $1.649$ ;; $2.718$ ;; $1.000$ ;; The top of $f'$ is $\dfrac{x^2 + 1}{x} - 2x\ln x$. A calculator gives its zero at $x \approx 1.895$. At $x = 1$ the function itself is $0$. %% D(log(x)/(x**2+1),1.895025) ~ 0
? H N $h(x) = \dfrac{f(x)}{g(x)}$, with $f(3) = 5$, $g(3) = 2$ and $g'(3) = -4$. The graph of $h$ has a horizontal tangent line at $x = 3$. What is $f'(3)$? ;; $-10$ ;; $10$ ;; $0$ ;; $-\dfrac{8}{5}$ ;; The top of $h'(3)$ must be $0$: $2f'(3) - 5(-4) = 0$, so $f'(3) = -10$. %% D((5-10*(x-3))/(2-4*(x-3)),3) ~ 0
? H N It costs $C(x)$ dollars to make $x$ items, with $C(10) = 200$ and $C'(10) = 15$. The average cost is $A(x) = \dfrac{C(x)}{x}$. What is $A'(10)$? ;; $-0.5$ ;; $15$ ;; $20$ ;; $0.5$ ;; $A'(10) = \dfrac{10(15) - 200(1)}{10^2} = -0.5$. The average cost is falling by about $0.50$ dollars per item for each extra item. %% D((200+15*(x-10))/x,10) ~ -.5
! N The quotient rule and tangent lines
Let $f(x) = \dfrac{x}{x^2 + 4}$.

**Part A** Use the quotient rule to find $f'(x)$. Simplify your answer.

**Part B** Find all $x$-values where the graph of $f$ has a horizontal tangent line.

**Part C** Write an equation of the line tangent to the graph of $f$ at $x = 0$.
- A: Applies the quotient rule correctly
- A: f'(x) = (4 - x^2)/(x^2 + 4)^2
- B: x = -2 and x = 2
- C: y = x/4
>
**A** $f'(x) = \dfrac{(x^2 + 4)(1) - x(2x)}{(x^2 + 4)^2} = \dfrac{4 - x^2}{(x^2 + 4)^2}$.

**B** The top is $0$ when $x^2 = 4$, so $x = -2$ and $x = 2$. The bottom is never $0$.

**C** $f(0) = 0$ and $f'(0) = \dfrac{4}{16} = \dfrac{1}{4}$, so $y = \dfrac{x}{4}$.
%% d(x/(x**2+4)) ~ (4-x**2)/(x**2+4)**2 ; D(x/(x**2+4),0) ~ .25
# 2.10 Finding the Derivatives of Tangent, Cotangent, Secant, and/or Cosecant Functions | more
? L N $\dfrac{d}{dx}\left[3\tan x + x\right] =$ ;; $3\sec^2 x + 1$ ;; $3\sec x\tan x + 1$ ;; $3\sec^2 x$ ;; $-3\csc^2 x + 1$ ;; The derivative of $\tan x$ is $\sec^2 x$, and the derivative of $x$ is $1$. %% d(3*tan(x)+x) ~ 3*sec(x)**2+1
? L N What is the slope of the line tangent to the graph of $y = \cot x$ at $x = \dfrac{\pi}{2}$? ;; $-1$ ;; $1$ ;; $0$ ;; The slope is not defined ;; $y' = -\csc^2 x$, and $\csc\frac{\pi}{2} = 1$. So the slope is $-1$. $0$ is the value of $\cot\frac{\pi}{2}$. %% D(cot(x),pi/2) ~ -1
? M N The graph shows $y = \tan x$ and its tangent line at $x = \dfrac{\pi}{4}$.[[tan y = tan x]]Where does the tangent line cross the $x$-axis? ;; $x = \dfrac{\pi}{4} - \dfrac{1}{2}$ ;; $x = \dfrac{\pi}{4} - 2$ ;; $x = \dfrac{\pi}{4} + \dfrac{1}{2}$ ;; $x = \dfrac{\pi}{4} - 1$ ;; The slope is $\sec^2\frac{\pi}{4} = 2$, so the line is $y = 1 + 2\left(x - \frac{\pi}{4}\right)$. Set $y = 0$: $x = \frac{\pi}{4} - \frac{1}{2} \approx 0.285$, which matches the graph. %% pi/4-1/D(tan(x),pi/4) ~ pi/4-.5
? M N If $f(x) = x\tan x$, then $f'\!\left(\dfrac{\pi}{4}\right) =$ ;; $1 + \dfrac{\pi}{2}$ ;; $2$ ;; $1 + \dfrac{\pi}{4}$ ;; $\dfrac{\pi}{2}$ ;; $f'(x) = \tan x + x\sec^2 x$. At $\frac{\pi}{4}$: $1 + \frac{\pi}{4}(2) = 1 + \frac{\pi}{2}$. %% D(x*tan(x),pi/4) ~ 1+pi/2
? M N To show that $\dfrac{d}{dx}[\cot x] = -\csc^2 x$, a student writes $\cot x = \dfrac{\cos x}{\sin x}$ and uses the quotient rule. Which line should come next? ;; $\dfrac{-\sin^2 x - \cos^2 x}{\sin^2 x}$ ;; $\dfrac{\sin^2 x + \cos^2 x}{\sin^2 x}$ ;; $\dfrac{-\sin^2 x + \cos^2 x}{\sin^2 x}$ ;; $\dfrac{-\sin x}{\cos x}$ ;; Bottom times derivative of top is $\sin x(-\sin x)$. Top times derivative of bottom is $\cos x(\cos x)$. Subtract, then use $\sin^2 x + \cos^2 x = 1$. %% d(cos(x)/sin(x)) ~ (-sin(x)**2-cos(x)**2)/sin(x)**2
? M N $\dfrac{d}{dx}\left[\sec^2 x - \tan^2 x\right] =$ ;; $0$ ;; $1$ ;; $4\sec^2 x\tan x$ ;; $2\sec x - 2\tan x$ ;; $\sec^2 x - \tan^2 x = 1$ wherever it is defined, and the derivative of a constant is $0$. Look for an identity first. %% d(sec(x)**2-tan(x)**2) ~ 0
? M C If $f(x) = x^2\sec x$, what is $f'(1)$? ;; $6.584$ ;; $1.851$ ;; $3.702$ ;; $2.882$ ;; $f'(x) = 2x\sec x + x^2\sec x\tan x$, so $f'(1) = \sec 1\,(2 + \tan 1) \approx 6.584$. Type $\sec x$ as $\dfrac{1}{\cos x}$. %% D(x**2*sec(x),1) ~ 6.58411
? H C For $0 < x < \dfrac{\pi}{2}$, at which $x$ does the graph of $f(x) = \tan x - 3x$ have a horizontal tangent line? ;; $0.955$ ;; $1.324$ ;; $1.231$ ;; $0.615$ ;; $\sec^2 x = 3$, so $\cos x = \dfrac{1}{\sqrt{3}}$ and $x \approx 0.955$. $1.324$ is where $f(x) = 0$, and $1.231$ comes from $\sec x = 3$. %% D(tan(x)-3*x,.955317) ~ 0
? H N If $f(x) = \sec x + \tan x$, which expression equals $f'(x)$? ;; $f(x)\sec x$ ;; $f(x)\tan x$ ;; $\left(f(x)\right)^2$ ;; $\dfrac{f(x)}{\cos^2 x}$ ;; $f'(x) = \sec x\tan x + \sec^2 x = \sec x(\tan x + \sec x) = f(x)\sec x$. %% d(sec(x)+tan(x)) ~ (sec(x)+tan(x))*sec(x)
? H N If $f(x) = \dfrac{\csc x}{1 + \cot x}$, then $f'\!\left(\dfrac{\pi}{2}\right) =$ ;; $1$ ;; $-1$ ;; $0$ ;; $2$ ;; At $\frac{\pi}{2}$: $\csc = 1$, $\cot = 0$, the derivative of $\csc x$ is $0$, and the derivative of $1 + \cot x$ is $-1$. So $\dfrac{1(0) - 1(-1)}{1^2} = 1$. %% D(csc(x)/(1+cot(x)),pi/2) ~ 1
