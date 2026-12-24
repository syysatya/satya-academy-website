# 6.1 Exploring Accumulations of Change | more
? L N The graph shows $r(t)$, the rate at which water enters a tank, in liters per minute, at time $t$ minutes.[[rate r]]What is the change in the amount of water from $t = 0$ to $t = 3$? ;; $12$ liters ;; $4$ liters ;; $16$ liters ;; $12$ liters per minute ;; The region is a rectangle with width $3$ and height $4$. Its area is $12$. The unit is $\frac{\text{L}}{\text{min}} \cdot \text{min} = \text{L}$. %% I(Piecewise((4,x<3),(10-2*x,x<6),(-2,True)),0,3) ~ 12
? M N The graph shows $r(t)$, the rate of change of the amount of water in a tank, in liters per minute.[[rate r]]What is the net change in the amount of water on $0 \le t \le 8$? ;; $11$ liters ;; $21$ liters ;; $16$ liters ;; $15$ liters ;; Above the axis: $12 + 4 = 16$. Below the axis: $1 + 4 = 5$. Net change $= 16 - 5 = 11$. Adding all the areas gives $21$, which is not the net change. %% I(Piecewise((4,x<3),(10-2*x,x<6),(-2,True)),0,8) ~ 11
? H N The graph shows $r(t)$, the rate of change of the amount of water in a tank, in liters per minute.[[rate r]]At what time after $t = 3$ is the amount of water the same as it was at $t = 3$? ;; $t = 7.5$ ;; $t = 5$ ;; $t = 6.5$ ;; $t = 7$ ;; From $t = 3$ to $5$ the tank gains $4$ L. From $5$ to $6$ it loses $1$ L, and then it loses $2$ L each minute. It must lose $3$ L more, which takes $1.5$ minutes: $t = 6 + 1.5 = 7.5$. %% I(Piecewise((4,x<3),(10-2*x,x<6),(-2,True)),3,7.5) ~ 0
? M N The rate of change of the temperature of a room, in degrees Celsius per hour, is negative for $2 \le t \le 5$. The area between its graph and the $t$-axis on this interval is $6$. Which statement must be true? ;; The room is $6$ degrees colder at $t = 5$ than at $t = 2$ ;; The temperature at $t = 5$ is $-6$ degrees ;; The temperature falls by $6$ degrees every hour ;; The temperature is below $0$ degrees for $2 \le t \le 5$ ;; Area below the axis is a negative change, so the temperature goes down by $6$ degrees. We do not know the starting temperature.
? L N A pump adds water to a pool at $15$ gallons per minute for $10$ minutes. Then water leaves at $5$ gallons per minute for $8$ minutes. What is the net change in the amount of water? ;; $110$ gallons ;; $190$ gallons ;; $150$ gallons ;; $180$ gallons ;; $15(10) - 5(8) = 150 - 40 = 110$. %% I(Piecewise((15,x<10),(-5,True)),0,18) ~ 110
? M N Sand is poured onto a pile at the rate $r(t) = \sqrt{9 - (t - 3)^2}$ tons per hour for $0 \le t \le 6$. The graph of $r$ is a semicircle. How much sand is poured in these $6$ hours? ;; $\dfrac{9\pi}{2}$ tons ;; $9\pi$ tons ;; $3\pi$ tons ;; $18$ tons ;; The radius is $3$. The area of the semicircle is $\frac{1}{2}\pi(3)^2 = \frac{9\pi}{2}$. %% I(sqrt(9-(x-3)**2),0,6) ~ 9*pi/2
? H N Two toy cars start at the same place at $t = 0$ and move in the same direction. Car A has velocity $6$ ft/s. Car B has velocity $t$ ft/s after $t$ seconds. At what time $t > 0$ does car B catch car A? ;; $t = 12$ ;; $t = 6$ ;; $t = 3$ ;; $t = 36$ ;; Compare areas, not heights. Car A has gone $6t$ and car B has gone $\frac{1}{2}t \cdot t$. $6t = \frac{1}{2}t^2$ gives $t = 12$. At $t = 6$ only the velocities are equal. %% I(6+0*x,0,12) ~ I(x,0,12)
? M C Oil leaks from a tank at the rate $R(t) = 20e^{-0.1t}$ liters per hour. How much oil leaks out during the first $5$ hours? ;; $78.694$ liters ;; $12.131$ liters ;; $100.000$ liters ;; $60.653$ liters ;; Find the area under the graph of $R$ from $0$ to $5$ with the calculator: $\displaystyle\int_0^5 20e^{-0.1t}\,dt \approx 78.694$. The value $R(5) \approx 12.131$ is a rate, not an amount. %% I(20*exp(-.1*x),0,5) ~ 78.694
? H C A lake holds $10$ million gallons of water at $t = 0$. The amount changes at the rate $r(t) = 4\cos\left(\dfrac{t}{2}\right) + 1$ million gallons per day. How much water is in the lake at $t = 6$? ;; $17.129$ million gallons ;; $7.129$ million gallons ;; $7.040$ million gallons ;; $11.129$ million gallons ;; Amount $=$ start $+$ change $= 10 + \displaystyle\int_0^6 r(t)\,dt \approx 10 + 7.129 = 17.129$. %% 10+I(4*cos(x/2)+1,0,6) ~ 17.129
? M N The rate of growth of a plant's mass, in grams per week, is positive. The area under its graph on $[0, 4]$ is $12$. A student writes "The mass of the plant at $t = 4$ is $12$ grams." What is wrong with this work? ;; The area is only the change in mass, so the mass at $t = 0$ must be added ;; The area must be divided by $4$ ;; The area gives the rate of growth at $t = 4$ ;; Nothing is wrong ;; Final amount $=$ starting amount $+$ accumulated change. The plant had some mass at $t = 0$.
! N Water in a tank from a rate graph
![Graph of r](/course-img/ap-calc/u6-rate.svg)

The graph shows $r(t)$, the rate of change of the amount of water in a tank, in liters per minute, for $0 \le t \le 8$ minutes. The tank holds $30$ liters at $t = 0$.

**Part A** Find the change in the amount of water on $0 \le t \le 5$. Include units.

**Part B** How much water is in the tank at $t = 8$?

**Part C** At what time is the amount of water greatest? Give a reason.
- A: 16 liters, with units
- B: Subtracts the area below the axis (5 liters)
- B: 41 liters
- C: t = 5, because r is positive before t = 5 and negative after it
>
**A** Rectangle $+$ triangle: $3(4) + \dfrac{1}{2}(2)(4) = 16$ liters.

**B** On $[5, 8]$ the area below the axis is $\dfrac{1}{2}(1)(2) + 2(2) = 5$. The amount is $30 + 16 - 5 = 41$ liters.

**C** At $t = 5$. The amount increases while $r > 0$ (before $t = 5$) and decreases while $r < 0$ (after $t = 5$).
%% I(Piecewise((4,x<3),(10-2*x,True)),0,5) ~ 16 ; 30+I(Piecewise((4,x<3),(10-2*x,x<6),(-2,True)),0,8) ~ 41
# 6.2 Approximating Areas with Riemann Sums | more
? L N The graph shows a function $f$ and rectangles used to estimate $\displaystyle\int_0^8 f(x)\,dx$ with four equal subintervals. The fourth rectangle has height $0$.[[right f]]Which describes the estimate? ;; A right Riemann sum, less than the integral ;; A right Riemann sum, greater than the integral ;; A left Riemann sum, less than the integral ;; A left Riemann sum, greater than the integral ;; The top right corner of each rectangle is on the curve. $f$ is decreasing, so the rectangles are below the curve.
? M N The graph of $f$ is shown.[[curve f]]What is the trapezoidal sum with four equal subintervals for $\displaystyle\int_0^8 f(x)\,dx$? ;; $36$ ;; $40$ ;; $72$ ;; $18$ ;; Read $2, 5, 6, 5, 2$ at $x = 0, 2, 4, 6, 8$. Then $\frac{2}{2}[2 + 2(5) + 2(6) + 2(5) + 2] = 36$. %% 2*(3.5+5.5+5.5+3.5) ~ 36
? L N Selected values of $v$ are shown.¶¶| $t$ | $0$ | $2$ | $5$ | $9$ | $10$ |¶|---|---|---|---|---|---|¶| $v(t)$ | $3$ | $5$ | $4$ | $6$ | $8$ |¶¶What is the left Riemann sum for $\displaystyle\int_0^{10} v(t)\,dt$ with the four subintervals in the table? ;; $43$ ;; $54$ ;; $48.5$ ;; $45$ ;; The widths are $2, 3, 4, 1$. Use the left value each time: $2(3) + 3(5) + 4(4) + 1(6) = 43$. %% (2-0)*3+(5-2)*5+(9-5)*4+(10-9)*6 ~ 43
? M N What is the right Riemann sum for $\displaystyle\int_1^3 \dfrac{1}{x}\,dx$ with four equal subintervals? ;; $\dfrac{19}{20}$ ;; $\dfrac{77}{60}$ ;; $\dfrac{19}{10}$ ;; $\ln 3$ ;; $\Delta x = \frac{1}{2}$ and the right endpoints are $\frac{3}{2}, 2, \frac{5}{2}, 3$. $\frac{1}{2}\left(\frac{2}{3} + \frac{1}{2} + \frac{2}{5} + \frac{1}{3}\right) = \frac{19}{20}$. %% sum(R(1,2)/(1+R(i,2)) for i in (1,2,3,4)) ~ R(19,20)
? M N A function $f$ is positive, increasing and concave down on $[a, b]$. Let $L$, $R$ and $T$ be the left, right and trapezoidal sums with the same equal subintervals, and let $I = \displaystyle\int_a^b f(x)\,dx$. Which order is correct? ;; $L < T < I < R$ ;; $L < I < T < R$ ;; $R < T < I < L$ ;; $R < I < T < L$ ;; Increasing: $L$ is too small and $R$ is too big. Concave down: the trapezoids are under the curve, so $T < I$. $T$ is the average of $L$ and $R$, so $T > L$.
? H N Some values of $f$ are shown.¶¶| $x$ | $0$ | $2$ | $6$ | $8$ |¶|---|---|---|---|---|¶| $f(x)$ | $3$ | $k$ | $5$ | $7$ |¶¶The trapezoidal sum for $\displaystyle\int_0^8 f(x)\,dx$ with the three subintervals in the table is $40$. What is $k$? ;; $5$ ;; $4$ ;; $3$ ;; $6$ ;; $2 \cdot \frac{3 + k}{2} + 4 \cdot \frac{k + 5}{2} + 2 \cdot \frac{5 + 7}{2} = 25 + 3k$. Set $25 + 3k = 40$, so $k = 5$. %% solve(2*(3+k)/2+4*(k+5)/2+2*(5+7)/2-40,k)[0] ~ 5
? M N The speed of a runner is recorded every $5$ seconds.¶¶| $t$ (s) | $0$ | $5$ | $10$ | $15$ | $20$ | $25$ | $30$ |¶|---|---|---|---|---|---|---|---|¶| $v(t)$ (ft/s) | $0$ | $12$ | $20$ | $24$ | $26$ | $22$ | $14$ |¶¶Use a midpoint sum with three equal subintervals to estimate the distance run in $30$ seconds. ;; $580$ feet ;; $290$ feet ;; $460$ feet ;; $600$ feet ;; Each subinterval has width $10$. The midpoints are $t = 5, 15, 25$. $10(12 + 24 + 22) = 580$. Using width $5$ gives $290$. %% (30-0)/3*(12+24+22) ~ 580
? M C Let $f(x) = \sqrt{1 + x^3}$. What is the trapezoidal sum with four equal subintervals for $\displaystyle\int_0^2 f(x)\,dx$? ;; $3.283$ ;; $3.241$ ;; $2.783$ ;; $3.783$ ;; $\frac{0.5}{2}[f(0) + 2f(0.5) + 2f(1) + 2f(1.5) + f(2)] \approx 3.283$. The value $3.241$ is the integral itself, not the trapezoidal sum. %% .25*(1+2*sqrt(1+.5**3)+2*sqrt(2.0)+2*sqrt(1+1.5**3)+3) ~ 3.2833
? H C Let $f(x) = e^{x/2}$. A right Riemann sum with four equal subintervals is used to estimate $\displaystyle\int_0^4 f(x)\,dx$. By how much is the estimate greater than the integral? ;; $3.460$ ;; $2.929$ ;; $0.265$ ;; $6.389$ ;; $R_4 = e^{0.5} + e^1 + e^{1.5} + e^2 \approx 16.238$ and the integral is about $12.778$. The difference is $3.460$. %% exp(.5)+exp(1.0)+exp(1.5)+exp(2.0)-I(exp(x/2),0,4) ~ 3.4596
? H N A function $f$ is decreasing on $[2, 10]$ with $f(2) = 9$ and $f(10) = 1$. $L_n$ and $R_n$ are the left and right Riemann sums with $n$ equal subintervals. What is the smallest $n$ for which $L_n - R_n \le 0.5$? ;; $128$ ;; $64$ ;; $16$ ;; $256$ ;; All the middle terms cancel: $L_n - R_n = \Delta x[f(2) - f(10)] = \frac{8}{n} \cdot 8 = \frac{64}{n}$. $\frac{64}{n} \le 0.5$ gives $n \ge 128$. %% (10-2)*(9-1)/0.5 ~ 128
! N Water from a pipe: a table with unequal widths
Water flows from a pipe at the rate $R(t)$ gallons per hour. $R$ is differentiable and decreasing. Selected values are shown.

| $t$ (hours) | $0$ | $4$ | $6$ | $10$ | $12$ |
|---|---|---|---|---|---|
| $R(t)$ (gallons per hour) | $20$ | $15$ | $12$ | $8$ | $6$ |

**Part A** Use a left Riemann sum with the four subintervals in the table to estimate $\displaystyle\int_0^{12} R(t)\,dt$. Include units.

**Part B** Is the estimate in Part A greater than or less than the actual amount? Give a reason.

**Part C** Use a trapezoidal sum with the same four subintervals to estimate $\displaystyle\int_0^{12} R(t)\,dt$.
- A: Correct left sum setup with widths 4, 2, 4, 2
- A: 174 gallons, with units
- B: Greater, because R is decreasing
- C: 151
>
**A** $4(20) + 2(15) + 4(12) + 2(8) = 174$ gallons.

**B** Greater than the actual amount. $R$ is decreasing, so the left value is the largest value on each subinterval.

**C** $4 \cdot \dfrac{20 + 15}{2} + 2 \cdot \dfrac{15 + 12}{2} + 4 \cdot \dfrac{12 + 8}{2} + 2 \cdot \dfrac{8 + 6}{2} = 70 + 27 + 40 + 14 = 151$ gallons.
%% (4-0)*20+(6-4)*15+(10-6)*12+(12-10)*8 ~ 174 ; 4*35/2+2*27/2+4*20/2+2*14/2 ~ 151
# 6.3 Riemann Sums, Summation Notation, and Definite Integral Notation | more
? L N Which integral equals $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\left(3 + \dfrac{2i}{n}\right)^3\dfrac{2}{n}$? ;; $\displaystyle\int_3^5 x^3\,dx$ ;; $\displaystyle\int_0^2 x^3\,dx$ ;; $\displaystyle\int_3^5 (3 + x)^3\,dx$ ;; $\displaystyle\int_2^3 x^3\,dx$ ;; $\Delta x = \frac{2}{n}$, so $b - a = 2$. $x_i = 3 + \frac{2i}{n}$, so $a = 3$ and $b = 5$. %% sum((3+2*i/4000)**3*2/4000 for i in range(1,4001)) ~ I(x**3,3,5)
? L N Which sum is the right Riemann sum for $\displaystyle\int_1^9 \sqrt{x}\,dx$ with $4$ equal subintervals? ;; $\displaystyle\sum_{i=1}^{4} 2\sqrt{1 + 2i}$ ;; $\displaystyle\sum_{i=0}^{3} 2\sqrt{1 + 2i}$ ;; $\displaystyle\sum_{i=1}^{4} 2\sqrt{2i}$ ;; $\displaystyle\sum_{i=1}^{4} \sqrt{1 + 2i}$ ;; $\Delta x = \frac{9 - 1}{4} = 2$ and the right endpoints are $1 + 2i$ for $i = 1, 2, 3, 4$, which are $3, 5, 7, 9$.
? M N Which limit equals $\displaystyle\int_0^3 (x^2 + 1)\,dx$? ;; $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\left[\left(\dfrac{3i}{n}\right)^2 + 1\right]\dfrac{3}{n}$ ;; $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\left[\left(\dfrac{i}{n}\right)^2 + 1\right]\dfrac{3}{n}$ ;; $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\left[\left(\dfrac{3i}{n}\right)^2 + 1\right]\dfrac{1}{n}$ ;; $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\left[\dfrac{3i^2}{n} + 1\right]\dfrac{3}{n}$ ;; $\Delta x = \frac{3}{n}$ and $x_i = 0 + \frac{3i}{n}$. Square all of $\frac{3i}{n}$ and multiply by $\frac{3}{n}$. %% limit(summation(((3*k/n)**2+1)*3/n,(k,1,n)),n,oo) ~ I(x**2+1,0,3)
? M N $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\dfrac{1}{1 + \frac{i}{n}}\cdot\dfrac{1}{n} =$ ;; $\ln 2$ ;; $1$ ;; $\dfrac{1}{2}$ ;; $0$ ;; $\Delta x = \frac{1}{n}$ and $x_i = 1 + \frac{i}{n}$, so this is $\displaystyle\int_1^2 \frac{1}{x}\,dx = \ln 2$. %% sum(1/(1+i/4000)/4000 for i in range(1,4001)) ~ log(2)
? M N Which integral is also equal to $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\left(2 + \dfrac{3i}{n}\right)^2\dfrac{3}{n}$? ;; $\displaystyle\int_0^3 (2 + x)^2\,dx$ ;; $\displaystyle\int_2^3 x^2\,dx$ ;; $\displaystyle\int_0^3 x^2\,dx$ ;; $\displaystyle\int_2^5 (2 + x)^2\,dx$ ;; You may let $x_i = \frac{3i}{n}$. Then $a = 0$, $b = 3$ and the function is $(2 + x)^2$. This has the same value as $\displaystyle\int_2^5 x^2\,dx = 39$. %% limit(summation((2+3*k/n)**2*3/n,(k,1,n)),n,oo) ~ I((2+x)**2,0,3)
? M C What is the value of $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n} e^{-(2i/n)^2}\cdot\dfrac{2}{n}$? ;; $0.882$ ;; $0.747$ ;; $0.441$ ;; $1.494$ ;; $\Delta x = \frac{2}{n}$ and $x_i = \frac{2i}{n}$, so the limit is $\displaystyle\int_0^2 e^{-x^2}\,dx \approx 0.882$ on the calculator. %% sum(exp(-(2*i/4000.)**2)*2/4000 for i in range(1,4001)) ~ .8820
? H C What is the value of $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\sqrt{1 + \left(1 + \dfrac{4i}{n}\right)^3}\cdot\dfrac{4}{n}$? ;; $22.485$ ;; $13.983$ ;; $12.871$ ;; $23.596$ ;; $x_i = 1 + \frac{4i}{n}$, so $a = 1$ and $b = 5$. The limit is $\displaystyle\int_1^5 \sqrt{1 + x^3}\,dx \approx 22.485$. Using limits $0$ to $4$ gives $13.983$. %% sum(((1+(1+4*(i-.5)/4000)**3)**.5)*4/4000 for i in range(1,4001)) ~ 22.4848
? H N Let $f$ be continuous. Which integral equals $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n} f\left(-1 + \dfrac{4(i - 1)}{n}\right)\dfrac{4}{n}$? ;; $\displaystyle\int_{-1}^{3} f(x)\,dx$ ;; $\displaystyle\int_{-1}^{4} f(x)\,dx$ ;; $\displaystyle\int_{-5}^{-1} f(x)\,dx$ ;; $\displaystyle\int_{0}^{4} f(x)\,dx$ ;; These are left endpoints. The first is $-1$ and the width is $\frac{4}{n}$, so the interval is $[-1, 3]$. Left and right sums have the same limit when $f$ is continuous.
? M N A student writes $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\left(1 + \dfrac{5i}{n}\right)^2\dfrac{5}{n} = \int_1^5 x^2\,dx$. What is wrong with this work? ;; The upper limit should be $6$, because $b - a = 5$ and $a = 1$ ;; The lower limit should be $5$ ;; The function should be $(1 + x)^2$ on $[1, 5]$ ;; The integral must be multiplied by $5$ ;; $\Delta x = \frac{5}{n}$ means the interval has length $5$. It starts at $1$, so it ends at $1 + 5 = 6$. %% limit(summation((1+5*k/n)**2*5/n,(k,1,n)),n,oo) ~ I(x**2,1,6)
? H N $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\dfrac{n}{n^2 + i^2} =$ ;; $\dfrac{\pi}{4}$ ;; $\dfrac{\pi}{2}$ ;; $\ln 2$ ;; $0$ ;; Divide top and bottom by $n^2$: $\dfrac{1}{1 + (i/n)^2}\cdot\dfrac{1}{n}$. This is $\displaystyle\int_0^1 \frac{dx}{1 + x^2} = \arctan 1 = \frac{\pi}{4}$. %% sum(4000./(4000**2+i**2) for i in range(1,4001)) ~ pi/4
! N From an integral to a limit and back
Let $f(x) = x^2 + 2$ on the interval $[1, 4]$, divided into $n$ equal subintervals.

**Part A** Write $\Delta x$ and the right endpoint $x_i$ in terms of $n$ and $i$.

**Part B** Write $\displaystyle\int_1^4 f(x)\,dx$ as the limit of a right Riemann sum.

**Part C** Find $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\left[\left(1 + \dfrac{3i}{n}\right)^2 + 2\right]\dfrac{3}{n}$. Show your work.
- A: Both 3/n and 1 + 3i/n
- B: Correct limit of a sum, with limit notation, the function values and the factor 3/n
- C: Uses an antiderivative x³/3 + 2x from 1 to 4
- C: 27
>
**A** $\Delta x = \dfrac{4 - 1}{n} = \dfrac{3}{n}$ and $x_i = 1 + \dfrac{3i}{n}$.

**B** $\displaystyle\lim_{n \to \infty}\sum_{i=1}^{n}\left[\left(1 + \dfrac{3i}{n}\right)^2 + 2\right]\dfrac{3}{n}$

**C** This limit is $\displaystyle\int_1^4 (x^2 + 2)\,dx = \left[\dfrac{x^3}{3} + 2x\right]_1^4 = \left(\dfrac{64}{3} + 8\right) - \left(\dfrac{1}{3} + 2\right) = 27$.
%% limit(summation(((1+3*k/n)**2+2)*3/n,(k,1,n)),n,oo) ~ 27
# 6.4 The Fundamental Theorem of Calculus and Accumulation Functions | more
? L N The graph of $f$ is shown.[[ftc f]]Let $g(x) = \displaystyle\int_0^x f(t)\,dt$. What is $g'(3)$? ;; $4$ ;; $7.5$ ;; $1$ ;; $0$ ;; $g'(x) = f(x)$, so $g'(3) = f(3) = 4$. The area $7.5$ is $g(3)$, not $g'(3)$.
? M N The graph of $f$ is shown.[[ftc f]]Let $g(x) = \displaystyle\int_0^x f(t)\,dt$. What is $g''(5)$? ;; $-2$ ;; $0$ ;; $2$ ;; $11.5$ ;; $g''(x) = f'(x)$. Near $x = 5$ the graph of $f$ is a line from $(3, 4)$ to $(6, -2)$, with slope $\frac{-2 - 4}{6 - 3} = -2$. %% (-2-4)/(6-3) ~ -2
? L N $\dfrac{d}{dx}\displaystyle\int_1^x \ln(t^2 + 1)\,dt =$ ;; $\ln(x^2 + 1)$ ;; $\dfrac{2x}{x^2 + 1}$ ;; $\ln(x^2 + 1) - \ln 2$ ;; $2x\ln(x^2 + 1)$ ;; The derivative undoes the integral. Put $x$ in place of $t$. The constant limit $1$ gives $0$.
? M N For $-\dfrac{\pi}{2} < x < \dfrac{\pi}{2}$, $\dfrac{d}{dx}\displaystyle\int_0^{\tan x}\dfrac{1}{1 + t^2}\,dt =$ ;; $1$ ;; $\sec^2 x$ ;; $\dfrac{1}{1 + \tan^2 x}$ ;; $x$ ;; Put $\tan x$ in and multiply by its derivative: $\dfrac{1}{1 + \tan^2 x}\cdot\sec^2 x = \dfrac{\sec^2 x}{\sec^2 x} = 1$. %% 1/(1+tan(x)**2)*d(tan(x)) ~ 1
? M N Selected values of the continuous function $f$ are shown.¶¶| $x$ | $2$ | $3$ | $8$ |¶|---|---|---|---|¶| $f(x)$ | $3$ | $7$ | $5$ |¶¶If $h(x) = \displaystyle\int_1^{x^3} f(t)\,dt$, what is $h'(2)$? ;; $60$ ;; $36$ ;; $5$ ;; $15$ ;; $h'(x) = f(x^3)\cdot 3x^2$, so $h'(2) = f(8)\cdot 12 = 5 \cdot 12 = 60$. Using $f(2)$ gives $36$. %% D(x**3,2)*5 ~ 60
? M N Let $g(x) = 4 + \displaystyle\int_2^x \sqrt{t^2 + 5}\,dt$. Which is an equation of the line tangent to the graph of $g$ at $x = 2$? ;; $y = 4 + 3(x - 2)$ ;; $y = 3(x - 2)$ ;; $y = 4 + \dfrac{2}{3}(x - 2)$ ;; $y = 3 + 4(x - 2)$ ;; $g(2) = 4 + 0 = 4$ and $g'(2) = \sqrt{2^2 + 5} = 3$. %% sqrt(2**2+5) ~ 3
? M C Let $g(x) = \displaystyle\int_0^x \cos(t^2)\,dt$. What is $g'(1.5)$? ;; $-0.628$ ;; $-2.334$ ;; $0.899$ ;; $0.071$ ;; $g'(1.5) = \cos(1.5^2) = \cos(2.25) \approx -0.628$. The value $0.899$ is $g(1.5)$. %% cos(1.5**2) ~ -.6282
? H C Let $g(x) = \displaystyle\int_0^x \left(\ln(t + 1) + t^2\right)dt$ for $x \ge 0$. At what value of $x$ is the rate of change of $g$ equal to $2$? ;; $1.118$ ;; $1.526$ ;; $5.099$ ;; $4.333$ ;; The rate of change of $g$ is $g'(x) = \ln(x + 1) + x^2$. Solve $\ln(x + 1) + x^2 = 2$ on the calculator: $x \approx 1.118$. Solving $g(x) = 2$ gives $1.526$. %% nsolve(log(x+1)+x**2-2,x,1) ~ 1.1179
? H N For $x > 0$, $\dfrac{d}{dx}\displaystyle\int_x^{x^2}\dfrac{1}{t}\,dt =$ ;; $\dfrac{1}{x}$ ;; $\dfrac{1}{x^2} - \dfrac{1}{x}$ ;; $\dfrac{2}{x}$ ;; $\dfrac{1}{x^2}$ ;; $\dfrac{1}{x^2}\cdot 2x - \dfrac{1}{x}\cdot 1 = \dfrac{2}{x} - \dfrac{1}{x} = \dfrac{1}{x}$. %% d(log(x**2)-log(x)) ~ 1/x
? H N The equation $\displaystyle\int_a^x f(t)\,dt = x^3 - 8$ is true for all real $x$, and $f$ is continuous. What are $f(x)$ and $a$? ;; $f(x) = 3x^2$ and $a = 2$ ;; $f(x) = 3x^2$ and $a = 0$ ;; $f(x) = x^3$ and $a = 8$ ;; $f(x) = \dfrac{x^4}{4} - 8x$ and $a = 2$ ;; Differentiate both sides: $f(x) = 3x^2$. Put $x = a$: the left side is $0$, so $a^3 - 8 = 0$ and $a = 2$. %% integrate(3*n**2,(n,2,x)) ~ x**3-8
! N A function defined by an integral
For $x > 0$, let $F(x) = \displaystyle\int_4^{x^2}\left(\sqrt{t} + 1\right)dt$.

**Part A** Find $F(2)$ and $F'(x)$.

**Part B** Write an equation of the line tangent to the graph of $F$ at $x = 2$.

**Part C** Is the graph of $F$ concave up or concave down for $x > 0$? Give a reason.
- A: F(2) = 0
- A: F'(x) = (x + 1)(2x)
- B: y = 12(x - 2)
- C: Concave up, because F''(x) = 4x + 2 is positive for x > 0
>
**A** $F(2) = \displaystyle\int_4^4 \left(\sqrt{t} + 1\right)dt = 0$. By the chain rule, $F'(x) = \left(\sqrt{x^2} + 1\right)(2x) = 2x(x + 1)$, because $\sqrt{x^2} = x$ for $x > 0$.

**B** $F'(2) = 4(3) = 12$. The line is $y = 12(x - 2)$.

**C** $F''(x) = 4x + 2 > 0$ for $x > 0$, so the graph is concave up.
%% d(integrate(sqrt(n)+1,(n,4,x**2))) ~ 2*x*(x+1) ; D(2*x*(x+1),x) ~ 4*x+2
# 6.5 Interpreting the Behavior of Accumulation Functions Involving Area | more
? L N The graph of $f$ is shown.[[ftc f]]Let $g(x) = \displaystyle\int_0^x f(t)\,dt$. At which value of $x$ in $(0, 8)$ does $g$ have a relative maximum? ;; $x = 5$ ;; $x = 3$ ;; $x = 7$ ;; $x = 6$ ;; $g' = f$ changes from positive to negative at $x = 5$. At $x = 3$ it is $f$, not $g$, that has a maximum.
? M N The graph of $f$ is shown.[[ftc f]]Let $g(x) = \displaystyle\int_0^x f(t)\,dt$. What is the absolute maximum value of $g$ on $[0, 8]$? ;; $11.5$ ;; $4$ ;; $10.5$ ;; $7.5$ ;; $g$ rises until $x = 5$. $g(5) = \frac{1 + 4}{2}(3) + \frac{1}{2}(2)(4) = 7.5 + 4 = 11.5$. After that $g$ loses $2$ and gains only $1$, so $g(8) = 10.5$. %% I(Piecewise((1+x,x<3),(10-2*x,True)),0,5) ~ 11.5 ; I(Piecewise((1+x,x<3),(10-2*x,x<6),(2*x-14,True)),0,8) ~ 10.5
? M N The graph of $f$ is shown.[[ftc f]]Let $g(x) = \displaystyle\int_0^x f(t)\,dt$. On which open interval is $g$ both decreasing and concave down? ;; $(5, 6)$ ;; $(6, 7)$ ;; $(3, 5)$ ;; $(3, 6)$ ;; $g$ decreases where $f < 0$: $(5, 7)$. $g$ is concave down where $f$ is decreasing: $(3, 6)$. Both are true on $(5, 6)$.
? M N On $[0, 4]$ the function $f$ is decreasing, with $f(x) > 0$ for $0 \le x < 2$ and $f(x) < 0$ for $2 < x \le 4$. Let $g(x) = \displaystyle\int_0^x f(t)\,dt$.[[four choices, A to D]]Which could be the graph of $g$? ;; Graph C ;; Graph A ;; Graph B ;; Graph D ;; $g(0) = 0$. $g$ increases on $(0, 2)$, decreases on $(2, 4)$, and is concave down because $f$ is decreasing. Graph D has the right shape but $g(0) \ne 0$. Graph A could be $f$ itself.
? H N The graph of $f$ is made of line segments and a semicircle.[[semi f]]Let $g(x) = \displaystyle\int_{-4}^x f(t)\,dt$. What is the absolute minimum value of $g$ on $[-4, 6]$? ;; $6 - 2\pi$ ;; $0$ ;; $-2\pi$ ;; $8 - 2\pi$ ;; Check the endpoints and where $f$ changes sign. $g(-4) = 0$, $g(0) = 6$, $g(4) = 6 - 2\pi \approx -0.28$, $g(6) = 8 - 2\pi \approx 1.72$. The smallest is $6 - 2\pi$. %% I(Piecewise((1.5*x,x<2),(6-1.5*x,x<4),(-sqrt(Max(0,4-(x-6)**2)),True)),0,8) ~ 6-2*pi
? M C Let $g(x) = \displaystyle\int_0^x \left(2\cos t - 0.5t\right)dt$. At what value of $x$ on $0 < x < 3$ does $g$ have a relative maximum? ;; $x \approx 1.252$ ;; $x \approx 1.507$ ;; $x \approx 1.571$ ;; $x \approx 2.000$ ;; Solve $g'(x) = 2\cos x - 0.5x = 0$ on the calculator: $x \approx 1.252$. $g'$ changes from positive to negative there. The value $1.507$ is $g(1.252)$. %% nsolve(2*cos(x)-.5*x,x,1) ~ 1.25235
? H C Let $g(x) = \displaystyle\int_0^x \sin(t^2)\,dt$. How many points of inflection does the graph of $g$ have on $0 < x < 3$? ;; $3$ ;; $2$ ;; $1$ ;; $4$ ;; $g'(x) = \sin(x^2)$ and $g''(x) = 2x\cos(x^2)$. $g''$ changes sign where $x^2 = \frac{\pi}{2}, \frac{3\pi}{2}, \frac{5\pi}{2}$, all less than $9$. So there are $3$. The number $2$ counts the relative extrema. %% crossings(d(sin(x**2)),0,3) ~ 3
? L N The function $f$ is continuous, positive and decreasing for all $x$. Let $g(x) = \displaystyle\int_1^x f(t)\,dt$. Which describes the graph of $g$? ;; Increasing and concave down ;; Increasing and concave up ;; Decreasing and concave down ;; Decreasing and concave up ;; $g' = f > 0$, so $g$ is increasing. $g' = f$ is decreasing, so $g$ is concave down.
? M N The graph of $f$ is shown.[[ftc f]]Let $g(x) = \displaystyle\int_0^x f(t)\,dt$. Which is a correct reason that $g$ has a point of inflection at $x = 6$? ;; $f$ changes from decreasing to increasing at $x = 6$ ;; $f(6) < 0$ ;; $f$ changes from positive to negative at $x = 6$ ;; $g$ has a relative minimum at $x = 6$ ;; $g$ changes concavity where $g' = f$ changes from decreasing to increasing (or the opposite).
? H N The graph of $f$ is shown.[[ftc f]]Let $h(x) = \displaystyle\int_0^x f(t)\,dt - 2x$. At which value of $x$ in $(0, 8)$ does $h$ have a relative maximum? ;; $x = 4$ ;; $x = 1$ ;; $x = 5$ ;; $x = 3$ ;; $h'(x) = f(x) - 2$. In $(0, 8)$, $f(x) = 2$ at $x = 1$ and $x = 4$. At $x = 4$, $f - 2$ changes from positive to negative, so this is the maximum. At $x = 1$ there is a relative minimum. %% 10-2*4 ~ 2 ; 1+1 ~ 2
! N An accumulation function with a semicircle
![Graph of f](/course-img/ap-calc/u6-semi.svg)

The graph of $f$ on $[-4, 6]$ is made of three line segments and a semicircle, as shown. Let $g(x) = \displaystyle\int_0^x f(t)\,dt$.

**Part A** Find $g(4)$ and $g(-4)$.

**Part B** Find all values of $x$ in $(-4, 6)$ where $g$ has a relative maximum or a relative minimum. Give a reason.

**Part C** On what open intervals is the graph of $g$ concave up? Give a reason.
- A: g(4) = -2π
- A: g(-4) = -6
- B: Relative maximum at x = 0 and relative minimum at x = 4, with a reason from the sign changes of f
- C: (-4, -2) and (2, 6), because g' = f is increasing there
>
**A** $g(4)$ is minus the area of a semicircle with radius $2$: $g(4) = -\dfrac{1}{2}\pi(2)^2 = -2\pi$.

$g(-4) = \displaystyle\int_0^{-4} f(t)\,dt = -\int_{-4}^0 f(t)\,dt = -\dfrac{1}{2}(4)(3) = -6$.

**B** $g' = f$. At $x = 0$, $f$ changes from positive to negative, so $g$ has a relative maximum. At $x = 4$, $f$ changes from negative to positive, so $g$ has a relative minimum.

**C** $(-4, -2)$ and $(2, 6)$, because $g' = f$ is increasing on these intervals.
%% I(-sqrt(4-(x-2)**2),0,4) ~ -2*pi ; -I(Piecewise((1.5*x,x<2),(6-1.5*x,True)),0,4) ~ -6
# 6.6 Applying Properties of Definite Integrals | more
? L N $\displaystyle\int_2^9 f(x)\,dx = 6$ and $\displaystyle\int_9^{12} f(x)\,dx = -4$. What is $\displaystyle\int_2^{12} f(x)\,dx$? ;; $2$ ;; $10$ ;; $-24$ ;; $-2$ ;; The intervals join at $9$, so add: $6 + (-4) = 2$. %% 6+(-4) ~ 2
? M N The graph of $f$ is made of line segments and a semicircle.[[semi f]]What is $\displaystyle\int_{-4}^{6} f(x)\,dx$? ;; $8 - 2\pi$ ;; $8 + 2\pi$ ;; $6 - 2\pi$ ;; $8 - 4\pi$ ;; Triangle: $\frac{1}{2}(4)(3) = 6$. Semicircle below the axis: $-\frac{1}{2}\pi(2)^2 = -2\pi$. Triangle: $\frac{1}{2}(2)(2) = 2$. The total is $8 - 2\pi$. %% I(Piecewise((1.5*x,x<2),(6-1.5*x,x<4),(-sqrt(Max(0,4-(x-6)**2)),x<8),(x-8,True)),0,10) ~ 8-2*pi
? M N $\displaystyle\int_0^5 |2x - 4|\,dx =$ ;; $13$ ;; $5$ ;; $9$ ;; $4$ ;; The corner is at $x = 2$. Two triangles: $\frac{1}{2}(2)(4) + \frac{1}{2}(3)(6) = 4 + 9 = 13$. Without the absolute value you get $5$. %% I(Abs(2*x-4),0,5) ~ 13
? L N If $\displaystyle\int_7^1 f(x)\,dx = 5$, then $\displaystyle\int_1^7 3f(x)\,dx =$ ;; $-15$ ;; $15$ ;; $-5$ ;; $8$ ;; Reversing the limits changes the sign, and the constant $3$ comes out: $3(-5) = -15$. %% 3*(-5) ~ -15
? M N Let $f(x) = \begin{cases} 4 - x, & x < 2 \\ 1, & x \ge 2 \end{cases}$. What is $\displaystyle\int_0^5 f(x)\,dx$? ;; $9$ ;; $7.5$ ;; $5$ ;; The integral does not exist, because $f$ is not continuous at $x = 2$ ;; Split at $x = 2$: $\displaystyle\int_0^2 (4 - x)\,dx + \int_2^5 1\,dx = 6 + 3 = 9$. A jump at one point does not stop us from finding the area. %% I(Piecewise((4-x,x<2),(1,True)),0,5) ~ 9
? H N On $[-3, 3]$, $f$ is odd and $g$ is even. $\displaystyle\int_0^3 f(x)\,dx = 4$ and $\displaystyle\int_0^3 g(x)\,dx = 5$. What is $\displaystyle\int_{-3}^{3}\left[f(x) + 2g(x)\right]dx$? ;; $20$ ;; $28$ ;; $18$ ;; $14$ ;; $f$ is odd, so its integral on $[-3, 3]$ is $0$. $g$ is even, so its integral is $2(5) = 10$. The total is $0 + 2(10) = 20$. %% I(8*x/9,-3,3)+2*I(5*x**2/9,-3,3) ~ 20
? M N A continuous function $f$ satisfies $2 \le f(x) \le 5$ for $1 \le x \le 7$. Which must be true about $K = \displaystyle\int_1^7 f(x)\,dx$? ;; $12 \le K \le 30$ ;; $2 \le K \le 5$ ;; $14 \le K \le 35$ ;; $6 \le K \le 11$ ;; The interval has length $6$. The area is at least $2 \cdot 6 = 12$ and at most $5 \cdot 6 = 30$. %% I(2+0*x,1,7) ~ 12 ; I(5+0*x,1,7) ~ 30
? H N The graph of $f$ is made of line segments and a semicircle.[[semi f]]What is $\displaystyle\int_{-4}^{6}\left[2f(x) + 1\right]dx$? ;; $26 - 4\pi$ ;; $17 - 4\pi$ ;; $16 - 4\pi$ ;; $26 + 4\pi$ ;; $\displaystyle\int_{-4}^{6} f(x)\,dx = 6 - 2\pi + 2 = 8 - 2\pi$. Then $2(8 - 2\pi) + 1 \cdot 10 = 26 - 4\pi$. The integral of $1$ is the length of the interval, $10$. %% 2*I(Piecewise((1.5*x,x<2),(6-1.5*x,x<4),(-sqrt(Max(0,4-(x-6)**2)),x<8),(x-8,True)),0,10)+10 ~ 26-4*pi
? M C $\displaystyle\int_0^3 \left|\cos(x^2)\right|dx \approx$ ;; $2.054$ ;; $0.703$ ;; $0.911$ ;; $3.000$ ;; Type the absolute value into the calculator integral: $2.054$. Without the absolute value, negative parts cancel positive parts and you get $0.703$. %% I(Abs(cos(x**2)),0,3) ~ 2.0536
? H C A continuous function $f$ has $f(x) = \sqrt{x^3 + 1}$ for $0 \le x \le 2$, and $\displaystyle\int_0^6 f(x)\,dx = 12.4$. What is $\displaystyle\int_2^6 f(x)\,dx$? ;; $9.159$ ;; $15.641$ ;; $9.400$ ;; $3.241$ ;; $\displaystyle\int_2^6 f = \int_0^6 f - \int_0^2 f \approx 12.4 - 3.241 = 9.159$. %% 12.4-I(sqrt(x**3+1),0,2) ~ 9.1587
! N Using integral properties
The function $f$ is continuous for all real numbers, with $\displaystyle\int_{-2}^{3} f(x)\,dx = 7$ and $\displaystyle\int_3^8 f(x)\,dx = -4$.

**Part A** Find $\displaystyle\int_{-2}^{8} f(x)\,dx$ and $\displaystyle\int_8^3 2f(x)\,dx$.

**Part B** Find $\displaystyle\int_{-2}^{3}\left[2f(x) - x\right]dx$.

**Part C** Suppose $f$ is also an even function. Find $\displaystyle\int_{-3}^{2} f(x)\,dx$. Give a reason.
- A: 3
- A: 8
- B: 14 - 5/2 = 23/2
- C: 7, because the graph of an even function is symmetric about the y-axis
>
**A** $\displaystyle\int_{-2}^{8} f(x)\,dx = 7 + (-4) = 3$. $\;\displaystyle\int_8^3 2f(x)\,dx = -2(-4) = 8$.

**B** $2(7) - \left[\dfrac{x^2}{2}\right]_{-2}^{3} = 14 - \left(\dfrac{9}{2} - \dfrac{4}{2}\right) = 14 - \dfrac{5}{2} = \dfrac{23}{2}$.

**C** $7$. The graph of an even function is symmetric about the $y$-axis, so the area on $[-3, 2]$ is a mirror image of the area on $[-2, 3]$.
%% 2*7-I(x,-2,3) ~ 23/2
# 6.7 The Fundamental Theorem of Calculus and Definite Integrals | more
? L N $\displaystyle\int_1^3 (3x^2 - 2)\,dx =$ ;; $22$ ;; $24$ ;; $26$ ;; $30$ ;; $\left[x^3 - 2x\right]_1^3 = (27 - 6) - (1 - 2) = 21 + 1 = 22$. %% I(3*x**2-2,1,3) ~ 22
? M N The graph of $f'$ is shown. The numbers are the areas of the shaded regions.[[areas f']]If $f(8) = 10$, what is $f(2)$? ;; $14$ ;; $6$ ;; $18$ ;; $2$ ;; $f(8) - f(2) = \displaystyle\int_2^8 f'(x)\,dx = -6 + 2 = -4$. So $f(2) = 10 + 4 = 14$. %% 10-(-6+2) ~ 14
? H N The graph of $f'$ is shown. The numbers are the areas of the shaded regions.[[areas f']]If $f(0) = 5$, what is the absolute minimum value of $f$ on $[0, 8]$? ;; $3$ ;; $5$ ;; $-6$ ;; $1$ ;; $f(2) = 5 + 4 = 9$, $f(6) = 9 - 6 = 3$, $f(8) = 3 + 2 = 5$. Compare these with $f(0) = 5$. The smallest is $f(6) = 3$. %% 5+4-6 ~ 3
? M N $\displaystyle\int_1^4 \dfrac{x + 2}{\sqrt{x}}\,dx =$ ;; $\dfrac{26}{3}$ ;; $\dfrac{40}{3}$ ;; $\dfrac{14}{3}$ ;; $18$ ;; $\displaystyle\int_1^4 \left(x^{1/2} + 2x^{-1/2}\right)dx = \left[\frac{2}{3}x^{3/2} + 4x^{1/2}\right]_1^4 = \frac{40}{3} - \frac{14}{3} = \frac{26}{3}$. %% I((x+2)/sqrt(x),1,4) ~ 26/3
? L N $\displaystyle\int_0^{\pi/3} \sec^2 x\,dx =$ ;; $\sqrt{3}$ ;; $\dfrac{\sqrt{3}}{3}$ ;; $2$ ;; $3$ ;; $\left[\tan x\right]_0^{\pi/3} = \tan\frac{\pi}{3} - \tan 0 = \sqrt{3}$. %% I(sec(x)**2,0,pi/3) ~ sqrt(3)
? M N A student writes $\displaystyle\int_{-1}^{2}\dfrac{1}{x^2}\,dx = \left[-\dfrac{1}{x}\right]_{-1}^{2} = -\dfrac{1}{2} - 1 = -\dfrac{3}{2}$. What is wrong with this work? ;; $\dfrac{1}{x^2}$ is not continuous on $[-1, 2]$, so the Fundamental Theorem cannot be used here ;; The antiderivative should be $\ln(x^2)$ ;; The answer should be $+\dfrac{3}{2}$, because area is positive ;; The limits were put in the wrong order ;; $\frac{1}{x^2}$ is not defined at $x = 0$, which is inside the interval. A negative answer for a positive function is a warning sign.
? M C $f'(x) = \ln(x^2 + 1)$ and $f(5) = 2$. What is $f(1)$? ;; $-6.773$ ;; $10.773$ ;; $8.773$ ;; $4.565$ ;; $f(5) - f(1) = \displaystyle\int_1^5 \ln(x^2 + 1)\,dx \approx 8.773$, so $f(1) \approx 2 - 8.773 = -6.773$. Adding gives $10.773$, which would go the wrong way. %% 2-I(log(x**2+1),1,5) ~ -6.7733
? H C A tank holds $30$ gallons at $t = 0$. The amount of water changes at the rate $W'(t) = 4\cos\left(\dfrac{t}{3}\right) - 1$ gallons per minute for $0 \le t \le 8$. What is the greatest amount of water in the tank during this time? ;; $37.665$ gallons ;; $33.954$ gallons ;; $7.665$ gallons ;; $27.488$ gallons ;; $W'(t) = 0$ at $t \approx 3.954$, where $W'$ changes from positive to negative. The greatest amount is $30 + \displaystyle\int_0^{3.954} W'(t)\,dt \approx 37.665$. %% 30+I(4*cos(x/3)-1,0,3*acos(.25)) ~ 37.665
? M N Values of the differentiable function $f$ are shown. $f'$ is continuous.¶¶| $x$ | $1$ | $3$ | $6$ |¶|---|---|---|---|¶| $f(x)$ | $2$ | $-1$ | $8$ |¶¶What is $\displaystyle\int_1^6 \left[f'(x) + 4x\right]dx$? ;; $76$ ;; $70$ ;; $82$ ;; $26$ ;; $\left[f(x) + 2x^2\right]_1^6 = (8 + 72) - (2 + 2) = 76$. %% 8-2+I(4*x,1,6) ~ 76
? H N Let $A(k) = \displaystyle\int_k^{2k}\dfrac{1}{x}\,dx$ for $k > 0$. Which statement is true? ;; $A(k) = \ln 2$ for every $k > 0$ ;; $A(k)$ increases as $k$ increases ;; $A(k)$ decreases as $k$ increases ;; $A(k) = \ln k$ for every $k > 0$ ;; $\ln(2k) - \ln k = \ln\dfrac{2k}{k} = \ln 2$. The $k$ cancels, so the area is always the same. %% integrate(1/x,(x,k,2*k)) ~ log(2)
! C Grain in a bin
Grain is poured into a bin at the rate $G(t) = 9 + 4\sin\left(\dfrac{t^2}{10}\right)$ tons per hour for $0 \le t \le 5$. During the same time, grain is taken out at a constant rate of $7$ tons per hour. The bin holds $15$ tons at $t = 0$.

**Part A** How many tons of grain are poured into the bin from $t = 0$ to $t = 5$?

**Part B** How many tons of grain are in the bin at $t = 5$?

**Part C** Is the amount of grain in the bin increasing or decreasing at $t = 5$? Give a reason.
- A: Correct integral of G from 0 to 5
- A: 55.555 tons (or 55.554)
- B: 35.555 tons (or 35.554), using 15 + 55.555 - 35
- C: Increasing, because G(5) = 11.394 is greater than 7
>
**A** $\displaystyle\int_0^5 G(t)\,dt \approx 55.555$ tons.

**B** $15 + 55.555 - 7(5) \approx 35.555$ tons.

**C** $G(5) = 9 + 4\sin(2.5) \approx 11.394$. Since $11.394 > 7$, grain enters faster than it leaves, so the amount is increasing.
%% I(9+4*sin(x**2/10),0,5) ~ 55.555 ; 15+I(9+4*sin(x**2/10)-7,0,5) ~ 35.555 ; 9+4*sin(2.5) ~ 11.394
# 6.8 Finding Antiderivatives and Indefinite Integrals: Basic Rules and Notation | more
? L N $\displaystyle\int \left(4x^3 + 6\sqrt{x}\right)dx =$ ;; $x^4 + 4x^{3/2} + C$ ;; $x^4 + 9x^{3/2} + C$ ;; $x^4 + 6x^{3/2} + C$ ;; $12x^2 + \dfrac{3}{\sqrt{x}} + C$ ;; $\displaystyle\int 6x^{1/2}\,dx = 6 \cdot \frac{x^{3/2}}{3/2} = 6 \cdot \frac{2}{3}x^{3/2} = 4x^{3/2}$. %% d(x**4+4*x**R(3,2)) ~ 4*x**3+6*sqrt(x)
? L N $\displaystyle\int \left(\dfrac{3}{1 + x^2} + 2\cos x\right)dx =$ ;; $3\arctan x + 2\sin x + C$ ;; $3\arctan x - 2\sin x + C$ ;; $3\ln(1 + x^2) + 2\sin x + C$ ;; $3\arcsin x + 2\sin x + C$ ;; $\frac{1}{1 + x^2}$ is the derivative of $\arctan x$, and $\cos x$ is the derivative of $\sin x$. %% d(3*atan(x)+2*sin(x)) ~ 3/(1+x**2)+2*cos(x)
? M N The three curves are graphs of antiderivatives of the same function $f$. They are parabolas.[[family three antiderivatives of f]]Which statement must be true? ;; At $x = 2$ the three curves have the same slope, $f(2)$ ;; At $x = 2$ curve $A$ has the greatest slope ;; The three curves meet at one point if we draw more of the graph ;; Curve $A$ is the derivative of curve $B$ ;; Antiderivatives of the same function differ only by a constant. The curves are shifted up or down, so their slopes are equal at each $x$, and they never meet.
? M N $\displaystyle\int (x^2 + 1)^2\,dx =$ ;; $\dfrac{x^5}{5} + \dfrac{2x^3}{3} + x + C$ ;; $\dfrac{(x^2 + 1)^3}{3} + C$ ;; $\dfrac{(x^2 + 1)^3}{6x} + C$ ;; $\dfrac{x^5}{5} + x + C$ ;; Multiply out first: $(x^2 + 1)^2 = x^4 + 2x^2 + 1$. Then integrate each term. %% d(x**5/5+2*x**3/3+x) ~ (x**2+1)**2
? M N $\displaystyle\int \tan^2 x\,dx =$ ;; $\tan x - x + C$ ;; $\dfrac{\tan^3 x}{3} + C$ ;; $\tan x + x + C$ ;; $2\tan x\sec^2 x + C$ ;; Use $\tan^2 x = \sec^2 x - 1$, then integrate each term. %% d(tan(x)-x) ~ tan(x)**2
? M N A particle moves on a line with acceleration $a(t) = 6t - 2$. Its velocity at $t = 1$ is $4$. What is its velocity at $t = 3$? ;; $24$ ;; $21$ ;; $25$ ;; $16$ ;; $v(t) = 3t^2 - 2t + C$. $v(1) = 1 + C = 4$, so $C = 3$. Then $v(3) = 27 - 6 + 3 = 24$. Taking $C = 4$ gives $25$. %% 4+I(6*x-2,1,3) ~ 24
? M C $f'(x) = e^x - 3x^2$ and $f(0) = 2$. What is $f(2)$? ;; $0.389$ ;; $1.389$ ;; $-0.611$ ;; $-4.611$ ;; $f(x) = e^x - x^3 + C$. $f(0) = 1 + C = 2$, so $C = 1$. Then $f(2) = e^2 - 8 + 1 \approx 0.389$. Remember that $e^0 = 1$, so $C$ is not $2$. %% 2+I(exp(x)-3*x**2,0,2) ~ .3891
? H C $f'(x) = 2^x$ and $f(0) = 1$. For what value of $x$ is $f(x) = 6$? ;; $2.159$ ;; $2.585$ ;; $2.056$ ;; $2.322$ ;; $f(x) = \dfrac{2^x}{\ln 2} + 1 - \dfrac{1}{\ln 2}$. Solve $f(x) = 6$: $2^x = 5\ln 2 + 1$, so $x \approx 2.159$. %% 1+I(2**x,0,2.159) ~ 6
? H N Which function is **not** an antiderivative of $2\sin x\cos x$? ;; $\cos^2 x$ ;; $\sin^2 x$ ;; $-\cos^2 x$ ;; $-\dfrac{1}{2}\cos(2x)$ ;; The derivative of $\cos^2 x$ is $-2\sin x\cos x$, which has the wrong sign. The other three all have derivative $2\sin x\cos x$. They differ by constants. %% d(sin(x)**2) ~ 2*sin(x)*cos(x) ; d(-cos(x)**2) ~ 2*sin(x)*cos(x) ; d(-cos(2*x)/2) ~ 2*sin(x)*cos(x) ; d(cos(x)**2) ~ -2*sin(x)*cos(x)
? H N The function $f$ is continuous for all $x$. $f'(x) = 3x^2$ for $x < 1$, $f'(x) = 2x + 1$ for $x > 1$, and $f(0) = 4$. What is $f(3)$? ;; $15$ ;; $16$ ;; $14$ ;; $31$ ;; For $x \le 1$, $f(x) = x^3 + 4$, so $f(1) = 5$. For $x \ge 1$, $f(x) = x^2 + x + C$ with $2 + C = 5$, so $C = 3$. Then $f(3) = 12 + 3 = 15$. Using $C = 4$ for both parts gives $16$. %% 4+I(3*x**2,0,1)+I(2*x+1,1,3) ~ 15
! N Finding a function from its derivative
For $x > 0$, $f'(x) = 3x^2 - \dfrac{4}{x^2}$ and $f(1) = 6$.

**Part A** Find $\displaystyle\int \left(3x^2 - \dfrac{4}{x^2}\right)dx$.

**Part B** Find $f(x)$.

**Part C** Another function $g$ has $g'(x) = f'(x)$ for all $x > 0$ and $g(1) = 10$. Write $g(x)$ in terms of $f(x)$. Explain.
- A: x³ term correct
- A: + 4/x and the constant C
- B: f(x) = x³ + 4/x + 1
- C: g(x) = f(x) + 4, because functions with the same derivative on an interval differ by a constant
>
**A** $\displaystyle\int \left(3x^2 - 4x^{-2}\right)dx = x^3 + 4x^{-1} + C = x^3 + \dfrac{4}{x} + C$.

**B** $f(1) = 1 + 4 + C = 6$, so $C = 1$ and $f(x) = x^3 + \dfrac{4}{x} + 1$.

**C** Functions with the same derivative on an interval differ by a constant. $g(1) - f(1) = 10 - 6 = 4$, so $g(x) = f(x) + 4$.
%% d(x**3+4/x+1) ~ 3*x**2-4/x**2 ; 1+4+1 ~ 6
# 6.9 Integrating Using Substitution | more
? L N $\displaystyle\int \cos(5x)\,dx =$ ;; $\dfrac{\sin(5x)}{5} + C$ ;; $5\sin(5x) + C$ ;; $-\dfrac{\sin(5x)}{5} + C$ ;; $\sin(5x) + C$ ;; $u = 5x$ and $dx = \frac{du}{5}$. Check: the derivative of $\frac{\sin 5x}{5}$ is $\cos 5x$. %% d(sin(5*x)/5) ~ cos(5*x)
? M N $\displaystyle\int \dfrac{x^2}{x^3 + 4}\,dx =$ ;; $\dfrac{1}{3}\ln\left|x^3 + 4\right| + C$ ;; $\ln\left|x^3 + 4\right| + C$ ;; $3\ln\left|x^3 + 4\right| + C$ ;; $\dfrac{x^3}{3}\ln\left|x^3 + 4\right| + C$ ;; $u = x^3 + 4$ and $du = 3x^2\,dx$, so $x^2\,dx = \frac{1}{3}du$. %% d(log(x**3+4)/3) ~ x**2/(x**3+4)
? L N Which substitution is best for $\displaystyle\int x^3\sqrt{x^4 + 9}\,dx$? ;; $u = x^4 + 9$ ;; $u = x^3$ ;; $u = x$ ;; $u = x^3\sqrt{x^4 + 9}$ ;; $u$ is the inside function. Its derivative is $4x^3$, and $x^3$ is already in the integral.
? M N $\displaystyle\int_0^2 xe^{x^2}\,dx =$ ;; $\dfrac{e^4 - 1}{2}$ ;; $e^4 - 1$ ;; $\dfrac{e^4}{2}$ ;; $\dfrac{e^2 - 1}{2}$ ;; $u = x^2$, and the limits become $0$ and $4$: $\dfrac{1}{2}\displaystyle\int_0^4 e^u\,du = \frac{1}{2}(e^4 - 1)$. %% I(x*exp(x**2),0,2) ~ (exp(4)-1)/2
? M N The graph of $f$ is shown.[[ftc f]]What is $\displaystyle\int_0^4 f(2x)\,dx$? ;; $\dfrac{21}{4}$ ;; $\dfrac{21}{2}$ ;; $21$ ;; $\dfrac{23}{4}$ ;; $u = 2x$ gives $\dfrac{1}{2}\displaystyle\int_0^8 f(u)\,du$. From the graph this integral is $7.5 + 4 - 2 + 1 = 10.5$, and half of it is $\frac{21}{4}$. %% I(Piecewise((1+2*x,2*x<3),(10-4*x,2*x<6),(4*x-14,True)),0,4) ~ 21/4
? H N $\displaystyle\int_0^3 x\sqrt{x + 1}\,dx =$ ;; $\dfrac{116}{15}$ ;; $\dfrac{62}{5}$ ;; $\dfrac{14}{3}$ ;; $\dfrac{256}{15}$ ;; Let $u = x + 1$, so $x = u - 1$: $\displaystyle\int_1^4 (u - 1)\sqrt{u}\,du = \left[\frac{2}{5}u^{5/2} - \frac{2}{3}u^{3/2}\right]_1^4 = \frac{62}{5} - \frac{14}{3} = \frac{116}{15}$. %% I(x*sqrt(x+1),0,3) ~ 116/15
? M N To find $\displaystyle\int_0^1 2x(x^2 + 1)^3\,dx$, a student lets $u = x^2 + 1$ and writes $\displaystyle\int_0^1 u^3\,du = \dfrac{1}{4}$. What is wrong with this work? ;; The limits must change to $1$ and $2$, which gives $\dfrac{15}{4}$ ;; A factor $\dfrac{1}{2}$ is missing, which gives $\dfrac{1}{8}$ ;; A factor $2$ is missing, which gives $\dfrac{1}{2}$ ;; Nothing is wrong ;; When $x = 0$, $u = 1$. When $x = 1$, $u = 2$. $\displaystyle\int_1^2 u^3\,du = \frac{16 - 1}{4} = \frac{15}{4}$. %% I(2*x*(x**2+1)**3,0,1) ~ 15/4
? H N $\displaystyle\int_e^{e^2}\dfrac{dx}{x(\ln x)^2} =$ ;; $\dfrac{1}{2}$ ;; $1$ ;; $\ln 2$ ;; $-\dfrac{1}{2}$ ;; $u = \ln x$, and the limits become $1$ and $2$: $\displaystyle\int_1^2 u^{-2}\,du = \left[-\frac{1}{u}\right]_1^2 = -\frac{1}{2} + 1 = \frac{1}{2}$. %% I(1/(x*log(x)**2),E,exp(2)) ~ 1/2
? M C For what value of $k > 0$ is $\displaystyle\int_0^k \dfrac{x}{x^2 + 1}\,dx = 1$? ;; $2.528$ ;; $1.311$ ;; $2.718$ ;; $6.389$ ;; $\frac{1}{2}\ln(k^2 + 1) = 1$, so $k^2 + 1 = e^2$ and $k = \sqrt{e^2 - 1} \approx 2.528$. Without the factor $\frac{1}{2}$ you get $1.311$. %% I(x/(x**2+1),0,2.5277) ~ 1
? H C Rain falls at the rate $R(t) = te^{-t^2/8}$ inches per hour, starting at $t = 0$. At what time $T$ have $3$ inches of rain fallen? ;; $T \approx 3.330$ hours ;; $T \approx 2.355$ hours ;; $T \approx 1.517$ hours ;; $T \approx 11.090$ hours ;; $u = -\frac{t^2}{8}$ gives $\displaystyle\int_0^T R(t)\,dt = 4\left(1 - e^{-T^2/8}\right)$. Set this equal to $3$: $e^{-T^2/8} = \frac{1}{4}$, so $T = \sqrt{8\ln 4} \approx 3.330$. %% I(x*exp(-x**2/8),0,3.3302) ~ 3
! N Substitution three ways
Show the work that leads to your answer in every part.

**Part A** Find $\displaystyle\int \dfrac{x}{\sqrt{x^2 + 9}}\,dx$. Show the substitution.

**Part B** Evaluate $\displaystyle\int_0^4 \dfrac{x}{\sqrt{x^2 + 9}}\,dx$.

**Part C** The function $f$ is continuous and $\displaystyle\int_0^{12} f(x)\,dx = 18$. Find $\displaystyle\int_0^4 f(3x)\,dx$. Show your work.
- A: Uses u = x² + 9 and x dx = du/2
- A: √(x² + 9) + C
- B: 2
- C: 6, with u = 3x and new limits 0 and 12
>
**A** Let $u = x^2 + 9$, so $du = 2x\,dx$ and $x\,dx = \dfrac{1}{2}du$.
$$\dfrac{1}{2}\int u^{-1/2}\,du = u^{1/2} + C = \sqrt{x^2 + 9} + C$$

**B** $\left[\sqrt{x^2 + 9}\right]_0^4 = 5 - 3 = 2$.

**C** Let $u = 3x$, so $dx = \dfrac{1}{3}du$. When $x = 0$, $u = 0$. When $x = 4$, $u = 12$. $\;\dfrac{1}{3}\displaystyle\int_0^{12} f(u)\,du = \dfrac{1}{3}(18) = 6$.
%% I(x/sqrt(x**2+9),0,4) ~ 2 ; d(sqrt(x**2+9)) ~ x/sqrt(x**2+9)
# 6.10 Integrating Functions Using Long Division and Completing the Square | more
? L N $\displaystyle\int \dfrac{x + 5}{x + 2}\,dx =$ ;; $x + 3\ln|x + 2| + C$ ;; $x + 5\ln|x + 2| + C$ ;; $x + 7\ln|x + 2| + C$ ;; $\dfrac{5x}{2} + C$ ;; $\dfrac{x + 5}{x + 2} = \dfrac{(x + 2) + 3}{x + 2} = 1 + \dfrac{3}{x + 2}$. %% d(x+3*log(x+2)) ~ (x+5)/(x+2)
? L N Which shows $x^2 - 8x + 20$ after completing the square? ;; $(x - 4)^2 + 4$ ;; $(x - 4)^2 + 20$ ;; $(x - 8)^2 + 4$ ;; $(x + 4)^2 + 4$ ;; Half of $-8$ is $-4$, and $(x - 4)^2 = x^2 - 8x + 16$. Then $20 - 16 = 4$ is left. %% (x-4)**2+4 ~ x**2-8*x+20
? M N $\displaystyle\int \dfrac{dx}{x^2 + 6x + 13} =$ ;; $\dfrac{1}{2}\arctan\dfrac{x + 3}{2} + C$ ;; $\arctan\dfrac{x + 3}{2} + C$ ;; $\dfrac{1}{4}\arctan\dfrac{x + 3}{4} + C$ ;; $\ln\left|x^2 + 6x + 13\right| + C$ ;; $x^2 + 6x + 13 = (x + 3)^2 + 4$, so $a = 2$, not $4$. The rule gives $\frac{1}{a}\arctan\frac{u}{a}$. %% d(atan((x+3)/2)/2) ~ 1/(x**2+6*x+13)
? M N $\displaystyle\int_0^1 \dfrac{x^2 + 2}{x + 1}\,dx =$ ;; $3\ln 2 - \dfrac{1}{2}$ ;; $3\ln 2 + \dfrac{1}{2}$ ;; $\ln 2 - \dfrac{1}{2}$ ;; $2\ln 2 + \dfrac{1}{2}$ ;; Long division gives $x - 1 + \dfrac{3}{x + 1}$. $\left[\frac{x^2}{2} - x + 3\ln|x + 1|\right]_0^1 = -\frac{1}{2} + 3\ln 2$. %% I((x**2+2)/(x+1),0,1) ~ 3*log(2)-.5
? M N $\displaystyle\int \dfrac{dx}{\sqrt{5 + 4x - x^2}} =$ ;; $\arcsin\dfrac{x - 2}{3} + C$ ;; $\arcsin\dfrac{x + 2}{3} + C$ ;; $\arcsin\dfrac{x - 2}{9} + C$ ;; $\dfrac{1}{3}\arctan\dfrac{x - 2}{3} + C$ ;; $5 + 4x - x^2 = 9 - (x^2 - 4x + 4) = 9 - (x - 2)^2$, so $a = 3$ and $u = x - 2$. %% d(asin((x-2)/3)) ~ 1/sqrt(5+4*x-x**2)
? M N A student writes $\displaystyle\int \dfrac{x^3}{x^2 + 1}\,dx = \int \left(\dfrac{x^3}{x^2} + \dfrac{x^3}{1}\right)dx$. What is wrong with this work? ;; A sum in the **denominator** cannot be split this way. Use long division instead ;; The two fractions should be multiplied, not added ;; $\dfrac{x^3}{x^2}$ should be simplified first ;; Nothing is wrong ;; Only a sum in the numerator can be split. Division gives $\dfrac{x^3}{x^2 + 1} = x - \dfrac{x}{x^2 + 1}$. %% x-x/(x**2+1) ~ x**3/(x**2+1)
? H N $\displaystyle\int \dfrac{2x + 9}{x^2 + 6x + 10}\,dx =$ ;; $\ln(x^2 + 6x + 10) + 3\arctan(x + 3) + C$ ;; $\ln(x^2 + 6x + 10) + 9\arctan(x + 3) + C$ ;; $\ln(x^2 + 6x + 10) + C$ ;; $9\arctan(x + 3) + C$ ;; Write $2x + 9 = (2x + 6) + 3$. The first part is the derivative of the bottom. The second part is $\dfrac{3}{(x + 3)^2 + 1}$. %% d(log(x**2+6*x+10)+3*atan(x+3)) ~ (2*x+9)/(x**2+6*x+10)
? H N $\displaystyle\int_3^6 \dfrac{dx}{x^2 - 6x + 18} =$ ;; $\dfrac{\pi}{12}$ ;; $\dfrac{\pi}{4}$ ;; $\dfrac{\pi}{36}$ ;; $\dfrac{\pi}{6}$ ;; $x^2 - 6x + 18 = (x - 3)^2 + 9$. $\left[\frac{1}{3}\arctan\frac{x - 3}{3}\right]_3^6 = \frac{1}{3}(\arctan 1 - \arctan 0) = \frac{\pi}{12}$. %% I(1/(x**2-6*x+18),3,6) ~ pi/12
? M C $\displaystyle\int_0^3 \dfrac{x^3 + 1}{x + 2}\,dx \approx$ ;; $5.586$ ;; $18.414$ ;; $12.000$ ;; $0.734$ ;; Long division gives $x^2 - 2x + 4 - \dfrac{7}{x + 2}$. The integral is $12 - 7\ln 5 + 7\ln 2 \approx 5.586$. You can check it with the calculator's integral key. %% I((x**3+1)/(x+2),0,3) ~ 5.586
? H C For what value of $k > 0$ is $\displaystyle\int_0^k \dfrac{6}{x^2 + 2x + 5}\,dx = 1$? ;; $1.047$ ;; $0.693$ ;; $2.047$ ;; $0.459$ ;; $x^2 + 2x + 5 = (x + 1)^2 + 4$, so the integral is $3\arctan\frac{k + 1}{2} - 3\arctan\frac{1}{2}$. Set it equal to $1$ and solve on the calculator: $k \approx 1.047$. The lower limit does not give $0$ here. %% I(6/(x**2+2*x+5),0,1.04688) ~ 1
! N Rewrite, then integrate
Let $f(x) = \dfrac{x^2 - 4x + 9}{x^2 - 4x + 8}$.

**Part A** Show that $f(x) = 1 + \dfrac{1}{(x - 2)^2 + 4}$.

**Part B** Find $\displaystyle\int f(x)\,dx$.

**Part C** Evaluate $\displaystyle\int_2^4 f(x)\,dx$.
- A: Divides to get 1 + 1/(x² - 4x + 8)
- A: Completes the square: x² - 4x + 8 = (x - 2)² + 4
- B: x + (1/2) arctan((x - 2)/2) + C
- C: 2 + π/8
>
**A** The top is $(x^2 - 4x + 8) + 1$, so $f(x) = 1 + \dfrac{1}{x^2 - 4x + 8}$. Also $x^2 - 4x + 8 = (x^2 - 4x + 4) + 4 = (x - 2)^2 + 4$.

**B** With $u = x - 2$ and $a = 2$: $\displaystyle\int f(x)\,dx = x + \dfrac{1}{2}\arctan\dfrac{x - 2}{2} + C$.

**C** $\left(4 + \dfrac{1}{2}\arctan 1\right) - \left(2 + \dfrac{1}{2}\arctan 0\right) = 2 + \dfrac{\pi}{8}$.
%% 1+1/((x-2)**2+4) ~ (x**2-4*x+9)/(x**2-4*x+8) ; I((x**2-4*x+9)/(x**2-4*x+8),2,4) ~ 2+pi/8
# 6.11 Integrating Using Integration by Parts | more
? L N Which choice works best for $\displaystyle\int x\sin(4x)\,dx$? ;; $u = x$ and $dv = \sin(4x)\,dx$ ;; $u = \sin(4x)$ and $dv = x\,dx$ ;; $u = x\sin(4x)$ and $dv = dx$ ;; $u = 4x$ and $dv = \sin x\,dx$ ;; With $u = x$ we get $du = dx$, so the new integral has no $x$ in front. With $dv = x\,dx$ the power of $x$ goes up and the integral gets harder.
? M N $\displaystyle\int x\sec^2 x\,dx =$ ;; $x\tan x + \ln|\cos x| + C$ ;; $x\tan x - \ln|\cos x| + C$ ;; $\dfrac{x^2}{2}\tan x + C$ ;; $x\tan x - \sec^2 x + C$ ;; $u = x$, $v = \tan x$: $x\tan x - \displaystyle\int \tan x\,dx$, and $\displaystyle\int \tan x\,dx = -\ln|\cos x|$. %% d(x*tan(x)+log(cos(x))) ~ x*sec(x)**2
? M N $\displaystyle\int \arctan x\,dx =$ ;; $x\arctan x - \dfrac{1}{2}\ln(1 + x^2) + C$ ;; $x\arctan x + \dfrac{1}{2}\ln(1 + x^2) + C$ ;; $x\arctan x - \ln(1 + x^2) + C$ ;; $\dfrac{1}{1 + x^2} + C$ ;; $u = \arctan x$, $dv = dx$: $x\arctan x - \displaystyle\int \frac{x}{1 + x^2}\,dx$. The last integral is $\frac{1}{2}\ln(1 + x^2)$. %% d(x*atan(x)-log(1+x**2)/2) ~ atan(x)
? H N $\displaystyle\int e^x\cos x\,dx =$ ;; $\dfrac{e^x(\sin x + \cos x)}{2} + C$ ;; $e^x(\sin x + \cos x) + C$ ;; $\dfrac{e^x(\sin x - \cos x)}{2} + C$ ;; $e^x\sin x + C$ ;; Two rounds of parts give $I = e^x\sin x + e^x\cos x - I$. So $2I = e^x(\sin x + \cos x)$. Do not forget to divide by $2$. %% d(exp(x)*(sin(x)+cos(x))/2) ~ exp(x)*cos(x)
? M N $\displaystyle\int_0^{\pi} x\sin x\,dx =$ ;; $\pi$ ;; $-\pi$ ;; $2$ ;; $\pi - 2$ ;; $\left[-x\cos x + \sin x\right]_0^{\pi} = -\pi(-1) + 0 - 0 = \pi$. %% I(x*sin(x),0,pi) ~ pi
? L N $\displaystyle\int (x + 1)e^x\,dx =$ ;; $xe^x + C$ ;; $(x + 1)e^x + C$ ;; $(x + 2)e^x + C$ ;; $\left(\dfrac{x^2}{2} + x\right)e^x + C$ ;; $u = x + 1$, $dv = e^x\,dx$: $(x + 1)e^x - \displaystyle\int e^x\,dx = (x + 1)e^x - e^x = xe^x$. %% d(x*exp(x)) ~ (x+1)*exp(x)
? M N A student writes $\displaystyle\int x^2e^x\,dx = x^2e^x - \int xe^x\,dx$. What is wrong with this work? ;; $du$ is $2x\,dx$, so the last integral should be $\displaystyle\int 2xe^x\,dx$ ;; The minus sign should be a plus sign ;; $v$ should be $xe^x$ ;; Integration by parts cannot be used when $x$ is squared ;; $u = x^2$ gives $du = 2x\,dx$. The factor $2$ was lost. After this, use parts one more time. %% d(x**2*exp(x))-2*x*exp(x) ~ x**2*exp(x)
? M C The region $R$ is under the graph of $y = xe^{-x/2}$ from $x = 0$ to $x = 4$, as shown.[[xexp y]]What is the area of $R$? ;; $2.376$ ;; $5.624$ ;; $1.083$ ;; $4.000$ ;; $\displaystyle\int_0^4 xe^{-x/2}\,dx = \left[-2xe^{-x/2} - 4e^{-x/2}\right]_0^4 = 4 - 12e^{-2} \approx 2.376$. %% I(x*exp(-x/2),0,4) ~ 2.376
? H C For what value of $k > 1$ is $\displaystyle\int_1^k \ln x\,dx = 2$? ;; $3.591$ ;; $4.319$ ;; $2.346$ ;; $7.389$ ;; $\left[x\ln x - x\right]_1^k = k\ln k - k + 1$. Solve $k\ln k - k + 1 = 2$ on the calculator: $k \approx 3.591$. If you forget the lower limit you get $4.319$. %% I(log(x),1,3.59112) ~ 2
? H N $\displaystyle\int x^3e^{x^2}\,dx =$ ;; $\dfrac{1}{2}e^{x^2}(x^2 - 1) + C$ ;; $\dfrac{1}{2}e^{x^2}(x^2 + 1) + C$ ;; $\dfrac{1}{2}x^2e^{x^2} + C$ ;; $\dfrac{x^4}{4}e^{x^2} + C$ ;; Let $w = x^2$: $\dfrac{1}{2}\displaystyle\int we^w\,dw$. By parts this is $\frac{1}{2}(we^w - e^w)$. %% d(exp(x**2)*(x**2-1)/2) ~ x**3*exp(x**2)
! N Parts with a logarithm and with an unknown function
Show the work that leads to your answer in every part.

**Part A** Use integration by parts to find $\displaystyle\int x\ln x\,dx$. Show $u$, $dv$, $du$ and $v$.

**Part B** Evaluate $\displaystyle\int_1^2 x\ln x\,dx$.

**Part C** The function $g$ has a continuous derivative, with $g(1) = 5$, $g(2) = 6$ and $\displaystyle\int_1^2 g(x)\,dx = 3$. Find $\displaystyle\int_1^2 x\,g'(x)\,dx$.
- A: Correct u, dv, du and v, with the by-parts form
- A: (x²/2) ln x - x²/4 + C
- B: 2 ln 2 - 3/4
- C: [x g(x)] from 1 to 2, minus 3, equals 4
>
**A** $u = \ln x$, $dv = x\,dx$, $du = \dfrac{1}{x}\,dx$, $v = \dfrac{x^2}{2}$.
$$\int x\ln x\,dx = \dfrac{x^2}{2}\ln x - \int \dfrac{x}{2}\,dx = \dfrac{x^2}{2}\ln x - \dfrac{x^2}{4} + C$$

**B** $(2\ln 2 - 1) - \left(0 - \dfrac{1}{4}\right) = 2\ln 2 - \dfrac{3}{4}$.

**C** $\left[x\,g(x)\right]_1^2 - \displaystyle\int_1^2 g(x)\,dx = (2 \cdot 6 - 1 \cdot 5) - 3 = 4$.
%% I(x*log(x),1,2) ~ 2*log(2)-.75 ; d(x**2*log(x)/2-x**2/4) ~ x*log(x) ; 2*6-1*5-3 ~ 4
# 6.12 Using Linear Partial Fractions | more
? L N Which form is correct for the partial fractions of $\dfrac{5}{x(x - 3)}$? ;; $\dfrac{A}{x} + \dfrac{B}{x - 3}$ ;; $\dfrac{A}{x}\cdot\dfrac{B}{x - 3}$ ;; $\dfrac{A}{x^2} + \dfrac{B}{3x}$ ;; $\dfrac{A}{x} + \dfrac{B}{-3}$ ;; Each linear factor of the bottom gets its own fraction with a constant on top, and the fractions are added.
? M N $\displaystyle\int \dfrac{5x - 1}{(x - 2)(x + 1)}\,dx =$ ;; $3\ln|x - 2| + 2\ln|x + 1| + C$ ;; $2\ln|x - 2| + 3\ln|x + 1| + C$ ;; $3\ln|x - 2| - 2\ln|x + 1| + C$ ;; $5\ln\left|(x - 2)(x + 1)\right| + C$ ;; Put $x = 2$: $A = \frac{9}{3} = 3$. Put $x = -1$: $B = \frac{-6}{-3} = 2$. %% 3/(x-2)+2/(x+1) ~ (5*x-1)/((x-2)*(x+1))
? M N $\displaystyle\int_0^1 \dfrac{dx}{(x + 1)(x + 2)} =$ ;; $\ln\dfrac{4}{3}$ ;; $\ln\dfrac{3}{4}$ ;; $\ln\dfrac{2}{3}$ ;; $\ln 3$ ;; $\dfrac{1}{x + 1} - \dfrac{1}{x + 2}$ gives $\left[\ln\frac{x + 1}{x + 2}\right]_0^1 = \ln\frac{2}{3} - \ln\frac{1}{2} = \ln\frac{4}{3}$. %% I(1/((x+1)*(x+2)),0,1) ~ log(R(4,3))
? H N $\displaystyle\int \dfrac{x^2}{x^2 - 1}\,dx =$ ;; $x + \dfrac{1}{2}\ln\left|\dfrac{x - 1}{x + 1}\right| + C$ ;; $x + \ln\left|\dfrac{x - 1}{x + 1}\right| + C$ ;; $\dfrac{1}{2}\ln\left|\dfrac{x - 1}{x + 1}\right| + C$ ;; $x - \arctan x + C$ ;; The degrees are equal, so divide first: $1 + \dfrac{1}{x^2 - 1}$. Then $\dfrac{1}{(x - 1)(x + 1)} = \dfrac{1/2}{x - 1} - \dfrac{1/2}{x + 1}$. %% 1+R(1,2)/(x-1)-R(1,2)/(x+1) ~ x**2/(x**2-1)
? L N $\dfrac{6}{(x - 1)(x + 5)} = \dfrac{A}{x - 1} + \dfrac{B}{x + 5}$. What is $A$? ;; $1$ ;; $6$ ;; $-1$ ;; $\dfrac{3}{2}$ ;; Cover $(x - 1)$ and put $x = 1$ in the rest: $A = \dfrac{6}{1 + 5} = 1$. %% 1/(x-1)-1/(x+5) ~ 6/((x-1)*(x+5))
? M N A student writes $\displaystyle\int \dfrac{1}{x^2 - 9}\,dx = \ln\left|x^2 - 9\right| + C$. What is wrong with this work? ;; The derivative of $\ln|x^2 - 9|$ is $\dfrac{2x}{x^2 - 9}$, so partial fractions are needed ;; The answer should be $\dfrac{1}{3}\arctan\dfrac{x}{3} + C$ ;; Long division must be done first ;; The answer only needs a factor $\dfrac{1}{2}$ ;; The rule $\displaystyle\int \frac{g'(x)}{g(x)}\,dx = \ln|g(x)|$ needs $2x$ on top. Here factor: $(x - 3)(x + 3)$. The answer is $\dfrac{1}{6}\ln\left|\dfrac{x - 3}{x + 3}\right| + C$. %% R(1,6)/(x-3)-R(1,6)/(x+3) ~ 1/(x**2-9)
? H N For what value of $k$ with $0 < k < 1$ is $\displaystyle\int_0^k \dfrac{2}{1 - x^2}\,dx = \ln 3$? ;; $\dfrac{1}{2}$ ;; $\dfrac{1}{3}$ ;; $\dfrac{3}{4}$ ;; $\dfrac{2}{3}$ ;; $\dfrac{2}{1 - x^2} = \dfrac{1}{1 + x} + \dfrac{1}{1 - x}$, so the integral is $\ln\dfrac{1 + k}{1 - k}$. $\dfrac{1 + k}{1 - k} = 3$ gives $k = \dfrac{1}{2}$. %% I(2/(1-x**2),0,.5) ~ log(3)
? M N For $0 < P < 10$, $\displaystyle\int \dfrac{10}{P(10 - P)}\,dP =$ ;; $\ln\dfrac{P}{10 - P} + C$ ;; $\ln\left(P(10 - P)\right) + C$ ;; $\ln\dfrac{10 - P}{P} + C$ ;; $10\ln\dfrac{P}{10 - P} + C$ ;; $\dfrac{10}{P(10 - P)} = \dfrac{1}{P} + \dfrac{1}{10 - P}$. The second term integrates to $-\ln(10 - P)$, with a minus sign. %% d(log(x/(10-x))) ~ 10/(x*(10-x))
? M C $\displaystyle\int_4^6 \dfrac{2x + 5}{(x - 3)(x + 1)}\,dx \approx$ ;; $2.769$ ;; $3.274$ ;; $3.021$ ;; $2.959$ ;; $A = \frac{11}{4}$ and $B = -\frac{3}{4}$. $\frac{11}{4}\ln 3 - \frac{3}{4}\ln\frac{7}{5} \approx 2.769$. The calculator's integral key gives the same number. A sign error in $B$ gives $3.274$. %% I((2*x+5)/((x-3)*(x+1)),4,6) ~ 2.7688
? H C For what value of $k > 2$ is $\displaystyle\int_2^k \dfrac{3}{x(x + 3)}\,dx = 0.5$? ;; $5.810$ ;; $2.688$ ;; $4.624$ ;; $3.500$ ;; $\dfrac{3}{x(x + 3)} = \dfrac{1}{x} - \dfrac{1}{x + 3}$, so the integral is $\ln\dfrac{k}{k + 3} - \ln\dfrac{2}{5}$. Set it equal to $0.5$: $\dfrac{k}{k + 3} = 0.4e^{0.5} \approx 0.6595$, so $k \approx 5.810$. %% I(3/(x*(x+3)),2,5.81028) ~ .5
! N Partial fractions from start to finish
Let $f(x) = \dfrac{x + 7}{x^2 + 2x - 3}$.

**Part A** Write $f(x)$ as a sum of partial fractions.

**Part B** Find $\displaystyle\int f(x)\,dx$.

**Part C** Show that $\displaystyle\int_2^5 f(x)\,dx = \ln 10$.
- A: Factors the bottom as (x - 1)(x + 3) and finds the numerator 2 over (x - 1)
- A: Finds the numerator -1 over (x + 3)
- B: 2 ln|x - 1| - ln|x + 3| + C
- C: Substitutes both limits and combines the logarithms to get ln 10
>
**A** $\dfrac{x + 7}{(x - 1)(x + 3)} = \dfrac{A}{x - 1} + \dfrac{B}{x + 3}$. $\;x = 1$: $A = \dfrac{8}{4} = 2$. $\;x = -3$: $B = \dfrac{4}{-4} = -1$. So $f(x) = \dfrac{2}{x - 1} - \dfrac{1}{x + 3}$.

**B** $2\ln|x - 1| - \ln|x + 3| + C$

**C** $(2\ln 4 - \ln 8) - (2\ln 1 - \ln 5) = \ln 16 - \ln 8 + \ln 5 = \ln 2 + \ln 5 = \ln 10$.
%% 2/(x-1)-1/(x+3) ~ (x+7)/(x**2+2*x-3) ; I((x+7)/(x**2+2*x-3),2,5) ~ log(10)
# 6.13 Evaluating Improper Integrals | more
? L N Which integral is improper? ;; $\displaystyle\int_0^2 \dfrac{dx}{x - 1}$ ;; $\displaystyle\int_0^2 \dfrac{dx}{x + 1}$ ;; $\displaystyle\int_2^3 \dfrac{dx}{x - 1}$ ;; $\displaystyle\int_0^1 \sqrt{x}\,dx$ ;; $\frac{1}{x - 1}$ is not defined at $x = 1$, which is inside $[0, 2]$. The others are continuous on their intervals.
? L N Which integral converges? ;; $\displaystyle\int_1^\infty \dfrac{dx}{x^{3/2}}$ ;; $\displaystyle\int_1^\infty \dfrac{dx}{x}$ ;; $\displaystyle\int_1^\infty \dfrac{dx}{\sqrt{x}}$ ;; $\displaystyle\int_1^\infty \dfrac{dx}{x^{2/3}}$ ;; On $[1, \infty)$ we need $p > 1$. Only $p = \frac{3}{2}$ is greater than $1$. %% integrate(x**R(-3,2),(x,1,oo)) ~ 2
? M N The region $R$ is under the graph of $y = \dfrac{4}{(x + 1)^2}$ for all $x \ge 0$. Part of it is shown.[[tail y]]What is the area of $R$? ;; $4$ ;; $\dfrac{4}{3}$ ;; $2$ ;; The area is infinite ;; $\displaystyle\lim_{b \to \infty}\left[-\frac{4}{x + 1}\right]_0^b = 0 + 4 = 4$. A region can go on forever and still have a finite area. %% I(4/(x+1)**2,0,oo) ~ 4
? M N $\displaystyle\int_0^\infty xe^{-x^2}\,dx =$ ;; $\dfrac{1}{2}$ ;; $1$ ;; $0$ ;; It diverges ;; $\displaystyle\lim_{b \to \infty}\left[-\frac{1}{2}e^{-x^2}\right]_0^b = 0 + \frac{1}{2} = \frac{1}{2}$. %% I(x*exp(-x**2),0,oo) ~ 1/2
? M N Which is the correct way to write $\displaystyle\int_0^4 \dfrac{dx}{\sqrt{4 - x}}$ as a limit? ;; $\displaystyle\lim_{b \to 4^-}\int_0^b \dfrac{dx}{\sqrt{4 - x}}$ ;; $\displaystyle\lim_{b \to 4^+}\int_0^b \dfrac{dx}{\sqrt{4 - x}}$ ;; $\displaystyle\lim_{b \to 0^+}\int_b^4 \dfrac{dx}{\sqrt{4 - x}}$ ;; $\displaystyle\lim_{b \to \infty}\int_0^b \dfrac{dx}{\sqrt{4 - x}}$ ;; The problem point is $x = 4$, where the bottom is $0$. We come to it from inside the interval, so from the left.
? H N $\displaystyle\int_1^\infty \dfrac{dx}{x(x + 1)} =$ ;; $\ln 2$ ;; $0$ ;; $1$ ;; It diverges ;; $\displaystyle\lim_{b \to \infty}\left[\ln\frac{x}{x + 1}\right]_1^b = \ln 1 - \ln\frac{1}{2} = \ln 2$. Combine the two logarithms before you take the limit. %% I(1/(x*(x+1)),1,oo) ~ log(2)
? M N For which values of $p$ does $\displaystyle\int_0^1 \dfrac{dx}{x^p}$ converge? ;; $p < 1$ only ;; $p > 1$ only ;; $p \le 1$ only ;; All values of $p$ ;; Near $x = 0$ the rule is the opposite of the rule on $[1, \infty)$. For $p \ne 1$, $\left[\dfrac{x^{1 - p}}{1 - p}\right]_t^1$ has a finite limit as $t \to 0^+$ only when $1 - p > 0$. For $p = 1$ we get $-\ln t \to \infty$.
? M C Medicine leaves the body at the rate $r(t) = 8e^{-0.4t}$ mg per hour for $t \ge 0$. The total amount that will ever leave is $\displaystyle\int_0^\infty r(t)\,dt$. After how many hours has $90\%$ of this total left the body? ;; $5.756$ hours ;; $0.263$ hours ;; $2.303$ hours ;; $7.489$ hours ;; The total is $\frac{8}{0.4} = 20$ mg. By time $T$, $20\left(1 - e^{-0.4T}\right)$ mg has left. $1 - e^{-0.4T} = 0.9$ gives $T = \dfrac{\ln 10}{0.4} \approx 5.756$. %% I(8*exp(-.4*x),0,5.75646) ~ .9*I(8*exp(-.4*x),0,oo)
? H C For what value of $k > 0$ is $\displaystyle\int_k^\infty \dfrac{dx}{1 + x^2} = 0.25$? ;; $3.916$ ;; $0.255$ ;; $4.000$ ;; $1.321$ ;; The integral is $\frac{\pi}{2} - \arctan k$. So $\arctan k = \frac{\pi}{2} - 0.25 \approx 1.321$ and $k = \tan(1.321) \approx 3.916$. %% I(1/(1+x**2),3.9163,oo) ~ .25
? H N $\displaystyle\int_{-1}^{8} x^{-1/3}\,dx$ ;; converges to $\dfrac{9}{2}$ ;; converges to $6$ ;; converges to $\dfrac{15}{2}$ ;; diverges, because $x^{-1/3}$ is not defined at $x = 0$ ;; Split at $0$. An antiderivative is $\frac{3}{2}x^{2/3}$. $\displaystyle\int_{-1}^0 = 0 - \frac{3}{2} = -\frac{3}{2}$ and $\displaystyle\int_0^8 = \frac{3}{2}(4) = 6$. Both parts converge, so the total is $\frac{9}{2}$. %% integrate(x**R(-1,3),(x,0,8))-integrate(x**R(-1,3),(x,0,1)) ~ 9/2
! N Does the integral converge?
Show the work that leads to your answer in every part.

**Part A** Evaluate $\displaystyle\int_3^\infty \dfrac{18}{x^3}\,dx$. Use correct limit notation.

**Part B** Show that $\displaystyle\int_3^\infty \dfrac{dx}{x - 2}$ diverges.

**Part C** A student says, "Both functions go to $0$ as $x \to \infty$, so both integrals converge." Explain why the student is wrong.
- A: Writes the limit as b → ∞ with the antiderivative -9/x²
- A: 1
- B: The limit of ln(b - 2) is infinite, so the integral diverges
- C: Explains that a function going to 0 is not enough, and uses Part B as an example
>
**A** $\displaystyle\lim_{b \to \infty}\int_3^b 18x^{-3}\,dx = \lim_{b \to \infty}\left[-\dfrac{9}{x^2}\right]_3^b = \lim_{b \to \infty}\left(-\dfrac{9}{b^2} + 1\right) = 1$.

**B** $\displaystyle\lim_{b \to \infty}\left[\ln|x - 2|\right]_3^b = \lim_{b \to \infty}\left(\ln(b - 2) - \ln 1\right) = \infty$. The limit is not a number, so the integral diverges.

**C** Going to $0$ is not enough. In Part B the function goes to $0$, but the integral diverges. The function must go to $0$ **fast enough**, as $\dfrac{18}{x^3}$ does.
%% I(18/x**3,3,oo) ~ 1 ; d(log(x-2)) ~ 1/(x-2)
# 6.14 Selecting Techniques for Antidifferentiation | more
? L N What is the best first step for $\displaystyle\int \dfrac{(x + 3)^2}{x}\,dx$? ;; Multiply out the top and divide each term by $x$ ;; Let $u = x + 3$ ;; Complete the square ;; Write it as $\displaystyle\int (x + 3)^2\,dx \cdot \int \dfrac{1}{x}\,dx$ ;; $\dfrac{x^2 + 6x + 9}{x} = x + 6 + \dfrac{9}{x}$, and each term is a basic integral.
? L N $\displaystyle\int \dfrac{\sec^2 x}{\tan x}\,dx =$ ;; $\ln|\tan x| + C$ ;; $\ln|\sec x| + C$ ;; $\dfrac{\tan^2 x}{2} + C$ ;; $\dfrac{\tan x}{\ln|\sec x|} + C$ ;; $u = \tan x$ and $du = \sec^2 x\,dx$, so this is $\displaystyle\int \frac{du}{u}$. %% d(log(tan(x))) ~ sec(x)**2/tan(x)
? M N Which integral gives an **arctangent**? ;; $\displaystyle\int \dfrac{dx}{x^2 + 4x + 8}$ ;; $\displaystyle\int \dfrac{x}{x^2 + 8}\,dx$ ;; $\displaystyle\int \dfrac{dx}{\sqrt{4 - x^2}}$ ;; $\displaystyle\int \dfrac{x + 2}{x^2 + 4x + 8}\,dx$ ;; $x^2 + 4x + 8 = (x + 2)^2 + 4$ with a constant on top gives arctan. With $x$ or $x + 2$ on top, the top is the derivative of the bottom times a constant, so those two give a logarithm. The one with the root gives arcsin. %% d(atan((x+2)/2)/2) ~ 1/(x**2+4*x+8)
? M N $\displaystyle\int \dfrac{e^{2x} + 1}{e^x}\,dx =$ ;; $e^x - e^{-x} + C$ ;; $e^x + e^{-x} + C$ ;; $\dfrac{e^{2x} + 2x}{2e^x} + C$ ;; $\ln(e^{2x} + 1) + C$ ;; Split the fraction: $e^x + e^{-x}$. The integral of $e^{-x}$ is $-e^{-x}$. %% d(exp(x)-exp(-x)) ~ (exp(2*x)+1)/exp(x)
? M N $\displaystyle\int \dfrac{x}{x + 3}\,dx =$ ;; $x - 3\ln|x + 3| + C$ ;; $x + 3\ln|x + 3| + C$ ;; $\dfrac{x^2}{2}\ln|x + 3| + C$ ;; $\ln|x + 3| + C$ ;; $\dfrac{x}{x + 3} = \dfrac{(x + 3) - 3}{x + 3} = 1 - \dfrac{3}{x + 3}$. %% d(x-3*log(x+3)) ~ x/(x+3)
? M N $\displaystyle\int (\sin x + \cos x)^2\,dx =$ ;; $x + \sin^2 x + C$ ;; $\dfrac{(\sin x + \cos x)^3}{3} + C$ ;; $x + 2\sin^2 x + C$ ;; $x + \cos^2 x + C$ ;; Multiply out: $\sin^2 x + \cos^2 x + 2\sin x\cos x = 1 + 2\sin x\cos x$. With $u = \sin x$ the second part gives $\sin^2 x$. %% d(x+sin(x)**2) ~ (sin(x)+cos(x))**2
? H N $\displaystyle\int \dfrac{dx}{1 + e^x} =$ ;; $x - \ln(1 + e^x) + C$ ;; $\ln(1 + e^x) + C$ ;; $x + \ln(1 + e^x) + C$ ;; $\arctan\left(e^{x/2}\right) + C$ ;; Write $\dfrac{1}{1 + e^x} = \dfrac{(1 + e^x) - e^x}{1 + e^x} = 1 - \dfrac{e^x}{1 + e^x}$. The top of the last fraction is the derivative of the bottom. %% d(x-log(1+exp(x))) ~ 1/(1+exp(x))
? H N $\displaystyle\int_1^4 \dfrac{dx}{\sqrt{x}\left(1 + \sqrt{x}\right)^2} =$ ;; $\dfrac{1}{3}$ ;; $\dfrac{1}{6}$ ;; $\dfrac{2}{3}$ ;; $2\ln\dfrac{3}{2}$ ;; $u = 1 + \sqrt{x}$ and $\dfrac{dx}{\sqrt{x}} = 2\,du$. The limits become $2$ and $3$: $2\displaystyle\int_2^3 u^{-2}\,du = 2\left(\frac{1}{2} - \frac{1}{3}\right) = \frac{1}{3}$. %% I(1/(sqrt(x)*(1+sqrt(x))**2),1,4) ~ 1/3
? M C $\sin(x^2)$ has no antiderivative that can be written with the usual functions. What is $\displaystyle\int_0^{1.5} \sin(x^2)\,dx$? ;; $0.778$ ;; $0.543$ ;; $1.628$ ;; $0.814$ ;; No technique works here, so use the calculator's integral key: about $0.778$ in radian mode. The function has no $x$ in front, so $u = x^2$ does not help. %% I(sin(x**2),0,1.5) ~ .7782
? H C For what value of $k > 0$ is $\displaystyle\int_0^k \dfrac{x + 1}{x^2 + 1}\,dx = 2$? ;; $2.152$ ;; $1.372$ ;; $7.321$ ;; $1.107$ ;; Split the fraction: $\frac{1}{2}\ln(k^2 + 1) + \arctan k = 2$. Solve on the calculator: $k \approx 2.152$. %% I((x+1)/(x**2+1),0,2.152087) ~ 2
