# 8.1 Finding the Average Value of a Function on an Interval | more
? L N The graph of $f$ is made of three line segments.[[avg f]]What is the average value of $f$ on $[0, 8]$? ;; $3.5$ ;; $28$ ;; $-\dfrac{1}{2}$ ;; $4$ ;; The signed area is $8 + 12 + 9 - 1 = 28$, so the average value is $\frac{28}{8} = 3.5$. The choice $-\frac{1}{2}$ is the average rate of change. %% ((2+6)/2*2+6*2+(6-2)/2*4)/8 ~ 3.5
? L N Which expression gives the average value of $g$ on $[-1, 5]$? ;; $\dfrac{1}{6}\displaystyle\int_{-1}^5 g(x)\,dx$ ;; $\dfrac{1}{4}\displaystyle\int_{-1}^5 g(x)\,dx$ ;; $\dfrac{g(5) - g(-1)}{6}$ ;; $\dfrac{g(-1) + g(5)}{2}$ ;; The length of the interval is $5 - (-1) = 6$. Divide the integral by $6$.
? M N The graph of $f$ is made of three line segments.[[avg f]]The average value of $f$ on $[0, 8]$ is $3.5$. How many numbers $c$ in $(0, 8)$ satisfy $f(c) = 3.5$? ;; $2$ ;; $1$ ;; $0$ ;; $3$ ;; Draw the line $y = 3.5$. It crosses the rising segment at $x = 0.75$ and the falling segment at $x = 5.25$. The Mean Value Theorem for Integrals promises at least one, but there can be more. %% 2+2*.75 ~ 3.5 ; 6-2*(5.25-4) ~ 3.5
? M N The temperature $H(t)$ of a liquid, in °C, is recorded at four times.¶¶| $t$ (min) | $0$ | $2$ | $5$ | $10$ |¶|---|---|---|---|---|¶| $H(t)$ | $40$ | $46$ | $52$ | $48$ |¶¶Using a trapezoidal sum with three subintervals, what is the estimate of the average temperature on $0 \le t \le 10$? ;; $48.3$ °C ;; $46.5$ °C ;; $483$ °C ;; $0.8$ °C ;; The sum is $2 \cdot 43 + 3 \cdot 49 + 5 \cdot 50 = 483$. Divide by $10$ to get $48.3$. The choice $46.5$ is the average of the four table values, but the time steps are not equal. %% (2*(40+46)/2+3*(46+52)/2+5*(52+48)/2)/10 ~ 48.3 ; (40+46+52+48)/4 ~ 46.5
? M N A particle has velocity $v(t) = t^2 + 2t$ meters per second. What is its average velocity on $0 \le t \le 3$? ;; $6$ m/s ;; $5$ m/s ;; $7.5$ m/s ;; $18$ m/s ;; Average velocity is the average **value** of $v$: $\frac{1}{3}\int_0^3 (t^2 + 2t)\,dt = \frac{1}{3}(9 + 9) = 6$. The choice $5$ comes from $\frac{v(3) - v(0)}{3}$, which is the average acceleration. %% I(x**2+2*x,0,3)/3 ~ 6 ; 15/3 ~ 5
? M N The average value of $f$ on $[0, 4]$ is $3$, and the average value of $f$ on $[4, 10]$ is $8$. What is the average value of $f$ on $[0, 10]$? ;; $6$ ;; $5.5$ ;; $11$ ;; $60$ ;; $\int_0^{10} f(x)\,dx = 4 \cdot 3 + 6 \cdot 8 = 60$, and $\frac{60}{10} = 6$. You cannot just average $3$ and $8$, because the intervals have different lengths. %% (4*3+6*8)/10 ~ 6
? H N Which value of $c$ satisfies the Mean Value Theorem for Integrals for $f(x) = x^2$ on $[0, 3]$? ;; $\sqrt{3}$ ;; $\dfrac{3}{2}$ ;; $3$ ;; $9$ ;; The average value is $\frac{1}{3}\int_0^3 x^2\,dx = 3$. Then $c^2 = 3$ and $c = \sqrt{3}$. The choice $\frac{3}{2}$ solves $f'(c) = \frac{f(3) - f(0)}{3}$, which is the other Mean Value Theorem. %% I(x**2,0,3)/3 ~ sqrt(3)**2 ; 2*1.5 ~ 9/3
? H N $f$ is continuous on $[2, 6]$ and $\displaystyle\int_2^6 f(x)\,dx = 20$. Which statement must be true? ;; $f(c) = 5$ for at least one $c$ in $[2, 6]$ ;; $f(4) = 5$ ;; $\dfrac{f(2) + f(6)}{2} = 5$ ;; $f(x) > 0$ for every $x$ in $[2, 6]$ ;; The average value is $\frac{20}{4} = 5$. A continuous function takes its average value somewhere, but we do not know where. $f$ could even be negative in some places.
? M C What is the average value of $f(x) = \sqrt{1 + x^3}$ on $[0, 3]$? ;; $2.447$ ;; $7.341$ ;; $3.146$ ;; $1.431$ ;; $\frac{1}{3}\int_0^3 \sqrt{1 + x^3}\,dx \approx \frac{7.341}{3} = 2.447$. The choice $3.146$ only averages the two end values. %% I(sqrt(1+x**3),0,3)/3 ~ 2.447
? H C Let $f(x) = e^{0.3x}$. For what value of $c$ in $[0, 5]$ is $f(c)$ equal to the average value of $f$ on $[0, 5]$? ;; $2.807$ ;; $2.321$ ;; $2.500$ ;; $3.481$ ;; The average value is $\frac{1}{5}\int_0^5 e^{0.3x}\,dx \approx 2.321$. Solve $e^{0.3c} = 2.321$ to get $c \approx 2.807$. The choice $2.321$ is the height, not $c$. %% exp(.3*2.80682) ~ I(exp(.3*x),0,5)/5
! C Average temperature
The temperature in a greenhouse is $W(t) = 12 + 6\sin\left(\dfrac{\pi t}{12}\right)$ degrees Celsius, where $t$ is in hours and $0 \le t \le 12$.

**Part A** Write an integral for the average temperature on $0 \le t \le 12$, and find its value.

**Part B** Find the average rate of change of $W$ on $0 \le t \le 6$. Include units, and explain in words how this is different from an average temperature.

**Part C** Find all times in $0 \le t \le 12$ when the temperature is equal to the average temperature from Part A.
- A: Writes 1/12 times the integral of W from 0 to 12
- A: 15.820 degrees Celsius
- B: 1 degree Celsius per hour, and explains that it tells how fast the temperature changes, not how warm it is
- C: t = 2.636 and t = 9.364
>
**A** $\dfrac{1}{12}\displaystyle\int_0^{12} W(t)\,dt \approx 15.820$ °C.

**B** $\dfrac{W(6) - W(0)}{6} = \dfrac{18 - 12}{6} = 1$ °C per hour. This tells us how fast the temperature rises on average. An average temperature is in °C and tells us how warm it is on average.

**C** Solve $W(t) = 15.820$. The graph of $W$ rises until $t = 6$ and then falls, so there are two times: $t \approx 2.636$ and $t \approx 9.364$.
%% I(12+6*sin(pi*x/12),0,12)/12 ~ 15.8197 ; 6*(sin(pi/2)-0)/6 ~ 1 ; 12+6*sin(pi*2.63583/12) ~ 15.8197 ; 12+6*sin(pi*9.36417/12) ~ 15.8197
# 8.2 Connecting Position, Velocity, and Acceleration of Functions Using Integrals | more
? L N The graph shows the velocity $v(t)$ of a particle, in meters per second, for $0 \le t \le 8$ seconds.[[velocity v]]What is the displacement of the particle on $0 \le t \le 8$? ;; $4$ m ;; $20$ m ;; $12$ m ;; $-4$ m ;; Add the signed areas: $8 + 4 - 4 - 4 = 4$. The area below the axis counts as negative. %% 2*4+2*4/2-2*4/2-2*4/2 ~ 4
? M N The graph shows the velocity $v(t)$ of a particle, in meters per second, for $0 \le t \le 8$ seconds.[[velocity v]]What is the total distance traveled on $0 \le t \le 8$? ;; $20$ m ;; $4$ m ;; $12$ m ;; $16$ m ;; For distance every area is positive: $8 + 4 + 4 + 4 = 20$. %% 2*4+2*4/2+2*4/2+2*4/2 ~ 20
? M N The graph shows the velocity $v(t)$ of a particle, in meters per second, for $0 \le t \le 8$ seconds.[[velocity v]]The particle starts at $x(0) = 3$. What is its greatest position $x(t)$ on $0 \le t \le 8$? ;; $15$ ;; $7$ ;; $12$ ;; $23$ ;; The particle moves right until $v$ changes sign at $t = 4$. So the greatest position is $x(4) = 3 + (8 + 4) = 15$. After that it moves left and ends at $x(8) = 7$. %% 3+2*4+2*4/2 ~ 15 ; 15-4-4 ~ 7
? L N $v(t)$ is the velocity of a particle on the $x$-axis, and $\displaystyle\int_2^7 v(t)\,dt = -6$. What does this mean? ;; At $t = 7$ the particle is $6$ units to the left of where it was at $t = 2$ ;; At $t = 7$ the particle is at $x = -6$ ;; The particle traveled a total distance of $6$ units ;; The velocity decreased by $6$ from $t = 2$ to $t = 7$ ;; The integral of velocity is the **change** in position. We do not know the position itself, and the total distance could be more than $6$.
? M N A particle has velocity $v(t) = 2\cos t$ for $0 \le t \le \pi$. What is the total distance it travels? ;; $4$ ;; $0$ ;; $2$ ;; $2\pi$ ;; $v$ changes sign at $t = \frac{\pi}{2}$. The distance is $\int_0^{\pi/2} 2\cos t\,dt - \int_{\pi/2}^{\pi} 2\cos t\,dt = 2 + 2 = 4$. The displacement is $0$. %% I(Abs(2*cos(x)),0,pi) ~ 4
? M N The velocity of a runner is recorded at four times.¶¶| $t$ (s) | $0$ | $3$ | $5$ | $9$ |¶|---|---|---|---|---|¶| $v(t)$ (m/s) | $4$ | $6$ | $10$ | $2$ |¶¶Using a trapezoidal sum with three subintervals, how far did the runner go on $0 \le t \le 9$? ;; $55$ m ;; $64$ m ;; $46$ m ;; $49.5$ m ;; $3 \cdot \frac{4 + 6}{2} + 2 \cdot \frac{6 + 10}{2} + 4 \cdot \frac{10 + 2}{2} = 15 + 16 + 24 = 55$. The left sum is $64$ and the right sum is $46$. %% 3*5+2*8+4*6 ~ 55 ; 3*4+2*6+4*10 ~ 64 ; 3*6+2*10+4*2 ~ 46
? M C A particle has velocity $v(t) = 4e^{-0.3t}\sin(2t)$. What is the total distance it travels on $0 \le t \le 4$? ;; $5.921$ ;; $1.954$ ;; $3.177$ ;; $3.966$ ;; $\int_0^4 |v(t)|\,dt \approx 5.921$. Without the absolute value you get the displacement, $1.954$. %% I(Abs(4*exp(-.3*x)*sin(2*x)),0,4) ~ 5.9206 ; I(4*exp(-.3*x)*sin(2*x),0,4) ~ 1.9543
? H C A particle has velocity $v(t) = \ln(t + 1) - 1.2$ and position $x(0) = 4$. What is its least position on $0 \le t \le 5$? ;; $2.880$ ;; $-1.120$ ;; $3.751$ ;; $2.320$ ;; $v = 0$ at $t = e^{1.2} - 1 \approx 2.320$, and $v$ changes from negative to positive there. So the least position is $4 + \int_0^{2.320} v(t)\,dt \approx 2.880$. The choice $2.320$ is the time, not the position. %% 4+I(log(x+1)-1.2,0,exp(1.2)-1) ~ 2.8799 ; 4+I(log(x+1)-1.2,0,5) ~ 3.7506
? H N A particle has velocity $v(t) = t^2 - 4t + 3$. What is the total distance it travels on $0 \le t \le 3$? ;; $\dfrac{8}{3}$ ;; $0$ ;; $\dfrac{4}{3}$ ;; $4$ ;; $v = (t - 1)(t - 3)$ is positive on $(0, 1)$ and negative on $(1, 3)$. The two parts are $\frac{4}{3}$ and $-\frac{4}{3}$, so the distance is $\frac{4}{3} + \frac{4}{3} = \frac{8}{3}$. %% I(Abs(x**2-4*x+3),0,3) ~ 8/3
? H N A car moves at $20$ m/s. The driver brakes, and the acceleration is $-4$ m/s² until the car stops. How far does the car travel while braking? ;; $50$ m ;; $100$ m ;; $5$ m ;; $80$ m ;; $v(t) = 20 - 4t$, so the car stops at $t = 5$. The distance is $\int_0^5 (20 - 4t)\,dt = 100 - 50 = 50$. The choice $100$ forgets that the car slows down. %% I(20-4*x,0,5) ~ 50
! N Displacement and distance
A particle moves along the $x$-axis with velocity $v(t) = t^2 - 6t + 8$ for $0 \le t \le 5$. Its position at $t = 0$ is $x(0) = 2$.

**Part A** For which values of $t$ is the particle moving left? Give a reason.

**Part B** Find the position of the particle at $t = 5$.

**Part C** Find the total distance the particle travels on $0 \le t \le 5$.
- A: 2 < t < 4, because v(t) < 0 there
- B: x(5) = 26/3
- C: Splits the integral at t = 2 and t = 4 (or integrates the absolute value of v)
- C: 28/3
>
**A** $v(t) = (t - 2)(t - 4)$ is negative for $2 < t < 4$, so the particle moves left then.

**B** $x(5) = 2 + \displaystyle\int_0^5 (t^2 - 6t + 8)\,dt = 2 + \left(\frac{125}{3} - 75 + 40\right) = 2 + \frac{20}{3} = \frac{26}{3}$.

**C** The three parts are $\displaystyle\int_0^2 v\,dt = \frac{20}{3}$, $\displaystyle\int_2^4 v\,dt = -\frac{4}{3}$ and $\displaystyle\int_4^5 v\,dt = \frac{4}{3}$. The total distance is $\frac{20}{3} + \frac{4}{3} + \frac{4}{3} = \frac{28}{3}$.
%% 2+I(x**2-6*x+8,0,5) ~ 26/3 ; I(Abs(x**2-6*x+8),0,5) ~ 28/3 ; I(x**2-6*x+8,2,4) ~ -4/3
# 8.3 Using Accumulation Functions and Definite Integrals in Applied Contexts | more
? L N There are $40$ people in a shop at $t = 0$. The number of people changes at a rate of $C(t)$ people per hour. Which expression gives the number of people in the shop at $t = 5$? ;; $40 + \displaystyle\int_0^5 C(t)\,dt$ ;; $\displaystyle\int_0^5 C(t)\,dt$ ;; $40 + C(5)$ ;; $40 + 5C(5)$ ;; Amount at the end = starting amount + accumulated change. $C(5)$ is only the rate at one instant.
? M N Water flows into a tank at the rate $F(t)$ and out at the rate $D(t)$, in liters per minute, for $0 \le t \le 8$ minutes.[[rates F and D]]At what time is the amount of water in the tank least? ;; $t = 2$ ;; $t = 0$ ;; $t = 4$ ;; $t = 8$ ;; Before $t = 2$ more water leaves than enters ($D > F$), so the amount falls. After $t = 2$, $F > D$ and the amount rises. So the least amount is at $t = 2$. %% 2+2 ~ 5-2/2
? M N Water flows into a tank at the rate $F(t)$ and out at the rate $D(t)$, in liters per minute, for $0 \le t \le 8$ minutes.[[rates F and D]]The tank has $10$ liters at $t = 0$. How much water is in it at $t = 8$? ;; $18$ liters ;; $8$ liters ;; $42$ liters ;; $2$ liters ;; Water in: $\int_0^8 F(t)\,dt = 16 + 16 = 32$. Water out: $\int_0^8 D(t)\,dt = \frac{5 + 1}{2} \cdot 8 = 24$. So $10 + 32 - 24 = 18$. %% 10+(2+6)/2*4+(6+2)/2*4-(5+1)/2*8 ~ 18
? M N Oil leaks from a pipe at a decreasing rate $r(t)$, in liters per hour.¶¶| $t$ (h) | $0$ | $4$ | $6$ | $10$ |¶|---|---|---|---|---|¶| $r(t)$ | $12$ | $10$ | $7$ | $3$ |¶¶What is the left Riemann sum with three subintervals for the total leak, and is it too large or too small? ;; $96$ liters, too large ;; $96$ liters, too small ;; $66$ liters, too small ;; $81$ liters, too large ;; $4 \cdot 12 + 2 \cdot 10 + 4 \cdot 7 = 96$. The rate is decreasing, so the left end of each interval has the largest rate. The sum is too large. %% 4*12+2*10+4*7 ~ 96 ; 4*10+2*7+4*3 ~ 66
? L N Water flows from a pump at $r(t)$ gallons per hour. What does $\dfrac{1}{6}\displaystyle\int_0^6 r(t)\,dt$ mean? ;; The average rate of flow, in gallons per hour, during the first $6$ hours ;; The total number of gallons pumped in the first $6$ hours ;; The average change of the rate, in gallons per hour per hour, during the first $6$ hours ;; The rate of flow at $t = 6$, in gallons per hour ;; The integral is the total number of gallons. Dividing by $6$ hours gives an average rate in gallons per hour.
? M C A tank has $50$ liters at $t = 0$. Water enters at the rate $\dfrac{12}{t + 1} + 4$ liters per minute and leaves at $5$ liters per minute. How much water is in the tank at $t = 6$? ;; $67.351$ liters ;; $17.351$ liters ;; $97.351$ liters ;; $47.351$ liters ;; $50 + \int_0^6 \left(\frac{12}{t + 1} + 4 - 5\right)dt \approx 50 + 17.351 = 67.351$. The choice $17.351$ forgets the first $50$ liters. %% 50+I(12/(x+1)-1,0,6) ~ 67.351
? M N A metal rod is $4$ meters long. At a distance $x$ meters from one end, its density is $3 + 2x$ kilograms per meter. What is the mass of the rod? ;; $28$ kg ;; $11$ kg ;; $7$ kg ;; $44$ kg ;; Mass is accumulated density: $\int_0^4 (3 + 2x)\,dx = 12 + 16 = 28$. The choice $44$ uses the largest density, $11$, for the whole rod. %% I(3+2*x,0,4) ~ 28
? H C Water flows into an empty tank at $30e^{-0.2t}$ liters per minute. After how many minutes does the tank hold $100$ liters? ;; $5.493$ ;; $3.333$ ;; $2.027$ ;; $8.047$ ;; $\int_0^T 30e^{-0.2t}\,dt = 150(1 - e^{-0.2T}) = 100$, so $e^{-0.2T} = \frac{1}{3}$ and $T = 5\ln 3 \approx 5.493$. The choice $3.333$ uses the first rate, $30$, all the time. %% I(30*exp(-.2*x),0,5.49306) ~ 100
? H N The amount of sand in a pile, in tons, has $A(0) = 5$ and $A'(t) = 4t - t^2$ for $0 \le t \le 6$ hours. What is the greatest amount of sand on $0 \le t \le 6$? ;; $\dfrac{47}{3}$ tons ;; $\dfrac{32}{3}$ tons ;; $9$ tons ;; $5$ tons ;; $A' = t(4 - t)$ changes from positive to negative at $t = 4$. $A(4) = 5 + \int_0^4 (4t - t^2)\,dt = 5 + \frac{32}{3} = \frac{47}{3}$. The ends are smaller: $A(0) = 5$ and $A(6) = 5$. %% 5+I(4*x-x**2,0,4) ~ 47/3 ; 5+I(4*x-x**2,0,6) ~ 5
? H N Water enters a tank at the rate $f(t)$ and leaves at the rate $g(t)$. At $t = 3$: $f(3) = 8$, $g(3) = 5$, $f'(3) = 1$ and $g'(3) = 2$. Which is true at $t = 3$? ;; The amount of water is increasing, and its rate of change is decreasing ;; The amount of water is increasing, and its rate of change is increasing ;; The amount of water is decreasing, and its rate of change is decreasing ;; The amount of water is decreasing, and its rate of change is increasing ;; $W' = f - g = 3 > 0$, so the amount is increasing. $W'' = f' - g' = -1 < 0$, so its rate of change is decreasing.
! C Cars in a parking lot
Cars enter a parking lot at the rate $E(t) = 20 + 50\sin\left(\dfrac{\pi t}{8}\right)$ cars per hour and leave at the rate $L(t) = 15 + 7t$ cars per hour, for $0 \le t \le 8$ hours. There are $30$ cars in the lot at $t = 0$.

**Part A** How many cars enter the lot on $0 \le t \le 8$? Give your answer to the nearest whole number.

**Part B** Is the number of cars in the lot increasing or decreasing at $t = 5$? Give a reason.

**Part C** At what time is the number of cars in the lot greatest? How many cars are there then, to the nearest whole number? Justify your answer.
- A: 415 cars, from the integral of E from 0 to 8
- B: Increasing, because E(5) = 66.194 is greater than L(5) = 50
- C: Finds t = 5.920 from E(t) = L(t)
- C: 151 cars, and compares with the end values 30 at t = 0 and about 101 at t = 8
>
**A** $\displaystyle\int_0^8 E(t)\,dt \approx 414.648$, so about $415$ cars.

**B** $E(5) \approx 66.194$ and $L(5) = 50$. More cars enter than leave, so the number is increasing.

**C** $E(t) = L(t)$ at $t \approx 5.920$. The number of cars is $30 + \displaystyle\int_0^t (E(s) - L(s))\,ds$. It is $30$ at $t = 0$, about $151.421$ at $t = 5.920$ and about $100.648$ at $t = 8$. The greatest number is about $151$ cars, at $t \approx 5.920$.
%% I(20+50*sin(pi*x/8),0,8) ~ 414.648 ; 20+50*sin(pi*5/8) ~ 66.194 ; 20+50*sin(pi*5.9204/8) ~ 15+7*5.9204 ; 30+I(5+50*sin(pi*x/8)-7*x,0,5.9204) ~ 151.421 ; 30+I(5+50*sin(pi*x/8)-7*x,0,8) ~ 100.648
# 8.4 Finding the Area Between Curves Expressed as Functions of x | more
? L N The shaded region is bounded by $y = 4x - x^2$ and $y = x$.[[top the region between y = 4x - x^2 and y = x]]Which integral gives its area? ;; $\displaystyle\int_0^3 (3x - x^2)\,dx$ ;; $\displaystyle\int_0^4 (3x - x^2)\,dx$ ;; $\displaystyle\int_0^3 (x^2 - 3x)\,dx$ ;; $\displaystyle\int_0^3 (5x - x^2)\,dx$ ;; The curves meet at $x = 0$ and $x = 3$. Top minus bottom is $(4x - x^2) - x = 3x - x^2$. %% 4*3-3**2 ~ 3
? M N The shaded region is bounded by $y = 4x - x^2$ and $y = x$.[[top the region between y = 4x - x^2 and y = x]]What is its area? ;; $\dfrac{9}{2}$ ;; $9$ ;; $\dfrac{32}{3}$ ;; $\dfrac{27}{2}$ ;; $\int_0^3 (3x - x^2)\,dx = \frac{27}{2} - 9 = \frac{9}{2}$. The choice $9$ is the whole area under the parabola from $0$ to $3$. %% I(4*x-x**2-x,0,3) ~ 9/2 ; I(4*x-x**2,0,3) ~ 9
? M N What is the area of the region bounded by $y = \sqrt{x}$ and $y = \dfrac{x}{2}$? ;; $\dfrac{4}{3}$ ;; $\dfrac{16}{3}$ ;; $\dfrac{8}{3}$ ;; $\dfrac{28}{3}$ ;; The curves meet at $x = 0$ and $x = 4$. $\int_0^4 \left(\sqrt{x} - \frac{x}{2}\right)dx = \frac{16}{3} - 4 = \frac{4}{3}$. %% I(sqrt(x)-x/2,0,4) ~ 4/3
? L N $f(x) \ge g(x)$ on $[1, 5]$, with $\displaystyle\int_1^5 f(x)\,dx = 10$ and $\displaystyle\int_1^5 g(x)\,dx = -3$. What is the area between the graphs of $f$ and $g$ on $[1, 5]$? ;; $13$ ;; $7$ ;; $10$ ;; $-13$ ;; Area $= \int_1^5 (f - g)\,dx = 10 - (-3) = 13$. Top minus bottom works even when a graph is below the $x$-axis. %% 10-(-3) ~ 13
? M N The top edge $T(x)$ and the bottom edge $B(x)$ of a pond, in meters, are measured every $2$ meters.¶¶| $x$ | $0$ | $2$ | $4$ | $6$ |¶|---|---|---|---|---|¶| $T(x)$ | $5$ | $8$ | $9$ | $7$ |¶| $B(x)$ | $3$ | $2$ | $1$ | $3$ |¶¶What is the trapezoidal estimate of the area of the pond with three subintervals? ;; $34$ m² ;; $32$ m² ;; $36$ m² ;; $46$ m² ;; The widths $T - B$ are $2, 6, 8, 4$. The sum is $2 \cdot \frac{2 + 6}{2} + 2 \cdot \frac{6 + 8}{2} + 2 \cdot \frac{8 + 4}{2} = 8 + 14 + 12 = 34$. The choice $46$ uses only the top edge. %% (5-3)+2*(8-2)+2*(9-1)+(7-3) ~ 34 ; 5+16+18+7 ~ 46
? M N What is the area of the region bounded by $y = \cos x$, $y = \sin x$ and $x = 0$, for $0 \le x \le \dfrac{\pi}{4}$? ;; $\sqrt{2} - 1$ ;; $\sqrt{2}$ ;; $1 - \sqrt{2}$ ;; $\sqrt{2} + 1$ ;; $\int_0^{\pi/4} (\cos x - \sin x)\,dx = [\sin x + \cos x]_0^{\pi/4} = \sqrt{2} - 1$. Do not forget to subtract the value at $0$, which is $1$. %% I(cos(x)-sin(x),0,pi/4) ~ sqrt(2)-1
? M C What is the area of the region in the **first quadrant** bounded by $y = 2\sin x$ and $y = \dfrac{x}{2}$? ;; $2.041$ ;; $4.081$ ;; $3.571$ ;; $1.533$ ;; The curves meet at $x = 0$ and $x \approx 2.4746$. $\int_0^{2.4746} \left(2\sin x - \frac{x}{2}\right)dx \approx 2.041$. The choice $1.533$ integrates to $\pi$, which is too far. %% 2*sin(2.47458) ~ 2.47458/2 ; I(2*sin(x)-x/2,0,2.47458) ~ 2.0405
? H C Region $R$ is bounded by $y = \ln x$, $y = 0$ and $x = 4$. The line $x = k$ divides $R$ into two regions of equal area. What is $k$? ;; $2.979$ ;; $2.500$ ;; $2.000$ ;; $1.273$ ;; The area of $R$ is $\int_1^4 \ln x\,dx \approx 2.545$. Solve $\int_1^k \ln x\,dx = 1.273$ to get $k \approx 2.979$. The middle of the interval, $2.5$, does not work, because the region is taller on the right. %% 2*I(log(x),1,2.97877) ~ I(log(x),1,4)
? H N What is the area of the first-quadrant region bounded by $y = x^2$, $y = 2 - x$ and the **$x$-axis**? ;; $\dfrac{5}{6}$ ;; $\dfrac{9}{2}$ ;; $\dfrac{7}{6}$ ;; $\dfrac{1}{6}$ ;; The top edge changes at $x = 1$, so use two integrals: $\int_0^1 x^2\,dx + \int_1^2 (2 - x)\,dx = \frac{1}{3} + \frac{1}{2} = \frac{5}{6}$. The bottom edge is the $x$-axis. %% I(x**2,0,1)+I(2-x,1,2) ~ 5/6
? H N For $k > 0$, the region bounded by $y = kx$ and $y = x^2$ has area $36$. What is $k$? ;; $6$ ;; $\sqrt[3]{36}$ ;; $18$ ;; $36$ ;; The curves meet at $x = 0$ and $x = k$. The area is $\frac{k^3}{2} - \frac{k^3}{3} = \frac{k^3}{6} = 36$, so $k^3 = 216$ and $k = 6$. %% I(6*x-x**2,0,6) ~ 36
! N Area between a parabola and a line
Let $R$ be the region bounded by $y = x^2 - 2x$ and $y = 2x$.

**Part A** Find the points where the two graphs meet.

**Part B** Write an integral for the area of $R$, and find the area.

**Part C** The vertical line $x = k$ divides $R$ into two regions of equal area. Show that $k = 2$.
- A: (0, 0) and (4, 8)
- B: Integral of 4x - x^2 from 0 to 4
- B: 32/3
- C: Shows that the area from x = 0 to x = 2 is 16/3, which is half of 32/3
>
**A** $x^2 - 2x = 2x$ gives $x^2 - 4x = 0$, so $x = 0$ or $x = 4$. The points are $(0, 0)$ and $(4, 8)$.

**B** The line is on top. $\displaystyle\int_0^4 \left(2x - (x^2 - 2x)\right)dx = \int_0^4 (4x - x^2)\,dx = 32 - \frac{64}{3} = \frac{32}{3}$.

**C** $\displaystyle\int_0^2 (4x - x^2)\,dx = 8 - \frac{8}{3} = \frac{16}{3}$, and this is half of $\frac{32}{3}$. So $k = 2$.
%% I(2*x-(x**2-2*x),0,4) ~ 32/3 ; I(4*x-x**2,0,2) ~ 16/3
# 8.5 Finding the Area Between Curves Expressed as Functions of y | more
? L N The shaded region is bounded by $x = y^2 - 2y$ and $x = y$.[[side the region between x = y^2 - 2y and x = y]]Which integral gives its area? ;; $\displaystyle\int_0^3 (3y - y^2)\,dy$ ;; $\displaystyle\int_{-1}^3 (3y - y^2)\,dy$ ;; $\displaystyle\int_0^3 (y^2 - 3y)\,dy$ ;; $\displaystyle\int_0^3 (y^2 - y)\,dy$ ;; The curves meet at $y = 0$ and $y = 3$. Right minus left is $y - (y^2 - 2y) = 3y - y^2$. The limits are $y$-values, not $x$-values. %% 3**2-2*3 ~ 3
? M N The shaded region is bounded by $x = y^2 - 2y$ and $x = y$.[[side the region between x = y^2 - 2y and x = y]]What is its area? ;; $\dfrac{9}{2}$ ;; $\dfrac{27}{2}$ ;; $9$ ;; $\dfrac{4}{3}$ ;; $\int_0^3 (3y - y^2)\,dy = \frac{27}{2} - 9 = \frac{9}{2}$. %% I(x-(x**2-2*x),0,3) ~ 9/2
? L N The area of a region is $\displaystyle\int_c^d \left(f(y) - g(y)\right)dy$. What must be true for $c \le y \le d$? ;; The curve $x = f(y)$ is to the right of the curve $x = g(y)$ ;; The curve $x = f(y)$ is above the curve $x = g(y)$ ;; The curve $x = f(y)$ is to the left of the curve $x = g(y)$ ;; Both curves are to the right of the $y$-axis ;; When we integrate with $dy$, the slices are horizontal. Their length is right minus left.
? M N What is the area of the region bounded by $y = \sqrt{x - 1}$, $y = 2$, the $x$-axis and the $y$-axis? ;; $\dfrac{14}{3}$ ;; $\dfrac{8}{3}$ ;; $\dfrac{2}{3}$ ;; $\dfrac{16}{3}$ ;; Solve for $x$: $x = y^2 + 1$. The left edge is $x = 0$, so the area is $\int_0^2 (y^2 + 1)\,dy = \frac{8}{3} + 2 = \frac{14}{3}$. %% I(x**2+1,0,2) ~ 14/3
? M N Region $R$ in the first quadrant is bounded by $y = \sqrt{x}$, $y = x - 2$ and the $x$-axis. Which **single** integral gives the area of $R$? ;; $\displaystyle\int_0^2 (y + 2 - y^2)\,dy$ ;; $\displaystyle\int_0^4 \left(\sqrt{x} - x + 2\right)dx$ ;; $\displaystyle\int_0^4 (y + 2 - y^2)\,dy$ ;; $\displaystyle\int_0^2 (y^2 - y - 2)\,dy$ ;; For $0 \le y \le 2$, the right edge is $x = y + 2$ and the left edge is $x = y^2$. With $dx$ the bottom edge changes at $x = 2$, so you need two integrals. %% I(sqrt(x),0,4)-I(x-2,2,4) ~ I(x+2-x**2,0,2)
? M N What is the area of the region bounded by $x = 2y^2$ and $x = 12 - y^2$? ;; $32$ ;; $16$ ;; $64$ ;; $\dfrac{128}{3}$ ;; $2y^2 = 12 - y^2$ gives $y = \pm 2$. $\int_{-2}^2 (12 - 3y^2)\,dy = 48 - 16 = 32$. The choice $16$ uses only half of the region. %% 2*I(12-x**2-2*x**2,0,2) ~ 32
? M C What is the area of the region bounded by $x = 4 - y^2$ and $x = e^y$? ;; $6.428$ ;; $1.957$ ;; $9.168$ ;; $3.214$ ;; The curves meet at $y \approx -1.9646$ and $y \approx 1.0580$. $\int_{-1.9646}^{1.0580} (4 - y^2 - e^y)\,dy \approx 6.428$. The choice $1.957$ starts at $y = 0$. %% 4-1.96464**2 ~ exp(-1.96464) ; 4-1.05801**2 ~ exp(1.05801) ; I(4-x**2-exp(x),-1.96464,1.05801) ~ 6.4277
? H C Region $R$ is bounded by $x = \ln(y + 1)$, the $y$-axis and $y = 5$. The horizontal line $y = k$ divides $R$ into two regions of equal area. What is $k$? ;; $3.233$ ;; $2.500$ ;; $2.875$ ;; $1.792$ ;; The area of $R$ is $\int_0^5 \ln(y + 1)\,dy \approx 5.751$. Solve $\int_0^k \ln(y + 1)\,dy \approx 2.875$ to get $k \approx 3.233$. The choice $2.875$ is half of the area, not $k$. %% 2*I(log(x+1),0,3.2333) ~ I(log(x+1),0,5)
? H N Which integral is equal to $\displaystyle\int_0^4 \left(2 - \sqrt{x}\right)dx$? ;; $\displaystyle\int_0^2 y^2\,dy$ ;; $\displaystyle\int_0^4 y^2\,dy$ ;; $\displaystyle\int_0^2 (4 - y^2)\,dy$ ;; $\displaystyle\int_0^2 (2 - y^2)\,dy$ ;; The integral is the area between $y = 2$ and $y = \sqrt{x}$. In terms of $y$, the region goes from $x = 0$ to $x = y^2$ for $0 \le y \le 2$. %% I(2-sqrt(x),0,4) ~ I(x**2,0,2)
? H N The region bounded by $x = y^2$ and the vertical line $x = k$, where $k > 0$, has area $36$. What is $k$? ;; $9$ ;; $27$ ;; $3$ ;; $18$ ;; The area is $\int_{-\sqrt{k}}^{\sqrt{k}} (k - y^2)\,dy = \frac{4}{3}k^{3/2} = 36$. So $k^{3/2} = 27$ and $k = 9$. %% 2*I(9-x**2,0,3) ~ 36
! N Choosing dy
Let $R$ be the region bounded by $x = y^2$ and $x = 2y + 3$.

**Part A** Find the points where the two graphs meet.

**Part B** Use an integral in terms of $y$ to find the area of $R$.

**Part C** Write, but do not evaluate, an expression with integrals in terms of $x$ that gives the area of $R$. Explain why one integral is not enough.
- A: (1, -1) and (9, 3)
- B: Integral of 2y + 3 - y^2 from -1 to 3
- B: 32/3
- C: Two correct integrals in x, and explains that the bottom edge changes at x = 1
>
**A** $y^2 = 2y + 3$ gives $(y - 3)(y + 1) = 0$, so $y = -1$ or $y = 3$. The points are $(1, -1)$ and $(9, 3)$.

**B** The line is on the right. $\displaystyle\int_{-1}^3 (2y + 3 - y^2)\,dy = \left[y^2 + 3y - \frac{y^3}{3}\right]_{-1}^3 = 9 + \frac{5}{3} = \frac{32}{3}$.

**C** $\displaystyle\int_0^1 \left(\sqrt{x} - (-\sqrt{x})\right)dx + \int_1^9 \left(\sqrt{x} - \frac{x - 3}{2}\right)dx$. From $x = 0$ to $x = 1$ the bottom edge is the parabola $y = -\sqrt{x}$. From $x = 1$ to $x = 9$ the bottom edge is the line.
%% I(2*x+3-x**2,-1,3) ~ 32/3 ; I(2*sqrt(x),0,1)+I(sqrt(x)-(x-3)/2,1,9) ~ 32/3
# 8.6 Finding the Area Between Curves That Intersect at More Than Two Points | more
? L N The graph of $f$ is made of three line segments, and $g(x) = 2$.[[zigzag f and g]]What is the total area between the graphs of $f$ and $g$ on $[0, 8]$? ;; $8$ ;; $0$ ;; $4$ ;; $16$ ;; The graphs cross at $x = 1, 4, 7$. The areas of the triangles are $1$, $3$, $3$ and $1$, so the total is $8$. The parts above and below cancel to $0$ if you do not split. %% 1*2/2+3*2/2+3*2/2+1*2/2 ~ 8 ; -1+3-3+1 ~ 0
? M N The graph of $f$ is made of three line segments, and $g(x) = 2$.[[zigzag f and g]]On which intervals should you use $g(x) - f(x)$ to find the total area between the graphs? ;; $(0, 1)$ and $(4, 7)$ ;; $(1, 4)$ and $(7, 8)$ ;; $(2, 6)$ only ;; $(0, 2)$ and $(6, 8)$ ;; Use top minus bottom. The line $g$ is above $f$ from $x = 0$ to $x = 1$ and from $x = 4$ to $x = 7$. The choice with $(2, 6)$ shows where $f$ is decreasing, which is not the same thing.
? L N The graphs of $f$ and $g$ meet at $x = a$, $x = b$ and $x = c$, with $a < b < c$. On $(a, b)$, $f > g$. On $(b, c)$, $g > f$. Which expression gives the total area between the graphs? ;; $\displaystyle\int_a^b (f - g)\,dx + \int_b^c (g - f)\,dx$ ;; $\displaystyle\int_a^c (f - g)\,dx$ ;; $\displaystyle\int_a^b (f - g)\,dx + \int_b^c (f - g)\,dx$ ;; $\left|\displaystyle\int_a^c (f - g)\,dx\right|$ ;; Split at $x = b$, where the graphs cross, and use top minus bottom on each part. The other choices let positive and negative parts cancel.
? M N What is the total area of the regions bounded by $y = x^3 - 3x$ and $y = x$? ;; $8$ ;; $0$ ;; $4$ ;; $16$ ;; $x^3 - 3x = x$ gives $x = -2, 0, 2$. By symmetry the area is $2\int_0^2 (4x - x^3)\,dx = 2(8 - 4) = 8$. The single integral from $-2$ to $2$ gives $0$. %% 2*I(Abs(x**3-4*x),0,2) ~ 8
? H N What is the total area of the regions bounded by $y = x^3 - x^2$ and $y = 2x$? ;; $\dfrac{37}{12}$ ;; $\dfrac{9}{4}$ ;; $\dfrac{8}{3}$ ;; $\dfrac{5}{12}$ ;; They meet at $x = -1, 0, 2$. $\int_{-1}^0 (x^3 - x^2 - 2x)\,dx = \frac{5}{12}$ and $\int_0^2 (2x - x^3 + x^2)\,dx = \frac{8}{3}$. The sum is $\frac{37}{12}$. The choice $\frac{9}{4}$ comes from subtracting them. %% I(Abs(x**3-x**2-2*x),-1,0)+I(Abs(x**3-x**2-2*x),0,2) ~ 37/12 ; 8/3-5/12 ~ 9/4
? M N What is the total area between $y = \sin x$ and $y = \cos x$ on $[0, \pi]$? ;; $2\sqrt{2}$ ;; $2$ ;; $\sqrt{2} + 1$ ;; $\sqrt{2} - 1$ ;; The graphs cross at $x = \frac{\pi}{4}$. The two parts are $\sqrt{2} - 1$ and $\sqrt{2} + 1$, so the total is $2\sqrt{2}$. Without splitting you get $2$. %% I(Abs(sin(x)-cos(x)),0,pi) ~ 2*sqrt(2) ; I(sin(x)-cos(x),0,pi) ~ 2
? H N $f$ and $g$ are continuous on $[0, 5]$, and $\displaystyle\int_0^5 \left(f(x) - g(x)\right)dx = 0$. The total area between the graphs on $[0, 5]$ is $6$. Which statement must be true? ;; The graphs cross at least once in $(0, 5)$ ;; $f(x) = g(x)$ for every $x$ in $[0, 5]$ ;; $\displaystyle\int_0^5 f(x)\,dx = 6$ ;; The graphs cross exactly once in $(0, 5)$, at $x = 2.5$ ;; The area is not $0$, so $f - g$ is not always $0$. Its integral is $0$, so it must be positive in some places and negative in others. The graphs cross, but we do not know where or how many times.
? M N The graphs of $f$ and $g$ cross only at $x = 2$ on $[0, 6]$.¶¶| | from $0$ to $2$ | from $2$ to $6$ |¶|---|---|---|¶| integral of $f$ | $5$ | $4$ |¶| integral of $g$ | $2$ | $11$ |¶¶What is the total area between the graphs on $[0, 6]$? ;; $10$ ;; $4$ ;; $-4$ ;; $22$ ;; On $[0, 2]$ the area is $5 - 2 = 3$. On $[2, 6]$ it is $11 - 4 = 7$. The total is $3 + 7 = 10$. %% (5-2)+(11-4) ~ 10
? M C What is the total area between $y = x\cos x$ and $y = \dfrac{x}{3}$ on $[0, 5]$? ;; $10.160$ ;; $-9.678$ ;; $9.678$ ;; $5.511$ ;; Use the absolute value: $\int_0^5 \left|x\cos x - \frac{x}{3}\right|dx \approx 10.160$. The value $9.678$ comes from putting the absolute value outside the integral. %% I(Abs(x*cos(x)-x/3),0,5) ~ 10.1603 ; I(x*cos(x)-x/3,0,5) ~ -9.6776
? H C What is the total area of the regions bounded by $y = x^3 - 3x^2 + 1$ and $y = x - 1$? ;; $8.378$ ;; $3.992$ ;; $2.193$ ;; $6.185$ ;; The graphs meet at $x \approx -0.8608$, $0.7459$ and $3.1149$. The two areas are about $2.193$ and $6.185$, and their sum is $8.378$. The choice $3.992$ comes from subtracting them. %% I(Abs(x**3-3*x**2-x+2),-.86081,.74590)+I(Abs(x**3-3*x**2-x+2),.74590,3.11491) ~ 8.378 ; (-.86081)**3-3*.86081**2+1 ~ -1.86081 ; .7459**3-3*.7459**2+1 ~ -.2541 ; 3.11491**3-3*3.11491**2+1 ~ 2.11491
! N Two regions
Let $f(x) = x^3 - 5x^2$ and $g(x) = -4x$.

**Part A** Find all values of $x$ where the graphs of $f$ and $g$ meet.

**Part B** Find the total area of the two regions bounded by the graphs.

**Part C** Find $\displaystyle\int_0^4 \left(f(x) - g(x)\right)dx$. Explain why this is not the area from Part B.
- A: x = 0, 1 and 4
- B: Splits at x = 1 and uses top minus bottom on each part
- B: 71/6
- C: -32/3, and explains that the positive part and the negative part cancel
>
**A** $x^3 - 5x^2 + 4x = x(x - 1)(x - 4) = 0$, so $x = 0, 1, 4$.

**B** $\displaystyle\int_0^1 (x^3 - 5x^2 + 4x)\,dx = \frac{7}{12}$ and $\displaystyle\int_1^4 (-x^3 + 5x^2 - 4x)\,dx = \frac{45}{4}$. The total is $\dfrac{7}{12} + \dfrac{45}{4} = \dfrac{71}{6}$.

**C** The integral is $\dfrac{7}{12} - \dfrac{45}{4} = -\dfrac{32}{3}$. On $(1, 4)$ the graph of $f$ is below $g$, so that part is negative. It cancels with the positive part, so the integral is not the area.
%% I(Abs(x**3-5*x**2+4*x),0,1)+I(Abs(x**3-5*x**2+4*x),1,4) ~ 71/6 ; I(x**3-5*x**2+4*x,0,4) ~ -32/3 ; I(x**3-5*x**2+4*x,0,1) ~ 7/12
# 8.7 Volumes with Cross Sections: Squares and Rectangles | more
? L N The shaded region is the base of a solid. The slices shown, perpendicular to the $x$-axis, are the bases of **squares**.[[slices the region between y = sqrt(x) and y = x/2 with vertical slices]]Which integral gives the volume? ;; $\displaystyle\int_0^4 \left(\sqrt{x} - \frac{x}{2}\right)^2 dx$ ;; $\displaystyle\int_0^4 \left(\sqrt{x} - \frac{x}{2}\right)dx$ ;; $\displaystyle\int_0^4 \left(x - \frac{x^2}{4}\right)dx$ ;; $\pi\displaystyle\int_0^4 \left(\sqrt{x} - \frac{x}{2}\right)^2 dx$ ;; The side of each square is top minus bottom, $\sqrt{x} - \frac{x}{2}$. Subtract first, then square. There is no $\pi$, because nothing is round.
? M N The shaded region is the base of a solid. Slices perpendicular to the $x$-axis are **squares**.[[slices the region between y = sqrt(x) and y = x/2 with vertical slices]]What is the volume? ;; $\dfrac{8}{15}$ ;; $\dfrac{8}{3}$ ;; $\dfrac{4}{3}$ ;; $\dfrac{16}{9}$ ;; $\int_0^4 \left(x - x^{3/2} + \frac{x^2}{4}\right)dx = 8 - \frac{64}{5} + \frac{16}{3} = \frac{8}{15}$. The choice $\frac{8}{3}$ comes from $x - \frac{x^2}{4}$, which misses the middle term. %% I((sqrt(x)-x/2)**2,0,4) ~ 8/15 ; I(x-x**2/4,0,4) ~ 8/3
? L N A solid lies between $x = 0$ and $x = 2$. The area of its cross section at $x$ is $A(x) = 3x^2$. What is the volume? ;; $8$ ;; $12$ ;; $24$ ;; $4$ ;; Volume is the integral of the cross-section area: $\int_0^2 3x^2\,dx = 8$. $A(x)$ is already an area, so do not square it. %% I(3*x**2,0,2) ~ 8
? M N The base of a solid is the triangle bounded by $x + y = 4$ and the two axes. Slices perpendicular to the $x$-axis are squares. What is the volume? ;; $\dfrac{64}{3}$ ;; $8$ ;; $64$ ;; $\dfrac{32}{3}$ ;; The side is $4 - x$, so $V = \int_0^4 (4 - x)^2\,dx = \frac{64}{3}$. The choice $8$ is the area of the base. %% I((4-x)**2,0,4) ~ 64/3
? M N The base of a solid is bounded by $y = 2x$, $y = 0$ and $x = 3$. Slices perpendicular to the $x$-axis are rectangles. At each $x$, the height of the rectangle is $x$. What is the volume? ;; $18$ ;; $36$ ;; $9$ ;; $27$ ;; The area of a slice is width times height, $2x \cdot x = 2x^2$. $V = \int_0^3 2x^2\,dx = 18$. The choice $36$ uses squares. %% I(2*x*x,0,3) ~ 18 ; I((2*x)**2,0,3) ~ 36
? M N A solid is $6$ cm long. The area $A(x)$ of its cross section is measured at four places.¶¶| $x$ (cm) | $0$ | $2$ | $4$ | $6$ |¶|---|---|---|---|---|¶| $A(x)$ (cm²) | $5$ | $9$ | $8$ | $4$ |¶¶What is the trapezoidal estimate of the volume with three subintervals? ;; $43$ cm³ ;; $52$ cm³ ;; $44$ cm³ ;; $42$ cm³ ;; $2 \cdot \frac{5 + 9}{2} + 2 \cdot \frac{9 + 8}{2} + 2 \cdot \frac{8 + 4}{2} = 14 + 17 + 12 = 43$. The left sum is $44$ and the right sum is $42$. %% 14+17+12 ~ 2*(5/2+9+8+4/2) ; 2*(5+9+8) ~ 44 ; 2*(9+8+4) ~ 42
? H N The base of a solid is bounded by $y = x^2$ and $y = 4$. Slices perpendicular to the **$y$-axis** are squares. What is the volume? ;; $32$ ;; $8$ ;; $\dfrac{512}{15}$ ;; $64$ ;; At height $y$ the slice goes from $x = -\sqrt{y}$ to $x = \sqrt{y}$, so the side is $2\sqrt{y}$. $V = \int_0^4 4y\,dy = 32$. The choice $8$ uses side $\sqrt{y}$, and $\frac{512}{15}$ uses slices perpendicular to the $x$-axis. %% I((2*sqrt(x))**2,0,4) ~ 32 ; 2*I((4-x**2)**2,0,2) ~ 512/15
? H N The base of a solid is bounded by $y = 4 - x^2$ and $y = 0$. Slices perpendicular to the $x$-axis are squares. A student writes $V = \left(\displaystyle\int_{-2}^2 (4 - x^2)\,dx\right)^2$. What is the mistake? ;; The student should square the side first and then integrate ;; The student should use the limits $0$ and $4$ ;; The student should multiply by $\pi$ ;; The student should use $(x^2 - 4)$ for the side ;; The area of each slice is $(4 - x^2)^2$. The volume adds up these areas, so $V = \int_{-2}^2 (4 - x^2)^2\,dx$. Squaring at the end gives the square of the area of the base.
? M C The base of a solid is bounded by $y = \ln(x + 1)$, $y = 0$ and $x = 4$. Slices perpendicular to the $x$-axis are squares. What is the volume? ;; $4.857$ ;; $4.047$ ;; $16.380$ ;; $15.259$ ;; $V = \int_0^4 \left(\ln(x + 1)\right)^2 dx \approx 4.857$. The choice $4.047$ is the area of the base. %% I(log(x+1)**2,0,4) ~ 4.8571 ; I(log(x+1),0,4) ~ 4.0472
? H C The base of a solid is the first-quadrant region bounded by $y = \cos x$, $y = \dfrac{x}{2}$ and the $y$-axis. Slices perpendicular to the $x$-axis are squares. What is the volume? ;; $0.429$ ;; $0.592$ ;; $0.645$ ;; $1.347$ ;; The curves meet at $x \approx 1.0299$. $V = \int_0^{1.0299} \left(\cos x - \frac{x}{2}\right)^2 dx \approx 0.429$. The choice $0.645$ comes from $\cos^2 x - \frac{x^2}{4}$. %% cos(1.02987) ~ 1.02987/2 ; I((cos(x)-x/2)**2,0,1.02987) ~ .4289 ; I(cos(x)**2-x**2/4,0,1.02987) ~ .6446
! N A solid with square slices
Let $R$ be the region bounded by $y = 2x$ and $y = x^2$.

![Graph of the region R between y = 2x and y = x^2](/course-img/ap-calc/u8-region.svg)

**Part A** Find the area of $R$.

**Part B** $R$ is the base of a solid. Slices perpendicular to the $x$-axis are squares. Find the volume.

**Part C** $R$ is the base of a different solid. Slices perpendicular to the $y$-axis are squares. Write, but do not evaluate, an integral for its volume.
- A: 4/3
- B: Integral of (2x - x^2)^2 from 0 to 2
- B: 16/15
- C: Integral of (sqrt(y) - y/2)^2 from y = 0 to y = 4
>
**A** $\displaystyle\int_0^2 (2x - x^2)\,dx = 4 - \frac{8}{3} = \frac{4}{3}$.

**B** $\displaystyle\int_0^2 (2x - x^2)^2\,dx = \int_0^2 (4x^2 - 4x^3 + x^4)\,dx = \frac{32}{3} - 16 + \frac{32}{5} = \frac{16}{15}$.

**C** At height $y$, the right edge is $x = \sqrt{y}$ and the left edge is $x = \dfrac{y}{2}$. So $V = \displaystyle\int_0^4 \left(\sqrt{y} - \frac{y}{2}\right)^2 dy$.
%% I(2*x-x**2,0,2) ~ 4/3 ; I((2*x-x**2)**2,0,2) ~ 16/15 ; sqrt(4) ~ 4/2
# 8.8 Volumes with Cross Sections: Triangles and Semicircles | more
? L N The cross sections of a solid are semicircles, and the **diameter** of each one is $s$. What is the area of a cross section? ;; $\dfrac{\pi s^2}{8}$ ;; $\dfrac{\pi s^2}{2}$ ;; $\dfrac{\pi s^2}{4}$ ;; $\pi s^2$ ;; The radius is $\frac{s}{2}$, so the area is $\frac{1}{2}\pi\left(\frac{s}{2}\right)^2 = \frac{\pi s^2}{8}$. %% pi*(x/2)**2/2 ~ pi*x**2/8
? M N The shaded region is the base of a solid. The slices shown, perpendicular to the $x$-axis, are the diameters of **semicircles**.[[slices the region between y = sqrt(x) and y = x/2 with vertical slices]]What is the volume? ;; $\dfrac{\pi}{15}$ ;; $\dfrac{4\pi}{15}$ ;; $\dfrac{8\pi}{15}$ ;; $\dfrac{2\pi}{15}$ ;; $\int_0^4 \left(\sqrt{x} - \frac{x}{2}\right)^2 dx = \frac{8}{15}$. Multiply by $\frac{\pi}{8}$ to get $\frac{\pi}{15}$. The choice $\frac{4\pi}{15}$ uses the slice as the radius. %% pi/8*I((sqrt(x)-x/2)**2,0,4) ~ pi/15
? L N The base of a solid is bounded by $y = 4 - x^2$ and $y = 0$. Slices perpendicular to the $x$-axis are equilateral triangles. Which integral gives the volume? ;; $\dfrac{\sqrt{3}}{4}\displaystyle\int_{-2}^2 (4 - x^2)^2\,dx$ ;; $\dfrac{\sqrt{3}}{4}\displaystyle\int_{-2}^2 (4 - x^2)\,dx$ ;; $\dfrac{\sqrt{3}}{2}\displaystyle\int_{-2}^2 (4 - x^2)^2\,dx$ ;; $\dfrac{1}{2}\displaystyle\int_{-2}^2 (4 - x^2)^2\,dx$ ;; An equilateral triangle with side $s$ has area $\frac{\sqrt{3}}{4}s^2$, and here $s = 4 - x^2$.
? M N The base of a solid is bounded by $y = \dfrac{2}{x}$, $y = 0$, $x = 1$ and $x = 4$. Slices perpendicular to the $x$-axis are equilateral triangles. What is the volume? ;; $\dfrac{3\sqrt{3}}{4}$ ;; $\dfrac{3\sqrt{3}}{2}$ ;; $3$ ;; $\dfrac{3\pi}{8}$ ;; $\frac{\sqrt{3}}{4}\int_1^4 \frac{4}{x^2}\,dx = \frac{\sqrt{3}}{4} \cdot 3$. The choice $3$ is for squares and $\frac{3\pi}{8}$ is for semicircles. %% sqrt(3)/4*I(4/x**2,1,4) ~ 3*sqrt(3)/4
? M N The base of a solid is the circle $x^2 + y^2 = 9$. Slices perpendicular to the $x$-axis are semicircles with their diameters on the base. What is the volume? ;; $18\pi$ ;; $36\pi$ ;; $72\pi$ ;; $9\pi$ ;; $s = 2\sqrt{9 - x^2}$, so $V = \frac{\pi}{8}\int_{-3}^3 4(9 - x^2)\,dx = \frac{\pi}{2}(36) = 18\pi$. This makes sense: the solid is half of a ball with radius $3$. %% pi/8*2*I(4*(9-x**2),0,3) ~ 18*pi ; 2*pi*27/3 ~ 18*pi
? M N The base of a solid is bounded by $y = \sqrt{\sin x}$ and $y = 0$ for $0 \le x \le \pi$. Slices perpendicular to the $x$-axis are isosceles right triangles with the **hypotenuse** on the base. What is the volume? ;; $\dfrac{1}{2}$ ;; $1$ ;; $2$ ;; $\dfrac{\pi}{4}$ ;; With hypotenuse $s$ the height is $\frac{s}{2}$, so the area is $\frac{s^2}{4}$. $V = \frac{1}{4}\int_0^{\pi} \sin x\,dx = \frac{2}{4} = \frac{1}{2}$. The choice $1$ uses $\frac{s^2}{2}$, which is for a leg on the base. %% I(sin(x),0,pi)/4 ~ 1/2
? H N A solid has slices that are isosceles right triangles with a **leg** on the base, and its volume is $12$. Another solid has the same base and the same slice direction, but its slices are equilateral triangles. What is its volume? ;; $6\sqrt{3}$ ;; $3\sqrt{3}$ ;; $12\sqrt{3}$ ;; $12$ ;; $\frac{1}{2}\int s^2 = 12$, so $\int s^2 = 24$. Then $\frac{\sqrt{3}}{4} \cdot 24 = 6\sqrt{3}$. %% sqrt(3)/4*(12*2) ~ 6*sqrt(3)
? H N The base of a solid is bounded by $y = \sqrt{x}$, $y = 0$ and $x = k$. Slices perpendicular to the $x$-axis are semicircles, and the volume is $9\pi$. What is $k$? ;; $12$ ;; $6$ ;; $18$ ;; $6\sqrt{2}$ ;; $\frac{\pi}{8}\int_0^k x\,dx = \frac{\pi k^2}{16} = 9\pi$, so $k^2 = 144$ and $k = 12$. The choice $6$ uses the slice as the radius. %% pi/8*I(x,0,12) ~ 9*pi ; pi/2*I(x,0,6) ~ 9*pi
? M C The base of a solid is bounded by $y = e^{-x^2/4}$, $y = 0$, $x = 0$ and $x = 2$. Slices perpendicular to the $x$-axis are equilateral triangles. What is the volume? ;; $0.518$ ;; $0.470$ ;; $1.036$ ;; $1.196$ ;; $s^2 = \left(e^{-x^2/4}\right)^2 = e^{-x^2/2}$. $V = \frac{\sqrt{3}}{4}\int_0^2 e^{-x^2/2}\,dx \approx 0.518$. The choice $1.196$ is for squares. %% sqrt(3)/4*I(exp(-x**2/4)**2,0,2) ~ .518 ; pi/8*I(exp(-x**2/2),0,2) ~ .4698
? H C The base of a solid is the region bounded by $y = 4 - x^2$ and $y = x$. Slices perpendicular to the $x$-axis are semicircles. What is the volume? ;; $15.598$ ;; $39.719$ ;; $31.195$ ;; $62.391$ ;; The curves meet at $x \approx -2.5616$ and $x \approx 1.5616$. $V = \frac{\pi}{8}\int_{-2.5616}^{1.5616} (4 - x^2 - x)^2\,dx \approx 15.598$. The choice $62.391$ uses the slice as the radius. %% pi/8*I((4-x**2-x)**2,(-1-sqrt(17))/2,(-1+sqrt(17))/2) ~ 15.5977
! C One base, two solids
Let $R$ be the region bounded by $y = 1 + \sin x$, $y = 0$, $x = 0$ and $x = \pi$.

**Part A** Find the area of $R$.

**Part B** $R$ is the base of a solid. Slices perpendicular to the $x$-axis are semicircles with their diameters on $R$. Find the volume.

**Part C** $R$ is the base of a second solid. Slices perpendicular to the $x$-axis are isosceles right triangles with a leg on $R$. Find the volume, and say which solid is larger.
- A: 5.142
- B: Pi/8 times the integral of (1 + sin x)^2 from 0 to pi
- B: 3.421
- C: 4.356, and the second solid is larger
>
**A** $\displaystyle\int_0^{\pi} (1 + \sin x)\,dx = \pi + 2 \approx 5.142$.

**B** $\dfrac{\pi}{8}\displaystyle\int_0^{\pi} (1 + \sin x)^2\,dx \approx \dfrac{\pi}{8}(8.712) \approx 3.421$.

**C** $\dfrac{1}{2}\displaystyle\int_0^{\pi} (1 + \sin x)^2\,dx \approx 4.356$. The second solid is larger, because $\dfrac{1}{2} > \dfrac{\pi}{8}$.
%% I(1+sin(x),0,pi) ~ 5.1416 ; pi/8*I((1+sin(x))**2,0,pi) ~ 3.4213 ; I((1+sin(x))**2,0,pi)/2 ~ 4.3562
# 8.9 Volume with Disc Method: Revolving Around the x- or y-Axis | more
? M N The shaded region $R$ is under the graph of $f$ from $x = 0$ to $x = 5$.[[cone f with the region R under it]]$R$ is revolved about the $x$-axis. What is the volume? ;; $27\pi$ ;; $45\pi$ ;; $\dfrac{21\pi}{2}$ ;; $18\pi$ ;; $\pi\int_0^3 x^2\,dx + \pi\int_3^5 3^2\,dx = 9\pi + 18\pi = 27\pi$. The solid is a cone joined to a cylinder. The choice $\frac{21\pi}{2}$ forgets to square the radius. %% pi*I(x**2,0,3)+pi*9*2 ~ 27*pi ; 4.5+6 ~ 21/2
? L N $f(x) \ge 0$ on $[a, b]$. The region under the graph of $f$ is revolved about the $x$-axis. Which expression gives the volume? ;; $\pi\displaystyle\int_a^b \left(f(x)\right)^2 dx$ ;; $\pi\displaystyle\int_a^b f(x)\,dx$ ;; $2\pi\displaystyle\int_a^b f(x)\,dx$ ;; $\pi\left(\displaystyle\int_a^b f(x)\,dx\right)^2$ ;; Each slice is a disc with radius $f(x)$ and area $\pi (f(x))^2$. Add up the areas with an integral.
? L N The region bounded by $y = \dfrac{1}{x}$, $y = 0$, $x = 1$ and $x = 4$ is revolved about the $x$-axis. What is the volume? ;; $\dfrac{3\pi}{4}$ ;; $\pi\ln 4$ ;; $\dfrac{15\pi}{16}$ ;; $\dfrac{3}{4}$ ;; $\pi\int_1^4 \frac{1}{x^2}\,dx = \pi\left[-\frac{1}{x}\right]_1^4 = \frac{3\pi}{4}$. The choice $\pi\ln 4$ forgets to square the radius. %% pi*I(1/x**2,1,4) ~ 3*pi/4
? M N The first-quadrant region bounded by $y = x^2$, $y = 9$ and the $y$-axis is revolved about the **$y$-axis**. What is the volume? ;; $\dfrac{81\pi}{2}$ ;; $\dfrac{243\pi}{5}$ ;; $18\pi$ ;; $81\pi$ ;; The radius is $x = \sqrt{y}$, so $V = \pi\int_0^9 y\,dy = \frac{81\pi}{2}$. The choice $18\pi$ comes from $\pi\int_0^9 \sqrt{y}\,dy$, without squaring. %% pi*I(x,0,9) ~ 81*pi/2 ; I(sqrt(x),0,9) ~ 18
? M N The region bounded by $y = \sqrt{9 - x^2}$ and the $x$-axis is revolved about the $x$-axis. What is the volume? ;; $36\pi$ ;; $18\pi$ ;; $9\pi$ ;; $\dfrac{9\pi^2}{2}$ ;; $\pi\int_{-3}^3 (9 - x^2)\,dx = \pi(54 - 18) = 36\pi$. This is a sphere with radius $3$: $\frac{4}{3}\pi(27) = 36\pi$. %% 2*pi*I(9-x**2,0,3) ~ 36*pi
? M N The region bounded by $y = \sqrt{\sin x}$ and $y = 0$ for $0 \le x \le \pi$ is revolved about the $x$-axis. What is the volume? ;; $2\pi$ ;; $2$ ;; $\dfrac{\pi^2}{2}$ ;; $4\pi$ ;; $R^2 = \sin x$, so $V = \pi\int_0^{\pi} \sin x\,dx = 2\pi$. The choice $\frac{\pi^2}{2}$ comes from $\sin^2 x$. %% pi*I(sin(x),0,pi) ~ 2*pi ; pi*I(sin(x)**2,0,pi) ~ pi**2/2
? H N The region between the graph of $f$ and the $x$-axis on $[0, 6]$ is revolved about the $x$-axis.¶¶| $x$ | $0$ | $2$ | $4$ | $6$ |¶|---|---|---|---|---|¶| $f(x)$ | $1$ | $3$ | $2$ | $4$ |¶¶What is the trapezoidal estimate of the volume with three subintervals? ;; $43\pi$ ;; $15\pi$ ;; $28\pi$ ;; $225\pi$ ;; First square the radii: $1, 9, 4, 16$. The trapezoidal sum is $10 + 13 + 20 = 43$, so $V \approx 43\pi$. The choice $15\pi$ forgets to square. %% 1+2*9+2*4+16 ~ 43 ; 1+2*3+2*2+4 ~ 15 ; 2*(1+9+4) ~ 28
? H N The region bounded by $y = \dfrac{1}{\sqrt{x}}$, $y = 0$, $x = 1$ and $x = k$, where $k > 1$, is revolved about the $x$-axis. The volume is $4\pi$. What is $k$? ;; $e^4$ ;; $9$ ;; $e^2$ ;; $5$ ;; $\pi\int_1^k \frac{1}{x}\,dx = \pi\ln k = 4\pi$, so $k = e^4$. The choice $9$ comes from integrating $\frac{1}{\sqrt{x}}$ without squaring. %% log(exp(4)) ~ 4 ; I(1/sqrt(x),1,9) ~ 4
? M C The region bounded by $y = e^{-x^2}$, $y = 0$, $x = 0$ and $x = 1.5$ is revolved about the $x$-axis. What is the volume? ;; $1.963$ ;; $0.625$ ;; $2.690$ ;; $3.927$ ;; $V = \pi\int_0^{1.5} \left(e^{-x^2}\right)^2 dx \approx 1.963$. The choice $0.625$ forgets $\pi$, and $2.690$ forgets to square. %% pi*I(exp(-2*x**2),0,1.5) ~ 1.9634 ; pi*I(exp(-x**2),0,1.5) ~ 2.6898
? H C The region bounded by $y = e^x - 1$, $y = 3$ and the $y$-axis is revolved about the **$y$-axis**. What is the volume? ;; $8.158$ ;; $2.597$ ;; $7.996$ ;; $30.129$ ;; Solve for $x$: $x = \ln(y + 1)$. $V = \pi\int_0^3 \left(\ln(y + 1)\right)^2 dy \approx 8.158$. The choice $30.129$ revolves about the $x$-axis. %% pi*I(log(x+1)**2,0,3) ~ 8.1584 ; pi*I(9-(exp(x)-1)**2,0,log(4)) ~ 30.129
! N One region, two axes
Let $R$ be the first-quadrant region bounded by $y = \sqrt{4 - x}$ and the two axes.

**Part A** Find the volume when $R$ is revolved about the $x$-axis.

**Part B** Write, but do not evaluate, an integral for the volume when $R$ is revolved about the $y$-axis.

**Part C** The plane $x = k$ cuts the solid from Part A into two parts with equal volume. Find $k$.
- A: 8 pi
- B: Pi times the integral of (4 - y^2)^2 from y = 0 to y = 2
- C: Sets the volume from 0 to k equal to 4 pi
- C: k = 4 - 2 sqrt(2)
>
**A** $\pi\displaystyle\int_0^4 (4 - x)\,dx = \pi(16 - 8) = 8\pi$.

**B** $y = \sqrt{4 - x}$ gives $x = 4 - y^2$. So $V = \pi\displaystyle\int_0^2 (4 - y^2)^2\,dy$.

**C** $\pi\displaystyle\int_0^k (4 - x)\,dx = 4\pi$ gives $4k - \dfrac{k^2}{2} = 4$, or $k^2 - 8k + 8 = 0$. So $k = 4 \pm 2\sqrt{2}$. Only $k = 4 - 2\sqrt{2} \approx 1.172$ is between $0$ and $4$.
%% pi*I(4-x,0,4) ~ 8*pi ; I(4-x,0,4-2*sqrt(2)) ~ 4
# 8.10 Volume with Disc Method: Revolving Around Other Axes | more
? L N The shaded region $R$ is revolved about the line $y = 1$.[[offset the region R between y = 1 + sqrt(x) and y = 1]]Which integral gives the volume? ;; $\pi\displaystyle\int_0^4 \left(\sqrt{x}\right)^2 dx$ ;; $\pi\displaystyle\int_0^4 \left(1 + \sqrt{x}\right)^2 dx$ ;; $\pi\displaystyle\int_1^3 \left(\sqrt{x}\right)^2 dx$ ;; $\pi\displaystyle\int_0^4 \left(2 + \sqrt{x}\right)^2 dx$ ;; The radius is the distance from the curve to the axis of rotation: $(1 + \sqrt{x}) - 1 = \sqrt{x}$. The limits are $x$-values, from $0$ to $4$.
? M N The shaded region $R$ is revolved about the line $y = 1$.[[offset the region R between y = 1 + sqrt(x) and y = 1]]What is the volume? ;; $8\pi$ ;; $\dfrac{68\pi}{3}$ ;; $\dfrac{16\pi}{3}$ ;; $\dfrac{56\pi}{3}$ ;; The radius is $\sqrt{x}$, so $V = \pi\int_0^4 x\,dx = 8\pi$. The choice $\frac{68\pi}{3}$ uses $1 + \sqrt{x}$ as the radius, which is the distance to the $x$-axis. %% pi*I((1+sqrt(x)-1)**2,0,4) ~ 8*pi ; I((1+sqrt(x))**2,0,4) ~ 68/3 ; I((1+sqrt(x))**2-1,0,4) ~ 56/3
? L N The region between the curve $x = y^2$ and the line $x = -2$, for $0 \le y \le 3$, is revolved about the line $x = -2$. What is the radius of the disc at height $y$? ;; $y^2 + 2$ ;; $y^2 - 2$ ;; $y^2$ ;; $\sqrt{y} + 2$ ;; Radius = right minus left $= y^2 - (-2) = y^2 + 2$.
? M N The region bounded by $y = x^2 + 1$ and $y = 5$ is revolved about the line $y = 5$. What is the volume? ;; $\dfrac{512\pi}{15}$ ;; $\dfrac{256\pi}{15}$ ;; $\dfrac{32\pi}{3}$ ;; $\dfrac{512}{15}$ ;; The curves meet at $x = \pm 2$ and the radius is $5 - (x^2 + 1) = 4 - x^2$. $V = \pi\int_{-2}^2 (4 - x^2)^2\,dx = \frac{512\pi}{15}$. The choice $\frac{256\pi}{15}$ uses only half of the region. %% 2*pi*I((5-(x**2+1))**2,0,2) ~ 512*pi/15
? M N The region bounded by $y = x^2$, $y = 0$ and $x = 1$ is revolved about the line $x = 1$. What is the volume? ;; $\dfrac{\pi}{6}$ ;; $\dfrac{\pi}{3}$ ;; $\dfrac{\pi}{2}$ ;; $\dfrac{\pi}{5}$ ;; The radius is $1 - \sqrt{y}$. $V = \pi\int_0^1 (1 - 2\sqrt{y} + y)\,dy = \pi\left(1 - \frac{4}{3} + \frac{1}{2}\right) = \frac{\pi}{6}$. The choice $\frac{\pi}{3}$ forgets to square, and $\frac{\pi}{2}$ revolves about the $y$-axis. %% pi*I((1-sqrt(x))**2,0,1) ~ pi/6 ; I(1-sqrt(x),0,1) ~ 1/3 ; I(1-x,0,1) ~ 1/2
? M N The region bounded by $y = \cos x$, $y = 1$ and $x = \dfrac{\pi}{2}$ is revolved about the line $y = 1$. What is the volume? ;; $\pi\left(\dfrac{3\pi}{4} - 2\right)$ ;; $\dfrac{\pi^2}{4}$ ;; $\pi\left(\dfrac{\pi}{2} - 1\right)$ ;; $\pi\left(\dfrac{3\pi}{4} + 2\right)$ ;; $\pi\int_0^{\pi/2} (1 - 2\cos x + \cos^2 x)\,dx = \pi\left(\frac{\pi}{2} - 2 + \frac{\pi}{4}\right)$. The choice $\frac{\pi^2}{4}$ comes from $1 - \cos^2 x$, which is for the $x$-axis. %% I((1-cos(x))**2,0,pi/2) ~ 3*pi/4-2 ; I(1-cos(x)**2,0,pi/2) ~ pi/4
? H N The region bounded by $y = x^3$, $y = 8$ and the $y$-axis is revolved about the line $y = 8$. A student writes $V = \pi\displaystyle\int_0^2 (64 - x^6)\,dx$. What is the mistake? ;; The student revolved about the $x$-axis. The integrand should be $(8 - x^3)^2$ ;; The limits should be $0$ and $8$ ;; The integrand should be $(8 + x^3)^2$ ;; There is no mistake, because $64 - x^6 = (8 - x^3)^2$ ;; The region touches the axis $y = 8$, so each slice is a disc with radius $8 - x^3$. Remember that $(8 - x^3)^2$ is not the same as $64 - x^6$.
? H N The region bounded by $y = x$, $y = k$ and the $y$-axis, where $k > 0$, is revolved about the line $y = k$. The volume is $72\pi$. What is $k$? ;; $6$ ;; $12$ ;; $\sqrt[3]{72}$ ;; $9$ ;; $V = \pi\int_0^k (k - x)^2\,dx = \frac{\pi k^3}{3} = 72\pi$, so $k^3 = 216$ and $k = 6$. %% pi*I((6-x)**2,0,6) ~ 72*pi
? M C The region bounded by $y = e^{x/2}$, $y = 3$ and the $y$-axis is revolved about the line $y = 3$. What is the volume? ;; $11.860$ ;; $36.992$ ;; $8.142$ ;; $13.525$ ;; The curves meet at $x = 2\ln 3 \approx 2.197$. $V = \pi\int_0^{2.197} \left(3 - e^{x/2}\right)^2 dx \approx 11.860$. The choice $13.525$ uses $3$ as the upper limit, but that is a $y$-value. %% pi*I((3-exp(x/2))**2,0,2*log(3)) ~ 11.8596 ; pi*I((3-exp(x/2))**2,0,3) ~ 13.5254
? H C The region bounded by $y = \ln x$, $y = 0$ and $x = 4$ is revolved about the line $x = 4$. What is the volume? ;; $17.847$ ;; $46.121$ ;; $8.158$ ;; $7.996$ ;; The axis is vertical, so use $x = e^y$. The radius is $4 - e^y$ for $0 \le y \le \ln 4$. $V = \pi\int_0^{\ln 4} (4 - e^y)^2\,dy \approx 17.847$. The choice $46.121$ revolves about the $y$-axis, and $8.158$ about the $x$-axis. %% pi*I((4-exp(x))**2,0,log(4)) ~ 17.8465 ; pi*I(16-exp(2*x),0,log(4)) ~ 46.1208 ; pi*I(log(x)**2,1,4) ~ 8.1584
! N Discs around different lines
Let $R$ be the region bounded by $y = \sqrt{x}$, $y = 3$ and the $y$-axis.

**Part A** Find the volume when $R$ is revolved about the line $y = 3$.

**Part B** Find the volume when $R$ is revolved about the $y$-axis.

**Part C** Explain why the disc method cannot be used when $R$ is revolved about the line $y = 5$.
- A: Pi times the integral of (3 - sqrt(x))^2 from 0 to 9
- A: 27 pi / 2
- B: 243 pi / 5
- C: Explains that there is a gap between R and the line y = 5, so each slice has a hole
>
**A** $\pi\displaystyle\int_0^9 \left(3 - \sqrt{x}\right)^2 dx = \pi\int_0^9 \left(9 - 6\sqrt{x} + x\right)dx = \pi\left(81 - 108 + \frac{81}{2}\right) = \frac{27\pi}{2}$.

**B** The radius is $x = y^2$. $\pi\displaystyle\int_0^3 y^4\,dy = \frac{243\pi}{5}$.

**C** The top of $R$ is $y = 3$. There is a gap of $2$ units between $R$ and the line $y = 5$. So each slice is a washer with a hole of radius $2$, not a full disc.
%% I((3-sqrt(x))**2,0,9) ~ 27/2 ; I(x**4,0,3) ~ 243/5 ; 5-3 ~ 2
# 8.11 Volume with Washer Method: Revolving Around the x- or y-Axis | more
? L N The shaded region $R$ is revolved about the **$x$-axis**.[[region the region R between y = 2x and y = x^2]]Which integral gives the volume? ;; $\pi\displaystyle\int_0^2 (4x^2 - x^4)\,dx$ ;; $\pi\displaystyle\int_0^2 (2x - x^2)^2\,dx$ ;; $\pi\displaystyle\int_0^4 (4x^2 - x^4)\,dx$ ;; $\pi\displaystyle\int_0^2 (2x^2 - x^4)\,dx$ ;; The outer radius is $2x$ and the inner radius is $x^2$. Square each one, then subtract: $(2x)^2 - (x^2)^2 = 4x^2 - x^4$. %% (2*x)**2-(x**2)**2 ~ 4*x**2-x**4
? M N The shaded region $R$ is revolved about the **$y$-axis**.[[region the region R between y = 2x and y = x^2]]What is the volume? ;; $\dfrac{8\pi}{3}$ ;; $\dfrac{64\pi}{15}$ ;; $\dfrac{4\pi}{3}$ ;; $\dfrac{8\pi}{15}$ ;; Outer radius $\sqrt{y}$, inner radius $\frac{y}{2}$. $V = \pi\int_0^4 \left(y - \frac{y^2}{4}\right)dy = \pi\left(8 - \frac{16}{3}\right) = \frac{8\pi}{3}$. The choice $\frac{64\pi}{15}$ is for the $x$-axis. %% pi*I(x-x**2/4,0,4) ~ 8*pi/3 ; I(4*x**2-x**4,0,2) ~ 64/15 ; I((sqrt(x)-x/2)**2,0,4) ~ 8/15
? L N A washer has outer radius $5$ and inner radius $3$. What is its area? ;; $16\pi$ ;; $4\pi$ ;; $2\pi$ ;; $34\pi$ ;; $\pi(5^2 - 3^2) = 16\pi$. The choice $4\pi$ comes from $(5 - 3)^2$, which is the most common washer mistake. %% pi*(5**2-3**2) ~ 16*pi
? M N The region bounded by $y = \sqrt{x}$ and $y = x^2$ is revolved about the $x$-axis. What is the volume? ;; $\dfrac{3\pi}{10}$ ;; $\dfrac{9\pi}{70}$ ;; $\dfrac{\pi}{3}$ ;; $\dfrac{7\pi}{10}$ ;; $\pi\int_0^1 (x - x^4)\,dx = \pi\left(\frac{1}{2} - \frac{1}{5}\right) = \frac{3\pi}{10}$. The choice $\frac{9\pi}{70}$ comes from $\left(\sqrt{x} - x^2\right)^2$. %% I(x-x**4,0,1) ~ 3/10 ; I((sqrt(x)-x**2)**2,0,1) ~ 9/70
? M N The region bounded by $y = e^x$, $y = 1$ and $x = \ln 2$ is revolved about the $x$-axis. What is the volume? ;; $\pi\left(\dfrac{3}{2} - \ln 2\right)$ ;; $\dfrac{3\pi}{2}$ ;; $\pi(1 - \ln 2)$ ;; $\pi(3 - \ln 2)$ ;; $\pi\int_0^{\ln 2} (e^{2x} - 1)\,dx = \pi\left[\frac{1}{2}e^{2x} - x\right]_0^{\ln 2} = \pi\left(\frac{3}{2} - \ln 2\right)$. The choice $\frac{3\pi}{2}$ forgets the hole. %% I(exp(2*x)-1,0,log(2)) ~ 3/2-log(2)
? H N The region bounded by $y = \ln x$, $y = 0$ and $x = e$ is revolved about the **$y$-axis**. What is the volume? ;; $\dfrac{\pi}{2}(e^2 + 1)$ ;; $\dfrac{\pi}{2}(e^2 - 1)$ ;; $\pi(e - 2)$ ;; $\pi e^2$ ;; Outer radius $e$, inner radius $e^y$, for $0 \le y \le 1$. $V = \pi\int_0^1 (e^2 - e^{2y})\,dy = \pi\left(e^2 - \frac{e^2 - 1}{2}\right) = \frac{\pi}{2}(e^2 + 1)$. The choice $\pi(e - 2)$ is for the $x$-axis. %% I(exp(2)-exp(2*x),0,1) ~ (exp(2)+1)/2 ; I(log(x)**2,1,E) ~ E-2
? M N $f(x) \ge g(x) \ge 0$ on $[a, b]$. When the region under $f$ is revolved about the $x$-axis, the volume is $20\pi$. When the region under $g$ is revolved about the $x$-axis, the volume is $12\pi$. What is the volume when the region **between** $f$ and $g$ is revolved about the $x$-axis? ;; $8\pi$ ;; $32\pi$ ;; $16\pi$ ;; It cannot be found from this information ;; $\pi\int_a^b (f^2 - g^2)\,dx = 20\pi - 12\pi = 8\pi$. The washer method takes the big solid and removes the hole. %% 20*pi-12*pi ~ 8*pi
? H N The region bounded by $y = \sqrt{x + k}$, $y = \sqrt{x}$, $x = 0$ and $x = 4$, where $k > 0$, is revolved about the $x$-axis. The volume is $20\pi$. What is $k$? ;; $5$ ;; $20$ ;; $\sqrt{5}$ ;; $25$ ;; $\pi\int_0^4 \left((x + k) - x\right)dx = 4k\pi = 20\pi$, so $k = 5$. Every washer has the same area, $k\pi$. %% pi*I(sqrt(x+5)**2-x,0,4) ~ 20*pi
? M C The region bounded by $y = \cos x$, $y = x$ and the $y$-axis is revolved about the $x$-axis. What is the volume? ;; $1.520$ ;; $0.877$ ;; $0.484$ ;; $1.258$ ;; The curves meet at $x \approx 0.7391$. $V = \pi\int_0^{0.7391} (\cos^2 x - x^2)\,dx \approx 1.520$. The choice $0.877$ comes from $(\cos x - x)^2$, and $0.484$ forgets $\pi$. %% cos(.739085) ~ .739085 ; pi*I(cos(x)**2-x**2,0,.739085) ~ 1.5202 ; pi*I((cos(x)-x)**2,0,.739085) ~ .877
? H C The region bounded by $y = \sqrt{x}$ and $y = \dfrac{x^2}{3}$ is revolved about the **$y$-axis**. What is the volume? ;; $5.881$ ;; $4.078$ ;; $2.521$ ;; $1.872$ ;; The curves meet at $(2.0801, 1.4422)$. Outer radius $\sqrt{3y}$, inner radius $y^2$. $V = \pi\int_0^{1.4422} (3y - y^4)\,dy \approx 5.881$. The choice $4.078$ is for the $x$-axis. %% pi*I(3*x-x**4,0,3**(1/3)) ~ 5.8813 ; pi*I(x-x**4/9,0,3**(2/3)) ~ 4.0779
! N Washers around the x-axis
Let $R$ be the region bounded by $y = x + 3$ and $y = x^2 + 1$.

**Part A** Find the $x$-values where the two graphs meet.

**Part B** Find the volume when $R$ is revolved about the $x$-axis.

**Part C** A student writes $V = \pi\displaystyle\int_{-1}^2 (x + 2 - x^2)^2\,dx$. Explain the mistake.
- A: x = -1 and x = 2
- B: Pi times the integral of (x + 3)^2 - (x^2 + 1)^2 from -1 to 2
- B: 117 pi / 5
- C: Explains that the radii must be squared first and then subtracted, because each slice has a hole
>
**A** $x^2 + 1 = x + 3$ gives $(x - 2)(x + 1) = 0$, so $x = -1$ and $x = 2$.

**B** $\pi\displaystyle\int_{-1}^2 \left[(x + 3)^2 - (x^2 + 1)^2\right]dx = \pi\left(39 - \frac{78}{5}\right) = \frac{117\pi}{5}$.

**C** The student subtracted the radii first and then squared. That is the volume of a solid made of discs with no hole. Each slice here is a washer, so its area is $\pi(R^2 - r^2)$, not $\pi(R - r)^2$.
%% I((x+3)**2-(x**2+1)**2,-1,2) ~ 117/5 ; I((x+3)**2,-1,2) ~ 39 ; I((x**2+1)**2,-1,2) ~ 78/5
# 8.12 Volume with Washer Method: Revolving Around Other Axes | more
? L N The shaded region $R$ is revolved about the line $y = 4$.[[region the region R between y = 2x and y = x^2]]What are the outer radius and the inner radius? ;; Outer $4 - x^2$, inner $4 - 2x$ ;; Outer $4 - 2x$, inner $4 - x^2$ ;; Outer $2x$, inner $x^2$ ;; Outer $4 + 2x$, inner $4 + x^2$ ;; The axis is above the region. The lower curve, $y = x^2$, is farther from it, so it gives the outer radius.
? M N The shaded region $R$ is revolved about the line $y = 4$.[[region the region R between y = 2x and y = x^2]]What is the volume? ;; $\dfrac{32\pi}{5}$ ;; $\dfrac{64\pi}{15}$ ;; $\dfrac{16\pi}{15}$ ;; $\dfrac{32\pi}{3}$ ;; $\pi\int_0^2 \left[(4 - x^2)^2 - (4 - 2x)^2\right]dx = \pi\int_0^2 (x^4 - 12x^2 + 16x)\,dx = \pi\left(\frac{32}{5} - 32 + 32\right) = \frac{32\pi}{5}$. The choice $\frac{64\pi}{15}$ is for the $x$-axis. %% I((4-x**2)**2-(4-2*x)**2,0,2) ~ 32/5 ; I((2*x-x**2)**2,0,2) ~ 16/15
? M N The shaded region $R$ is revolved about the line $x = -1$.[[region the region R between y = 2x and y = x^2]]Which integral gives the volume? ;; $\pi\displaystyle\int_0^4 \left[\left(\sqrt{y} + 1\right)^2 - \left(\frac{y}{2} + 1\right)^2\right]dy$ ;; $\pi\displaystyle\int_0^4 \left[\left(\sqrt{y} - 1\right)^2 - \left(\frac{y}{2} - 1\right)^2\right]dy$ ;; $\pi\displaystyle\int_0^2 \left[(2x + 1)^2 - (x^2 + 1)^2\right]dx$ ;; $\pi\displaystyle\int_0^4 \left(\sqrt{y} - \frac{y}{2} + 1\right)^2 dy$ ;; The axis is vertical, so use $dy$. The distance from $x = -1$ to a curve is $x + 1$. The curve $x = \sqrt{y}$ is farther away than the line $x = \frac{y}{2}$. The integral with $dx$ is for the line $y = -1$. %% I((sqrt(x)+1)**2-(x/2+1)**2,0,4) ~ I(x-x**2/4,0,4)+2*4/3
? L N The rectangle bounded by $y = 2$, $y = 5$, $x = 0$ and $x = 3$ is revolved about the line $y = -1$. What is the volume? ;; $81\pi$ ;; $27\pi$ ;; $63\pi$ ;; $108\pi$ ;; The outer radius is $5 + 1 = 6$ and the inner radius is $2 + 1 = 3$. $V = \pi(36 - 9)(3) = 81\pi$. The choice $63\pi$ is for the $x$-axis. %% pi*(6**2-3**2)*3 ~ 81*pi ; (25-4)*3 ~ 63
? M N The region bounded by $y = \sqrt{x}$, $y = 0$ and $x = 4$ is revolved about the line $y = -2$. What is the volume? ;; $\dfrac{88\pi}{3}$ ;; $\dfrac{136\pi}{3}$ ;; $8\pi$ ;; $\dfrac{56\pi}{3}$ ;; $\pi\int_0^4 \left[\left(\sqrt{x} + 2\right)^2 - 2^2\right]dx = \pi\int_0^4 \left(x + 4\sqrt{x}\right)dx = \pi\left(8 + \frac{64}{3}\right) = \frac{88\pi}{3}$. The choice $\frac{136\pi}{3}$ forgets the hole. %% I((sqrt(x)+2)**2-4,0,4) ~ 88/3 ; I((sqrt(x)+2)**2,0,4) ~ 136/3
? M N The region bounded by $y = \sqrt{x}$, $y = 0$ and $x = 4$ is revolved about the line $y = 3$. What is the volume? ;; $24\pi$ ;; $12\pi$ ;; $36\pi$ ;; $8\pi$ ;; The outer radius is $3$ and the inner radius is $3 - \sqrt{x}$. $V = \pi\int_0^4 \left(6\sqrt{x} - x\right)dx = \pi(32 - 8) = 24\pi$. The choice $12\pi$ is the volume of the hole. %% I(9-(3-sqrt(x))**2,0,4) ~ 24 ; I((3-sqrt(x))**2,0,4) ~ 12
? H N The shaded region $R$ is revolved about the line $x = 3$.[[region the region R between y = 2x and y = x^2]]What is the volume? ;; $\dfrac{16\pi}{3}$ ;; $\dfrac{8\pi}{3}$ ;; $\dfrac{8\pi}{15}$ ;; $\dfrac{32\pi}{3}$ ;; Outer radius $3 - \frac{y}{2}$, inner radius $3 - \sqrt{y}$. $V = \pi\int_0^4 \left(\frac{y^2}{4} - 4y + 6\sqrt{y}\right)dy = \pi\left(\frac{16}{3} - 32 + 32\right) = \frac{16\pi}{3}$. The choice $\frac{8\pi}{3}$ is for the $y$-axis. %% I((3-x/2)**2-(3-sqrt(x))**2,0,4) ~ 16/3
? H N The region bounded by $y = 2x$ and $y = x^2$ is revolved about the line $y = -c$, where $c > 0$. The volume is $\dfrac{104\pi}{15}$. What is $c$? ;; $1$ ;; $2$ ;; $\dfrac{1}{2}$ ;; $\dfrac{8}{3}$ ;; $\pi\int_0^2 \left[(2x + c)^2 - (x^2 + c)^2\right]dx = \pi\left(\frac{64}{15} + \frac{8c}{3}\right)$. Set this equal to $\frac{104\pi}{15}$: $\frac{8c}{3} = \frac{40}{15}$, so $c = 1$. The choice $2$ forgets the $2$ in $2 \cdot 2x \cdot c$. %% I((2*x+1)**2-(x**2+1)**2,0,2) ~ 104/15
? M C The region bounded by $y = e^{-x}$, $y = 0$, $x = 0$ and $x = 2$ is revolved about the line $y = 2$. What is the volume? ;; $9.324$ ;; $15.809$ ;; $1.542$ ;; $12.408$ ;; The outer radius is $2$ and the inner radius is $2 - e^{-x}$. $V = \pi\int_0^2 \left[4 - \left(2 - e^{-x}\right)^2\right]dx \approx 9.324$. The choice $15.809$ is the volume of the hole. %% pi*I(4-(2-exp(-x))**2,0,2) ~ 9.3237 ; pi*I((2-exp(-x))**2,0,2) ~ 15.8091 ; pi*I((2+exp(-x))**2-4,0,2) ~ 12.4077
? H C The region bounded by $y = \sin x$ and $y = x^2$ is revolved about the line $y = 2$. What is the volume? ;; $1.426$ ;; $0.279$ ;; $0.079$ ;; $1.985$ ;; The curves meet at $x = 0$ and $x \approx 0.8767$. $V = \pi\int_0^{0.8767} \left[(2 - x^2)^2 - (2 - \sin x)^2\right]dx \approx 1.426$. The choice $1.985$ is for the line $y = -2$, and $0.279$ is for the $x$-axis. %% sin(.876726) ~ .876726**2 ; pi*I((2-x**2)**2-(2-sin(x))**2,0,.876726) ~ 1.4259 ; pi*I((2+sin(x))**2-(2+x**2)**2,0,.876726) ~ 1.9846
# 8.13 The Arc Length of a Smooth, Planar Curve and Distance Traveled | more
? L N Which integral gives the length of $y = e^{3x}$ from $x = 0$ to $x = 1$? ;; $\displaystyle\int_0^1 \sqrt{1 + 9e^{6x}}\,dx$ ;; $\displaystyle\int_0^1 \sqrt{1 + e^{6x}}\,dx$ ;; $\displaystyle\int_0^1 \sqrt{1 + 3e^{3x}}\,dx$ ;; $\displaystyle\int_0^1 \sqrt{1 + 9e^{9x^2}}\,dx$ ;; $y' = 3e^{3x}$, so $(y')^2 = 9e^{6x}$. Use the derivative, not the function, and square all of it. %% 1+d(exp(3*x))**2 ~ 1+9*exp(6*x)
? L N What is the length of the graph of $y = 2x + 1$ from $x = 0$ to $x = 3$? ;; $3\sqrt{5}$ ;; $3\sqrt{3}$ ;; $15$ ;; $6$ ;; $\int_0^3 \sqrt{1 + 2^2}\,dx = 3\sqrt{5}$. The distance formula from $(0, 1)$ to $(3, 7)$ gives the same answer: $\sqrt{9 + 36} = 3\sqrt{5}$. %% sqrt(3**2+6**2) ~ 3*sqrt(5)
? M N What is the length of $y = \ln(\cos x)$ from $x = 0$ to $x = \dfrac{\pi}{4}$? ;; $\ln\left(\sqrt{2} + 1\right)$ ;; $\dfrac{1}{2}\ln 2$ ;; $1$ ;; $\sqrt{2}$ ;; $y' = -\tan x$, and $1 + \tan^2 x = \sec^2 x$. The length is $\int_0^{\pi/4} \sec x\,dx = \ln|\sec x + \tan x|$ from $0$ to $\frac{\pi}{4}$, which is $\ln\left(\sqrt{2} + 1\right)$. %% I(sqrt(1+d(log(cos(x)))**2),0,pi/4) ~ log(sqrt(2)+1)
? H N What is the length of $y = \dfrac{1}{3}(x^2 + 2)^{3/2}$ from $x = 0$ to $x = 3$? ;; $12$ ;; $9$ ;; $\dfrac{39}{2}$ ;; $10$ ;; $y' = x\sqrt{x^2 + 2}$, so $1 + (y')^2 = x^4 + 2x^2 + 1 = (x^2 + 1)^2$. The length is $\int_0^3 (x^2 + 1)\,dx = 9 + 3 = 12$. %% I(sqrt(1+d((x**2+2)**R(3,2)/3)**2),0,3) ~ 12
? M N $f$ is differentiable, with $f(0) = 1$ and $f(4) = 4$. Let $L$ be the length of the graph of $f$ from $x = 0$ to $x = 4$. Which statement must be true? ;; $L \ge 5$ ;; $L = 5$ ;; $L \le 5$ ;; $L = 7$ ;; The straight line from $(0, 1)$ to $(4, 4)$ has length $\sqrt{16 + 9} = 5$. A straight line is the shortest path, so any other graph is longer. %% sqrt(4**2+3**2) ~ 5
? M N The table gives values of the **derivative** $f'(x)$.¶¶| $x$ | $0$ | $2$ | $4$ |¶|---|---|---|---|¶| $f'(x)$ | $0$ | $\frac{3}{4}$ | $\frac{12}{5}$ |¶¶Using a trapezoidal sum with two subintervals, what is the estimate of the length of the graph of $f$ from $x = 0$ to $x = 4$? ;; $6.1$ ;; $3.9$ ;; $4.5$ ;; $7.7$ ;; First find $\sqrt{1 + (f'(x))^2}$ at each $x$: $1$, $\frac{5}{4}$, $\frac{13}{5}$. The sum is $(1 + 1.25) + (1.25 + 2.6) = 6.1$. The choice $3.9$ uses $f'(x)$ directly. %% 1+2*sqrt(1+.75**2)+sqrt(1+2.4**2) ~ 6.1 ; 0+2*.75+2.4 ~ 3.9 ; 2*(1+1.25) ~ 4.5 ; 2*(1.25+2.6) ~ 7.7
? M N $f'(x) = \sqrt{x^4 - 1}$ for $x \ge 1$. What is the length of the graph of $f$ from $x = 1$ to $x = 3$? ;; $\dfrac{26}{3}$ ;; $8$ ;; $26$ ;; $\dfrac{32}{3}$ ;; $1 + (f'(x))^2 = 1 + x^4 - 1 = x^4$, and $\sqrt{x^4} = x^2$. The length is $\int_1^3 x^2\,dx = \frac{26}{3}$. We never need to find $f$. %% I(sqrt(1+(x**4-1)),1,3) ~ 26/3
? H N What is the length of $y = \dfrac{e^x + e^{-x}}{2}$ from $x = 0$ to $x = \ln 2$? ;; $\dfrac{3}{4}$ ;; $\dfrac{5}{4}$ ;; $\dfrac{1}{4}$ ;; $\dfrac{3}{2}$ ;; $1 + \left(\frac{e^x - e^{-x}}{2}\right)^2 = \left(\frac{e^x + e^{-x}}{2}\right)^2$. The length is $\left[\frac{e^x - e^{-x}}{2}\right]_0^{\ln 2} = \frac{2 - \frac{1}{2}}{2} = \frac{3}{4}$. %% I(sqrt(1+((exp(x)-exp(-x))/2)**2),0,log(2)) ~ 3/4
? M C What is the length of $y = \ln x$ from $x = 1$ to $x = 4$? ;; $3.343$ ;; $3.305$ ;; $3.750$ ;; $3.620$ ;; $\int_1^4 \sqrt{1 + \frac{1}{x^2}}\,dx \approx 3.343$. The choice $3.305$ is the straight-line distance, and $3.750$ forgets the square root. %% I(sqrt(1+1/x**2),1,4) ~ 3.3428 ; sqrt(9+log(4)**2) ~ 3.3048
? H C What is the **perimeter** of the region bounded by $y = x^2$ and $y = 2x$? ;; $9.119$ ;; $4.647$ ;; $1.333$ ;; $8.944$ ;; The curve has length $\int_0^2 \sqrt{1 + 4x^2}\,dx \approx 4.647$. The line from $(0, 0)$ to $(2, 4)$ has length $\sqrt{20} \approx 4.472$. The perimeter is the sum, $9.119$. The choice $1.333$ is the area. %% I(sqrt(1+4*x**2),0,2)+sqrt(20) ~ 9.1189 ; 2*sqrt(20) ~ 8.9443
! C A hanging cable
A cable hangs between two posts. Its height is $y = 20\left(e^{x/40} + e^{-x/40}\right) - 30$ meters for $-30 \le x \le 30$, where $x$ is in meters.

**Part A** Find $\dfrac{dy}{dx}$.

**Part B** Write an integral for the length of the cable, and find the length.

**Part C** How much longer is the cable than the straight line between its two ends? Explain why the cable cannot be shorter than this line.
- A: dy/dx = (e^(x/40) - e^(-x/40))/2
- B: Integral of the square root of 1 + (dy/dx)^2 from -30 to 30
- B: 65.785 meters
- C: 5.785 meters longer, and explains that a straight line is the shortest path between two points
>
**A** $\dfrac{dy}{dx} = \dfrac{1}{2}\left(e^{x/40} - e^{-x/40}\right)$.

**B** $\displaystyle\int_{-30}^{30} \sqrt{1 + \frac{1}{4}\left(e^{x/40} - e^{-x/40}\right)^2}\,dx \approx 65.785$ meters.

**C** Both ends have the same height, so the straight line has length $60$ meters. The cable is about $65.785 - 60 = 5.785$ meters longer. A straight line is the shortest path between two points, so the cable cannot be shorter than $60$ meters.
%% d(20*(exp(x/40)+exp(-x/40))-30) ~ (exp(x/40)-exp(-x/40))/2 ; I(sqrt(1+(exp(x/40)-exp(-x/40))**2/4),-30,30) ~ 65.7853
