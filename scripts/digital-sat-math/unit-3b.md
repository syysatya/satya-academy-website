=== 3.8 Linear and quadratic systems
minutes: 50
obj: Solve a system of a line and a parabola by substitution
obj: Connect the number of solutions with the graph and the discriminant
obj: Find an unknown constant when the line touches the parabola
## Where a line meets a curve

A line and a parabola can cross twice, touch once or miss each other. The algebra is short: set the two expressions equal and solve one quadratic equation.

**Before you start:** finish lessons 1.5 and 3.7.

## The idea

![The parabola y = x squared minus 1 and the line y = x + 1 meet at (-1, 0) and (2, 3)](/course-img/digital-sat-math/3-8-system.svg)

The two points $(-1,0)$ and $(2,3)$ lie on both graphs, so they are the solutions of the system $y=x^2-1$ and $y=x+1$.

:::definition Number of solutions
After you set the expressions equal and bring everything to one side:

| Discriminant | Graph | Solutions |
|---|---|---|
| positive | line cuts the parabola | 2 |
| zero | line touches it (tangent) | 1 |
| negative | line misses it | 0 |
:::

:::key The steps
1. Solve the linear equation for $y$, if necessary.
2. Set the expressions equal and get 0 on one side.
3. Solve for $x$.
4. Put each $x$ into the **line** to find $y$.
:::

## Worked examples

:::example Two solutions
$y=x^2-3x+2$ and $y=2x-4$.

1. $x^2-3x+2=2x-4$
2. $x^2-5x+6=0$, so $(x-2)(x-3)=0$.
3. $x=2$ gives $y=0$, and $x=3$ gives $y=2$.
4. The solutions are $(2,0)$ and $(3,2)$.
:::

:::example How many?
$y=x^2+4$ and $y=2x$. $x^2-2x+4=0$ has $D=4-16=-12$. There is no solution: the line misses the parabola.
:::

:::example Tangent
For which $k$ does $y=6x+k$ touch $y=x^2$ at exactly one point?

$x^2-6x-k=0$ and $D=36+4k=0$, so $k=-9$.
:::

## Guided practice

1. Solve $y=x^2$ and $y=x+6$.
2. The line $y=5$ and the parabola $y=x^2+5$: how many common points do they have?

:::answer Check your work
1: $x^2-x-6=0$, so $x=3$ or $x=-2$. The points are $(3,9)$ and $(-2,4)$. 2: $x^2=0$, so exactly one, at $(0,5)$.
:::

## Independent practice

1. Solve $y=x^2-4x$ and $x+y=4$.
2. For which $c$ does $y=c$ touch $y=x^2-2x+7$?

:::answer Check your work
1: $y=4-x$, so $x^2-3x-4=0$ and $x=4$ or $x=-1$. The points are $(4,0)$ and $(-1,5)$. 2: $x^2-2x+7-c=0$, $D=4-4(7-c)=0$, so $c=6$. This is the height of the vertex.
:::

## SAT strategy

If the question gives you the choices as points, do not solve. Put each point into **both** equations. The right one makes both true, and most wrong ones fail in the first.

:::tip Calculator technique
This is the best place for the graphing calculator. Type both equations as they are and click the crossing points. For an unknown constant, add a slider and move it until the line just touches the curve.
:::

:::warning Common mistakes
- Giving only one of two solutions.
- Mixing the pairs: each $x$ has its own $y$.
- Giving $x$ when the question asks for $y$ or for $x+y$.
:::

:::challenge Take it further
The line $y=mx-4$ touches the parabola $y=x^2$ at exactly one point, and $m>0$. Find $m$ and the point.
:::
:::answer Solution
$x^2-mx+4=0$ and $D=m^2-16=0$, so $m=4$. Then $x^2-4x+4=0$ gives $x=2$ and $y=4$. The point is $(2,4)$.
:::

## Summary

- Set equal, bring to one side, solve.
- Discriminant: 2, 1 or 0 common points.
- Use the line to find $y$.

## Practice assignment

(a) Solve $y=x^2+2x-3$ and $y=x+3$. (b) Solve $y=x^2$ and $2x+y=8$. (c) How many solutions do $y=x^2+x+3$ and $y=1$ have? (d) Find $b$ so that $y=2x+b$ touches $y=x^2+6x$. Check (a) to (d) with a graph.
--- quiz
Q easy: Which point $(x,y)$ is a solution to the system $y=x^2$ and $y=2x+3$?
+ $(3,9)$
- $(1,5)$
- $(9,3)$
- $(-3,9)$
? 9==3**2 and 9==2*3+3
> $9=3^2$ and $9=2\cdot 3+3$. The point $(-3,9)$ lies on the parabola but not on the line.
Q easy: The graphs of a line and a parabola in the $xy$-plane do not meet. How many real solutions does the system of their equations have?
+ Zero
- Exactly one
- Exactly two
- Infinitely many
> A solution is a common point, and there is none.
Q easy: The graphs of $y=x^2-1$ and $y=x+1$ are shown.

![The parabola y = x squared minus 1 and the line y = x + 1 meet at (-1, 0) and (2, 3)](/course-img/digital-sat-math/3-8-system.svg)

Which of these is a solution $(x,y)$ to the system of the two equations?
+ $(2,3)$
- $(0,-1)$
- $(0,1)$
- $(3,2)$
? 3==2**2-1 and 3==2+1
> The solutions are the points where the graphs cross: $(-1,0)$ and $(2,3)$.
Q easy: If $y=x^2+1$ and $y=10$, what is the positive value of $x$?
+ 3
- 9
- 11
- 4.5
? max(solve(x**2+1-10,x))
> $x^2+1=10$ gives $x^2=9$, so $x=3$ or $x=-3$.
Q medium: What are the $x$-coordinates of the solutions to the system $y=x^2-5x+3$ and $y=x-5$?
+ 2 and 4
- $-2$ and $-4$
- 1 and 8
- $-3$ and $-1$
? sorted(solve(x**2-5*x+3-x+5,x))==[2,4]
> $x^2-6x+8=0$, so $(x-2)(x-4)=0$. The values $-3$ and $-1$ are the $y$-coordinates.
Q medium: How many solutions does the system $y=x^2+2x+6$ and $y=4x+5$ have?
+ Exactly one
- Zero
- Exactly two
- Infinitely many
? len(solve(x**2+2*x+6-4*x-5,x))==1
> $x^2-2x+1=0$ is $(x-1)^2=0$, so $x=1$ is the only solution.
Q medium: The system $y=x^2-7$ and $y=6x$ has two solutions. What is the greater of the two $y$-values?
+ 42
- 7
- $-6$
- 36
? 6*max(solve(x**2-7-6*x,x))
> $x^2-6x-7=0$ gives $x=7$ or $x=-1$. For $x=7$, $y=6\cdot 7=42$.
Q medium: The graphs of $y=x^2$ and $x+y=12$ meet at the point $(a,b)$ with $a>0$. What is the value of $b$?
+ 9
- 3
- 16
- 4
? max(solve(x**2+x-12,x))**2
> $x^2=12-x$ gives $x^2+x-12=0$, so $x=3$ or $x=-4$. With $a=3$, $b=9$.
Q hard: The line $y=k$ meets the parabola $y=x^2-8x+21$ at exactly one point. What is the value of $k$?
+ 5
- 4
- 21
- 37
? 16-32+21
> A horizontal line touches the parabola at its vertex. $x=4$ gives $y=16-32+21=5$.
Q hard: For which values of $c$ does the system $y=x^2+c$ and $y=4x$ have two real solutions?
+ $c<4$
- $c>4$
- $c<16$
- $c>-4$
? all(((16-4*c)>0)==(c<4) for c in range(-20,20))
> $x^2-4x+c=0$ needs $16-4c>0$, so $c<4$.
Q medium num: The graphs of $y=2x^2$ and $y=5x+3$ meet at two points. What is the positive $x$-coordinate of one of these points?
+ 3
? max(solve(2*x**2-5*x-3,x))
> $2x^2-5x-3=(2x+1)(x-3)=0$, so $x=3$ or $x=-\frac12$.
Q hard num: The line $y=mx-9$, where $m>0$, touches the parabola $y=x^2$ at exactly one point. What is the value of $m$?
+ 6
? max(solve(x**2-36,x))
> $x^2-mx+9=0$ needs $m^2-36=0$, so $m=6$.
=== 3.9 Radical, rational, and absolute value equations
minutes: 55
obj: Solve equations with a square root and check for false solutions
obj: Solve equations with the variable in a denominator
obj: Solve absolute value equations as two cases
## Always check

These three kinds of equations have something in common: the steps can produce a value that is **not** a solution. Checking is part of the method, not an extra.

**Before you start:** finish lessons 3.4 and 3.7.

## The idea

:::definition How to solve them
| Kind | First step | Then |
|---|---|---|
| Radical, $\sqrt{x+1}=5$ | get the root alone, then square | check |
| Rational, $\frac{6}{x}=x-1$ | multiply by the denominator | drop values that make a denominator 0 |
| Absolute value, $\lvert x-2\rvert=3$ | two cases: $+3$ and $-3$ | no solution if the other side is negative |

An **extraneous solution** comes out of the steps but does not solve the original equation.
:::

:::key Why check a root?
Squaring makes $-3$ and $3$ equal. But $\sqrt{\ }$ is never negative. So $\sqrt{x+1}=-3$ has no solution, although squaring gives $x=8$.
:::

![The graph of y = absolute value of x minus 2 meets the line y = 3 at x = -1 and x = 5](/course-img/digital-sat-math/3-9-abs.svg)

$\lvert x-2\rvert$ is the distance between $x$ and 2. The distance is 3 for $x=-1$ and $x=5$.

## Worked examples

:::example Radical
Solve $\sqrt{2x+3}+1=x$. First get the root alone: $\sqrt{2x+3}=x-1$.

1. Square: $2x+3=x^2-2x+1$.
2. $x^2-4x-2=0$ gives $x=2\pm\sqrt6$.
3. The right side $x-1$ must not be negative, so only $x=2+\sqrt6$ is a solution.
:::

:::example Rational
$\dfrac{x}{x-3}=\dfrac{3}{x-3}+2$

Multiply by $x-3$: $x=3+2(x-3)=2x-3$, so $x=3$. But $x=3$ makes the denominator 0. There is **no** solution.
:::

:::example Absolute value
$2\lvert x+1\rvert-3=7$

1. $2\lvert x+1\rvert=10$, so $\lvert x+1\rvert=5$.
2. $x+1=5$ gives $x=4$. $x+1=-5$ gives $x=-6$.
:::

## Guided practice

1. Solve $\sqrt{x-4}=3$.
2. Solve $\dfrac{12}{x}=4$.
3. How many solutions does $\lvert x+8\rvert=-2$ have?

:::answer Check your work
1: $x-4=9$, so $x=13$. 2: $x=3$. 3: none. A distance is never negative.
:::

## Independent practice

1. Solve $\sqrt{x+12}=x$.
2. Solve $\dfrac{5}{x-1}=\dfrac{3}{x+1}$.
3. Solve $\lvert 2x-5\rvert=9$.

:::answer Check your work
1: $x^2-x-12=0$ gives $4$ and $-3$. Only $4$ works, because $\sqrt9=3\ne-3$. 2: $5x+5=3x-3$, so $x=-4$. 3: $x=7$ and $x=-2$.
:::

## SAT strategy

When the choices are numbers, put them straight into the **original** equation. This solves and checks at the same time. Be suspicious of the choice with two solutions: it is often there for students who forget to check.

:::tip Calculator technique
Graph the left side and the right side as two functions. Only real solutions appear as crossing points, so extraneous ones never show up. Type absolute value as `abs(x-2)`.
:::

:::warning Common mistakes
- Squaring before the root stands alone: $(\sqrt x+1)^2$ is not $x+1$.
- Forgetting the negative case of an absolute value.
- Making two cases before the absolute value stands alone.
:::

:::challenge Take it further
For which values of $k$ does $\lvert x-7\rvert+k=2$ have exactly two solutions?
:::
:::answer Solution
$\lvert x-7\rvert=2-k$ has two solutions when $2-k>0$, so for $k<2$.
:::

## Summary

- Root alone, square, check.
- Rational: multiply out, and no denominator may be 0.
- Absolute value alone, then two cases.

## Practice assignment

Solve and check: (a) $\sqrt{3x+1}=4$; (b) $\sqrt{x+2}=x-4$; (c) $\dfrac{8}{x+1}=2$; (d) $\dfrac{x^2}{x-2}=\dfrac{4}{x-2}$; (e) $\lvert 3x+6\rvert=12$. Mark every extraneous solution in red.
--- quiz
Q easy: What is the solution to $\sqrt{x+5}=6$?
+ 31
- 1
- 41
- 11
? solve(x+5-36,x)[0]
> $x+5=36$, so $x=31$. Check: $\sqrt{36}=6$.
Q easy: What are all solutions to $\lvert x\rvert=9$?
+ 9 and $-9$
- 9 only
- $-9$ only
- 81
> Both 9 and $-9$ are 9 away from 0.
Q easy: What is the solution to $\dfrac{20}{x}=5$?
+ 4
- 100
- 15
- $\dfrac{1}{4}$
? solve(20/x-5,x)[0]
> Multiply by $x$: $20=5x$, so $x=4$.
Q easy: How many solutions does $\lvert x-3\rvert=-4$ have?
+ Zero
- Exactly one
- Exactly two
- Infinitely many
> An absolute value is never negative.
Q medium: What are all solutions to $\lvert 2x+1\rvert=11$?
+ 5 and $-6$
- 5 only
- 5 and $-5$
- 6 and $-5$
? sorted(solve(2*x+1-11,x)+solve(2*x+1+11,x))==[-6,5]
> $2x+1=11$ gives $x=5$. $2x+1=-11$ gives $x=-6$.
Q medium: What are all solutions to $\sqrt{x+20}=x$?
+ 5 only
- $-4$ only
- 5 and $-4$
- There are no solutions.
? [s for s in sorted(solve(x**2-x-20,x)) if s>=0]==[5]
> Squaring gives $x^2-x-20=0$, so $x=5$ or $x=-4$. But $\sqrt{16}=4\ne-4$, so $-4$ is extraneous.
Q medium: What is the solution to $\dfrac{6}{x+2}=\dfrac{4}{x-1}$?
+ 7
- $-7$
- 1
- $-\dfrac{1}{2}$
? solve(6*(x-1)-4*(x+2),x)[0]
> $6(x-1)=4(x+2)$ gives $6x-6=4x+8$, so $2x=14$ and $x=7$.
Q medium: What is the solution to $3\sqrt{x}-4=11$?
+ 25
- 5
- 15
- $\dfrac{49}{9}$
? Rational(15,3)**2
> $3\sqrt x=15$, so $\sqrt x=5$ and $x=25$.
Q hard: What are all solutions to $\dfrac{x^2}{x-5}=\dfrac{25}{x-5}$?
+ $-5$ only
- 5 only
- 5 and $-5$
- There are no solutions.
? [s for s in solve(x**2-25,x) if s!=5]==[-5]
> $x^2=25$ gives $5$ and $-5$. But $x=5$ makes the denominators 0, so only $-5$ is a solution.
Q hard: What is the sum of the solutions to $\lvert x-8\rvert+3=10$?
+ 16
- 15
- 1
- 0
? 15+1
> $\lvert x-8\rvert=7$ gives $x=15$ and $x=1$. Their sum is 16, twice the center 8.
Q medium num: What is the solution to $\sqrt{4x-7}=5$?
+ 8
? solve(4*x-7-25,x)[0]
> $4x-7=25$, so $4x=32$ and $x=8$.
Q hard num: What is the positive solution to $\dfrac{12}{x}=x-4$?
+ 6
? max(solve(x**2-4*x-12,x))
> $12=x^2-4x$ gives $x^2-4x-12=0$, so $x=6$ or $x=-2$.
=== 3.10 Quadratic and exponential word problems
minutes: 55
obj: Write a quadratic equation for areas, products and flying objects
obj: Use an exponential model for growth and decay
obj: Interpret the numbers in both kinds of models
## Real situations that are not linear

Areas, thrown balls and interest do not follow a line. You need to recognize which model fits, build it and read its numbers.

**Before you start:** finish lessons 2.7 and 3.7.

## The idea

:::definition Which model?
| Situation | Model |
|---|---|
| area with unknown sides, product of two numbers | quadratic, $x(x+a)=\ldots$ |
| height of a thrown object | $h(t)=-at^2+v_0t+h_0$ |
| same percent change each time | $a(1\pm r)^t$ |
| doubles or halves every $n$ units | $a\cdot 2^{t/n}$ or $a\left(\frac12\right)^{t/n}$ |

In the height model, $h_0$ is the starting height and $v_0$ the starting speed.
:::

:::key Which feature answers the question?
- "When does it hit the ground?" Solve $h(t)=0$.
- "What is the greatest height?" Find the vertex.
- "How high at the start?" Put in $t=0$.
:::

## Worked examples

:::example An area
A garden is 5 meters longer than it is wide. Its area is 84 square meters. How wide is it?

1. $w(w+5)=84$
2. $w^2+5w-84=0$, so $(w-7)(w+12)=0$.
3. A width cannot be negative, so $w=7$ meters.
:::

:::example A ball
$h(t)=-16t^2+48t+64$ gives the height in feet after $t$ seconds.

- Start: $h(0)=64$ feet.
- Ground: $-16(t^2-3t-4)=0$, so $(t-4)(t+1)=0$ and $t=4$ seconds.
- Highest point: $t=-\frac{48}{2(-16)}=1.5$, and $h(1.5)=-36+72+64=100$ feet.
:::

:::example Half-life
A sample of 120 grams halves every 8 days: $A(t)=120\left(\frac12\right)^{t/8}$. After 24 days there have been 3 halvings: $120\cdot\frac18=15$ grams.
:::

## Guided practice

1. The product of two consecutive positive integers is 132. Write an equation.
2. In $P(t)=900(1.03)^t$, what do 900 and 1.03 mean?

:::answer Check your work
1: $n(n+1)=132$, so $n^2+n-132=0$ and $(n-11)(n+12)=0$. The integers are 11 and 12. 2: 900 is the starting amount, and 1.03 means that it grows by 3% in each time unit.
:::

## Independent practice

1. A stone falls from 80 meters: $h(t)=80-5t^2$. When does it hit the ground?
2. A phone costs 600 dollars and loses 30% of its value each year. What is it worth after 2 years?

:::answer Check your work
1: $5t^2=80$, so $t=4$ seconds. 2: $600\cdot 0.7^2=294$ dollars.
:::

## SAT strategy

After solving a quadratic word problem, look at both solutions and ask which one makes sense. Lengths, times and numbers of people are not negative. The negative solution is often one of the wrong choices, without its sign.

:::tip Calculator technique
Graph the height function. Click the highest point for the greatest height and the right $x$-intercept for the landing time. You may have to zoom out, because heights can be in the hundreds.
:::

:::warning Common mistakes
- Giving the time of the highest point when the question asks for the height.
- Using 0.03 as the growth factor for 3% growth.
- In $2^{t/n}$, multiplying by $n$ instead of dividing.
:::

:::challenge Take it further
A shop sells 200 mugs a week at 10 dollars. For each dollar the price goes up, it sells 10 fewer. Which price gives the greatest income?
:::
:::answer Solution
With $x$ dollars more, the income is $(10+x)(200-10x)$. The zeros are $-10$ and $20$, and the vertex lies halfway, at $x=5$. The best price is 15 dollars.
:::

## Summary

- Area and products: quadratic. Constant percent: exponential.
- Ground: zero. Highest point: vertex. Start: $t=0$.
- Throw out solutions that make no sense.

## Practice assignment

(a) A rectangle has a perimeter of 26 centimeters and an area of 40 square centimeters: find its sides. (b) $h(t)=-5t^2+30t$: find the landing time and the greatest height. (c) 2,000 dollars grow by 5% per year: write the function and find the value after 3 years. (d) Explain in one sentence why (c) is not linear.
--- quiz
Q easy: The function $h(t)=-16t^2+40t+6$ gives the height, in feet, of a ball $t$ seconds after it is thrown. From what height, in feet, is it thrown?
+ 6
- 16
- 40
- 30
> At the start $t=0$, so $h(0)=6$.
Q easy: The value of a coin collection is $V(t)=350(1.04)^t$ dollars, where $t$ is the time in years. By what percent does the value grow each year?
+ 4%
- 1.04%
- 40%
- 104%
? (Rational(104,100)-1)*100==4
> The factor $1.04=1+0.04$ means 4% growth.
Q easy: A rectangle has a width of $x$ centimeters and a length of $x+3$ centimeters. Its area is 40 square centimeters. Which equation describes this?
+ $x(x+3)=40$
- $x+(x+3)=40$
- $2x+2(x+3)=40$
- $x^2+3=40$
? 5*8==40
> Area is width times length. The solution is $x=5$, because $5\cdot 8=40$.
Q easy: The product of two consecutive positive integers is 72. What is the smaller integer?
+ 8
- 9
- 12
- 36
? max(solve(x**2+x-72,x))
> $n^2+n-72=0$ gives $(n-8)(n+9)=0$, so $n=8$.
Q medium: An object is dropped from a height of 144 feet. Its height after $t$ seconds is $h(t)=144-16t^2$. After how many seconds does it hit the ground?
+ 3
- 9
- 4.5
- 12
? max(solve(144-16*x**2,x))
> $16t^2=144$, so $t^2=9$ and $t=3$.
Q medium: The function $h(t)=-5t^2+20t+1$ gives the height of a ball, in meters, after $t$ seconds. What is the greatest height, in meters?
+ 21
- 2
- 20
- 16
? -5*4+20*2+1
> The vertex is at $t=-\frac{20}{2(-5)}=2$, and $h(2)=-20+40+1=21$. The value 2 is the time.
Q medium: A drug amount of 80 milligrams halves every 3 hours. Which function gives the amount after $t$ hours?
+ $A(t)=80\left(\frac{1}{2}\right)^{\frac{t}{3}}$
- $A(t)=80\left(\frac{1}{2}\right)^{3t}$
- $A(t)=80\left(\frac{1}{3}\right)^{\frac{t}{2}}$
- $A(t)=80-\frac{t}{2}$
? 80*Rational(1,2)**Rational(3,3)==40
> There are $\frac t3$ halvings in $t$ hours. Check: $t=3$ gives 40.
Q medium: The length of a rectangle is twice its width. The area is 98 square inches. What is the perimeter, in inches?
+ 42
- 7
- 21
- 49
? 6*max(solve(2*x**2-98,x))
> $2w^2=98$ gives $w=7$ and a length of 14. The perimeter is $2(7+14)=42$.
Q hard: A picture is 8 inches wide and 10 inches high. A frame of the same width $x$ goes all around it. Picture and frame together cover 168 square inches. What is $x$, in inches?
+ 2
- 4
- 1.5
- 11
? max(solve((8+2*x)*(10+2*x)-168,x))
> $(8+2x)(10+2x)=168$ gives $4x^2+36x-88=0$, so $x^2+9x-22=0$ and $(x-2)(x+11)=0$. Only $x=2$ makes sense.
Q hard: The number of users of an app doubles every 5 months. There are 3,000 users now. After how many months will there be 48,000 users?
+ 20
- 16
- 25
- 80
? 5*log(Integer(48000)/3000,2)
> $\frac{48000}{3000}=16=2^4$. So there are 4 doublings of 5 months each: 20 months.
Q medium num: An investment of 1,000 dollars grows by 20% each year. What is its value, in dollars, after 3 years?
+ 1728
? 1000*Rational(12,10)**3
> $1000\cdot 1.2^3=1000\cdot 1.728=1728$.
Q hard num: The function $h(t)=-16t^2+32t+128$ gives the height of a rocket, in feet, $t$ seconds after launch. After how many seconds does it hit the ground?
+ 4
? max(solve(-16*x**2+32*x+128,x))
> $-16(t^2-2t-8)=-16(t-4)(t+2)=0$, so $t=4$.
=== 3.11 Quadratic graphs
minutes: 60
obj: Read vertex, zeros and intercept from the three forms of a quadratic
obj: Find the vertex of any parabola
obj: Match graphs with equations and describe shifts
## Three forms, three secrets

The same parabola can be written in three ways, and each one shows something at a glance. SAT questions often ask which form shows a certain feature.

**Before you start:** finish lessons 3.5 and 3.7.

## The idea

![The parabola y = x squared minus 4x plus 3 with vertex (2, -1), zeros 1 and 3 and y-intercept 3](/course-img/digital-sat-math/3-11-parabola.svg)

:::definition The three forms
| Form | Shows at once | This parabola |
|---|---|---|
| Standard: $y=ax^2+bx+c$ | $y$-intercept $c$ | $y=x^2-4x+3$ |
| Factored: $y=a(x-r)(x-s)$ | zeros $r$ and $s$ | $y=(x-1)(x-3)$ |
| Vertex: $y=a(x-h)^2+k$ | vertex $(h,k)$ | $y=(x-2)^2-1$ |

$a>0$: opens up, the vertex is the **minimum**. $a<0$: opens down, the vertex is the **maximum**.
:::

:::key Three ways to the vertex
1. $x=-\dfrac{b}{2a}$, then put it in for $y$.
2. Halfway between the zeros.
3. Read it from the vertex form. Watch the sign: $(x+3)^2$ means $h=-3$.
:::

## Worked examples

:::example From standard form
$y=2x^2-12x+13$. $x=\frac{12}{4}=3$ and $y=18-36+13=-5$. The vertex is $(3,-5)$, and it is a minimum.
:::

:::example Build an equation
A parabola has the zeros $-2$ and $4$ and passes through $(0,-16)$.

1. $y=a(x+2)(x-4)$
2. $-16=a\cdot 2\cdot(-4)=-8a$, so $a=2$.
3. $y=2(x+2)(x-4)$
:::

:::example Shifts
The graph of $y=x^2$ moved 3 to the right and 5 up is $y=(x-3)^2+5$. Inside the bracket the sign is the opposite of the direction.
:::

## Guided practice

1. What is the vertex of $y=-(x+1)^2+6$? Is it a maximum?
2. What are the zeros of $y=3(x-5)(x+2)$?
3. At which $x$ is the vertex of the parabola in question 2?

:::answer Check your work
1: $(-1,6)$, a maximum, because $a=-1$. 2: $5$ and $-2$. 3: halfway: $\frac{5-2}{2}=1.5$.
:::

## Independent practice

1. Find the vertex of $y=x^2+6x+2$.
2. What is the greatest value of $y=-2x^2+8x$?
3. Write $y=x^2-10x+21$ in factored form.

:::answer Check your work
1: $x=-3$ and $y=9-18+2=-7$, so $(-3,-7)$. 2: $x=2$ and $y=8$. 3: $y=(x-3)(x-7)$.
:::

## SAT strategy

"Which equivalent form shows the minimum value as a constant?" asks for the **vertex form**. You need not even check whether it is equivalent if only one choice has the form $a(x-h)^2+k$. In the same way, "shows the $x$-intercepts" asks for the factored form.

:::tip Calculator technique
Graph the function and click the vertex and the intercepts. The calculator marks them as grey points. Then compare with the choices.
:::

:::warning Common mistakes
- Reading $(x+3)^2$ as a vertex at $x=3$.
- Forgetting the factor $a$ when you build an equation from the zeros.
- Giving $x$ when the question asks for the minimum **value**, which is $y$.
:::

:::challenge Take it further
A parabola has its vertex at $(2,9)$ and one zero at $x=5$. Find its equation.
:::
:::answer Solution
$y=a(x-2)^2+9$ and $0=9a+9$, so $a=-1$ and $y=-(x-2)^2+9$.
:::

## Summary

- Standard shows $c$, factored shows the zeros, vertex form shows $(h,k)$.
- Vertex at $x=-\frac{b}{2a}$, halfway between the zeros.
- $a>0$ minimum, $a<0$ maximum.

## Practice assignment

For $y=x^2-2x-8$: (a) find the zeros, the vertex and the $y$-intercept; (b) write it in all three forms; (c) draw the graph. (d) Write the equation of the same parabola moved 4 to the left and 1 down. (e) Find the parabola with zeros 0 and 6 and greatest value 18.
--- quiz
Q easy: What is the vertex of the graph of $y=(x-4)^2+7$?
+ $(4,7)$
- $(-4,7)$
- $(4,-7)$
- $(7,4)$
? ((x-4)**2+7).subs(x,4)==7
> In $y=a(x-h)^2+k$ the vertex is $(h,k)$. Here $h=4$ and $k=7$.
Q easy: What is the $y$-intercept of the graph of $y=3x^2-5x+8$?
+ $(0,8)$
- $(8,0)$
- $(0,3)$
- $(0,-5)$
> Put in $x=0$: only the constant 8 is left.
Q easy: What are the $x$-intercepts of the graph of $y=(x+3)(x-6)$?
+ $(-3,0)$ and $(6,0)$
- $(3,0)$ and $(-6,0)$
- $(0,-3)$ and $(0,6)$
- $(-18,0)$ and $(0,0)$
? sorted(solve((x+3)*(x-6),x))==[-3,6]
> Each factor is 0 at one intercept: $x=-3$ and $x=6$.
Q easy: Which parabola opens downward?
+ $y=5-2x^2$
- $y=2x^2-5$
- $y=(x-5)^2-2$
- $y=x^2-5x-2$
> The number with $x^2$ must be negative. In $5-2x^2$ it is $-2$.
Q medium: The graph of a quadratic function is shown.

![A parabola that opens down, with vertex (-1, 4) and zeros -3 and 1](/course-img/digital-sat-math/3-11-q-parabola.svg)

Which equation is it?
+ $y=-(x+1)^2+4$
- $y=-(x-1)^2+4$
- $y=(x+1)^2+4$
- $y=-(x+4)^2-1$
? [(-(x+1)**2+4).subs(x,i) for i in (-3,-1,0,1)]==[0,4,3,0]
> The vertex is $(-1,4)$, and the parabola opens down.
Q medium: What is the minimum value of the function $f(x)=x^2-10x+31$?
+ 6
- 5
- 31
- $-6$
? 25-50+31
> The vertex is at $x=5$, and $f(5)=25-50+31=6$. The value 5 is only the place of the minimum.
Q medium: The graph of $y=x^2$ is moved 2 units to the left and 6 units down. What is the equation of the new graph?
+ $y=(x+2)^2-6$
- $y=(x-2)^2-6$
- $y=(x-6)^2+2$
- $y=(x+2)^2+6$
? ((x+2)**2-6).subs(x,-2)==-6
> The new vertex is $(-2,-6)$, so $h=-2$ and $k=-6$.
Q medium: Which form of $y=x^2-8x+12$ shows the coordinates of the vertex as constants?
+ $y=(x-4)^2-4$
- $y=(x-2)(x-6)$
- $y=x(x-8)+12$
- $y=(x-4)^2+12$
? eq((x-4)**2-4,x**2-8*x+12)
> $(x-4)^2=x^2-8x+16$, and $16-4=12$. So the vertex is $(4,-4)$. The last choice is not equivalent.
Q hard: A parabola has the $x$-intercepts $(-1,0)$ and $(5,0)$ and passes through $(2,27)$. Which equation is it?
+ $y=-3(x+1)(x-5)$
- $y=3(x+1)(x-5)$
- $y=-3(x-1)(x+5)$
- $y=-(x+1)(x-5)$
? (-3*(x+1)*(x-5)).subs(x,2)==27
> $27=a\cdot 3\cdot(-3)=-9a$, so $a=-3$.
Q hard: The graph of $y=x^2+bx+c$ has its vertex at $(3,2)$, where $b$ and $c$ are constants. What is the value of $c$?
+ 11
- 2
- $-6$
- 9
? expand((x-3)**2+2).subs(x,0)
> $y=(x-3)^2+2=x^2-6x+11$, so $c=11$.
Q easy num: The zeros of a quadratic function are 2 and 10. What is the $x$-coordinate of the vertex of its graph?
+ 6
? Rational(2+10,2)
> The vertex lies halfway between the zeros: $\frac{2+10}{2}=6$.
Q hard num: The function $f(x)=-2x^2+bx+5$ has its maximum at $x=3$, where $b$ is a constant. What is the maximum value of $f$?
+ 23
? -18+36+5
> $-\frac{b}{2(-2)}=3$ gives $b=12$. Then $f(3)=-18+36+5=23$.
=== 3.12 Exponential graphs
minutes: 45
obj: Recognize growth and decay from an equation or a graph
obj: Read the y-intercept and the horizontal asymptote
obj: Write an exponential equation from a graph
## Curves that never touch the floor

An exponential graph starts flat and then shoots up, or falls quickly and then flattens out. Two numbers describe it: where it starts and what it is multiplied by.

**Before you start:** finish lesson 2.7.

## The idea

![The graphs of 2 to the x, rising, and one half to the x, falling, both through (0, 1)](/course-img/digital-sat-math/3-12-exponential.svg)

:::definition Reading $y=a\cdot b^x$ (with $a>0$)
- **$y$-intercept:** $(0,a)$, because $b^0=1$.
- **Growth:** $b>1$, the graph rises. **Decay:** $0<b<1$, the graph falls.
- **Horizontal asymptote:** the line $y=0$. The graph comes closer and closer but never touches it.
- In $y=a\cdot b^x+k$ everything moves up by $k$: the $y$-intercept is $a+k$ and the asymptote is $y=k$.
:::

:::key From a graph to an equation
1. Read the $y$-intercept. That is $a$.
2. Read the value at $x=1$ and divide it by $a$. That is $b$.
:::

## Worked examples

:::example Read an equation
$y=5(0.8)^x$: the $y$-intercept is 5, and the graph falls, because $0.8<1$. Each step to the right multiplies the value by 0.8.
:::

:::example Write an equation
A graph passes through $(0,4)$ and $(1,12)$. Then $a=4$ and $b=\frac{12}{4}=3$, so $y=4\cdot 3^x$.
:::

:::example A shifted graph
$y=2^x-3$: the $y$-intercept is $1-3=-2$, the asymptote is $y=-3$, and the graph crosses the $x$-axis where $2^x=3$, between 1 and 2.
:::

## Guided practice

1. What is the $y$-intercept of $y=7\cdot 2^x$?
2. Does $y=\left(\frac34\right)^x$ rise or fall?
3. What is the asymptote of $y=3^x+5$?

:::answer Check your work
1: $(0,7)$. 2: it falls. 3: $y=5$.
:::

## Independent practice

1. A graph passes through $(0,10)$ and $(1,5)$. Write its equation.
2. What is the $y$-intercept of $y=4\cdot 3^x-1$?
3. Does the graph of $y=6\cdot 2^x$ meet the $x$-axis?

:::answer Check your work
1: $y=10\left(\frac12\right)^x$. 2: $4-1=3$. 3: no. $2^x$ is always positive.
:::

## SAT strategy

Test $x=0$ first. It removes every choice with the wrong $y$-intercept, and you never need a calculator, because $b^0=1$. Then test $x=1$. Two easy values are enough for almost every graph question.

:::tip Calculator technique
Type the choices one after the other and compare them with the picture at $x=0$ and $x=1$. Exponential graphs need a good window: set the $y$-axis so that it reaches the largest value you know.
:::

:::warning Common mistakes
- Taking $b$ as the $y$-intercept. It is $a$, or $a+k$ for a shifted graph.
- Reading $2\cdot 3^x$ as $6^x$.
- Thinking that $2^{-x}$ is negative. It is $\left(\frac12\right)^x$, a positive falling graph.
:::

:::challenge Take it further
The graph of $y=a\cdot b^x+3$ has the $y$-intercept 5 and passes through $(1,9)$. Find $a$ and $b$.
:::
:::answer Solution
$a+3=5$, so $a=2$. $2b+3=9$, so $b=3$.
:::

## Summary

- $a$: value at $x=0$. $b$: the factor for each step.
- $b>1$ rises, $0<b<1$ falls.
- The asymptote of $a\cdot b^x+k$ is $y=k$.

## Practice assignment

(a) Make a table for $y=3\cdot 2^x$ from $x=-2$ to $3$ and draw the graph. (b) On the same axes draw $y=3\left(\frac12\right)^x$. What do you notice? (c) Write the equation of a graph through $(0,6)$ and $(1,9)$. (d) Name the $y$-intercept and the asymptote of $y=5\cdot 2^x-4$.
--- quiz
Q easy: What is the $y$-intercept of the graph of $y=9(1.5)^x$?
+ $(0,9)$
- $(0,1.5)$
- $(0,13.5)$
- $(9,0)$
? 9*Rational(3,2)**0==9
> $1.5^0=1$, so $y=9$ at $x=0$.
Q easy: Which function decreases as $x$ increases?
+ $f(x)=4(0.6)^x$
- $f(x)=0.6(4)^x$
- $f(x)=4(1.6)^x$
- $f(x)=6^x$
? 4*Rational(6,10)<4
> The base must be between 0 and 1. In the second choice the base is 4.
Q easy: What is the horizontal asymptote of the graph of $y=2^x+7$?
+ $y=7$
- $y=0$
- $y=8$
- $x=7$
> The graph of $2^x$ comes close to $y=0$. The $+7$ moves it up to $y=7$.
Q easy: The function $f$ is defined by $f(x)=5\cdot 2^x$. What is the value of $f(3)$?
+ 40
- 30
- 1,000
- 15
? 5*2**3
> $2^3=8$ and $5\cdot 8=40$. The power comes first.
Q medium: The graph of an exponential function is shown.

![A rising curve through (0, 3) and (1, 6)](/course-img/digital-sat-math/3-12-q-exp.svg)

Which equation is it?
+ $y=3\cdot 2^x$
- $y=2\cdot 3^x$
- $y=3+3^x$
- $y=6\cdot 2^x$
? [3*2**i for i in (0,1)]==[3,6]
> At $x=0$ the value is 3, and at $x=1$ it is 6. The factor is $\frac63=2$.
Q medium: The graph of $y=a\cdot b^x$ passes through $(0,8)$ and $(1,2)$. What is the value of $b$?
+ $\frac{1}{4}$
- 4
- $-6$
- $\frac{1}{2}$
? Rational(2,8)
> $a=8$ and $8b=2$, so $b=\frac14$.
Q medium: What is the $y$-intercept of the graph of $y=6\left(\frac{1}{3}\right)^x-2$?
+ $(0,4)$
- $(0,6)$
- $(0,0)$
- $(0,-2)$
? 6-2==4
> At $x=0$: $6\cdot 1-2=4$.
Q medium: Which function has the same graph as $y=5^{-x}$?
+ $y=\left(\frac{1}{5}\right)^x$
- $y=-5^x$
- $y=\left(-5\right)^x$
- $y=-\left(\frac{1}{5}\right)^x$
? eq(5**(-x),Rational(1,5)**x)
> $5^{-x}=\frac{1}{5^x}=\left(\frac15\right)^x$.
Q hard: The graph of $y=a\cdot 3^x+k$ has the $y$-intercept $(0,1)$ and the horizontal asymptote $y=-4$. What is the value of $a$?
+ 5
- $-3$
- 1
- $-5$
? 1-(-4)
> The asymptote gives $k=-4$. Then $a+k=1$, so $a=5$.
Q hard: The function $f(x)=12\cdot 2^{\frac{x}{3}}$ is given. By what factor does $f(x)$ grow when $x$ increases by 6?
+ 4
- 2
- 12
- 64
? 2**Rational(6,3)
> An increase of 6 adds 2 to the exponent, so the value is multiplied by $2^2=4$.
Q easy num: The graph of $y=k\cdot 7^x$ passes through the point $(0,2.5)$. What is the value of $k$?
+ 2.5
? Rational(5,2)
> $7^0=1$, so $k=2.5$.
Q hard num: The graph of $y=a\cdot b^x$ passes through $(1,10)$ and $(3,40)$, where $a$ and $b$ are positive. What is the value of $a$?
+ 5
? 10/sqrt(Integer(4))
> $b^2=\frac{40}{10}=4$, so $b=2$. Then $a=\frac{10}{2}=5$.
=== 3.13 Polynomial and other nonlinear graphs
minutes: 50
obj: Connect the factors of a polynomial with the zeros of its graph
obj: Tell from a graph whether a zero is single or double
obj: Use the remainder theorem and describe shifts of any graph
## Beyond the parabola

Polynomials of degree 3 or more look complicated, but SAT questions about them rest on one fact: factors and zeros belong together.

**Before you start:** finish lessons 3.1 and 3.11.

## The idea

![A cubic graph with zeros -2, 1 and 3 and y-intercept 3](/course-img/digital-sat-math/3-13-cubic.svg)

:::definition These statements all mean the same
- $x-3$ is a **factor** of $p(x)$.
- $p(3)=0$.
- $3$ is a **zero** of $p$.
- The graph crosses or touches the $x$-axis at $(3,0)$.

**Remainder theorem:** when $p(x)$ is divided by $x-c$, the remainder is $p(c)$.
:::

:::key Cross or touch?
- Single factor, $(x-3)$: the graph **crosses** the axis.
- Squared factor, $(x-3)^2$: the graph **touches** the axis and turns back.
:::

:::definition Shifts work for every graph
| Equation | The graph of $f$ moves |
|---|---|
| $f(x)+k$ | up $k$ |
| $f(x-h)$ | right $h$ |
| $f(x+h)$ | left $h$ |
| $-f(x)$ | is reflected in the $x$-axis |
:::

## Worked examples

:::example From graph to factors
The graph above has the zeros $-2$, $1$ and $3$, so $p(x)=a(x+2)(x-1)(x-3)$. The $y$-intercept is 3: $a\cdot 2\cdot(-1)\cdot(-3)=6a=3$, so $a=\frac12$.
:::

:::example A remainder
$p(x)=x^3-4x+5$ is divided by $x-2$. The remainder is $p(2)=8-8+5=5$. No long division is needed.
:::

:::example An unknown coefficient
$x+1$ is a factor of $p(x)=x^3+kx^2-3x+2$. So $p(-1)=-1+k+3+2=0$ and $k=-4$.
:::

## Guided practice

1. What are the zeros of $p(x)=x(x-4)(x+7)$?
2. $p(5)=0$. Name one factor of $p(x)$.
3. How does the graph of $y=(x-2)^2(x+1)$ behave at $x=2$?

:::answer Check your work
1: $0$, $4$ and $-7$. 2: $x-5$. 3: it touches the axis and turns back.
:::

## Independent practice

1. What is the remainder when $x^3+x^2-10$ is divided by $x-3$?
2. Find all zeros of $x^3-9x$.
3. The point $(2,5)$ lies on $y=f(x)$. Which point lies on $y=f(x-3)+1$?

:::answer Check your work
1: $27+9-10=26$. 2: $x(x-3)(x+3)=0$: $0$, $3$ and $-3$. 3: right 3 and up 1: $(5,6)$.
:::

## SAT strategy

"Which of the following must be true about $p(x)$ if $p(4)=0$?" The answer is always about the factor $x-4$. And if $p(4)=7$, then 7 is the **remainder** when $p(x)$ is divided by $x-4$. These two sentences answer nearly every question of this kind.

:::tip Calculator technique
Graph the polynomial and count the $x$-intercepts. Look closely at places where the graph only touches the axis: there the factor is squared. For a remainder, type `p(x)=x^3-4x+5` and then `p(2)`.
:::

:::warning Common mistakes
- Changing the sign wrongly: the zero $-2$ belongs to the factor $x+2$.
- Forgetting the zero 0 after taking out $x$.
- Moving $f(x-3)$ to the left. It goes to the right.
:::

:::challenge Take it further
A polynomial of degree 3 touches the $x$-axis at $x=1$, crosses it at $x=-2$ and has the $y$-intercept 6. Find its equation.
:::
:::answer Solution
$p(x)=a(x-1)^2(x+2)$ and $p(0)=2a=6$, so $a=3$ and $p(x)=3(x-1)^2(x+2)$.
:::

## Summary

- Zero $c$, factor $x-c$ and $p(c)=0$ belong together.
- Squared factor: the graph touches the axis.
- The remainder for $x-c$ is $p(c)$.

## Practice assignment

(a) Find all zeros of $x^3-x^2-6x$ and sketch the graph. (b) Find the remainder when $2x^3-5x+1$ is divided by $x+2$. (c) Find $k$ so that $x-3$ is a factor of $x^3-kx+3$. (d) Write a polynomial with the zeros $-1$, $0$ and $4$. (e) Describe in words how $y=f(x+5)-2$ comes from $y=f(x)$.
--- quiz
Q easy: What are all zeros of $p(x)=x(x-2)(x+5)$?
+ 0, 2 and $-5$
- 2 and $-5$
- 0, $-2$ and 5
- 2 and 5
? sorted(solve(x*(x-2)*(x+5),x))==[-5,0,2]
> Each factor is 0 once: $x=0$, $x=2$ and $x=-5$.
Q easy: The graph of a polynomial $p$ crosses the $x$-axis at $x=-3$. Which must be a factor of $p(x)$?
+ $x+3$
- $x-3$
- $3x$
- $x^2-3$
? (x+3).subs(x,-3)==0
> The factor must be 0 at $x=-3$: $-3+3=0$.
Q easy: What is the $y$-intercept of the graph of $y=(x-1)(x+2)(x+4)$?
+ $(0,-8)$
- $(0,8)$
- $(0,5)$
- $(0,1)$
? ((x-1)*(x+2)*(x+4)).subs(x,0)==-8
> Put in $x=0$: $(-1)\cdot 2\cdot 4=-8$.
Q easy: The graph of $y=g(x)$ is the graph of $y=f(x)$ moved up 6 units. Which equation defines $g$?
+ $g(x)=f(x)+6$
- $g(x)=f(x+6)$
- $g(x)=f(x-6)$
- $g(x)=6f(x)$
> Moving up adds 6 to every output.
Q medium: What is the remainder when $x^3-2x^2+4$ is divided by $x-3$?
+ 13
- 4
- $-41$
- 0
? 27-18+4
> The remainder is $p(3)=27-18+4=13$.
Q medium: The graph of a polynomial function is shown.

![A graph that touches the x-axis at -1 and crosses it at 2](/course-img/digital-sat-math/3-13-q-touch.svg)

Which equation could define the function?
+ $y=(x+1)^2(x-2)$
- $y=(x+1)(x-2)$
- $y=(x+1)(x-2)^2$
- $y=(x-1)^2(x+2)$
? ((x+1)**2*(x-2)).subs(x,0)==-2
> The graph touches the axis at $-1$, so $(x+1)$ is squared. It crosses at $2$, so $(x-2)$ is single.
Q medium: How many different zeros does $p(x)=x^3-6x^2+9x$ have?
+ 2
- 1
- 3
- 0
? len(solve(x**3-6*x**2+9*x,x))
> $x(x^2-6x+9)=x(x-3)^2$. The zeros are 0 and 3.
Q medium: The point $(4,-1)$ lies on the graph of $y=f(x)$. Which point must lie on the graph of $y=f(x+2)$?
+ $(2,-1)$
- $(6,-1)$
- $(4,1)$
- $(4,-3)$
? 2+2==4
> $f(x+2)=f(4)$ when $x=2$. The graph moves 2 to the left.
Q hard: The polynomial $p(x)=2x^3+kx^2-7x-6$ has the factor $x-2$, where $k$ is a constant. What is the value of $k$?
+ 1
- $-1$
- 4
- $\frac{9}{2}$
? solve(16+4*x-14-6,x)[0]
> $p(2)=16+4k-14-6=4k-4=0$, so $k=1$.
Q hard: For a polynomial $p$, $p(3)=-2$. Which statement must be true?
+ The remainder when $p(x)$ is divided by $x-3$ is $-2$.
- $x-3$ is a factor of $p(x)$.
- $x+2$ is a factor of $p(x)$.
- The remainder when $p(x)$ is divided by $x+3$ is $-2$.
> By the remainder theorem, $p(3)$ is the remainder for the divisor $x-3$. It is not 0, so $x-3$ is not a factor.
Q medium num: The polynomial $p(x)=x^3-16x$ has three zeros. What is the greatest zero?
+ 4
? max(solve(x**3-16*x,x))
> $x(x-4)(x+4)=0$, so the zeros are 0, 4 and $-4$.
Q hard num: The function $f(x)=a(x+1)(x-2)(x-5)$ has the $y$-intercept $(0,25)$. What is the value of $a$?
+ 2.5
? Rational(25,10)
> $f(0)=a\cdot 1\cdot(-2)\cdot(-5)=10a=25$, so $a=2.5$.
