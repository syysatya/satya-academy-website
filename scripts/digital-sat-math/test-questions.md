@ 1.1
Q easy: If $6x-5=2x+15$, what is the value of $x$?
+ 5
- $\frac{5}{2}$
- $\frac{5}{4}$
- 20
? solve(6*x-5-2*x-15,x)[0]
> $4x=20$, so $x=5$.
@ 1.2
Q easy: A club has 40 dollars and earns 15 dollars for each car it washes. How many cars must it wash to have exactly 220 dollars?
+ 12
- 14
- 15
- 17
? solve(40+15*x-220,x)[0]
> $40+15c=220$ gives $15c=180$, so $c=12$.
@ 1.3
Q easy: The function $W(d)=640-16d$ gives the weight, in ounces, of the food left in a bag after $d$ days. What is the best interpretation of 16?
+ The food left in the bag decreases by 16 ounces each day.
- The bag held 16 ounces of food at the start.
- The bag is empty after 16 days.
- The food left in the bag decreases by 16 ounces every 640 days.
> 16 is multiplied by the number of days, so it is the change per day.
@ 1.4
Q easy: What is the $y$-intercept of the line $3x-5y=30$ in the $xy$-plane?
+ $(0,-6)$
- $(0,6)$
- $(0,10)$
- $(0,-5)$
? solve(-5*y-30,y)[0]==-6
> Put $x=0$: $-5y=30$, so $y=-6$.
@ 1.5
Q easy: If $x+2y=14$ and $x=3y-1$, what is the value of $y$?
+ 3
- 5
- 8
- 2.6
? solve([x+2*y-14,x-3*y+1],[x,y])[y]
> $3y-1+2y=14$ gives $5y=15$, so $y=3$.
@ 1.7
Q easy num: A box can hold at most 30 kilograms. Each book weighs 1.2 kilograms. What is the greatest number of books the box can hold?
+ 25
? floor(30/Rational(12,10))
> $1.2b\le 30$ gives $b\le 25$.
@ 1.8
Q easy num: The lines $y=4x-7$ and $y=x+2$ intersect at the point $(a,b)$ in the $xy$-plane. What is the value of $b$?
+ 5
? solve([y-4*x+7,y-x-2],[x,y])[y]
> $4x-7=x+2$ gives $x=3$, so $b=3+2=5$.
@ 5.1
Q medium: If $\frac{2x+5}{3}=x-1$, what is the value of $2x$?
+ 16
- 8
- 4
- 12
? 2*solve((2*x+5)/3-x+1,x)[0]
> $2x+5=3x-3$ gives $x=8$. The question asks for $2x=16$.
@ 5.3
Q medium: The value of a machine decreases at a constant rate. It is 8,600 dollars after 3 years and 5,000 dollars after 7 years. Which function gives the value $V$, in dollars, after $t$ years?
+ $V(t)=11300-900t$
- $V(t)=8600-900t$
- $V(t)=12200-1200t$
- $V(t)=11300-3600t$
? [(11300-900*x).subs(x,i) for i in (3,7)]==[8600,5000]
> The rate is $\frac{5000-8600}{4}=-900$. At $t=0$ the value was $8600+3\cdot 900=11300$.
@ 5.4
Q medium: Line $k$ passes through $(-3,4)$ and is perpendicular to the line $y=3x-1$. What is the $y$-intercept of line $k$?
+ $(0,3)$
- $(0,13)$
- $(0,5)$
- $(0,\frac{8}{3})$
? 4+Rational(1,3)*-3==3
> The slope of $k$ is $-\frac13$. $4=-\frac13(-3)+b=1+b$, so $b=3$.
@ 5.5
Q medium num: If $3x+4y=31$ and $x-4y=-3$, what is the value of $x+y$?
+ 9.5
? sum(solve([3*x+4*y-31,x-4*y+3],[x,y]).values())
> Add: $4x=28$, so $x=7$. Then $4y=10$ and $y=2.5$. So $x+y=9.5$.
@ 5.6
Q medium: A shop sells small candles for 4 dollars and large candles for 9 dollars. On one day it sold 57 candles for 353 dollars. How many large candles did it sell?
+ 25
- 32
- 28
- 39
? solve([x+y-57,4*x+9*y-353],[x,y])[y]
> $s+l=57$ and $4s+9l=353$. Subtract 4 times the first: $5l=125$, so $l=25$.
@ 9.1
Q hard: In the equation $a(x-4)+7=3(2x+b)$, $a$ and $b$ are constants. The equation has infinitely many solutions. What is the value of $b$?
+ $-\frac{17}{3}$
- $-17$
- $\frac{31}{3}$
- 6
? solve(-24+7-3*x,x)[0]==Rational(-17,3)
> The $x$ terms give $a=6$. The numbers give $-4a+7=3b$, so $-17=3b$ and $b=-\frac{17}{3}$.
@ 9.4
Q hard: In the $xy$-plane, line $m$ has a positive slope and passes through $(4,0)$. The triangle formed by line $m$, the $x$-axis and the $y$-axis has an area of 14. What is the slope of line $m$?
+ $\frac{7}{4}$
- $\frac{4}{7}$
- $\frac{7}{2}$
- 7
? Rational(7,4)
> The $y$-intercept is $-h$ with $\frac12\cdot 4\cdot h=14$, so $h=7$. The line through $(0,-7)$ and $(4,0)$ has slope $\frac74$.
@ 9.5
Q hard: The system $\frac{1}{2}x-\frac{3}{4}y=5$ and $kx+9y=2$ has no solution, where $k$ is a constant. What is the value of $k$?
+ $-6$
- 6
- $-12$
- $-\frac{27}{2}$
? solve(x/Rational(1,2)-9/Rational(-3,4),x)[0]
> The ratio of the $y$ terms is $9\div\left(-\frac34\right)=-12$. So $k=-12\cdot\frac12=-6$. The constants are not in this ratio, so the lines are parallel.
@ 9.6
Q hard: Pump A fills a tank in 6 hours. Pump B fills the same tank in 9 hours. Both pumps run together for 2 hours, and then pump A stops. How many more hours does pump B need to fill the rest of the tank?
+ 4
- 1.6
- 5
- 7
? (1-2*(Rational(1,6)+Rational(1,9)))*9
> In 2 hours they fill $2\left(\frac16+\frac19\right)=\frac59$ of the tank. Pump B fills the remaining $\frac49$ in $\frac49\cdot 9=4$ hours.
@ 9.7
Q hard: Nuts cost 9 dollars per pound and raisins cost 4 dollars per pound. A 10-pound mixture must cost no more than 60 dollars. What is the greatest number of pounds of nuts in the mixture?
+ 4
- 6
- 5
- 2
? solve(9*x+4*(10-x)-60,x)[0]
> $9n+4(10-n)\le 60$ gives $5n\le 20$, so $n\le 4$.
@ 9.8
Q hard num: The point $(p,q)$ is a solution to the system $y\le -\frac{2}{3}x+10$ and $y\ge 2x-6$. What is the greatest possible value of $p$?
+ 6
? solve(-2*x/3+10-2*x+6,x)[0]
> The greatest $x$ is where the lines cross: $-\frac23x+10=2x-6$, so $16=\frac83x$ and $x=6$.
@ 9.3
Q hard num: For the linear function $f$, $f(x+3)-f(x)=7.5$ for every value of $x$, and $f(2)=1$. What is the value of $f(10)$?
+ 21
? 1+8*Rational(15,2)/3
> The slope is $\frac{7.5}{3}=2.5$. So $f(10)=1+8\cdot 2.5=21$.
@ 3.1
Q easy: Which expression is equivalent to $x^2+3x-28$?
+ $(x+7)(x-4)$
- $(x-7)(x+4)$
- $(x+14)(x-2)$
- $(x-7)(x-4)$
? expand((x+7)*(x-4))==x**2+3*x-28
> Two numbers with product $-28$ and sum $3$: $7$ and $-4$.
@ 3.3
Q easy: Which expression is equivalent to $(4x^2-3x+1)-(x^2-5x+6)$?
+ $3x^2+2x-5$
- $3x^2-8x+7$
- $3x^2-8x-5$
- $5x^2+2x-5$
? expand((4*x**2-3*x+1)-(x**2-5*x+6))==3*x**2+2*x-5
> The minus sign changes every sign in the second bracket: $4x^2-3x+1-x^2+5x-6$.
@ 3.5
Q easy: The function $f$ is defined by $f(x)=2x^2-5$. What is the value of $f(-3)$?
+ 13
- $-23$
- $-11$
- 31
? 2*(-3)**2-5
> $2\cdot 9-5=13$.
@ 3.7
Q easy num: What is the positive solution to the equation $x^2-49=0$?
+ 7
? max(solve(x**2-49,x))
> $x^2=49$, so $x=7$ or $x=-7$. The positive solution is 7.
@ 3.12
Q easy: The number of bacteria in a dish is $P(t)=500(2)^t$, where $t$ is the time in hours. What does 500 represent?
+ The number of bacteria at $t=0$
- The number of bacteria added each hour
- The number of hours until the bacteria double
- The number of bacteria after 2 hours
? 500*2**0==500
> $P(0)=500\cdot 2^0=500$.
@ 7.2
Q medium: For $x>0$, which expression is equivalent to $\sqrt[3]{x^5}\cdot x^{\frac{1}{3}}$?
+ $x^2$
- $x^{\frac{5}{9}}$
- $x^{\frac{5}{3}}$
- $x^{\frac{16}{3}}$
? Rational(5,3)+Rational(1,3)==2
> $x^{\frac53}\cdot x^{\frac13}=x^{\frac63}=x^2$.
@ 7.4
Q medium: Which expression is equivalent to $\dfrac{x^2-9}{x^2-x-6}$ for $x>3$?
+ $\dfrac{x+3}{x+2}$
- $\dfrac{x-3}{x+2}$
- $\dfrac{3}{x+2}$
- $\dfrac{9}{x+6}$
? simplify((x**2-9)/(x**2-x-6)-(x+3)/(x+2))==0
> $\frac{(x-3)(x+3)}{(x-3)(x+2)}=\frac{x+3}{x+2}$.
@ 7.6
Q medium: The formula $A=\frac{1}{2}h(a+b)$ gives the area of a trapezoid. Which equation gives $b$ in terms of $A$, $h$ and $a$?
+ $b=\dfrac{2A}{h}-a$
- $b=\dfrac{2A-a}{h}$
- $b=\dfrac{A}{2h}-a$
- $b=2A-ha$
? simplify(solve(Symbol('A')-Symbol('h')*(Symbol('a')+y)/2,y)[0]-(2*Symbol('A')/Symbol('h')-Symbol('a')))==0
> $2A=h(a+b)$, so $\frac{2A}{h}=a+b$ and $b=\frac{2A}{h}-a$.
@ 7.7
Q medium: What is the sum of the solutions to $2x^2-10x+7=0$?
+ 5
- $-5$
- $\frac{7}{2}$
- 10
? simplify(sum(solve(2*x**2-10*x+7,x)))
> The sum of the solutions of $ax^2+bx+c=0$ is $-\frac ba=\frac{10}{2}=5$.
@ 7.9
Q medium num: What is the solution to the equation $\sqrt{2x+7}=5$?
+ 9
? solve(2*x+7-25,x)[0]
> Square both sides: $2x+7=25$, so $x=9$. Check: $\sqrt{25}=5$.
@ 7.11
Q medium: What is the vertex of the graph of $y=x^2-6x+4$ in the $xy$-plane?
+ $(3,-5)$
- $(-3,31)$
- $(3,4)$
- $(6,4)$
? expand((x-3)**2-5)==x**2-6*x+4
> $x=-\frac{-6}{2}=3$ and $y=9-18+4=-5$.
@ 7.10
Q medium: An investment of 2,000 dollars grows by 6% each year. Which function gives its value, in dollars, after $t$ years?
+ $V(t)=2000(1.06)^t$
- $V(t)=2000(0.06)^t$
- $V(t)=2000+1.06t$
- $V(t)=2000(1.6)^t$
? 2000*Rational(106,100)==2120
> Growing by 6% means multiplying by 1.06 every year.
@ 11.7
Q hard: The equation $3x^2+kx+12=0$ has exactly one real solution, where $k$ is a positive constant. What is the value of $k$?
+ 12
- 6
- 36
- 144
? max(solve(x**2-4*3*12,x))
> Exactly one solution means $k^2-4\cdot 3\cdot 12=0$. So $k^2=144$ and $k=12$.
@ 11.8
Q hard: The line $y=2x+c$ intersects the parabola $y=x^2-4x+11$ at exactly one point. What is the value of $c$?
+ 2
- 11
- $-2$
- 20
? solve(36-4*(11-x),x)[0]
> $x^2-6x+11-c=0$ needs $36-4(11-c)=0$. So $11-c=9$ and $c=2$.
@ 11.9
Q hard: What are all solutions to $\sqrt{x+6}=x$?
+ 3 only
- $-2$ only
- $-2$ and 3
- There are no solutions.
? [s for s in solve(x**2-x-6,x) if s>=0]==[3]
> Squaring gives $x^2-x-6=0$, so $x=3$ or $x=-2$. A square root is never negative, so $x=-2$ does not work.
@ 11.1
Q hard num: If $x^2-y^2=48$ and $x-y=4$, what is the value of $x$?
+ 8
? solve([x+y-12,x-y-4],[x,y])[x]
> $(x-y)(x+y)=48$ gives $x+y=12$. Adding the two sums: $2x=16$, so $x=8$.
@ 11.12
Q hard: The function $f(x)=a\cdot b^x$ satisfies $f(1)=12$ and $f(3)=108$, where $a$ and $b$ are positive constants. What is the value of $f(0)$?
+ 4
- 3
- 1
- 9
? 12/sqrt(Integer(108)/12)
> $\frac{f(3)}{f(1)}=b^2=9$, so $b=3$. Then $a=\frac{12}{3}=4$, and $f(0)=a=4$.
@ 11.13
Q hard: The polynomial $p(x)=x^3+2x^2-5x+k$ has $x-2$ as a factor. What is the value of $k$?
+ $-6$
- 6
- $-10$
- 10
? solve(8+8-10+x,x)[0]
> $p(2)=8+8-10+k=0$, so $k=-6$.
@ 11.10
Q hard num: A ball is thrown upward, and its height in feet after $t$ seconds is $h(t)=-16t^2+64t+5$. What is its greatest height, in feet?
+ 69
? -16*4+64*2+5
> The maximum is at $t=-\frac{64}{2(-16)}=2$. $h(2)=-64+128+5=69$.
@ 2.1
Q easy: A recipe uses 3 cups of flour for 24 cookies. How many cups of flour are needed for 40 cookies?
+ 5
- 4
- 6
- 8
? Rational(3,24)*40
> One cookie needs $\frac{3}{24}=\frac18$ cup, so 40 cookies need 5 cups.
@ 2.3
Q easy: What is 35% of 240?
+ 84
- 68.6
- 156
- 205
? Rational(35,100)*240
> $0.35\cdot 240=84$.
@ 2.8
Q easy: The table shows the drinks chosen by 80 guests.

| | Juice | Water | Total |
|---|---|---|---|
| Adults | 18 | 27 | 45 |
| Children | 22 | 13 | 35 |
| Total | 40 | 40 | 80 |

If a guest is chosen at random, what is the probability that the guest is a child who chose juice?
+ $\frac{11}{40}$
- $\frac{22}{35}$
- $\frac{11}{20}$
- $\frac{7}{16}$
? Rational(22,80)
> 22 of all 80 guests are children who chose juice: $\frac{22}{80}=\frac{11}{40}$.
@ 6.4
Q medium: The mean of 6 numbers is 15. When one more number is included, the mean of the 7 numbers is 17. What number was included?
+ 29
- 17
- 19
- 32
? 7*17-6*15
> The sums are $6\cdot 15=90$ and $7\cdot 17=119$. The difference is 29.
@ 6.6
Q medium: The line of best fit for a scatterplot is $y=2.4x+18$, where $x$ is the hours studied and $y$ the test score. One student studied 10 hours and scored 47. How much higher is the actual score than the predicted score?
+ 5
- 42
- 29
- 4.6
? 47-(Rational(24,10)*10+18)
> The predicted score is $2.4\cdot 10+18=42$, and $47-42=5$.
@ 6.2
Q medium num: A car travels at 54 kilometers per hour. What is its speed in meters per second? (1 kilometer = 1,000 meters)
+ 15
? Rational(54*1000,3600)
> $\frac{54\cdot 1000}{3600}=15$.
@ 10.3
Q hard: The price of a jacket was increased by 25% and then decreased by 20%. The final price is $p$% of the original price. What is the value of $p$?
+ 100
- 95
- 105
- 45
? Rational(125,100)*Rational(80,100)*100
> $1.25\cdot 0.80=1.00$. The final price equals the original price.
@ 10.10
Q hard: In a random sample of 400 voters in a city, 58% support a new park. The margin of error is 4 percentage points. Which conclusion is best supported?
+ It is plausible that between 54% and 62% of all voters in the city support the park.
- Exactly 58% of all voters in the city support the park.
- At least 62% of all voters in the city support the park.
- Between 54% and 62% of all voters in the country support the park.
? (58-4,58+4)==(54,62)
> The sample was taken at random from voters in the city, so the conclusion is about them: $58\%\pm 4\%$. It is an estimate, not an exact value.
@ 10.7
Q hard num: A population of 800 birds decreases by 25% every 3 years. According to this model, how many birds are there after 6 years?
+ 450
? 800*Rational(3,4)**2
> 6 years are two periods of 3 years: $800\cdot 0.75^2=450$.
@ 4.1
Q easy: A cylinder has a radius of 3 centimeters and a height of 7 centimeters. What is its volume, in cubic centimeters?
+ $63\pi$
- $21\pi$
- $42\pi$
- $441\pi$
? 3**2*7==63
> $V=\pi r^2h=\pi\cdot 9\cdot 7=63\pi$.
@ 4.2
Q easy: Two angles of a triangle measure 47° and 68°. What is the measure of the third angle?
+ 65°
- 115°
- 75°
- 21°
? 180-47-68==65
> The angles of a triangle add to 180°: $180-47-68=65$.
@ 4.3
Q easy num: A right triangle has legs of lengths 9 and 12. What is the length of the hypotenuse?
+ 15
? sqrt(81+144)
> $\sqrt{9^2+12^2}=\sqrt{225}=15$.
@ 8.2
Q medium: Triangle $ABC$ is similar to triangle $DEF$, where $A$, $B$ and $C$ correspond to $D$, $E$ and $F$. $AB=8$, $DE=20$ and $BC=14$. What is the length of $EF$?
+ 35
- 26
- 5.6
- 28
? Rational(20,8)*14
> The scale factor is $\frac{20}{8}=2.5$, so $EF=2.5\cdot 14=35$.
@ 8.4
Q medium: In a circle with radius 12, a central angle measures 75°. What is the length of the arc that the angle cuts off?
+ $5\pi$
- $30\pi$
- $\frac{5\pi}{2}$
- $24\pi$
? Rational(75,360)*2*12==5
> $\frac{75}{360}\cdot 2\pi\cdot 12=5\pi$.
@ 12.6
Q hard: The equation of a circle in the $xy$-plane is $x^2+y^2-10x+4y=7$. What is the radius of the circle?
+ 6
- 36
- $\sqrt{7}$
- $\sqrt{29}$
? sqrt(7+25+4)
> Complete the squares: $(x-5)^2+(y+2)^2=7+25+4=36$, so the radius is 6.
@ 12.3
Q hard: In right triangle $PQR$, angle $Q$ is the right angle and $\sin P=\frac{5}{13}$. What is the value of $\tan R$?
+ $\frac{12}{5}$
- $\frac{5}{12}$
- $\frac{12}{13}$
- $\frac{13}{5}$
? tan(pi/2-asin(Rational(5,13)))
> With $QR=5$ and $PR=13$, $PQ=12$. $\tan R=\frac{PQ}{QR}=\frac{12}{5}$.
@ 12.1
Q hard num: The side lengths of a cube are each increased by 50%. The volume of the new cube is how many times the volume of the original cube?
+ 27/8
? Rational(3,2)**3
> $1.5^3=3.375=\frac{27}{8}$.
@ 12.5
Q hard: If $\sin x=\cos 34°$ and $90°<x<180°$, what is the measure of angle $x$?
+ 124°
- 56°
- 146°
- 134°
? simplify(sin(pi*124/180)-cos(pi*34/180)).evalf()<1e-9 and 90<124<180
> $\cos 34°=\sin 56°$. The angle between 90° and 180° with the same sine is $180°-56°=124°$.
