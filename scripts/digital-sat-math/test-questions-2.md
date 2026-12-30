@ 1.1
Q easy num: What value of $x$ satisfies $4(x-3)=2x+10$?
+ 11
? solve(4*(x-3)-2*x-10,x)[0]
> $4x-12=2x+10$, so $2x=22$ and $x=11$.
@ 1.2
Q easy: Sam has 5 more than twice as many books as Lee. Together they have 47 books. How many books does Lee have?
+ 14
- 21
- 26
- 33
? solve(x+2*x+5-47,x)[0]
> Lee has $n$ and Sam $2n+5$. $3n+5=47$ gives $n=14$. Sam has 33.
@ 1.3
Q easy: The table shows values of the linear function $f$.

| $x$ | 0 | 3 | 6 |
|---|---|---|---|
| $f(x)$ | 14 | 8 | 2 |

Which equation defines $f$?
+ $f(x)=14-2x$
- $f(x)=14-6x$
- $f(x)=14+2x$
- $f(x)=2-14x$
? [14-2*i for i in (0,3,6)]==[14,8,2]
> $f(0)=14$. The value falls by 6 when $x$ rises by 3, so the slope is $-2$.
@ 1.4
Q easy: The graph of a linear function is shown.

![A line through (0, -2) and (3, 4)](/course-img/digital-sat-math/t2-line.svg)

Which equation is it?
+ $y=2x-2$
- $y=-2x-2$
- $y=\frac{1}{2}x-2$
- $y=2x+1$
? [2*i-2 for i in (0,3)]==[-2,4]
> The line crosses the $y$-axis at $-2$ and rises 6 while it goes 3 to the right: slope 2.
@ 1.5
Q easy: What is the solution $(x,y)$ to the system $x+y=15$ and $2x-y=9$?
+ $(8,7)$
- $(7,8)$
- $(6,9)$
- $(24,-9)$
? solve([x+y-15,2*x-y-9],[x,y])=={x:8,y:7}
> Add the equations: $3x=24$, so $x=8$ and $y=7$.
@ 1.6
Q easy num: A garage has 40 vehicles, cars and vans. Each car pays 6 dollars and each van 10 dollars. The total is 300 dollars. How many vans are in the garage?
+ 15
? solve([x+y-40,6*x+10*y-300],[x,y])[y]
> $c+v=40$ and $6c+10v=300$. Subtract 6 times the first: $4v=60$, so $v=15$.
@ 1.7
Q easy: Mia has saved 70 dollars. She earns 14 dollars per hour and wants to have at least 350 dollars. Which inequality gives the numbers of hours $h$ she must work?
+ $70+14h\ge 350$
- $70+14h\le 350$
- $14+70h\ge 350$
- $14h-70\ge 350$
? 70+14*20==350
> Savings and earnings together must be 350 or more.
@ 5.2
Q medium num: A tank is $\frac{1}{3}$ full. After 20 gallons are added, it is $\frac{3}{5}$ full. What is the capacity of the tank, in gallons?
+ 75
? solve(x/3+20-3*x/5,x)[0]
> $\frac35c-\frac13c=\frac{4}{15}c=20$, so $c=75$.
@ 5.7
Q medium: A van costs 35 dollars per day plus 0.15 dollars per mile. A customer has 80 dollars for one day. What is the greatest number of miles he can drive?
+ 300
- 533
- 45
- 766
? Rational(80-35)/Rational(15,100)
> $35+0.15m\le 80$ gives $0.15m\le 45$, so $m\le 300$.
@ 5.8
Q medium: Which point $(x,y)$ satisfies both $y<3x-1$ and $x+y\ge 5$?
+ $(3,4)$
- $(1,2)$
- $(2,1)$
- $(0,6)$
? 4<8 and 7>=5 and not 2<2 and not 3>=5 and not 6<-1
> For $(3,4)$: $4<8$ and $7\ge 5$ are both true. Each of the other points fails in one of the two.
@ 5.1
Q medium: The equation $3(2x-5)-4(x-1)=2x+c$ is true for every value of $x$, where $c$ is a constant. What is the value of $c$?
+ $-11$
- $-19$
- 11
- $-1$
? expand(3*(2*x-5)-4*(x-1)-2*x)
> The left side is $6x-15-4x+4=2x-11$. So $c=-11$.
@ 5.4
Q medium: A line passes through $(0,6)$ and $(a,0)$ and has a slope of $-\frac{3}{4}$. What is the value of $a$?
+ 8
- $-8$
- $\frac{9}{2}$
- 4
? solve(-3*x/4+6,x)[0]
> $y=-\frac34x+6$. With $y=0$: $\frac34x=6$, so $x=8$.
@ 9.1
Q hard: The solution to the equation $\frac{2}{3}(x-6)=\frac{1}{2}(x+k)$ is $x=30$, where $k$ is a constant. What is the value of $k$?
+ 2
- $-14$
- 14
- 32
? solve(Rational(2,3)*24-(30+x)/2,x)[0]
> The left side is $\frac23\cdot 24=16$. So $\frac12(30+k)=16$, $30+k=32$ and $k=2$.
@ 9.2
Q hard num: Cyclist A rides at 12 miles per hour. Cyclist B starts from the same place 45 minutes later and follows at 15 miles per hour. How many hours after the start of cyclist A does B catch up?
+ 3.75
? solve(12*x-15*(x-Rational(3,4)),x)[0]
> $12t=15(t-0.75)$ gives $3t=11.25$, so $t=3.75$.
@ 9.3
Q hard: The linear function $f$ satisfies $f(1)=7$ and $f(7)=25$. If $g(x)=f(x)-2x$, what is the value of $g(10)$?
+ 14
- 34
- 24
- 11
? 7+3*9-20
> The slope of $f$ is $\frac{18}{6}=3$, so $f(x)=3x+4$ and $f(10)=34$. Then $g(10)=34-20=14$.
@ 9.4
Q hard: The lines $kx-3y=10$ and $2x+5y=1$ are perpendicular, where $k$ is a constant. What is the value of $k$?
+ $\frac{15}{2}$
- $-\frac{6}{5}$
- $\frac{5}{2}$
- $-\frac{15}{2}$
? solve(x/3*Rational(-2,5)+1,x)[0]
> The slopes are $\frac k3$ and $-\frac25$. Their product must be $-1$: $-\frac{2k}{15}=-1$, so $k=\frac{15}{2}$.
@ 9.5
Q hard: The solution to the system $2x+3y=a$ and $4x-y=9a$ is $(x,y)$, where $a$ is a constant. What is $x+y$ in terms of $a$?
+ $a$
- $3a$
- $-a$
- $2a$
? sum(solve([2*x+3*y-5,4*x-y-45],[x,y]).values())==5
> Multiply the second by 3 and add: $14x=28a$, so $x=2a$. Then $3y=a-4a$ gives $y=-a$. The sum is $a$.
@ 9.6
Q hard: One alloy is 20% silver, and another is 50% silver. They are melted together to make 90 grams of an alloy that is 32% silver. How many grams of the 50% alloy are used?
+ 36
- 54
- 45
- 28.8
? solve([x+y-90,x/5+y/2-Rational(288,10)],[x,y])[y]
> $x+y=90$ and $0.2x+0.5y=28.8$. Subtract 0.2 times the first: $0.3y=10.8$, so $y=36$.
@ 9.8
Q hard: The point $(k,k+2)$ satisfies both $y\le 2x$ and $3x+2y<24$, where $k$ is an integer. How many values of $k$ are possible?
+ 2
- 1
- 3
- 4
? len([k for k in range(-50,50) if k+2<=2*k and 3*k+2*(k+2)<24])
> $k+2\le 2k$ gives $k\ge 2$. $5k+4<24$ gives $k<4$. So $k$ is 2 or 3.
@ 3.2
Q easy num: What is the value of $49^{\frac12}+8^{\frac13}$?
+ 9
? sqrt(49)+cbrt(8)
> $\sqrt{49}=7$ and $\sqrt[3]{8}=2$. The sum is 9.
@ 3.6
Q easy: If $3a+b=12$, which equation expresses $a$ in terms of $b$?
+ $a=\dfrac{12-b}{3}$
- $a=12-\dfrac{b}{3}$
- $a=4-b$
- $a=\dfrac{12+b}{3}$
? eq(solve(3*x+y-12,x)[0],(12-y)/3)
> $3a=12-b$. Then divide the whole right side by 3.
@ 3.8
Q easy: Which point $(x,y)$ is a solution to the system $y=x^2-2x$ and $y=3$?
+ $(3,3)$
- $(1,3)$
- $(2,3)$
- $(-3,3)$
? sorted(solve(x**2-2*x-3,x))==[-1,3]
> $x^2-2x-3=0$ gives $x=3$ or $x=-1$. Only $(3,3)$ is among the choices.
@ 3.9
Q easy: What are all solutions to $\lvert x-4\rvert=6$?
+ 10 and $-2$
- 10 only
- 10 and $-10$
- 2 and $-10$
? sorted([4+6,4-6])==[-2,10]
> $x-4=6$ gives 10, and $x-4=-6$ gives $-2$.
@ 3.11
Q easy: What is the greatest value of the function $f(x)=-2(x+5)^2+3$?
+ 3
- $-5$
- 5
- $-2$
? -2*(-5+5)**2+3
> The vertex is $(-5,3)$, and the parabola opens down. So the maximum is 3.
@ 7.1
Q medium: Which expression is the complete factorization of $2x^3-18x$?
+ $2x(x-3)(x+3)$
- $2x(x^2-9)$
- $2x(x-9)$
- $2(x-3)(x+3)$
? eq(2*x*(x-3)*(x+3),2*x**3-18*x)
> Take out $2x$, then use the difference of squares: $2x(x^2-9)=2x(x-3)(x+3)$.
@ 7.3
Q medium: Which expression is equivalent to $(2x-1)(x^2+4)$?
+ $2x^3-x^2+8x-4$
- $2x^3-4$
- $2x^3+x^2+8x-4$
- $2x^3-x^2+4x-4$
? eq((2*x-1)*(x**2+4),2*x**3-x**2+8*x-4)
> $2x\cdot x^2+2x\cdot 4-x^2-4=2x^3-x^2+8x-4$.
@ 7.5
Q medium: The function $f$ is defined by $f(x)=3x^2-x$. If $f(a)=10$ and $a>0$, what is the value of $a$?
+ 2
- 290
- $\frac{5}{3}$
- 5
? max(solve(3*x**2-x-10,x))
> $3a^2-a-10=(3a+5)(a-2)=0$, so $a=2$. The value 290 is $f(10)$.
@ 7.8
Q medium num: The graphs of $y=x^2-2x+5$ and $y=3x+1$ meet at two points. What is the sum of the $y$-coordinates of these points?
+ 17
? sum([3*s+1 for s in solve(x**2-5*x+4,x)])
> $x^2-5x+4=0$ gives $x=1$ and $x=4$. The $y$-values are 4 and 13, and their sum is 17.
@ 7.12
Q medium: The function $g(x)=80(0.75)^x$ gives the amount of a medicine in the blood, in milligrams, after $x$ hours. Which statement is true?
+ The amount decreases by 25% each hour.
- The amount decreases by 75% each hour.
- The amount decreases by 0.75 milligrams each hour.
- The amount at the start is 60 milligrams.
? 1-Rational(75,100)==Rational(1,4)
> The factor 0.75 means that 75% is left each hour, so 25% is lost. The start amount is 80.
@ 7.13
Q medium: What is the sum of all zeros of the function $p(x)=x^3+4x^2-5x$?
+ $-4$
- 4
- 6
- $-5$
? sum(solve(x**3+4*x**2-5*x,x))
> $x(x+5)(x-1)=0$ gives $0$, $-5$ and $1$. Their sum is $-4$.
@ 7.10
Q medium num: The function $h(t)=-5t^2+15t+20$ gives the height of a stone, in meters, $t$ seconds after it is thrown. After how many seconds does it hit the ground?
+ 4
? max(solve(-5*x**2+15*x+20,x))
> $-5(t^2-3t-4)=-5(t-4)(t+1)=0$, so $t=4$.
@ 11.2
Q hard num: For $x>1$, $\left(x^{\frac23}\right)^k\cdot x^{\frac12}=x^{\frac52}$, where $k$ is a constant. What is the value of $k$?
+ 3
? solve(2*x/3+Rational(1,2)-Rational(5,2),x)[0]
> $\frac23k+\frac12=\frac52$, so $\frac23k=2$ and $k=3$.
@ 11.3
Q hard: The equation $(3x+a)(bx+5)=12x^2+cx+10$ is true for every value of $x$, where $a$, $b$ and $c$ are constants. What is the value of $c$?
+ 23
- 22
- 7
- 26
? expand((3*x+2)*(4*x+5)).coeff(x,1)
> $3b=12$ gives $b=4$, and $5a=10$ gives $a=2$. The $x$ terms are $15+ab=15+8=23$.
@ 11.4
Q hard: For $x>2$, the expression $\dfrac{3}{x-2}-\dfrac{1}{x+2}$ is equal to $\dfrac{ax+b}{x^2-4}$, where $a$ and $b$ are constants. What is the value of $a+b$?
+ 10
- 6
- 2
- 8
? expand(3*(x+2)-(x-2)).subs(x,1)
> The top is $3(x+2)-(x-2)=2x+8$. So $a=2$, $b=8$ and $a+b=10$.
@ 11.5
Q hard: The function $f(x)=x^2+kx+9$ satisfies $f(x)=f(6-x)$ for every value of $x$, where $k$ is a constant. What is the value of $f(1)$?
+ 4
- 16
- 10
- 0
? 1-6+9
> The graph is symmetric about $x=3$, so $-\frac k2=3$ and $k=-6$. Then $f(1)=1-6+9=4$.
@ 11.6
Q hard: If $\dfrac{1}{p}+\dfrac{1}{q}=\dfrac{1}{3}$, which equation expresses $p$ in terms of $q$?
+ $p=\dfrac{3q}{q-3}$
- $p=3-q$
- $p=\dfrac{q-3}{3q}$
- $p=\dfrac{3q}{3-q}$
? eq(solve(1/x+1/y-Rational(1,3),x)[0],3*y/(y-3))
> $\frac1p=\frac13-\frac1q=\frac{q-3}{3q}$. Turn both sides over.
@ 11.11
Q hard num: The graph of $y=ax^2+bx+c$ crosses the $x$-axis at $-1$ and $7$, and its lowest point has the $y$-coordinate $-32$. What is the value of $c$?
+ -14
? (Rational(-32,-16)*(x+1)*(x-7)).subs(x,0)
> The vertex is at $x=3$: $a\cdot 4\cdot(-4)=-32$, so $a=2$. Then $c=2\cdot 1\cdot(-7)=-14$.
@ 11.7
Q hard: The solutions to $2x^2-7x+1=0$ are $r$ and $s$. What is the value of $\dfrac{1}{r}+\dfrac{1}{s}$?
+ 7
- $\frac{7}{2}$
- $\frac{2}{7}$
- $\frac{1}{7}$
? sum([1/s for s in solve(2*x**2-7*x+1,x)])
> $\frac1r+\frac1s=\frac{r+s}{rs}$. The sum is $\frac72$ and the product $\frac12$, so the value is 7.
@ 2.2
Q easy num: A hose delivers 2.5 gallons of water per minute. How many gallons does it deliver in 2 hours?
+ 300
? Rational(5,2)*120
> 2 hours are 120 minutes, and $2.5\cdot 120=300$.
@ 2.4
Q easy: What is the median of the data set 12, 5, 9, 21, 8, 9?
+ 9
- 15
- 10.7
- 16
? Rational(sum(sorted([12,5,9,21,8,9])[2:4]),2)
> In order: 5, 8, 9, 9, 12, 21. The two middle values are both 9.
@ 2.6
Q easy: The scatterplot shows data with the line of best fit.

![A scatterplot with a rising line through (0, 4) and (8, 16)](/course-img/digital-sat-math/t2-scatter.svg)

Which value does the line predict for $x=4$?
+ 10
- 8
- 12
- 4
? 4+Rational(12,8)*4
> At $x=4$ the line has the height 10. The slope is $\frac{16-4}{8}=1.5$, and $4+1.5\cdot 4=10$.
@ 6.1
Q medium: Concrete is mixed from cement, sand and gravel in the ratio $1:2:3$ by mass. How many more kilograms of gravel than cement are in 90 kilograms of the mixture?
+ 30
- 45
- 15
- 60
? 90*Rational(3-1,6)
> There are 6 parts of 15 kilograms. Gravel has 2 parts more than cement: 30 kilograms.
@ 6.3
Q medium num: If 30% of a number is 48, what is 45% of the number?
+ 72
? 48/Rational(30,100)*Rational(45,100)
> The number is $48\div 0.30=160$, and $0.45\cdot 160=72$. Or: $48\cdot 1.5=72$.
@ 6.8
Q medium: The table shows who visited a pool on one day.

| | Morning | Evening | Total |
|---|---|---|---|
| Members | 48 | 32 | 80 |
| Guests | 12 | 28 | 40 |
| Total | 60 | 60 | 120 |

A person who came in the evening is chosen at random. What is the probability that this person is a guest?
+ $\frac{7}{15}$
- $\frac{7}{10}$
- $\frac{7}{30}$
- $\frac{1}{3}$
? Rational(28,60)
> Only the 60 evening visitors count: $\frac{28}{60}=\frac{7}{15}$.
@ 10.4
Q hard: The mean of 20 numbers is 45. The mean of 8 of these numbers is 36. What is the mean of the other 12 numbers?
+ 51
- 54
- 49.5
- 40.5
? Rational(20*45-8*36,12)
> The sums are 900 and 288. The other 12 numbers add to 612, and $612\div 12=51$.
@ 10.8
Q hard: In a club, 40% of the players are left-handed. 30% of the left-handed players and 15% of the right-handed players wear glasses. A player who wears glasses is chosen at random. What is the probability that this player is left-handed?
+ $\frac{4}{7}$
- $\frac{3}{10}$
- $\frac{3}{25}$
- $\frac{2}{3}$
? Rational(12,12+9)
> Take 100 players: 40 are left-handed and 12 of them wear glasses. Of the 60 others, 9 do. So $\frac{12}{21}=\frac47$.
@ 10.5
Q hard num: The table shows how often each value appears in a data set.

| Value | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Frequency | 4 | $k$ | 6 | 2 |

The mean of the data set is 2.4. What is the value of $k$?
+ 3
? solve(4+2*x+18+8-Rational(24,10)*(12+x),x)[0]
> $\frac{30+2k}{12+k}=2.4$ gives $30+2k=28.8+2.4k$, so $0.4k=1.2$ and $k=3$.
@ 4.2
Q easy num: Two lines cross. One of the angles measures 60 degrees, and the angle opposite to it measures $3x+15$ degrees. What is the value of $x$?
+ 15
? solve(3*x+15-60,x)[0]
> Opposite angles are equal: $3x+15=60$, so $x=15$.
@ 4.4
Q easy: In a circle with radius 8, a central angle measures 45°. What is the area of its sector?
+ $8\pi$
- $2\pi$
- $64\pi$
- $16\pi$
? Rational(45,360)*64==8
> $\frac{45}{360}=\frac18$, and $\frac18\cdot 64\pi=8\pi$. The value $2\pi$ is the arc length.
@ 4.6
Q easy: Which equation is the circle with center $(-5,0)$ and radius 6?
+ $(x+5)^2+y^2=36$
- $(x-5)^2+y^2=36$
- $(x+5)^2+y^2=6$
- $x^2+(y+5)^2=36$
? (1+5)**2+0==36
> $h=-5$ gives $x+5$, $k=0$ gives $y^2$, and $r^2=36$.
@ 8.1
Q medium: A sphere with radius 3 and a cone with radius 3 have the same volume. What is the height of the cone?
+ 12
- 4
- 9
- 36
? solve(3*x-36,x)[0]
> The sphere has the volume $\frac43\pi\cdot 27=36\pi$. The cone has $\frac13\pi\cdot 9h=3\pi h$. So $h=12$.
@ 8.3
Q medium: In a right triangle, $\tan A=\frac{3}{4}$, and the hypotenuse is 20. What is the perimeter of the triangle?
+ 48
- 12
- 28
- 96
? 12+16+20
> The triangle is a 3-4-5 triangle with the factor 4. The sides are 12, 16 and 20.
@ 12.2
Q hard: In triangle $ABC$, point $D$ lies on $AB$ and point $E$ lies on $AC$. $DE$ is parallel to $BC$, $AD=x$, $DB=6$, $AE=4$ and $EC=x+5$. What is the value of $x$?
+ 3
- 8
- 4
- 2.4
? max(solve(x*(x+5)-24,x))
> A parallel line cuts both sides in the same ratio: $\frac x6=\frac{4}{x+5}$. So $x^2+5x-24=0$, $(x-3)(x+8)=0$ and $x=3$.
@ 12.3
Q hard: Two tangents from a point $P$ touch a circle with center $O$ and radius 6. The angle between the tangents is 60°. What is the distance from $P$ to the center $O$?
+ 12
- $6\sqrt{3}$
- $6\sqrt{2}$
- $4\sqrt{3}$
? 6/sin(pi/6)
> The line $PO$ halves the angle. In the right triangle at the tangent point, the radius 6 is opposite 30°, so $OP=2\cdot 6=12$.
@ 12.6
Q hard: The point $(6,0)$ lies on the circle $(x-3)^2+(y+4)^2=25$. What is the slope of the line that is tangent to the circle at this point?
+ $-\frac{3}{4}$
- $\frac{4}{3}$
- $\frac{3}{4}$
- $-\frac{4}{3}$
? -1/Rational(0+4,6-3)
> The radius from $(3,-4)$ to $(6,0)$ has the slope $\frac43$. The tangent is perpendicular to it: $-\frac34$.
@ 12.4
Q hard num: A sector of a circle with radius 10 has an area of 40. What is the measure of its central angle, in radians?
+ 0.8
? 2*40/Integer(100)
> The sector is $\frac{\theta}{2\pi}$ of the circle: $\frac{\theta}{2\pi}\cdot 100\pi=50\theta=40$, so $\theta=0.8$.
