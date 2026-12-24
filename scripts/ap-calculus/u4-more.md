# 4.1 Interpreting the Meaning of the Derivative in Context | more
? L N $H(d)$ is the temperature of the ocean, in degrees Celsius, at a depth of $d$ meters. What are the units of $H'(d)$? ;; Degrees Celsius per meter ;; Meters per degree Celsius ;; Degrees Celsius ;; Degrees Celsius per second ;; The units of a derivative are the output units divided by the input units. The input here is depth, not time.
? L N The graph shows the height $h$ of a plant, in centimeters, after $t$ days. The horizontal axis is $t$. The tangent line at $t = 4$ is also shown.[[plant h]]What does the slope of the tangent line tell us? ;; On day $4$ the plant is growing at $0.5$ cm per day ;; On day $4$ the plant is $0.5$ cm tall ;; During the first $4$ days the plant grew $0.5$ cm ;; On day $4$ the plant is growing at $2$ cm per day ;; The tangent line passes through $(0, 3)$ and $(4, 5)$, so its slope is $\dfrac{5 - 3}{4} = 0.5$. This is the rate at the moment $t = 4$. %% (5-3)/4 ~ .5 ; D(1+2*sqrt(x),4) ~ .5
? M N $F(v)$ is the fuel economy of a car, in miles per gallon, when it is driven at $v$ miles per hour. What does $F'(60) = -0.3$ mean? ;; At $60$ mph, fuel economy falls by about $0.3$ miles per gallon for each extra mile per hour of speed ;; At $60$ mph, the car uses $0.3$ gallons for each mile ;; After $60$ minutes, fuel economy is falling by $0.3$ miles per gallon each minute ;; At $60$ mph, the car is slowing down by $0.3$ miles per hour ;; The input is speed, so the rate is "for each extra mile per hour". Nothing here is about time.
? M N $T(n)$ is the time, in minutes, that a driver needs to deliver $n$ parcels. Which is the best meaning of $T'(50) = 2$? ;; After $50$ parcels, one more parcel takes about $2$ more minutes ;; The first $50$ parcels take $2$ minutes ;; The driver delivers $2$ parcels per minute ;; Each of the first $50$ parcels takes exactly $2$ minutes ;; $T'(50)$ is in minutes per parcel, at $n = 50$. It tells us about the next parcel, not about the average of the first $50$.
? M N $D(t)$ is the depth of a lake, in meters, after $t$ hours. Which says: "After $3$ hours the lake is $12$ meters deep, and the depth is falling at $0.5$ meters per hour"? ;; $D(3) = 12$ and $D'(3) = -0.5$ ;; $D(3) = 12$ and $D'(3) = 0.5$ ;; $D'(3) = 12$ and $D(3) = -0.5$ ;; $D(12) = 3$ and $D'(12) = -0.5$ ;; The depth is a value of $D$. The rate is a value of $D'$, and it is negative because the depth is falling.
? M N $R(t)$ is the rate at which snow is falling, in centimeters per hour, $t$ hours after midnight. What does $R'(4) = 1.5$ mean? ;; At 4 a.m. the rate of snowfall is increasing at $1.5$ centimeters per hour per hour ;; At 4 a.m. snow is falling at $1.5$ centimeters per hour ;; Between midnight and 4 a.m., $1.5$ centimeters of snow falls ;; At 4 a.m. there are $1.5$ centimeters of snow on the ground ;; $R$ is already a rate. So $R'$ tells us how fast that rate is changing, and "per hour" appears twice in the units.
? M C The value of a car, in dollars, $t$ years after it is bought is $V(t) = 24000(0.85)^t$. Which statement is true at $t = 3$? ;; The value is decreasing at about $2395$ dollars per year ;; The value is decreasing at about $14739$ dollars per year ;; The car has lost about $2395$ dollars since it was bought ;; The value is increasing at about $2395$ dollars per year ;; The calculator gives $V'(3) \approx -2395$. The negative sign means decreasing. $14739$ dollars is the value $V(3)$. %% D(24000*.85**x,3) ~ -2395.37 ; 24000*.85**3 ~ 14739
? H C The amount of medicine in a patient's blood is $M(t) = 50te^{-0.4t}$ milligrams, $t$ hours after it is taken. When is the first time that the amount is **decreasing** at $5$ milligrams per hour? ;; $t = 3.523$ ;; $t = 2.500$ ;; $t = 7.479$ ;; $t = 11.960$ ;; Decreasing at $5$ means $M'(t) = -5$. A calculator gives $t \approx 3.523$ and $t \approx 7.479$, and the first is $3.523$. $t = 2.5$ is where $M'(t) = 0$. %% D(50*x*exp(-.4*x),3.523288) ~ -5 ; D(50*x*exp(-.4*x),7.478616) ~ -5
? H N $S(t)$ is the total number of people who have entered a museum $t$ hours after it opens, and $S'(5) = 40$. Which statement does **not** have to be true? ;; Exactly $40$ people enter between $t = 5$ and $t = 6$ ;; At $t = 5$, people are entering at a rate of $40$ per hour ;; The graph of $S$ has a tangent line with slope $40$ at $t = 5$ ;; The units of $S'(5)$ are people per hour ;; $S'(5)$ is the rate at one moment. The rate can change during the next hour, so the number who enter may be more or less than $40$.
? H N A child's weight is $W(h)$ kilograms when the height is $h$ centimeters. The height at age $t$ years is $h(t)$. At age $10$, $h(10) = 140$, $h'(10) = 6$ and $W'(140) = 0.8$. How fast is the child's weight changing at age $10$? ;; $4.8$ kilograms per year ;; $0.8$ kilograms per year ;; $6.8$ kilograms per year ;; $7.5$ kilograms per year ;; By the chain rule, $\dfrac{dW}{dt} = \dfrac{dW}{dh} \cdot \dfrac{dh}{dt} = 0.8 \cdot 6 = 4.8$. The units multiply too: (kg per cm)(cm per year) = kg per year. %% D(30+.8*((140+6*(x-10))-140),10) ~ 4.8
! C Interpreting a derivative and a second derivative
The temperature of a cup of tea is $T(t) = 20 + 75e^{-0.05t}$ degrees Celsius, $t$ minutes after it is made.

**Part A** Find $T'(10)$. Include units.

**Part B** Explain the meaning of $T'(10)$ in this context.

**Part C** Find $T''(10)$. Use it to say whether the tea is cooling faster and faster or more and more slowly at $t = 10$.
- A: About -2.274 (or -2.275) degrees Celsius per minute, with units
- B: Ten minutes after it is made, the tea is cooling at about 2.274 degrees Celsius per minute
- C: T''(10) is about 0.114
- C: More and more slowly, because T' is negative and T'' is positive
>
**A** $T'(t) = -3.75e^{-0.05t}$, so $T'(10) \approx -2.274$ degrees Celsius per minute.

**B** Ten minutes after the tea is made, its temperature is decreasing at about $2.274$ degrees Celsius per minute.

**C** $T''(t) = 0.1875e^{-0.05t}$, so $T''(10) \approx 0.114$. $T'$ is negative and increasing toward $0$, so the tea is cooling more and more slowly.
%% D(20+75*exp(-.05*x),10) ~ -2.27449 ; diff(20+75*exp(-.05*x),x,2).subs(x,10) ~ .113724
# 4.2 Straight-Line Motion: Connecting Position, Velocity, and Acceleration | more
? L N The graph shows the velocity $v$ of a particle, in meters per second. The horizontal axis is time $t$, in seconds.[[velocity v]]What is the acceleration of the particle at $t = 2$? ;; $2$ m/s² ;; $4$ m/s² ;; $0$ m/s² ;; $-2$ m/s² ;; Acceleration is the slope of the velocity graph. From $(0, -2)$ to $(3, 4)$ the slope is $\dfrac{4 - (-2)}{3} = 2$. %% (4+2)/3 ~ 2
? L N A particle has velocity $v(t) = t^2 - 6t$. What is its **speed** at $t = 1$? ;; $5$ ;; $-5$ ;; $-4$ ;; $7$ ;; $v(1) = 1 - 6 = -5$. Speed is the absolute value of velocity, so it is $5$. Speed is never negative. %% abs(1-6) ~ 5
? M N The graph shows the velocity $v$ of a particle for $0 \le t \le 8$. The horizontal axis is time $t$.[[velocity v]]At which times does the particle change direction? ;; $t = 1$ and $t = 7$ ;; $t = 3$ and $t = 5$ ;; $t = 1$ only ;; $t = 1$, $t = 3$, $t = 5$ and $t = 7$ ;; The particle changes direction when $v$ changes sign, and that is where the graph crosses the horizontal axis. At $t = 3$ and $t = 5$ only the acceleration changes. %% -2+2*1 ~ 0 ; 4-2*(7-5) ~ 0
? M N The graph shows the velocity $v$ of a particle for $0 \le t \le 8$. The horizontal axis is time $t$.[[velocity v]]On which intervals is the particle speeding up? ;; $1 < t < 3$ and $7 < t < 8$ ;; $0 < t < 3$ ;; $1 < t < 7$ ;; $0 < t < 1$ and $5 < t < 7$ ;; It speeds up when $v$ and its slope have the same sign. On $(1, 3)$ both are positive. On $(7, 8)$ both are negative. In other words, the graph moves away from the axis.
? M N The graph shows the **position** $s$ of a particle on a horizontal line, where right is positive. The horizontal axis is time $t$.[[position s]]When is the particle moving left? ;; $2 < t < 4$ ;; $0 < t < 2$ ;; $4 < t < 5.5$ ;; Never, because the graph is above the axis ;; Moving left means the position is decreasing. The graph goes down only between $t = 2$ and $t = 4$. The height is the position, not the velocity. %% D((x**3-9*x**2+24*x)/4,2) ~ 0 ; D((x**3-9*x**2+24*x)/4,4) ~ 0
? M C A particle has velocity $v(t) = 3\cos\left(\dfrac{t^2}{4}\right)$ for $0 \le t \le 4$. What is its acceleration at the moment when it is at rest? ;; $-3.760$ ;; $2.507$ ;; $0$ ;; $-3.000$ ;; First solve $v(t) = 0$: $t \approx 2.507$. Then the calculator gives $a(2.507) = v'(2.507) \approx -3.760$. Being at rest does not mean that the acceleration is $0$. %% 3*cos(2.5066283**2/4) ~ 0 ; D(3*cos(x**2/4),2.5066283) ~ -3.75994
? M N At $t = 3$ a particle has velocity $-6$ and acceleration $2$. A student says: "The acceleration is positive, so the particle is speeding up." Which is correct? ;; The particle is slowing down, because velocity and acceleration have opposite signs ;; The student is correct ;; The particle is speeding up, because the velocity is negative ;; The particle is moving right, because the acceleration is positive ;; The velocity is changing from $-6$ toward $0$, so the speed is getting smaller. We always compare the two signs.
? H N A particle has position $x(t) = t^3 - 6t^2 + 9t$ for $t \ge 0$. What is the total **distance** it travels from $t = 0$ to $t = 3$? ;; $8$ ;; $0$ ;; $4$ ;; $12$ ;; $v(t) = 3(t - 1)(t - 3)$, so it turns at $t = 1$. $x(0) = 0$, $x(1) = 4$ and $x(3) = 0$. Distance $= 4 + 4 = 8$. The displacement is $0$. %% D(x**3-6*x**2+9*x,1) ~ 0 ; abs(1-6+9-0)+abs(27-54+27-4) ~ 8
? H C Two particles move on the $x$-axis with positions $x_1(t) = -\cos t$ and $x_2(t) = \ln(t + 1)$. What is the first time $t > 0$ when they have the same velocity? ;; $0.651$ ;; $2.881$ ;; $1.571$ ;; $1.000$ ;; Set the derivatives equal: $\sin t = \dfrac{1}{t + 1}$. A calculator gives $t \approx 0.651$ first, and then $t \approx 2.881$. %% D(-cos(x),.650752) ~ D(log(x+1),.650752) ; D(-cos(x),2.880986) ~ D(log(x+1),2.880986)
? H N A particle has position $x(t) = t^3 - 6t^2 + 9t + 2$. What is its speed when its acceleration is $0$? ;; $3$ ;; $-3$ ;; $4$ ;; $0$ ;; $a(t) = 6t - 12 = 0$ gives $t = 2$. $v(2) = 12 - 24 + 9 = -3$, so the speed is $3$. $4$ is the position at $t = 2$. %% diff(x**3-6*x**2+9*x+2,x,2).subs(x,2) ~ 0 ; abs(D(x**3-6*x**2+9*x+2,2)) ~ 3
! N Analyzing motion from a position function
A particle moves along the $x$-axis. Its position is $x(t) = t^3 - 9t^2 + 24t$ for $0 \le t \le 6$.

**Part A** Find all times when the particle is at rest.

**Part B** On which interval is the particle moving left? Give a reason.

**Part C** At $t = 2.5$, is the particle speeding up or slowing down? Give a reason.
- A: t = 2 and t = 4, from v(t) = 3t^2 - 18t + 24 = 0
- B: 2 < t < 4, because v(t) < 0 there
- C: Finds that v(2.5) and a(2.5) are both negative
- C: Speeding up, because velocity and acceleration have the same sign
>
**A** $v(t) = 3t^2 - 18t + 24 = 3(t - 2)(t - 4) = 0$, so $t = 2$ and $t = 4$.

**B** $v(t) < 0$ for $2 < t < 4$, so the particle moves left on that interval.

**C** $v(2.5) = 3(0.5)(-1.5) = -2.25$ and $a(2.5) = 6(2.5) - 18 = -3$. Both are negative, so the particle is speeding up.
%% D(x**3-9*x**2+24*x,2.5) ~ -2.25 ; diff(x**3-9*x**2+24*x,x,2).subs(x,2.5) ~ -3 ; D(x**3-9*x**2+24*x,4) ~ 0
# 4.3 Rates of Change in Applied Contexts Other Than Motion | more
? L N The number of people in a line is $N(t) = 200 + 50t - 2t^2$, $t$ minutes after a ticket office opens. How fast is the line growing at $t = 10$? ;; $10$ people per minute ;; $500$ people per minute ;; $30$ people per minute ;; $50$ people per minute ;; $N'(t) = 50 - 4t$, so $N'(10) = 10$. $500$ is the number of people in the line, $N(10)$. %% D(200+50*x-2*x**2,10) ~ 10
? L N Water enters a tank at rate $E$ and leaves at rate $L$, both in gallons per hour. The horizontal axis is time $t$, in hours.[[rates E and L]]At $t = 4$, how fast is the amount of water in the tank changing? ;; Increasing at $2$ gallons per hour ;; Increasing at $6$ gallons per hour ;; Increasing at $10$ gallons per hour ;; It is not changing, because $E$ is at its highest point ;; The rate of change of the amount is $E - L = 6 - 4 = 2$. $E$ is a rate, so a high point of $E$ does not mean that the water stops rising. %% 6-4 ~ 2
? M N Water enters a tank at rate $E$ and leaves at rate $L$, both in gallons per hour. The horizontal axis is time $t$, in hours, for $0 \le t \le 8$.[[rates E and L]]When is the amount of water in the tank **decreasing**? ;; $0 < t < 2$ and $6 < t < 8$ ;; $4 < t < 8$ ;; $2 < t < 6$ ;; $6 < t < 8$ only ;; The amount decreases when more water leaves than enters, so $E < L$. That is where the blue graph is below the red line. %% 2+2 ~ 4 ; 6-(6-4) ~ 4
? M N The money earned from selling $x$ tickets is $R(x) = 40x - 0.05x^2$ dollars. What is $R'(100)$, and what does it mean? ;; $30$; when $100$ tickets are sold, one more ticket brings in about $30$ dollars ;; $30$; the first $100$ tickets bring in $30$ dollars in total ;; $3500$; when $100$ tickets are sold, one more ticket brings in about $3500$ dollars ;; $35$; when $100$ tickets are sold, one more ticket brings in about $35$ dollars ;; $R'(x) = 40 - 0.1x$, so $R'(100) = 30$ dollars per ticket. $3500$ is $R(100)$, and $35$ is the average per ticket. %% D(40*x-.05*x**2,100) ~ 30
? M N The pressure $P$ (in kilopascals) and volume $V$ (in liters) of a gas satisfy $PV = 600$. What is the instantaneous rate of change of $P$ with respect to $V$ when $V = 20$? ;; $-1.5$ kilopascals per liter ;; $30$ kilopascals per liter ;; $-30$ kilopascals per liter ;; $1.5$ kilopascals per liter ;; $P = \dfrac{600}{V}$, so $\dfrac{dP}{dV} = -\dfrac{600}{V^2} = -\dfrac{600}{400} = -1.5$. %% D(600/x,20) ~ -1.5
? M N Cars enter a parking lot at rate $E(t)$ and leave at rate $L(t)$, in cars per hour. At $t = 3$: $E(3) = 80$, $L(3) = 50$ and $E'(3) = -10$. A student says: "$E'(3)$ is negative, so the number of cars in the lot is decreasing." Which is correct? ;; The number of cars is increasing, because $E(3) > L(3)$ ;; The student is correct ;; The number of cars is decreasing, because $E'(3) < L(3)$ ;; The number of cars is increasing at $20$ cars per hour ;; The number of cars changes at the rate $E(3) - L(3) = 30$ cars per hour. $E'(3) = -10$ only tells us that cars are entering less quickly than before. %% 80-50 ~ 30
? M C The concentration of a drug in the blood is $C(t) = \dfrac{12t}{t^2 + 4}$ milligrams per liter after $t$ hours. At $t = 3.5$, the concentration is ;; decreasing at about $0.375$ milligrams per liter per hour ;; increasing at about $0.375$ milligrams per liter per hour ;; decreasing at about $2.585$ milligrams per liter per hour ;; increasing at about $1.714$ milligrams per liter per hour ;; The calculator gives $C'(3.5) \approx -0.375$. $2.585$ is the concentration $C(3.5)$, and $1.714$ comes from dividing the two derivatives. %% D(12*x/(x**2+4),3.5) ~ -.374911 ; 12/7 ~ 1.7143
? H C For $0 \le t \le 7$, visitors enter a zoo at rate $E(t) = 20 + 10\sin\left(\dfrac{t^2}{10}\right)$ and leave at rate $L(t) = 10 + 4t$, both in people per minute. At what time does the number of visitors in the zoo change from increasing to decreasing? ;; $t = 4.617$ ;; $t = 3.963$ ;; $t = 5.605$ ;; $t = 2.500$ ;; The number changes from increasing to decreasing when $E(t) - L(t)$ changes from positive to negative. A calculator gives $E = L$ at $t \approx 4.617$. $t = 3.963$ is where $E$ is greatest. %% 20+10*sin(4.61699**2/10) ~ 10+4*4.61699
? H N Water in a cone-shaped cup with depth $h$ centimeters has volume $V = \dfrac{\pi h^3}{12}$ cubic centimeters. At which depth is the rate of change of $V$ with respect to $h$ equal to $9\pi$ cubic centimeters per centimeter? ;; $6$ cm ;; $36$ cm ;; $3$ cm ;; $\sqrt[3]{108}$ cm ;; $\dfrac{dV}{dh} = \dfrac{3\pi h^2}{12} = \dfrac{\pi h^2}{4} = 9\pi$, so $h^2 = 36$ and $h = 6$. The last choice solves $V = 9\pi$ instead. %% D(pi*x**3/12,6) ~ 9*pi
? H N $Q(t) = t^3 + 2t$ liters of oil have flowed through a pipe after $t$ minutes. At which time in $0 < t < 3$ is the instantaneous flow rate equal to the average flow rate on $0 \le t \le 3$? ;; $\sqrt{3}$ minutes ;; $\dfrac{3}{2}$ minutes ;; $3$ minutes ;; $\sqrt{\dfrac{11}{3}}$ minutes ;; The average rate is $\dfrac{33 - 0}{3} = 11$. Set $3t^2 + 2 = 11$, so $t^2 = 3$ and $t = \sqrt{3}$. %% D(x**3+2*x,sqrt(3)) ~ (27+6)/3
! C Water flowing in and out of a tank
For $0 \le t \le 8$, water flows into a tank at rate $F(t) = 12 + 5\cos\left(\dfrac{t}{2}\right)$ and drains out at rate $D(t) = 2 + 1.5t$. Both rates are in liters per minute, and $t$ is in minutes.

**Part A** At $t = 3$, is the amount of water in the tank increasing or decreasing? Give a reason.

**Part B** At what time does the amount of water change from increasing to decreasing?

**Part C** Find $F'(3)$ and explain its meaning in this context.
- A: Increasing, because F(3) - D(3) is about 5.854, which is positive
- B: Solves F(t) = D(t)
- B: t is about 4.532 (or 4.531) minutes
- C: F'(3) is about -2.494; at t = 3 the rate at which water flows in is decreasing at about 2.494 liters per minute per minute
>
**A** $F(3) \approx 12.354$ and $D(3) = 6.5$. Since $F(3) - D(3) \approx 5.854 > 0$, the amount of water is increasing.

**B** $F(t) = D(t)$ at $t \approx 4.532$ minutes. Before this time $F > D$, and after it $F < D$.

**C** $F'(3) \approx -2.494$. At $t = 3$ minutes, the rate at which water flows into the tank is decreasing at about $2.494$ liters per minute per minute.
%% 12+5*cos(1.5)-6.5 ~ 5.85369 ; 12+5*cos(4.531793/2) ~ 2+1.5*4.531793 ; D(12+5*cos(x/2),3) ~ -2.49374
# 4.4 Introduction to Related Rates | more
? L N If $y = 5x - 2$ and $\dfrac{dx}{dt} = 3$, then $\dfrac{dy}{dt} =$ ;; $15$ ;; $5$ ;; $13$ ;; $3$ ;; $\dfrac{dy}{dt} = 5\dfrac{dx}{dt} = 5(3) = 15$. $13$ comes from putting $3$ in place of $x$. %% D(5*(3*x)-2,1) ~ 15
? L N The surface area of a cube with side $s$ is $S = 6s^2$. The side grows at $0.5$ cm per second. How fast is the surface area growing when $s = 2$ cm? ;; $12$ cm² per second ;; $24$ cm² per second ;; $6$ cm² per second ;; $3$ cm² per second ;; $\dfrac{dS}{dt} = 12s\dfrac{ds}{dt} = 12(2)(0.5) = 12$. %% D(6*(2+.5*x)**2,0) ~ 12
? M N A point moves along the curve shown. At the moment when it is at $P(4, 4)$, $\dfrac{dx}{dt} = 2$.[[curve y = x^2/4]]What is $\dfrac{dy}{dt}$ at that moment? ;; $4$ ;; $2$ ;; $8$ ;; $1$ ;; $\dfrac{dy}{dt} = \dfrac{x}{2} \cdot \dfrac{dx}{dt} = \dfrac{4}{2} \cdot 2 = 4$. $2$ is only the slope of the curve at $P$. %% D((4+2*x)**2/4,0) ~ 4
? M N The volume of a cylinder is $V = \pi r^2h$, and both $r$ and $h$ change with time. Which is $\dfrac{dV}{dt}$? ;; $\pi\left(2rh\dfrac{dr}{dt} + r^2\dfrac{dh}{dt}\right)$ ;; $2\pi r\dfrac{dr}{dt}\dfrac{dh}{dt}$ ;; $2\pi rh\dfrac{dr}{dt}$ ;; $\pi\left(2rh + r^2\right)$ ;; $r^2h$ is a product of two changing quantities, so use the product rule. $r^2$ also needs the chain rule. %% D(pi*(2+3*x)**2*(5+7*x),0) ~ pi*(2*2*5*3+4*7)
? M N $x^2 + y^2 = 25$, where $x$ and $y$ change with time. To find $\dfrac{dy}{dt}$ when $x = 3$, a student first writes $9 + y^2 = 25$ and then differentiates with respect to $t$. What is wrong? ;; The student put in $x = 3$ too early, so the equation treats $x$ as a constant ;; The student should differentiate with respect to $x$ ;; The student should put in $y = 4$ before differentiating ;; Nothing is wrong ;; Values that change must stay as letters until after the derivative. The student's equation gives $2y\dfrac{dy}{dt} = 0$ and loses $\dfrac{dx}{dt}$.
? M N The base of a triangle grows at $3$ cm/s, and its height shrinks at $1$ cm/s. How fast is the area changing when the base is $10$ cm and the height is $8$ cm? ;; Increasing at $7$ cm²/s ;; Increasing at $14$ cm²/s ;; Decreasing at $1.5$ cm²/s ;; Increasing at $17$ cm²/s ;; $A = \frac{1}{2}bh$, so $\dfrac{dA}{dt} = \frac{1}{2}\left[3(8) + 10(-1)\right] = 7$. $14$ comes from forgetting the $\frac{1}{2}$. %% D((10+3*x)*(8-x)/2,0) ~ 7
? M C A point moves along the curve $y = e^{0.5x} + x$, and $\dfrac{dx}{dt} = 0.8$ at every moment. What is $\dfrac{dy}{dt}$ when $x = 1.2$? ;; $1.529$ ;; $1.911$ ;; $0.729$ ;; $3.022$ ;; $\dfrac{dy}{dt} = \left(0.5e^{0.5x} + 1\right)\dfrac{dx}{dt} \approx (1.911)(0.8) = 1.529$. $3.022$ is the value of $y$. %% D(exp(.5*(1.2+.8*x))+1.2+.8*x,0) ~ 1.52885
? H C Two sides of a triangle are always $8$ cm and $10$ cm long. The angle $\theta$ between them grows at $0.1$ radian per second. How fast is the area $A = 40\sin\theta$ growing when $\theta = 1.1$? ;; $1.814$ cm² per second ;; $3.565$ cm² per second ;; $18.144$ cm² per second ;; $35.648$ cm² per second ;; $\dfrac{dA}{dt} = 40\cos\theta \cdot \dfrac{d\theta}{dt} = 40\cos(1.1)(0.1) \approx 1.814$. $35.648$ is the area itself. %% D(40*sin(1.1+.1*x),0) ~ 1.81438
? H N $xy^2 = 18$ at all times. When $x = 2$ and $y = 3$, $\dfrac{dy}{dt} = -1$. What is $\dfrac{dx}{dt}$ at that moment? ;; $\dfrac{4}{3}$ ;; $-\dfrac{4}{3}$ ;; $\dfrac{2}{3}$ ;; $\dfrac{3}{4}$ ;; $\dfrac{dx}{dt}y^2 + 2xy\dfrac{dy}{dt} = 0$ gives $9\dfrac{dx}{dt} - 12 = 0$, so $\dfrac{dx}{dt} = \dfrac{4}{3}$. %% D(18/(3-x)**2,0) ~ R(4,3)
? H N A circle is growing. At which radius is its area increasing at the same number of units per second as its circumference? ;; $1$ ;; $2$ ;; $\pi$ ;; $\dfrac{1}{2}$ ;; $\dfrac{dA}{dt} = 2\pi r\dfrac{dr}{dt}$ and $\dfrac{dC}{dt} = 2\pi\dfrac{dr}{dt}$. They are equal when $r = 1$. $r = 2$ is where the area and the circumference themselves are equal. %% D(pi*(1+3*x)**2,0) ~ D(2*pi*(1+3*x),0)
! N A rectangle with changing sides
The length $x$ of a rectangle is increasing at $2$ cm per second, and its width $y$ is decreasing at $1$ cm per second. At time $t = 0$, $x = 8$ cm and $y = 6$ cm.

**Part A** How fast is the area of the rectangle changing at $t = 0$? Include units.

**Part B** Let $z$ be the length of the diagonal. How fast is $z$ changing at $t = 0$?

**Part C** At what time does the area stop increasing?
- A: 4 square centimeters per second, with units
- B: Differentiates x^2 + y^2 = z^2 with respect to t
- B: 1 centimeter per second
- C: t = 1 second, from dA/dt = 0
>
**A** $\dfrac{dA}{dt} = y\dfrac{dx}{dt} + x\dfrac{dy}{dt} = 6(2) + 8(-1) = 4$ cm² per second.

**B** $z = \sqrt{64 + 36} = 10$. From $x^2 + y^2 = z^2$: $x\dfrac{dx}{dt} + y\dfrac{dy}{dt} = z\dfrac{dz}{dt}$, so $16 - 6 = 10\dfrac{dz}{dt}$ and $\dfrac{dz}{dt} = 1$ cm per second.

**C** $x = 8 + 2t$ and $y = 6 - t$. Then $\dfrac{dA}{dt} = 2(6 - t) - (8 + 2t) = 4 - 4t$. This is $0$ at $t = 1$ second, and it is negative after that.
%% D((8+2*x)*(6-x),0) ~ 4 ; D(sqrt((8+2*x)**2+(6-x)**2),0) ~ 1 ; D((8+2*x)*(6-x),1) ~ 0
# 4.5 Solving Related Rates Problems | more
? L N A tank is a cylinder with radius $3$ m. Water flows in at $18\pi$ m³ per minute. How fast is the water level rising? ;; $2$ m per minute ;; $6$ m per minute ;; $\dfrac{1}{2}$ m per minute ;; $18$ m per minute ;; The radius does not change, so $V = 9\pi h$ and $18\pi = 9\pi\dfrac{dh}{dt}$. So $\dfrac{dh}{dt} = 2$. %% 18*pi/D(pi*9*x,1) ~ 2
? L N A circular oil spill grows so that its radius increases at $2$ feet per second. How fast is its area growing when the radius is $6$ feet? ;; $24\pi$ ft² per second ;; $12\pi$ ft² per second ;; $36\pi$ ft² per second ;; $72\pi$ ft² per second ;; $\dfrac{dA}{dt} = 2\pi r\dfrac{dr}{dt} = 2\pi(6)(2) = 24\pi$. %% D(pi*(6+2*x)**2,0) ~ 24*pi
? M N A camera is $3$ km from a launch pad. A rocket rises straight up at $0.5$ km per second.[[rocket the camera and the rocket]]How fast is the angle $\theta$ increasing when $h = 3$ km, in radians per second? ;; $\dfrac{1}{12}$ ;; $\dfrac{1}{6}$ ;; $\dfrac{1}{3}$ ;; $\dfrac{1}{24}$ ;; $\tan\theta = \dfrac{h}{3}$, so $\sec^2\theta\dfrac{d\theta}{dt} = \dfrac{0.5}{3} = \dfrac{1}{6}$. At $h = 3$, $\theta = \frac{\pi}{4}$ and $\sec^2\theta = 2$. So $\dfrac{d\theta}{dt} = \dfrac{1}{12}$. %% D(atan((3+x/2)/3),0) ~ R(1,12)
? M N A camera is $3$ km from a launch pad. A rocket rises straight up at $0.5$ km per second.[[rocket the camera and the rocket]]How fast is the distance between the camera and the rocket increasing when $h = 4$ km? ;; $0.4$ km per second ;; $0.5$ km per second ;; $0.3$ km per second ;; $2$ km per second ;; $z^2 = 9 + h^2$, so $z\dfrac{dz}{dt} = h\dfrac{dh}{dt}$. At $h = 4$, $z = 5$, and $\dfrac{dz}{dt} = \dfrac{4(0.5)}{5} = 0.4$. %% D(sqrt(9+(4+x/2)**2),0) ~ .4
? M N Air leaks out of a spherical balloon at $32\pi$ cm³ per second. How fast is the radius changing when the radius is $2$ cm? ($V = \frac{4}{3}\pi r^3$) ;; $-2$ cm per second ;; $2$ cm per second ;; $-\dfrac{1}{2}$ cm per second ;; $-3$ cm per second ;; $\dfrac{dV}{dt} = 4\pi r^2\dfrac{dr}{dt}$ gives $-32\pi = 16\pi\dfrac{dr}{dt}$. The volume decreases, so the rate is negative. %% -32*pi/D(4*pi*x**3/3,2) ~ -2
? M N A $10$-ft ladder leans on a wall. Its foot slides away from the wall at $1$ ft per second. How fast is the angle between the ladder and the ground changing when the foot is $6$ ft from the wall, in radians per second? ;; $-\dfrac{1}{8}$ ;; $\dfrac{1}{8}$ ;; $-\dfrac{1}{10}$ ;; $-\dfrac{1}{6}$ ;; $\cos\theta = \dfrac{x}{10}$, so $-\sin\theta\dfrac{d\theta}{dt} = \dfrac{1}{10}$. When $x = 6$ the height is $8$ and $\sin\theta = 0.8$. So $\dfrac{d\theta}{dt} = -\dfrac{1}{8}$. %% D(acos((6+x)/10),0) ~ -.125
? M C A plane flies in a straight line at $400$ mph, always $6$ miles above the ground. It passes over a tower on the ground. How fast is the distance between the plane and the tower increasing when the plane is $5$ miles past the tower, measured along the ground? ;; $256.074$ mph ;; $400.000$ mph ;; $307.289$ mph ;; $333.333$ mph ;; $z = \sqrt{25 + 36} \approx 7.810$, and $z\dfrac{dz}{dt} = x\dfrac{dx}{dt}$. So $\dfrac{dz}{dt} = \dfrac{5(400)}{7.810} \approx 256.074$. $307.289$ comes from using the height $6$ in place of $5$. %% D(sqrt((5+400*x)**2+36),0) ~ 256.074
? H C Two sides of a triangle are always $5$ m and $7$ m long. The angle $\theta$ between them grows at $0.03$ radian per minute. How fast is the third side $c$ growing when $\theta = 1$? (Use $c^2 = 74 - 70\cos\theta$.) ;; $0.147$ m per minute ;; $0.294$ m per minute ;; $1.767$ m per minute ;; $6.015$ m per minute ;; $2c\dfrac{dc}{dt} = 70\sin\theta\dfrac{d\theta}{dt}$, and $c \approx 6.015$ at $\theta = 1$. So $\dfrac{dc}{dt} \approx \dfrac{70\sin(1)(0.03)}{2(6.015)} \approx 0.147$. $0.294$ comes from forgetting the $2$. %% D(sqrt(74-70*cos(1+.03*x)),0) ~ .146893
? H N A water trough is $10$ ft long. Its ends are triangles (point down) that are $3$ ft wide at the top and $3$ ft high. Water flows in at $12$ ft³ per minute. How fast is the water level rising when the water is $2$ ft deep? ;; $\dfrac{3}{5}$ ft per minute ;; $\dfrac{3}{10}$ ft per minute ;; $\dfrac{2}{5}$ ft per minute ;; $\dfrac{6}{5}$ ft per minute ;; By similar triangles the water is as wide as it is deep, so $V = \frac{1}{2}(h)(h)(10) = 5h^2$. Then $12 = 10h\dfrac{dh}{dt} = 20\dfrac{dh}{dt}$. $\frac{2}{5}$ comes from keeping the width at $3$ ft. %% 12/D(5*x**2,2) ~ .6
? H N A baseball diamond is a square with sides of $90$ ft. A player runs from first base to second base at $24$ ft per second. How fast is the player's distance from home plate increasing when the player is halfway to second base? ;; $\dfrac{24}{\sqrt{5}}$ ft per second ;; $\dfrac{48}{\sqrt{5}}$ ft per second ;; $24$ ft per second ;; $12$ ft per second ;; The path is perpendicular to the side from home to first, so $z^2 = 90^2 + x^2$. At $x = 45$, $z = 45\sqrt{5}$, and $\dfrac{dz}{dt} = \dfrac{45(24)}{45\sqrt{5}} = \dfrac{24}{\sqrt{5}}$. %% D(sqrt(90**2+(45+24*x)**2),0) ~ 24/sqrt(5)
! N A growing pile of sand
Sand falls onto a pile at $8\pi$ cubic feet per minute. The pile is a cone whose height is always equal to the radius of its base. (The volume of a cone is $V = \frac{1}{3}\pi r^2h$.)

**Part A** Write the volume of the pile as a function of $h$ only.

**Part B** How fast is the height increasing when the height is $4$ feet? Include units.

**Part C** How fast is the area of the base increasing at that moment? Include units.
- A: V = (1/3) pi h^3
- B: dV/dt = pi h^2 dh/dt
- B: 1/2 foot per minute, with units
- C: 4 pi square feet per minute, with units
>
**A** $r = h$, so $V = \dfrac{1}{3}\pi h^3$.

**B** $\dfrac{dV}{dt} = \pi h^2\dfrac{dh}{dt}$. At $h = 4$: $8\pi = 16\pi\dfrac{dh}{dt}$, so $\dfrac{dh}{dt} = \dfrac{1}{2}$ foot per minute.

**C** The base has area $B = \pi r^2$, and $\dfrac{dr}{dt} = \dfrac{dh}{dt} = \dfrac{1}{2}$. So $\dfrac{dB}{dt} = 2\pi r\dfrac{dr}{dt} = 2\pi(4)\left(\dfrac{1}{2}\right) = 4\pi$ square feet per minute.
%% 8*pi/D(pi*x**3/3,4) ~ .5 ; D(pi*(4+x/2)**2,0) ~ 4*pi
# 4.6 Approximating Values of a Function Using Local Linearity and Linearization | more
? L N $f(5) = 2$ and $f'(5) = 0.4$. Which is the linearization of $f$ at $x = 5$? ;; $L(x) = 2 + 0.4(x - 5)$ ;; $L(x) = 5 + 0.4(x - 2)$ ;; $L(x) = 2 + 0.4x$ ;; $L(x) = 0.4 + 2(x - 5)$ ;; The linearization is the tangent line: $L(x) = f(a) + f'(a)(x - a)$ with $a = 5$. %% 2+.4*(5-5) ~ 2 ; D(2+.4*(x-5),5) ~ .4
? L N Use the line tangent to $y = \sqrt{x}$ at $x = 16$ to estimate $\sqrt{16.8}$. ;; $4.1$ ;; $4.2$ ;; $4.4$ ;; $4.05$ ;; $y' = \dfrac{1}{2\sqrt{16}} = \dfrac{1}{8}$, and $4 + \dfrac{0.8}{8} = 4.1$. %% 4+D(sqrt(x),16)*.8 ~ 4.1
? M N The graph of $f$ and its tangent line at $x = 2$ are shown.[[linear f]]The tangent line is used to estimate $f(3)$. What is the estimate, and how does it compare with $f(3)$? ;; $4$, an overestimate ;; $4$, an underestimate ;; $3.75$, an underestimate ;; $3$, an underestimate ;; The tangent line has height $4$ at $x = 3$. The graph of $f$ is below the line there, because $f$ is concave down. So the estimate is too big. %% 3+D(4-(x-4)**2/4,2)*1 ~ 4 ; 4-(3-4)**2/4 ~ 3.75
? M N The line tangent to $y = e^x$ at $x = 0$ is used to estimate $e^{0.05}$. Which is true? ;; The estimate is $1.05$, and it is less than $e^{0.05}$ ;; The estimate is $1.05$, and it is greater than $e^{0.05}$ ;; The estimate is $0.05$, and it is less than $e^{0.05}$ ;; The estimate is $1.05$, and it is exactly $e^{0.05}$ ;; $L(x) = 1 + x$, so $L(0.05) = 1.05$. $y'' = e^x > 0$, so the graph is concave up and lies above its tangent line. %% 1+D(exp(x),0)*.05 ~ 1.05
? M N $f(4) = 10$, $f'(4) = -3$ and $f''(x) < 0$ for all $x$. The line tangent to the graph of $f$ at $x = 4$ is used to estimate $f(3.9)$. The estimate is ;; $10.3$, an overestimate ;; $10.3$, an underestimate ;; $9.7$, an overestimate ;; $9.7$, an underestimate ;; $10 - 3(3.9 - 4) = 10 + 0.3 = 10.3$. Concave down puts the tangent line above the graph on **both** sides of $x = 4$. %% 10-3*(3.9-4) ~ 10.3
? M N The line tangent to the graph of $f$ at $x = 1$ is $y = 3x - 2$. What is the tangent-line estimate of $f(0.9)$? ;; $0.7$ ;; $1.3$ ;; $1$ ;; $-0.3$ ;; Put $x = 0.9$ in the tangent line: $3(0.9) - 2 = 0.7$. We do not need to know $f$. %% 3*.9-2 ~ .7
? M C The line tangent to $f(x) = \ln x$ at $x = 2$ is used to estimate $f(2.5)$. What is the estimate minus the true value? ;; $0.027$ ;; $-0.027$ ;; $0.943$ ;; $0.223$ ;; The estimate is $\ln 2 + \frac{1}{2}(0.5) \approx 0.943$, and $\ln 2.5 \approx 0.916$. The difference is about $0.027$. It is positive because $\ln x$ is concave down. %% log(2)+D(log(x),2)*.5-log(2.5) ~ .0268564
? H C $L(x)$ is the linearization of $f(x) = \sqrt{x}$ at $x = 4$. What is the largest $x$ for which $L(x) - f(x) \le 0.01$? ;; $4.840$ ;; $4.010$ ;; $4.040$ ;; $4.400$ ;; Solve $2 + \frac{1}{4}(x - 4) - \sqrt{x} = 0.01$ with a calculator. For $x > 4$ the solution is $x = 4.84$, and the error keeps growing after that. %% 2+(4.84-4)/4-sqrt(4.84) ~ .01
? H N The point $(1, 2)$ is on the curve $x^2 + xy + y^2 = 7$. Use the tangent line at this point to estimate the $y$-value on the curve near $(1, 2)$ when $x = 1.1$. ;; $1.92$ ;; $2.08$ ;; $1.875$ ;; $1.2$ ;; $\dfrac{dy}{dx} = -\dfrac{2x + y}{x + 2y} = -\dfrac{4}{5}$ at $(1, 2)$. So $y \approx 2 - 0.8(0.1) = 1.92$. %% 2+D((-x+sqrt(28-3*x**2))/2,1)*.1 ~ 1.92
? H N The line tangent to the graph of $f$ at $x = 2$ gives the estimates $f(2.1) \approx 5.3$ and $f(1.8) \approx 4.7$. What is $f(2)$? ;; $5.1$ ;; $5.0$ ;; $4.9$ ;; $5.2$ ;; Both estimates are on the tangent line, so its slope is $\dfrac{5.3 - 4.7}{0.3} = 2$. Then $f(2) = 5.3 - 2(0.1) = 5.1$. $5.0$ is just the average of the two estimates. %% 5.3-(5.3-4.7)/(2.1-1.8)*.1 ~ 5.1
! N Using a tangent line to estimate
Let $f(x) = \sqrt{x + 5}$.

**Part A** Write an equation of the line tangent to the graph of $f$ at $x = 4$.

**Part B** Use your tangent line to estimate $\sqrt{9.3}$.

**Part C** Is your estimate greater than or less than $\sqrt{9.3}$? Use $f''$ to give a reason.
- A: f'(4) = 1/6
- A: A correct tangent line, for example y = 3 + (x - 4)/6
- B: 3.05
- C: Greater, because f''(x) < 0, so the graph is concave down and lies below the tangent line
>
**A** $f(4) = 3$ and $f'(x) = \dfrac{1}{2\sqrt{x + 5}}$, so $f'(4) = \dfrac{1}{6}$. The line is $y = 3 + \dfrac{1}{6}(x - 4)$.

**B** $\sqrt{9.3} = f(4.3) \approx 3 + \dfrac{0.3}{6} = 3.05$.

**C** $f''(x) = -\dfrac{1}{4(x + 5)^{3/2}} < 0$ near $x = 4$, so the graph of $f$ is concave down and lies below its tangent line. The estimate is greater than $\sqrt{9.3}$.
%% 3+D(sqrt(x+5),4)*.3 ~ 3.05 ; diff(sqrt(x+5),x,2) ~ -1/(4*(x+5)**R(3,2))
# 4.7 Using L'Hospital's Rule for Determining Limits of Indeterminate Forms | more
? L N $\displaystyle\lim_{x \to 0}\dfrac{\sin(5x)}{2x} =$ ;; $\dfrac{5}{2}$ ;; $\dfrac{1}{2}$ ;; $0$ ;; $\dfrac{2}{5}$ ;; The form is $\dfrac{0}{0}$. Take the derivative of the top and of the bottom: $\dfrac{5\cos(5x)}{2} \to \dfrac{5}{2}$. %% limit(sin(5*x)/(2*x),x,0) ~ 2.5
? L N For which limit can L'Hospital's Rule be used directly? ;; $\displaystyle\lim_{x \to 0}\dfrac{e^x - 1}{x}$ ;; $\displaystyle\lim_{x \to 0}\dfrac{e^x}{x}$ ;; $\displaystyle\lim_{x \to 0}\dfrac{\cos x}{x + 1}$ ;; $\displaystyle\lim_{x \to 0}\dfrac{x}{e^x}$ ;; The rule needs the form $\dfrac{0}{0}$ or $\dfrac{\infty}{\infty}$. Only the first limit has it: $e^0 - 1 = 0$ and the bottom is $0$. %% exp(0)-1 ~ 0
? M N The graphs of $f$ and $g$ are lines that meet at $(2, 0)$.[[lhop f and g]]What is $\displaystyle\lim_{x \to 2}\dfrac{f(x)}{g(x)}$? ;; $-3$ ;; $3$ ;; $-\dfrac{1}{3}$ ;; The limit does not exist ;; Both functions approach $0$. The slopes are $f'(2) = \dfrac{3}{2}$ and $g'(2) = -\dfrac{1}{2}$, so the limit is $\dfrac{3/2}{-1/2} = -3$. %% limit((R(3,2)*x-3)/(1-x/2),x,2) ~ -3
? M N $\displaystyle\lim_{x \to 0}\dfrac{e^{2x} - 1 - 2x}{x^2} =$ ;; $2$ ;; $0$ ;; $4$ ;; $1$ ;; The form is $\dfrac{0}{0}$ twice. First: $\dfrac{2e^{2x} - 2}{2x}$. Second: $\dfrac{4e^{2x}}{2} \to 2$. %% limit((exp(2*x)-1-2*x)/x**2,x,0) ~ 2
? M N $\displaystyle\lim_{x \to \infty}\dfrac{\ln x}{\sqrt{x}} =$ ;; $0$ ;; $2$ ;; $\infty$ ;; $1$ ;; The form is $\dfrac{\infty}{\infty}$. $\dfrac{1/x}{1/(2\sqrt{x})} = \dfrac{2}{\sqrt{x}} \to 0$. Powers of $x$ grow faster than $\ln x$. %% limit(log(x)/sqrt(x),x,oo) ~ 0
? M N A student writes: $\displaystyle\lim_{x \to 0}\dfrac{x^2 + 3x}{\sin x} = \lim_{x \to 0}\dfrac{2x + 3}{\cos x} = \lim_{x \to 0}\dfrac{2}{-\sin x}$, so the limit does not exist. What is the mistake? ;; The second limit is not $\dfrac{0}{0}$, so the rule cannot be used again; the answer is $3$ ;; The first limit is not $\dfrac{0}{0}$, so the rule cannot be used at all ;; The student should use the quotient rule on $\dfrac{x^2 + 3x}{\sin x}$ ;; There is no mistake ;; After one step, $\dfrac{2x + 3}{\cos x} \to \dfrac{3}{1} = 3$. Check the form before every step, and stop when it is not indeterminate. %% limit((x**2+3*x)/sin(x),x,0) ~ 3
? M C What is $\displaystyle\lim_{x \to 0}\dfrac{3^x - 1}{\sin(2x)}$, to three decimal places? ;; $0.549$ ;; $1.099$ ;; $0.500$ ;; $1.500$ ;; $\dfrac{3^x\ln 3}{2\cos(2x)} \to \dfrac{\ln 3}{2} \approx 0.549$. $1.099$ is $\ln 3$. %% limit((3**x-1)/sin(2*x),x,0) ~ .549306
? H C What is $\displaystyle\lim_{x \to 2}\dfrac{x^x - 4}{x - 2}$, to three decimal places? ;; $6.773$ ;; $4.000$ ;; $2.773$ ;; $1.693$ ;; The form is $\dfrac{0}{0}$, and the bottom has derivative $1$. So the limit is the derivative of $x^x$ at $x = 2$, which the calculator gives as $6.773$. The power rule does not work for $x^x$. %% limit((x**x-4)/(x-2),x,2) ~ 6.77259
? H N $\displaystyle\lim_{x \to 0}\dfrac{\cos(kx) - 1}{x^2} = -8$, where $k > 0$. What is $k$? ;; $4$ ;; $8$ ;; $16$ ;; $2$ ;; Use the rule twice: $\dfrac{-k\sin(kx)}{2x}$, then $\dfrac{-k^2\cos(kx)}{2} \to -\dfrac{k^2}{2}$. So $k^2 = 16$ and $k = 4$. %% limit((cos(4*x)-1)/x**2,x,0) ~ -8
? H N $f$ and $g$ have continuous derivatives, with $f(1) = 2$, $f'(1) = 4$, $g(1) = 3$ and $g'(1) = -1$. What is $\displaystyle\lim_{x \to 1}\dfrac{f(x) - 2}{\left(g(x)\right)^2 - 9}$? ;; $-\dfrac{2}{3}$ ;; $-4$ ;; $\dfrac{2}{3}$ ;; $-2$ ;; The form is $\dfrac{0}{0}$. The bottom needs the chain rule: $\dfrac{f'(1)}{2g(1)g'(1)} = \dfrac{4}{2(3)(-1)} = -\dfrac{2}{3}$. %% limit((4*(x-1))/((3-(x-1))**2-9),x,1) ~ -R(2,3)
