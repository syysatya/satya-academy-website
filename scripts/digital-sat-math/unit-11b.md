=== 11.8 Linear and quadratic systems
minutes: 45
obj: Solve systems with circles and parabolas
obj: Find tangent lines and ranges of constants with the discriminant
obj: Read an inequality between two functions from a graph
## Between the crossing points

Where two graphs cross, the functions are equal. Between the crossing points one of them lies above the other. Hard questions use both facts, and they often ask for a distance or a sum instead of a point.

**Before you start:** score at least 80% in lesson 7.8.

:::definition Quick review
- Set equal, one side 0, discriminant.
- Each $x$ has its own $y$, from the line.
- **New: below and above.** "$f(x)<g(x)$" are the $x$-values where the graph of $f$ lies below.
- **New: circle and line.** Put the line into $x^2+y^2=r^2$. You get a quadratic equation.
- **New: distance.** $\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$.
:::

:::key Sum of the crossing points
After setting equal you have $ax^2+bx+c=0$. The $x$-values add up to $-\frac ba$. For the sum of the $y$-values use the line.
:::

![The parabola y = half x squared minus 2 and the line y = x + 2 meet at (-2, 0) and (4, 6)](/course-img/digital-sat-math/11-8-system.svg)

## Worked examples

:::example Above and below
In the figure the graphs meet at $x=-2$ and $x=4$. Between these values the parabola is lower. So $\frac12x^2-2<x+2$ for $-2<x<4$.
:::

:::example Circle
$x^2+y^2=10$ and $y=x-2$. $2x^2-4x+4=10$ gives $x^2-2x-3=0$, so $x=3$ or $x=-1$. The points are $(3,1)$ and $(-1,-3)$.
:::

:::example Tangents through a point
Lines $y=mx-9$ that touch $y=x^2$: $x^2-mx+9=0$ needs $m^2=36$, so $m=\pm6$.
:::

## Guided practice

1. Find the distance between the common points of $y=x^2$ and $y=4$.
2. For which $k$ has $y=2x+k$ no common point with $y=x^2+6x$?

:::answer Check your work
1: $(2,4)$ and $(-2,4)$: 4. 2: $x^2+4x-k=0$ and $16+4k<0$, so $k<-4$.
:::

## Independent practice

1. $x+y=8$ and $x^2+y^2=34$. Find $xy$.
2. A line with the slope 3 passes through the vertex of $y=x^2-4x+5$. Where else does it meet the parabola?

:::answer Check your work
1: $64-34=2xy$, so 15. 2: vertex $(2,1)$, line $y=3x-5$: $x^2-7x+10=0$, so at $(5,10)$.
:::

## SAT strategy

With $x+y$ and $x^2+y^2$ given, do not solve for $x$. Square the sum. For two curves, think of the picture before you calculate: how many common points are possible at all?

:::tip Calculator technique
Type both equations, also the circle, and click the common points. For ranges of $k$ use a slider and watch when the points disappear.
:::

:::warning Common mistakes
- Giving the values outside the crossing points for "below".
- Forgetting one of two tangents.
- Using $x$-values in place of $y$-values for a sum.
:::

:::challenge Take it further
How many common points can a circle and a parabola have at most?
:::
:::answer Solution
Four. For example, $x^2+y^2=9$ and $y=x^2-4$ have four.
:::

## Summary

- Crossing points split the $x$-axis.
- Circle and line give a quadratic.
- Discriminant 0: the line touches.

## Practice assignment

(a) Solve $x^2+y^2=20$ and $y=2x$. (b) For which $x$ is $x^2<x+6$? (c) Find both lines through $(0,-4)$ that touch $y=x^2$. (d) $y=x^2-4x+k$ touches the $x$-axis: find $k$. (e) Draw a parabola and a line that meet at $(1,2)$ and $(5,6)$.
--- quiz
Q easy: The graphs of $y=\frac12x^2-2$ and $y=x+2$ are shown.

![The parabola y = half x squared minus 2 and the line y = x + 2 meet at (-2, 0) and (4, 6)](/course-img/digital-sat-math/11-8-system.svg)

Which point is a solution to the system of the two equations?
+ $(4,6)$
- $(6,4)$
- $(0,-2)$
- $(2,0)$
? Rational(16,2)-2==6 and 4+2==6
> The graphs cross at $(-2,0)$ and $(4,6)$.
Q medium: The graphs of $y=\frac12x^2-2$ and $y=x+2$ are shown.

![The parabola y = half x squared minus 2 and the line y = x + 2 meet at (-2, 0) and (4, 6)](/course-img/digital-sat-math/11-8-system.svg)

For which values of $x$ is $\frac12x^2-2<x+2$?
+ $-2<x<4$
- $x<-2$ or $x>4$
- $0<x<6$
- $-2<x<2$
? [k for k in range(-9,10) if Rational(k*k,2)-2<k+2]==[-1,0,1,2,3]
> The parabola lies below the line between the two crossing points.
Q medium: How many solutions does the system $y=x^2-4$ and $y=-x^2+4$ have?
+ Exactly two
- Exactly one
- Zero
- Exactly four
? len(solve(2*x**2-8,x))==2
> $x^2-4=-x^2+4$ gives $x^2=4$, so the points are $(2,0)$ and $(-2,0)$.
Q medium: The line $y=3x-k$ touches the parabola $y=x^2+x$ at exactly one point, where $k$ is a constant. What is the value of $k$?
+ 1
- 2
- 4
- $-1$
? solve(4-4*x,x)[0]
> $x^2-2x+k=0$ needs $4-4k=0$.
Q hard: The circle $x^2+y^2=25$ and the line $y=x+1$ meet at two points. What is the product of the $x$-coordinates of these points?
+ $-12$
- 12
- $-24$
- $-1$
? prod(solve(x**2+(x+1)**2-25,x))
> $2x^2+2x-24=0$ gives $x^2+x-12=0$, so $x=3$ or $x=-4$.
Q hard: For which values of $m$ does the line $y=mx-4$ touch the parabola $y=x^2$ at exactly one point?
+ 4 and $-4$
- 4 only
- 2 and $-2$
- 16 only
? sorted(solve(x**2-16,x))==[-4,4]
> $x^2-mx+4=0$ needs $m^2-16=0$. There is one line on each side.
Q hard: For which values of $k$ do the graphs of $y=2x+k$ and $y=-x^2+4x$ have **no** common point?
+ $k>1$
- $k<1$
- $k>4$
- $k=1$
? [k for k in range(-5,6) if 4-4*k<0]==[2,3,4,5]
> $x^2-2x+k=0$ has no real solution for $4-4k<0$.
Q hard: If $x^2+y^2=29$, $x-y=3$, and both $x$ and $y$ are positive, what is the value of $x+y$?
+ 7
- 5
- 10
- 32
? [a+b for a in range(1,7) for b in range(1,7) if a*a+b*b==29 and a-b==3][0]
> $9=29-2xy$ gives $xy=10$. Then $(x+y)^2=29+20=49$.
Q hard: A line with a slope of 1 passes through the vertex of the parabola $y=x^2-6x+11$. At which other point does it meet the parabola?
+ $(4,3)$
- $(3,2)$
- $(2,3)$
- $(5,6)$
? 16-24+11==3 and 3-2==4-3
> The vertex is $(3,2)$, so the line is $y=x-1$. $x^2-7x+12=0$ gives $x=3$ or $x=4$.
Q hard: The graphs of $y=x^2$ and $y=x+6$ meet at two points. What is the distance between these points?
+ $5\sqrt{2}$
- 5
- 10
- $\sqrt{26}$
? eq(sqrt((3+2)**2+(9-4)**2),5*sqrt(2))
> The points are $(3,9)$ and $(-2,4)$. The distance is $\sqrt{25+25}$.
Q medium num: The graphs of $y=x^2-3x+7$ and $y=2x+1$ meet at two points. What is the sum of the $y$-coordinates of these points?
+ 12
? sum([2*s+1 for s in solve(x**2-5*x+6,x)])
> $x^2-5x+6=0$ gives $x=2$ and $x=3$. The $y$-values are 5 and 7.
Q hard num: The graph of $y=x^2+bx+4$ meets the line $y=1$ at $x=1$ and $x=3$, where $b$ is a constant. What is the value of $b$?
+ -4
? -(1+3)
> $x^2+bx+3=(x-1)(x-3)$, so $b=-4$.
=== 11.9 Radical, rational, and absolute value equations
minutes: 50
obj: Solve equations with two roots or several fractions
obj: Find constants from a given solution or number of solutions
obj: Recognize solutions that are not valid
## More than one trap

Here the equations have two roots, hidden common denominators or an absolute value around a square. The plan stays the same: isolate, remove, solve, check. Only the number of steps grows.

**Before you start:** score at least 80% in lesson 7.9.

:::definition Quick review
- Square whole sides. Check every candidate in the original equation.
- No denominator may become 0.
- $\lvert A\rvert=B$ needs $B\ge0$.
- **New: two roots.** Put one root on each side, square, isolate the root that is left, and square again.
- **New: number of solutions.** $\lvert x-h\rvert=c$ has two solutions for $c>0$, one for $c=0$ and none for $c<0$.
- **New: absolute value of a square term.** $\lvert x^2-5\rvert=4$ means $x^2=9$ or $x^2=1$: up to four solutions.
:::

:::key A solution is given
If $x=4$ solves $\frac{6}{x-1}+\frac kx=3$, put in 4. You get a simple equation for $k$.
:::

## Worked examples

:::example Two roots
$\sqrt{x+16}-\sqrt x=2$. Then $x+16=4+4\sqrt x+x$, so $\sqrt x=3$ and $x=9$. Check: $5-3=2$ ✓.
:::

:::example Hidden factor
$\dfrac{x}{x-2}=\dfrac{4}{x^2-2x}$. The second denominator is $x(x-2)$. Multiply by it: $x^2=4$. But 2 is not allowed, so only $x=-2$.
:::

:::example Variable on both sides
$\lvert2x-1\rvert=x+4$: $2x-1=x+4$ gives 5, and $2x-1=-x-4$ gives $-1$. Both make $x+4$ positive, so both count.
:::

## Guided practice

1. Solve $\sqrt{3x+10}=x+2$.
2. For which $c$ has $\lvert x+5\rvert=c-3$ exactly one solution?

:::answer Check your work
1: $x^2+x-6=0$: 2 and $-3$. For $-3$ the right side is $-1$, so only 2. 2: $c=3$.
:::

## Independent practice

1. Solve $\dfrac{1}{x}+\dfrac{1}{x+2}=\dfrac34$ for $x>0$.
2. Solve $\lvert x^2-10\rvert=6$.

:::answer Check your work
1: $4(2x+2)=3x^2+6x$, so $3x^2-2x-8=0$ and $x=2$. 2: $x^2=16$ or $x^2=4$: $\pm4$ and $\pm2$.
:::

## SAT strategy

If a choice says "2 and 9" and another says "9 only", the whole question is about the check. Do it, even if you are in a hurry. It is worth the whole point.

:::tip Calculator technique
Graph the left and the right side. Count and read the crossing points. False solutions never show up there.
:::

:::warning Common mistakes
- Squaring $\sqrt{x+9}=9-\sqrt x$ without the middle term.
- Keeping a value that makes a denominator 0.
- Believing that every absolute value equation has two solutions.
:::

:::challenge Take it further
Solve $\lvert x-1\rvert+\lvert x-7\rvert=6$.
:::
:::answer Solution
The left side is the distance to 1 plus the distance to 7. It equals 6 for every $x$ between them: $1\le x\le7$.
:::

## Summary

- One root per side.
- Factor denominators before you multiply.
- Count solutions with the sign of the right side.

## Practice assignment

(a) $\sqrt{x+7}+\sqrt x=7$; (b) $\frac{3}{x-1}-\frac{2}{x}=2$; (c) $\lvert3x+2\rvert=2x-1$; (d) the constant $k$ if $x=5$ solves $\sqrt{x+k}=x-2$; (e) two people need $x$ and $x+5$ hours alone and 6 hours together: find $x$.
--- quiz
Q easy: What is the solution to $\sqrt{2x}+3=9$?
+ 18
- 3
- 72
- 36
? solve(2*x-36,x)[0]
> $\sqrt{2x}=6$, so $2x=36$.
Q medium: What are all solutions to $\sqrt{5x+6}=x$?
+ 6 only
- $-1$ only
- 6 and $-1$
- There are no solutions.
? [s for s in solve(x**2-5*x-6,x) if s>=0]==[6]
> $x^2-5x-6=0$ gives 6 and $-1$. A square root cannot equal $-1$.
Q medium: What are all solutions to $\lvert3x-4\rvert=x+6$?
+ 5 and $-\frac{1}{2}$
- 5 only
- 5 and $-5$
- $-\frac{1}{2}$ only
? [s for s in (5,Rational(-1,2)) if abs(3*s-4)==s+6]==[5,Rational(-1,2)]
> $3x-4=x+6$ gives 5, and $3x-4=-x-6$ gives $-\frac12$. Both pass the check.
Q medium: What is the solution to $\dfrac{5}{x-1}+2=\dfrac{12}{x-1}$?
+ 4.5
- 3.5
- 9.5
- 8
? solve(5+2*(x-1)-12,x)[0]
> $2=\frac{7}{x-1}$, so $x-1=3.5$.
Q hard: What are all solutions to $\dfrac{2x}{x-3}=\dfrac{18}{x^2-3x}$?
+ $-3$ only
- 3 and $-3$
- 3 only
- 9 only
? [s for s in (3,-3) if s*(s-3)!=0 and Rational(2*s,s-3)==Rational(18,s*s-3*s)]==[-3]
> Multiplying by $x(x-3)$ gives $2x^2=18$. But 3 makes the denominators 0.
Q hard: What is the solution to $\sqrt{x+9}+\sqrt x=9$?
+ 16
- 36
- 4
- 25
? [s for s in (16,36,4,25) if sqrt(s+9)+sqrt(s)==9][0]
> $x+9=81-18\sqrt x+x$ gives $\sqrt x=4$. Check: $5+4=9$.
Q hard: How many real solutions does $\lvert x^2-5\rvert=4$ have?
+ 4
- 2
- 1
- 0
? len([k for k in range(-9,10) if abs(k*k-5)==4])
> $x^2=9$ or $x^2=1$, so $x$ is 3, $-3$, 1 or $-1$.
Q hard: The equation $\sqrt{x+k}=x$ has the solution $x=4$, where $k$ is a constant. Which statement is true?
+ $x=4$ is the only solution.
- $x=-3$ is another solution.
- $x=3$ is another solution.
- $x=-4$ is another solution.
? sorted(solve(x**2-x-12,x))==[-3,4]
> $k=12$. Squaring gives 4 and $-3$, but $\sqrt{-3+12}=3$ is not $-3$.
Q hard: The equation $\dfrac{6}{x-1}+\dfrac kx=3$ has the solution $x=4$, where $k$ is a constant. What is the value of $k$?
+ 4
- 1
- 12
- 2
? 4*(3-Rational(6,3))
> $\frac63+\frac k4=3$, so $\frac k4=1$.
Q hard: For which value of $k$ does $\lvert x-3\rvert+k=5$ have exactly one solution?
+ 5
- 0
- 3
- $-5$
? 5-5==0
> $\lvert x-3\rvert=5-k$ has exactly one solution when the right side is 0.
Q medium num: What is the solution to $\dfrac{4}{x+1}=\dfrac{3}{x-1}$?
+ 7
? solve(4*(x-1)-3*(x+1),x)[0]
> Cross-multiply: $4x-4=3x+3$, so $x=7$.
Q hard num: Pipe A fills a tank in $x$ hours, and pipe B needs 6 hours more. Together they fill it in 4 hours, so $\dfrac1x+\dfrac1{x+6}=\dfrac14$. What is the value of $x$?
+ 6
? max(solve(4*(2*x+6)-x*(x+6),x))
> $8x+24=x^2+6x$ gives $x^2-2x-24=0$, so $x=6$.
=== 11.10 Quadratic and exponential word problems
minutes: 50
obj: Build quadratic models from a vertex or from changes of a price
obj: Find widths, times and lengths between two points of a parabola
obj: Compare exponential models with different periods
## Build the model yourself

On the hardest questions the function is not given. You get a few facts, such as the highest point and the start. Choose the form that fits the facts: vertex form for a highest point, factored form for zeros.

**Before you start:** score at least 80% in lesson 7.10.

:::definition Quick review
- Income $(p+x)(n-kx)$: the vertex lies halfway between the zeros.
- Path or frame of width $w$: both sides grow by $2w$.
- Exponential: $a\cdot b^{t/n}$.
- **New: vertex form as a model.** Highest point $(t_0,h_0)$: $h=a(t-t_0)^2+h_0$. The start gives $a$.
- **New: width at a height.** Set the function equal to the height. The width is the difference of the two solutions.
- **New: fixed sum.** Two numbers with a fixed sum have the greatest product when they are equal.
:::

:::key When are two populations equal?
Write both with the same base. $3\cdot2^{t/6}=6\cdot2^{t/12}$ becomes $2^{t/12}=2$, so $t=12$.
:::

## Worked examples

:::example From the vertex
A ball starts at 7 feet and is highest, at 71 feet, after 2 seconds. $h=a(t-2)^2+71$ and $h(0)=4a+71=7$ give $a=-16$.
:::

:::example Width of a tunnel
A tunnel has the shape $y=-\frac19x^2+4$ with $x$ and $y$ in meters. At the height 3: $x^2=9$, so $x=\pm3$ and the width is 6 meters.
:::

:::example Yearly rate
A value grows from 400 to 576 in 2 years. $b^2=1.44$, so $b=1.2$: 20% per year.
:::

## Guided practice

1. A shop sells 60 bags at 50 dollars. Each dollar less brings 2 more sales. Which price gives the greatest income?
2. A substance falls from 800 to 100 grams in 15 days. What is the half-life?

:::answer Check your work
1: $(50-x)(60+2x)$ has the zeros 50 and $-30$, so $x=10$ and the price is 40. 2: three halvings: 5 days.
:::

## Independent practice

1. A 15 by 10 photo gets a frame. The total area is 300. How wide is the frame?
2. Two numbers add up to 30. What is the greatest possible product?

:::answer Check your work
1: $(15+2w)(10+2w)=300$ gives $2w^2+25w-75=0$, so $w=2.5$. 2: $15\cdot15=225$.
:::

## SAT strategy

Check your model with the facts of the story before you use it: does $t=0$ give the start? Does the vertex lie where it should? This costs five seconds and finds most sign errors.

:::tip Calculator technique
Type the income as a product, for example `y=(30+x)(400-10x)`, and click the vertex. You see both the best change $x$ and the greatest income.
:::

:::warning Common mistakes
- Adding $w$ instead of $2w$ for a frame.
- Giving the change $x$ and not the price.
- Using the sum of the two solutions for a width.
:::

:::challenge Take it further
A rectangle has two corners on the $x$-axis and two on $y=12-x^2$ above it. Write its area for a corner at $x$, and find it for $x=2$.
:::
:::answer Solution
$A=2x(12-x^2)$, and $A(2)=4\cdot8=32$. This is in fact the greatest one.
:::

## Summary

- The facts decide the form.
- Width: difference of the solutions.
- Same base for comparing growth.

## Practice assignment

(a) A ball is highest at 20 meters after 2 seconds and lands after 4: find $h(t)$. (b) A rope of 48 feet makes a rectangle: what is its greatest area? (c) A city doubles every 20 years, and another with twice as many people doubles every 40: when are they equal? (d) Two consecutive even numbers have the product 168: find them.
--- quiz
Q easy: The function $A(t)=500(0.8)^t$ gives the amount of a substance, in grams, after $t$ hours. By what percent does the amount fall each hour?
+ 20%
- 80%
- 8%
- 2%
? 1-Rational(8,10)==Rational(1,5)
> 80% is left after each hour, so 20% is lost.
Q medium: The base of a triangle is 6 inches longer than its height. The area is 56 square inches. What is the height, in inches?
+ 8
- 14
- 7
- 16
? max(solve(x*(x+6)-112,x))
> $\frac12h(h+6)=56$ gives $h^2+6h-112=(h-8)(h+14)=0$.
Q medium: The mass of a sample halves every 4 hours. After how many hours has it fallen from 400 milligrams to 50 milligrams?
+ 12
- 3
- 32
- 28
? 4*log(8,2)
> $\frac{400}{50}=8=2^3$, so three periods of 4 hours.
Q medium: The function $h(t)=-16t^2+64t+80$ gives the height of a ball, in feet, $t$ seconds after it is thrown. After how many seconds does it hit the ground?
+ 5
- 4
- 2
- 80
? max(solve(-16*x**2+64*x+80,x))
> $-16(t^2-4t-5)=-16(t-5)(t+1)=0$.
Q hard: A theater sells 400 tickets at 30 dollars each. For each increase of 1 dollar, it sells 10 fewer tickets. What is the greatest possible income, in dollars?
+ 12,250
- 12,000
- 14,000
- 9,000
? (30+5)*(400-50)
> $(30+x)(400-10x)$ has the zeros $-30$ and 40, so the vertex is at $x=5$: $35\cdot350$.
Q hard: A garden is 12 meters long and 8 meters wide. A path of the same width goes all around it. Garden and path together have twice the area of the garden. How wide is the path, in meters?
+ 2
- 4
- 1
- 2.4
? max(solve((12+2*x)*(8+2*x)-192,x))
> $(12+2w)(8+2w)=192$ gives $w^2+10w-24=0$, so $w=2$.
Q hard: The arch of a bridge has the shape of $y=-\frac14x^2+4x$, where $x$ and $y$ are in meters and the ground is at $y=0$. How wide is the arch at a height of 12 meters, in meters?
+ 8
- 16
- 12
- 4
? max(solve(-x**2/4+4*x-12,x))-min(solve(-x**2/4+4*x-12,x))
> $x^2-16x+48=0$ gives $x=4$ and $x=12$. The width is $12-4$.
Q hard: Town A has 3,000 people and doubles every 6 years. Town B has 6,000 people and doubles every 12 years. After how many years do both towns have the same number of people?
+ 12
- 6
- 18
- 24
? 3000*2**2==6000*2**1
> $3000\cdot2^{t/6}=6000\cdot2^{t/12}$ gives $2^{t/12}=2$, so $t=12$. Both have 12,000.
Q hard: The sum of two numbers is 24. What is the greatest possible value of their product?
+ 144
- 576
- 128
- 48
? max(k*(24-k) for k in range(25))
> $x(24-x)$ has the zeros 0 and 24, so the vertex is at $x=12$.
Q hard: A stone is thrown from a height of 25 meters. Its greatest height, 45 meters, is reached after 2 seconds. Its height is a quadratic function of time. After how many seconds does it hit the ground?
+ 5
- 4
- 4.5
- 7
? max(solve(-5*(x-2)**2+45,x))
> $h=a(t-2)^2+45$ with $4a+45=25$ gives $a=-5$. Then $(t-2)^2=9$, so $t=5$.
Q medium num: The product of two consecutive positive odd integers is 143. What is the larger integer?
+ 13
? max(solve(x*(x-2)-143,x))
> $x(x-2)=143$ gives $x^2-2x-143=(x-13)(x+11)=0$.
Q hard num: An investment of 5,000 dollars grows by the same percent each year. After 2 years its value is 6,050 dollars. By what percent does it grow each year?
+ 10
? 100*(sqrt(Rational(6050,5000))-1)
> $b^2=\frac{6050}{5000}=1.21$, so $b=1.1$.
=== 11.11 Quadratic graphs
minutes: 45
obj: Decide signs of a, b and c from a graph or a description
obj: Reflect and move parabolas
obj: Find an equation from symmetry and an extreme value
## Facts instead of numbers

"The vertex lies in quadrant IV. Which must be true?" Such questions have no numbers. Draw a quick sketch, and use the one formula that connects everything: $h=-\frac{b}{2a}$.

**Before you start:** score at least 80% in lesson 7.11.

:::definition Quick review
- Equal heights: same distance from the axis.
- $a>0$ opens up, $c$ is the $y$-intercept.
- Minimum or maximum: value at the axis.
- **New: signs.** The axis is at $-\frac{b}{2a}$. If it lies on the right, $a$ and $b$ have different signs.
- **New: reflect in the $x$-axis.** All signs change: $y=-f(x)$. Only after that move up or down.
- **New: vertex on the $x$-axis.** Then the expression is a perfect square and $b^2=4ac$.
:::

:::key Zeros and extreme value
$f(x)=a(x-r)(x-s)$: put in the middle $\frac{r+s}{2}$ and set the result equal to the extreme value. This gives $a$.
:::

![A parabola that opens down with vertex (1, 6) and y-intercept 4](/course-img/digital-sat-math/11-11-parabola.svg)

## Worked examples

:::example From the graph
The figure shows the vertex $(1,6)$ and the point $(0,4)$. $4=a(0-1)^2+6$ gives $a=-2$: $y=-2(x-1)^2+6$.
:::

:::example Reflect and move
$y=x^2+2x-5$ is reflected in the $x$-axis and moved up 4: $y=-x^2-2x+5+4=-x^2-2x+9$.
:::

:::example Three points
A parabola passes through $(0,6)$, $(2,0)$ and $(3,0)$. $y=a(x-2)(x-3)$ and $6a=6$: $y=x^2-5x+6$.
:::

## Guided practice

1. $f(x)=a(x+1)(x-5)$ has the maximum 27. Find $a$.
2. A parabola opens up and its vertex is in quadrant II. What is the sign of $b$?

:::answer Check your work
1: at $x=2$: $-9a=27$, so $-3$. 2: $-\frac{b}{2a}<0$ with $a>0$, so $b>0$.
:::

## Independent practice

1. $f(-3)=f(11)$ for a quadratic function $f$. Where is its axis?
2. For which positive $b$ does $y=4x^2+bx+9$ touch the $x$-axis?

:::answer Check your work
1: $x=4$. 2: $b^2=144$, so 12.
:::

## SAT strategy

For "must be true", try to draw a graph that fits the description but breaks the choice. If you succeed, the choice is wrong. The sign of $c$, for example, often can be both.

:::tip Calculator technique
Type `y=a*x^2+b*x+c` with three sliders. Move them until the description fits, and watch which statement stays true.
:::

:::warning Common mistakes
- Reading the axis as $\frac{b}{2a}$ without the minus.
- Moving first and reflecting later: the order matters.
- Giving the $x$-value as the maximum.
:::

:::challenge Take it further
The parabola $y=x^2+bx+c$ has its vertex on the line $y=x$, and its axis is $x=3$. Find $b$ and $c$.
:::
:::answer Solution
The vertex is $(3,3)$: $y=(x-3)^2+3=x^2-6x+12$. So $b=-6$ and $c=12$.
:::

## Summary

- The sign of $b$ comes from the axis.
- Reflect, then move.
- The middle of the zeros gives the extreme value.

## Practice assignment

(a) Find the parabola with zeros $-2$ and 6 and minimum $-8$. (b) $f(1)=f(9)=4$ and the minimum is $-12$: find $f(x)$. (c) Reflect $y=(x-2)^2+1$ in the $x$-axis and in the $y$-axis. (d) $a<0$ and $c>0$: how many zeros does $ax^2+bx+c$ have? (e) Find the line through the vertex and the $y$-intercept of $y=x^2-4x+1$.
--- quiz
Q easy: What is the vertex of the graph of $y=3(x+2)^2-7$?
+ $(-2,-7)$
- $(2,-7)$
- $(-2,7)$
- $(3,-7)$
? (3*(x+2)**2-7).subs(x,-2)==-7
> $x+2=x-(-2)$, so $h=-2$ and $k=-7$.
Q medium: The graph of a quadratic function is shown.

![A parabola that opens down with vertex (1, 6) and y-intercept 4](/course-img/digital-sat-math/11-11-parabola.svg)

Which equation is it?
+ $y=-2(x-1)^2+6$
- $y=-2(x+1)^2+6$
- $y=-(x-1)^2+6$
- $y=2(x-1)^2+4$
? -2*(0-1)**2+6==4
> The vertex is $(1,6)$. The point $(0,4)$ gives $a+6=4$, so $a=-2$.
Q medium: A quadratic function has the zeros $-4$ and 10. What is the axis of symmetry of its graph?
+ $x=3$
- $x=7$
- $x=6$
- $x=-3$
? Rational(-4+10,2)==3
> The axis lies halfway between the zeros.
Q medium: What is the minimum value of the function $f(x)=2(x+1)(x-5)$?
+ $-18$
- 2
- $-10$
- $-9$
? (2*(x+1)*(x-5)).subs(x,2)
> The axis is $x=2$, and $2\cdot3\cdot(-3)=-18$.
Q hard: A parabola passes through $(0,5)$ and $(4,5)$, and its highest point has the $y$-coordinate 9. Which equation is it?
+ $y=-(x-2)^2+9$
- $y=-(x-4)^2+9$
- $y=(x-2)^2+5$
- $y=-4(x-2)^2+9$
? -(0-2)**2+9==5 and -(4-2)**2+9==5
> The axis is $x=2$, so the vertex is $(2,9)$. $4a+9=5$ gives $a=-1$.
Q hard: The graph of $y=ax^2+bx+c$ opens upward, and its vertex lies in quadrant IV. Which must be true?
+ $b<0$
- $b>0$
- $c<0$
- $c>0$
? (-(-4)/2>0) and ((x-2)**2-1).subs(x,0)>0 and ((x-2)**2-9).subs(x,0)<0
> The axis $-\frac{b}{2a}$ is positive and $a>0$, so $b<0$. The $y$-intercept $c$ can have both signs.
Q hard: The graph of $y=x^2-4x+1$ is reflected in the $x$-axis and then moved up 3 units. Which equation is the new graph?
+ $y=-x^2+4x+2$
- $y=-x^2+4x-4$
- $y=-x^2-4x+4$
- $y=x^2+4x+4$
? eq(-(x**2-4*x+1)+3,-x**2+4*x+2)
> Reflect: $-x^2+4x-1$. Then add 3.
Q hard: The function $f$ is defined by $f(x)=(x-k)^2+3$, where $k$ is a constant. If $f(2)=f(10)$, what is the value of $k$?
+ 6
- 8
- 4
- 12
? Rational(2+10,2)
> 2 and 10 are equally far from the axis $x=k$.
Q hard: The vertex of the graph of $y=x^2+bx+16$ lies on the $x$-axis, and $b$ is negative. What is the value of $b$?
+ $-8$
- $-4$
- $-16$
- $-32$
? min(solve(x**2-64,x))
> The expression must be a perfect square: $(x-4)^2=x^2-8x+16$.
Q hard: The function $f(x)=a(x-1)(x-7)$ has a minimum value of $-18$, where $a$ is a constant. What is the value of $a$?
+ 2
- $-2$
- 3
- 18
? Rational(-18,-9)
> At the axis $x=4$: $a\cdot3\cdot(-3)=-9a=-18$.
Q medium num: What is the greatest value of the function $f(x)=-x^2+8x-5$?
+ 11
? (-x**2+8*x-5).subs(x,4)
> The axis is $x=4$, and $-16+32-5=11$.
Q hard num: The graph of a quadratic function $f$ passes through $(0,3)$, $(1,0)$ and $(3,0)$. What is the value of $f(6)$?
+ 15
? (6-1)*(6-3)
> $a(x-1)(x-3)$ with $3a=3$ gives $a=1$. Then $f(6)=5\cdot3$.
=== 11.12 Exponential graphs
minutes: 45
obj: Find the equation of a shifted graph from an asymptote and points
obj: Rewrite shifts as factors and compare values
obj: Solve exponential equations that are quadratic or have one clear solution
## Asymptote first

Every shifted exponential graph has a floor or a ceiling that it never reaches. Find this line first. It is the constant $k$, and the rest is a normal exponential function.

**Before you start:** score at least 80% in lesson 7.12.

:::definition Quick review
- $y=a\cdot b^x+k$: asymptote $y=k$, $y$-intercept $a+k$.
- $b^{x+h}=b^h\cdot b^x$.
- Two points without $k$: divide to find the power of $b$.
- **New: negative $a$.** $y=-2^x+8$ falls and stays **below** its asymptote $y=8$.
- **New: quadratic in a power.** $4^x=(2^x)^2$. Use $u=2^x$ and keep only positive $u$.
- **New: doubling the input.** If $f(x)=b^x$, then $f(2x)=f(x)^2$.
:::

:::key One crossing point
$2^x$ rises and $-x+3$ falls. So they can be equal only once. If you find one solution by trying, it is the only one.
:::

![A falling exponential graph with the asymptote y = 1 through (0, 5) and (1, 3)](/course-img/digital-sat-math/11-12-decay.svg)

## Worked examples

:::example Read the graph
In the figure the asymptote is $y=1$. Above it, the distance is 4 at $x=0$ and 2 at $x=1$. So the factor is $\frac12$, and $y=4\left(\frac12\right)^x+1$.
:::

:::example Two points
$y=a\cdot b^x$ passes through $(1,10)$ and $(3,40)$ with $b>0$. $b^2=4$, so $b=2$ and $a=5$.
:::

:::example Quadratic
$9^x-10\cdot3^x+9=0$. With $u=3^x$: $(u-1)(u-9)=0$. So $x=0$ or $x=2$.
:::

## Guided practice

1. Write $12\cdot2^{x-2}$ in the form $a\cdot2^x$.
2. $y=a\cdot3^x+k$ has the asymptote $y=2$ and passes through $(1,14)$. Find $a$.

:::answer Check your work
1: $3\cdot2^x$. 2: $3a+2=14$, so 4.
:::

## Independent practice

1. $f(x)=b^x$ and $f(2)=7$. Find $f(6)$.
2. For which $x$ is $5^x=6-x$?

:::answer Check your work
1: $7^3=343$. 2: $x=1$, and only there, because one side rises and the other falls.
:::

## SAT strategy

Subtract the asymptote from the $y$-values in your head. What is left doubles, halves or triples in a visible way. This is faster than any system of equations.

:::tip Calculator technique
Type the equation with sliders for $a$, $b$ and $k$ and fit it to the given points. To compare $2^{x-3}$ with $\frac18\cdot2^x$, graph both: you see one curve.
:::

:::warning Common mistakes
- Finding $b$ from the $y$-values without subtracting $k$.
- $18\cdot3^x$ is not $54^x$.
- Keeping $u=-2$ for a power.
:::

:::challenge Take it further
For which $k$ has $4^x-2\cdot2^x+k=0$ exactly two real solutions?
:::
:::answer Solution
$u^2-2u+k=0$ needs two positive solutions: $D=4-4k>0$ and the product $k>0$. So $0<k<1$.
:::

## Summary

- Asymptote first, then the distances from it.
- Shifts to the side are factors.
- Substitute, and keep positive powers only.

## Practice assignment

(a) Find $y=a\cdot b^x-3$ through $(0,-1)$ and $(2,15)$ with $b>0$. (b) Write $f(x+3)$ for $f(x)=5\cdot2^x$ with a new factor. (c) Solve $4^x-5\cdot2^x+4=0$. (d) Draw $y=4-2^x$ with its asymptote and its zero. (e) $f(x)=b^x$ and $f(4)=81$: find $f(1)$ and $f(-1)$ for $b>0$.
--- quiz
Q easy: What is the horizontal asymptote of the graph of $y=5\cdot3^x-8$?
+ $y=-8$
- $y=5$
- $y=-3$
- $y=0$
? 5*0-8==-8
> For very small $x$, $5\cdot3^x$ comes close to 0.
Q medium: The graph of an exponential function with the asymptote $y=1$ is shown.

![A falling exponential graph with the asymptote y = 1 through (0, 5) and (1, 3)](/course-img/digital-sat-math/11-12-decay.svg)

Which equation is it?
+ $y=4\left(\frac12\right)^x+1$
- $y=5\left(\frac12\right)^x$
- $y=5\left(\frac35\right)^x$
- $y=4\left(\frac12\right)^x-1$
? 4+1==5 and 4*Rational(1,2)+1==3
> The distances from the asymptote are 4 and 2, so the factor is $\frac12$.
Q medium: The function $f$ is defined by $f(x)=3\cdot2^x$. What is the value of $\dfrac{f(x+2)}{f(x)}$?
+ 4
- 2
- 12
- 8
? Rational(3*2**7,3*2**5)
> $2^{x+2}=4\cdot2^x$.
Q medium: Which function is equivalent to $f(x)=18\cdot3^{x-2}$?
+ $f(x)=2\cdot3^x$
- $f(x)=162\cdot3^x$
- $f(x)=54^{x-2}$
- $f(x)=6\cdot3^x$
? all(18*Rational(3)**(k-2)==2*3**k for k in range(6))
> $3^{x-2}=\frac19\cdot3^x$, and $\frac{18}{9}=2$.
Q hard: The graph of $y=a\cdot b^x$ passes through $(2,12)$ and $(4,108)$, where $a$ and $b$ are positive. What is the value of $a$?
+ $\frac{4}{3}$
- 3
- 4
- $\frac{3}{4}$
? Rational(12,9)
> $b^2=\frac{108}{12}=9$, so $b=3$. Then $9a=12$.
Q hard: Which statement about the graph of $y=-2^x+8$ is true?
+ It decreases and has the $x$-intercept $(3,0)$.
- It decreases and has the $y$-intercept $(0,8)$.
- It increases and has the $x$-intercept $(3,0)$.
- It decreases and lies above the line $y=8$.
? -2**3+8==0 and -1+8==7
> $2^x=8$ gives $x=3$. The $y$-intercept is $-1+8=7$, and the graph stays below $y=8$.
Q hard: What are all real solutions to $4^x-6\cdot2^x+8=0$?
+ 1 and 2
- 2 and 4
- 1 only
- 0 and 3
? [k for k in range(-5,6) if Rational(4)**k-6*Rational(2)**k+8==0]==[1,2]
> With $u=2^x$: $u^2-6u+8=(u-2)(u-4)=0$. So $2^x=2$ or $2^x=4$.
Q hard: The graph of $y=2^x$ is moved 3 units to the right. Which equation is the new graph?
+ $y=\frac18\cdot2^x$
- $y=8\cdot2^x$
- $y=2^x-3$
- $y=6^x$
? all(Rational(2)**(k-3)==Rational(1,8)*2**k for k in range(6))
> Right 3 means $2^{x-3}=\frac{2^x}{8}$.
Q hard: How many real solutions does $2^x=-x+3$ have?
+ Exactly one
- Zero
- Exactly two
- Infinitely many
? 2**1==-1+3
> $x=1$ works: $2=2$. The left side always rises and the right side always falls, so there is no other solution.
Q hard: The graph of $y=a\cdot4^x+k$ has the asymptote $y=-3$ and passes through $(1,5)$, where $a$ and $k$ are constants. What is its $y$-intercept?
+ $(0,-1)$
- $(0,2)$
- $(0,-3)$
- $(0,5)$
? Rational(5+3,4)-3==-1
> $k=-3$ and $4a-3=5$ give $a=2$. At $x=0$: $2-3=-1$.
Q medium num: The function $f$ is defined by $f(x)=100\left(\frac15\right)^x$. What is the value of $f(2)$?
+ 4
? Rational(100,25)
> $\frac{100}{25}=4$.
Q hard num: The function $f$ is defined by $f(x)=b^x$, where $b$ is a positive constant. If $f(3)=5$, what is the value of $f(6)$?
+ 25
? 5**2
> $b^6=\left(b^3\right)^2=5^2$.
=== 11.13 Polynomial and other nonlinear graphs
minutes: 50
obj: Find polynomials from graphs, zeros and remainders
obj: Use repeated factors and constants together
obj: Work with absolute value, root and rational graphs
## Everything together

This lesson joins zeros, factors, remainders and moves. The questions are short, but each one needs two ideas. Write the factored form as soon as you know the zeros.

**Before you start:** score at least 80% in lesson 7.13.

:::definition Quick review
- Zero $r$: factor $x-r$. Touches the axis: squared factor.
- Remainder for $x-c$: $p(c)$.
- Right $h$, up $k$: $f(x-h)+k$.
- **New: try small numbers.** Integer zeros of $x^3-4x^2+x+6$ must divide 6. Try $\pm1$, $\pm2$, $\pm3$.
- **New: hole.** $\frac{x^2-9}{x-3}$ is the line $y=x+3$ without the point at $x=3$.
- **New: V-shape.** $y=\lvert x-h\rvert+k$ has its lowest point at $(h,k)$. Two $x$-intercepts if $k<0$.
- **New: reflect.** $(x,y)$ on $f$ becomes $(x,-y)$ on $-f$.
:::

:::key Sign of the front number
A cubic that comes from the upper left and ends at the lower right has a negative number in front.
:::

![A cubic graph with the zeros -2, 1 and 4 and the y-intercept -4, falling to the right](/course-img/digital-sat-math/11-13-cubic.svg)

## Worked examples

:::example From the graph
The zeros in the figure are $-2$, 1 and 4: $y=a(x+2)(x-1)(x-4)$. At $x=0$: $8a=-4$, so $a=-\frac12$.
:::

:::example Find all zeros
$p(x)=x^3-7x-6$. $p(-1)=-1+7-6=0$. So $p(x)=(x+1)(x^2-x-6)=(x+1)(x-3)(x+2)$.
:::

:::example Double factor
$x^3+ax^2+bx$ has the factor $(x-3)^2$. Then it is $x(x-3)^2=x^3-6x^2+9x$, so $a=-6$ and $b=9$.
:::

## Guided practice

1. $p(x)=(x-4)q(x)+7$. What is $p(4)$?
2. $(5,-2)$ lies on $f$. Which point lies on $-f(x)+1$?

:::answer Check your work
1: 7. 2: $(5,3)$.
:::

## Independent practice

1. For which $k$ does $y=\lvert x+1\rvert+k$ touch the $x$-axis?
2. Where does $y=\sqrt{x+9}-2$ meet the axes?

:::answer Check your work
1: $k=0$. 2: $(-5,0)$ and $(0,1)$.
:::

## SAT strategy

A question with the words "for some polynomial $q$" looks strange, but it only says: $p(x)$ divided by $x-c$ leaves the number at the end. Put in $c$ and the first part disappears.

:::tip Calculator technique
Graph the polynomial and click its zeros. For unknown constants, type `p(2)=0` style equations from the factor theorem and solve them.
:::

:::warning Common mistakes
- Forgetting the factor $x$ for the zero 0.
- Calling a hole an asymptote.
- Reflecting after moving.
:::

:::challenge Take it further
$p(x)$ leaves the remainder 3 when divided by $x-1$, and 7 when divided by $x-5$. What is the remainder when it is divided by $(x-1)(x-5)$?
:::
:::answer Solution
It is a line $mx+b$ with $m+b=3$ and $5m+b=7$. So $m=1$, $b=2$: the remainder is $x+2$.
:::

## Summary

- Factored form as soon as possible.
- Try small divisors of the constant.
- Put in the value that makes the factor 0.

## Practice assignment

(a) Find all zeros of $x^3-3x^2-10x+24$. (b) Find the polynomial of degree 3 with a double zero at 2, a zero at $-1$ and the $y$-intercept 8. (c) Draw $y=\frac{x^2-4}{x+2}$. (d) Find $a$ and $b$ so that $x^3+ax+b$ has the factor $(x-1)^2$. (e) Move and reflect $y=\sqrt x$ so that it starts at $(3,2)$ and falls.
--- quiz
Q easy: What is the $y$-intercept of the graph of $y=(x-2)^3$?
+ $(0,-8)$
- $(0,8)$
- $(0,2)$
- $(0,-2)$
? (-2)**3==-8
> At $x=0$: $(-2)^3=-8$.
Q medium: The graph of a polynomial function is shown.

![A cubic graph with the zeros -2, 1 and 4 and the y-intercept -4, falling to the right](/course-img/digital-sat-math/11-13-cubic.svg)

Which equation defines the function?
+ $y=-\frac12(x+2)(x-1)(x-4)$
- $y=\frac12(x+2)(x-1)(x-4)$
- $y=-\frac12(x-2)(x+1)(x+4)$
- $y=-(x+2)(x-1)(x-4)$
? (-(x+2)*(x-1)*(x-4)/2).subs(x,0)==-4
> The zeros give the brackets. At $x=0$ the product of the brackets is 8, so the number in front is $-\frac12$.
Q medium: How many times does the graph of $y=x^3+4x$ meet the $x$-axis?
+ Once
- Twice
- Three times
- Never
? len([s for s in solve(x**3+4*x,x) if s.is_real])==1
> $x(x^2+4)=0$, and $x^2+4$ is never 0.
Q medium: The polynomial $p$ is defined by $p(x)=(x-1)(x^2+3)+6$. What is the remainder when $p(x)$ is divided by $x-1$?
+ 6
- 3
- 0
- 9
? ((x-1)*(x**2+3)+6).subs(x,1)
> $p(1)=0+6$. The number at the end is the remainder.
Q hard: What is the greatest zero of $p(x)=x^3-4x^2+x+6$?
+ 3
- 6
- 2
- 4
? max(solve(x**3-4*x**2+x+6,x))
> $p(-1)=0$, so $p(x)=(x+1)(x^2-5x+6)=(x+1)(x-2)(x-3)$.
Q hard: The quadratic function $p$ satisfies $p(2)=0$, $p(-3)=0$ and $p(0)=12$. What is the value of $p(1)$?
+ 8
- $-8$
- 12
- 4
? -2*(1-2)*(1+3)
> $p(x)=a(x-2)(x+3)$ with $-6a=12$ gives $a=-2$.
Q hard: Which describes the graph of $y=\dfrac{x^2-9}{x-3}$?
+ The line $y=x+3$ without the point $(3,6)$
- The line $y=x+3$
- A curve with the asymptote $x=3$
- The line $y=x-3$ without the point $(3,0)$
? eq((x**2-9)/(x-3),x+3) and 3+3==6
> $\frac{(x-3)(x+3)}{x-3}=x+3$ for every $x$ except 3.
Q hard: For which values of $k$ does the graph of $y=\lvert x-4\rvert+k$ have exactly two $x$-intercepts?
+ $k<0$
- $k>0$
- $k=0$
- $k<4$
? len([v for v in range(-20,20) if abs(v-4)-3==0])==2
> The lowest point is $(4,k)$, and the graph opens upward. It must lie below the $x$-axis.
Q hard: The point $(3,5)$ lies on the graph of $y=f(x)$. Which point must lie on the graph of $y=-f(x)+2$?
+ $(3,-3)$
- $(3,-7)$
- $(3,7)$
- $(-3,7)$
? -5+2==-3
> The $x$-value stays, and the $y$-value becomes $-5+2$.
Q hard: The polynomial $x^3+ax^2+bx$ has the factor $(x-2)^2$, where $a$ and $b$ are constants. What is the value of $ab$?
+ $-16$
- 16
- 0
- $-8$
? expand(x*(x-2)**2).coeff(x,2)*expand(x*(x-2)**2).coeff(x,1)
> The polynomial also has the factor $x$, so it is $x(x-2)^2=x^3-4x^2+4x$.
Q medium num: When $x^4-3x^2+k$ is divided by $x+2$, the remainder is 10, where $k$ is a constant. What is the value of $k$?
+ 6
? solve(16-12+x-10,x)[0]
> $p(-2)=16-12+k=10$.
Q hard num: What is the $x$-coordinate of the point where the graph of $y=\sqrt{x+5}-1$ meets the $x$-axis?
+ -4
? 1-5
> $\sqrt{x+5}=1$ gives $x+5=1$.
