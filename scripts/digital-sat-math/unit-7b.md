=== 7.8 Linear and quadratic systems
minutes: 40
obj: Solve systems of a line and a parabola and use the pairs correctly
obj: Use the discriminant to find a constant
obj: Interpret the solutions on a graph
## Two points, one point or none

You know the steps. At this level the question often gives you the number of solutions and asks for a constant, or asks for something about the points, such as the sum of the $y$-values.

**Before you start:** score at least 80% in lesson 3.8.

:::definition Quick review
- Set both expressions for $y$ equal and bring everything to one side.
- $D>0$: two points. $D=0$: the line touches the curve. $D<0$: none.
- Put $x$ into the **line** to find $y$.
- **New:** a horizontal line $y=c$ touches a parabola exactly at its vertex.
:::

:::key What is asked?
"What is $x$?", "what is $y$?", "what is $x+y$?" and "how many?" need different last steps. Underline it before you start.
:::

![The parabola y = -x squared + 4x + 1 and the line y = x + 1 meet at (0, 1) and (3, 4)](/course-img/digital-sat-math/7-8-system.svg)

## Worked examples

:::example With the graph
The graphs of $y=-x^2+4x+1$ and $y=x+1$ meet where $-x^2+4x+1=x+1$, so $x^2-3x=0$. The solutions are $x=0$ and $x=3$, and the points are $(0,1)$ and $(3,4)$, as in the picture.
:::

:::example Exactly one solution
For which $b$ does $y=2x+b$ touch $y=x^2-4x+5$?

$x^2-6x+5-b=0$ and $D=36-4(5-b)=16+4b=0$, so $b=-4$.
:::

:::example Two numbers
$x+y=10$ and $xy=21$. With $y=10-x$: $x(10-x)=21$, so $x^2-10x+21=0$ and $x=3$ or $x=7$. The numbers are 3 and 7.
:::

## Guided practice

1. Solve $y=x^2+2x$ and $y=3x+6$.
2. For which $c$ does $y=c$ meet $y=x^2-6x+4$ exactly once?

:::answer Check your work
1: $x^2-x-6=0$: $(3,15)$ and $(-2,0)$. 2: at the vertex: $9-18+4=-5$.
:::

## Independent practice

1. How many solutions do $y=x^2+4x+7$ and $y=2x+5$ have?
2. The line $y=5x+k$ passes through the vertex of $y=x^2-4x+6$. Find $k$.

:::answer Check your work
1: $x^2+2x+2=0$, $D=4-8<0$: none. 2: the vertex is $(2,2)$, so $2=10+k$ and $k=-8$.
:::

## SAT strategy

If the choices are points, test them in the **linear** equation first. It is the faster test. Only the ones that pass need the second check.

:::tip Calculator technique
Type both equations and a slider for the constant. Move it until there is exactly one common point. For the sum of the $y$-values, click both points and add.
:::

:::warning Common mistakes
- Using $b$ and $c$ of the original parabola in the discriminant, instead of those after setting equal.
- Pairing the $x$ of one point with the $y$ of the other.
- Forgetting the second solution.
:::

:::challenge Take it further
For which positive $m$ does the line $y=mx$ touch the parabola $y=x^2+16$?
:::
:::answer Solution
$x^2-mx+16=0$ and $m^2-64=0$, so $m=8$. The point is $(4,32)$.
:::

## Summary

- Set equal, one side 0, solve.
- Discriminant after setting equal.
- Each $x$ has its own $y$.

## Practice assignment

(a) $y=x^2-3x-1$ and $y=x+4$; (b) $x-y=1$ and $y=x^2-3$; (c) $c$ so that $y=x+c$ touches $y=x^2+3x$; (d) two numbers with the sum 15 and the product 54; (e) draw a parabola and three lines that meet it twice, once and never.
--- quiz
Q easy: The graphs of $y=-x^2+4x+1$ and $y=x+1$ are shown.

![The parabola y = -x squared + 4x + 1 and the line y = x + 1 meet at (0, 1) and (3, 4)](/course-img/digital-sat-math/7-8-system.svg)

Which point is a solution to the system of the two equations?
+ $(3,4)$
- $(4,3)$
- $(2,5)$
- $(-1,0)$
? 4==-9+12+1 and 4==3+1
> The graphs cross at $(0,1)$ and $(3,4)$. The point $(2,5)$ is only the vertex of the parabola.
Q easy: Which point $(x,y)$ is a solution to the system $y=x^2+3$ and $y=7$?
+ $(-2,7)$
- $(4,7)$
- $(7,2)$
- $(-4,7)$
? (-2)**2+3==7
> $x^2=4$, so $x=2$ or $x=-2$.
Q medium: The system $y=x^2-x-5$ and $y=2x-1$ has two solutions. What is the value of $y$ for the solution with $x>0$?
+ 7
- 4
- $-3$
- $-1$
? 2*max(solve(x**2-3*x-4,x))-1
> $x^2-3x-4=0$ gives $x=4$ or $x=-1$. For $x=4$, $y=7$.
Q medium: How many solutions does the system $y=x^2-6x+10$ and $y=2x-6$ have?
+ Exactly one
- Exactly two
- Zero
- Infinitely many
? 64-4*16==0
> $x^2-8x+16=(x-4)^2=0$, so only $x=4$.
Q medium: What are all $x$-coordinates of the solutions to the system $y=2x^2-3x$ and $y=4x-3$?
+ 3 and $\frac{1}{2}$
- $-3$ and $-\frac{1}{2}$
- 3 and 2
- 9 and $-1$
? sorted(solve(2*x**2-7*x+3,x))==[Rational(1,2),3]
> $2x^2-7x+3=(2x-1)(x-3)=0$. The values 9 and $-1$ are the $y$-coordinates.
Q medium: What are all $y$-coordinates of the solutions to the system $x+y=7$ and $y=x^2+1$?
+ 5 and 10
- 2 and $-3$
- 5 and 4
- 2 and 10
? sorted([7-s for s in solve(x**2+x-6,x)])==[5,10]
> $7-x=x^2+1$ gives $x^2+x-6=0$, so $x=2$ or $x=-3$. Then $y=5$ or $y=10$.
Q medium: If $xy=12$, $y=x+4$ and $x>0$, what is the value of $x$?
+ 2
- 6
- 3
- 4
? max(solve(x*(x+4)-12,x))
> $x(x+4)=12$ gives $x^2+4x-12=(x-2)(x+6)=0$. The value 6 is $y$.
Q hard: The graphs of $y=x^2+bx+9$ and $y=x$ meet at exactly one point, where $b$ is a positive constant. What is the value of $b$?
+ 7
- 6
- 5
- 37
? max(solve((x-1)**2-36,x))
> $x^2+(b-1)x+9=0$ needs $(b-1)^2=36$. So $b-1=6$ and $b=7$.
Q hard: For which values of $c$ do the graphs of $y=-x^2+8x-10$ and $y=c$ meet at two points?
+ $c<6$
- $c>6$
- $c<4$
- $c>-10$
? (-x**2+8*x-10).subs(x,4)==6
> The vertex is at $x=4$, $y=-16+32-10=6$. The parabola opens down, so every lower line meets it twice.
Q hard: The graphs of $y=ax^2$ and $y=2x+3$ meet at a point with $x=3$, where $a$ is a constant. What is the $x$-coordinate of the other point where they meet?
+ $-1$
- 1
- $-3$
- 0
? min(solve(x**2-2*x-3,x))
> At $x=3$: $9a=9$, so $a=1$. Then $x^2-2x-3=(x-3)(x+1)=0$.
Q medium num: The graphs of $y=x^2-5x+9$ and $y=x+1$ meet at two points. What is the product of the $y$-coordinates of these points?
+ 15
? prod([s+1 for s in solve(x**2-6*x+8,x)])
> $x^2-6x+8=0$ gives $x=2$ and $x=4$. The $y$-values are 3 and 5.
Q hard num: The line $y=kx-1$, where $k>0$, touches the parabola $y=x^2+3$ at exactly one point. What is the value of $k$?
+ 4
? max(solve(x**2-16,x))
> $x^2-kx+4=0$ needs $k^2-16=0$, so $k=4$.
=== 7.9 Radical, rational, and absolute value equations
minutes: 45
obj: Solve radical equations with a variable on both sides and check them
obj: Solve rational equations that lead to a quadratic
obj: Solve absolute value equations with an expression on the right side
## Check, check, check

These equations now lead to a quadratic, so you get two candidates. Often only one of them is a real solution. The wrong choice "both" is waiting for everyone who does not check.

**Before you start:** score at least 80% in lesson 3.9.

:::definition Quick review
- **Radical:** root alone, square both **whole** sides, check.
- **Rational:** multiply by the common denominator, drop values that make a denominator 0.
- **Absolute value:** alone, then two cases.
- **New:** in $\lvert A\rvert=B$ with a variable in $B$, a solution counts only if $B\ge0$.
:::

:::key Why check?
Squaring can turn a false statement into a true one: $-3\ne3$, but $(-3)^2=3^2$. Multiplying by an expression that is 0 does the same.
:::

## Worked examples

:::example Radical
$\sqrt{x+10}=x-2$

1. $x+10=x^2-4x+4$, so $x^2-5x-6=0$.
2. $x=6$ or $x=-1$.
3. Check: $\sqrt{16}=4$ ✓. For $-1$: $\sqrt9=3$, but $x-2=-3$. Only $x=6$.
:::

:::example Rational
$\dfrac{2}{x}+\dfrac{3}{x+1}=2$

1. Multiply by $x(x+1)$: $2(x+1)+3x=2x^2+2x$.
2. $2x^2-3x-2=0$, so $(x-2)(2x+1)=0$ and $x=2$ or $x=-\frac12$. Neither makes a denominator 0, so both are solutions.
:::

:::example Absolute value
$\lvert x-3\rvert=2x$

$x-3=2x$ gives $x=-3$, but then $2x=-6<0$: no. $x-3=-2x$ gives $x=1$: $\lvert-2\rvert=2$ ✓. Only $x=1$.
:::

## Guided practice

1. Solve $\sqrt{2x+15}=x$.
2. Solve $\dfrac{x}{x-2}=\dfrac{2}{x-2}+4$.

:::answer Check your work
1: $x^2-2x-15=0$ gives $5$ and $-3$; only $5$. 2: $x=2+4x-8$ gives $x=2$, which makes the denominator 0. No solution.
:::

## Independent practice

1. Solve $\dfrac{6}{x}=x-1$.
2. How many solutions does $\lvert 2x+5\rvert+3=1$ have?

:::answer Check your work
1: $x^2-x-6=0$: $3$ and $-2$, both allowed. 2: $\lvert2x+5\rvert=-2$: none.
:::

## SAT strategy

Solving takes a minute, testing takes ten seconds. If the choices are numbers, put them into the original equation. Start with the numbers that appear in more than one choice.

:::tip Calculator technique
Graph both sides as two functions and count the crossing points. Extraneous solutions do not appear on the graph. This is the safest check of all.
:::

:::warning Common mistakes
- Squaring term by term: $(x-2)^2\ne x^2-4$.
- Dropping a negative solution without checking. In $\sqrt{x+10}=\ldots$ a negative $x$ can be right.
- Forgetting the common denominator for a term without a fraction.
:::

:::challenge Take it further
Solve $\sqrt{x+5}+\sqrt x=5$.
:::
:::answer Solution
$\sqrt{x+5}=5-\sqrt x$. Square: $x+5=25-10\sqrt x+x$, so $\sqrt x=2$ and $x=4$. Check: $3+2=5$ ✓.
:::

## Summary

- Isolate, square or multiply, solve, check.
- No denominator may be 0.
- The absolute value cannot equal a negative number.

## Practice assignment

(a) $\sqrt{4x+13}=x+2$; (b) $\frac{3}{x-1}=\frac{x}{4}$; (c) $\lvert 3x-1\rvert=x+7$; (d) $\frac{x^2-1}{x-1}=2$; (e) write a radical equation with exactly one real and one extraneous solution.
--- quiz
Q easy: What is the solution to $\sqrt{3x-5}=4$?
+ 7
- 3
- 21
- $\frac{11}{3}$
? solve(3*x-5-16,x)[0]
> $3x-5=16$, so $3x=21$ and $x=7$.
Q easy: What are all solutions to $\lvert x+2\rvert=9$?
+ 7 and $-11$
- 7 only
- 7 and $-7$
- 11 and $-7$
? sorted([9-2,-9-2])==[-11,7]
> $x+2=9$ gives 7, and $x+2=-9$ gives $-11$.
Q medium: What are all solutions to $\sqrt{x+7}=x-5$?
+ 9 only
- 2 only
- 2 and 9
- There are no solutions.
? [s for s in solve(x**2-11*x+18,x) if s-5>=0]==[9]
> $x+7=x^2-10x+25$ gives $x=9$ or $x=2$. For $x=2$: $\sqrt9=3$, but $x-5=-3$.
Q medium: What is the solution to $\dfrac{3}{x-2}=\dfrac{5}{x+4}$?
+ 11
- $-11$
- $\frac{1}{4}$
- 1
? solve(3*(x+4)-5*(x-2),x)[0]
> $3x+12=5x-10$, so $2x=22$.
Q medium: What are all solutions to $2\lvert x-3\rvert+5=17$?
+ 9 and $-3$
- 9 only
- 9 and $-9$
- 14 and $-8$
? sorted([3+6,3-6])==[-3,9]
> $\lvert x-3\rvert=6$, so $x=9$ or $x=-3$.
Q medium: What are all solutions to $\dfrac{6}{x}+1=x$?
+ 3 and $-2$
- 3 only
- $-3$ and 2
- 6 and $-1$
? sorted(solve(x**2-x-6,x))==[-2,3]
> Multiply by $x$: $6+x=x^2$. Neither solution makes the denominator 0.
Q medium: What is the solution to $\sqrt[3]{2x+1}=3$?
+ 13
- 4
- 1
- 14
? solve(2*x+1-27,x)[0]
> Raise both sides to the third power: $2x+1=27$.
Q hard: What are all solutions to $\sqrt{2x+3}-\sqrt{x+1}=1$?
+ $-1$ and 3
- 3 only
- $-1$ only
- 1 and 3
? all(sqrt(2*s+3)-sqrt(s+1)==1 for s in (-1,3)) and sqrt(5)-sqrt(2)!=1
> $2x+3=1+2\sqrt{x+1}+x+1$ gives $x+1=2\sqrt{x+1}$. So $\sqrt{x+1}$ is 0 or 2, and both values pass the check.
Q hard: How many solutions does $\dfrac{x}{x-4}=\dfrac{4}{x-4}+3$ have?
+ Zero
- Exactly one
- Exactly two
- Infinitely many
? solve(x-4-3*(x-4),x)==[4]
> $x=4+3(x-4)$ gives $x=4$. This makes the denominators 0, so there is no solution.
Q hard: What is the sum of all solutions to $\lvert2x-7\rvert=x+1$?
+ 10
- 8
- 6
- 2
? sum([s for s in (8,2) if abs(2*s-7)==s+1])
> $2x-7=x+1$ gives 8. $2x-7=-x-1$ gives 2. Both make $x+1$ positive.
Q medium num: What is the solution to $5\sqrt{x-2}=15$?
+ 11
? 9+2
> $\sqrt{x-2}=3$, so $x-2=9$.
Q hard num: What is the positive solution to $\dfrac1x+\dfrac{1}{x+3}=\dfrac12$?
+ 3
? max(solve(2*(2*x+3)-x*(x+3),x))
> Multiply by $2x(x+3)$: $2(2x+3)=x^2+3x$, so $x^2-x-6=0$ and $x=3$.
=== 7.10 Quadratic and exponential word problems
minutes: 45
obj: Build quadratic models for areas, right triangles and income
obj: Use zeros, vertex and starting value to answer questions about a height
obj: Interpret and use exponential models with different periods
## Which feature answers the question?

Most errors here are not in the algebra. They happen because the student finds the time when the question wants the height, or the width when it wants the area. Decide on the feature first.

**Before you start:** score at least 80% in lesson 3.10.

:::definition Quick review
- Height: $h(0)$ is the start, the zero is the landing, the vertex is the highest point.
- Vertex at $t=-\frac{b}{2a}$, or halfway between two times with the same height.
- Exponential: $a(1\pm r)^t$, or $a\cdot b^{t/n}$ for a period of $n$.
- **New: income** = price × number sold, often $(p+x)(n-kx)$.
:::

:::key Same height, same distance
A thrown object is at the same height at two times. The highest point is exactly halfway between them. This saves the formula.
:::

## Worked examples

:::example Above a height
$h(t)=-5t^2+30t$ meters. For how long is the ball at least 25 meters high?

$-5t^2+30t=25$ gives $t^2-6t+5=0$, so $t=1$ and $t=5$. It is above 25 meters for 4 seconds.
:::

:::example Income
A cinema sells 300 tickets at 10 dollars. For each dollar more, it sells 20 fewer. The income is $(10+x)(300-20x)$. The zeros are $-10$ and $15$, so the vertex is at $x=2.5$. The best price is 12.50 dollars.
:::

:::example Right triangle
One leg is 2 centimeters longer than the other, and the hypotenuse is 10. $x^2+(x+2)^2=100$ gives $x^2+2x-48=0$, so $x=6$. The legs are 6 and 8.
:::

## Guided practice

1. A rocket has the height $h(t)=-16t^2+96t$ feet. When does it land, and when is it highest?
2. A town of 8,000 shrinks by 3% per year. Write the model.

:::answer Check your work
1: $-16t(t-6)=0$: it lands at 6 seconds and is highest at 3 seconds. 2: $P(t)=8000(0.97)^t$.
:::

## Independent practice

1. A rectangle has a perimeter of 34 and an area of 60. Find its sides.
2. A 240-gram sample halves every 5 days. How much is left after 20 days?

:::answer Check your work
1: $x(17-x)=60$, so 5 and 12. 2: 4 halvings: 15 grams.
:::

## SAT strategy

Write the feature in one word next to the question: start, zero, vertex, or "solve for this height". Then check the unit of the choices: seconds or feet? A choice with the right number and the wrong unit is a favorite trap.

:::tip Calculator technique
Graph the model and click the vertex and the zeros. For "at least 25 meters", also graph `y=25` and read the two crossing points. Their distance is the time.
:::

:::warning Common mistakes
- Giving $x$, the number of price increases, instead of the price.
- Keeping a negative length or time.
- Using $1.03$ for a 3% loss.
:::

:::challenge Take it further
A ball is thrown from the ground. It is at the height 24 meters after 2 seconds and again after 3 seconds. When does it land, and what is $h(t)$?
:::
:::answer Solution
The highest point is at 2.5 seconds, so it lands at 5 seconds. $h(t)=at(t-5)$ and $h(2)=-6a=24$, so $a=-4$ and $h(t)=-4t^2+20t$.
:::

## Summary

- Name the feature, then calculate.
- Halfway between equal heights lies the vertex.
- Answer the question that was asked, with its unit.

## Practice assignment

(a) $h(t)=-5t^2+10t+40$: find the start, the landing time and the greatest height. (b) A photo of 8 by 12 centimeters gets a border of equal width, and the total area is 192: find the width. (c) 500 dollars at 4% per year: how much after 3 years? (d) A shop sells 80 bags at 20 dollars and 4 fewer for each dollar more: find the best price.
--- quiz
Q easy: A rectangle is 4 inches longer than it is wide, and its area is 96 square inches. What is its width, in inches?
+ 8
- 12
- 24
- 9.8
? max(solve(x*(x+4)-96,x))
> $w^2+4w-96=(w-8)(w+12)=0$. The value 12 is the length.
Q easy: A sample of 640 units loses 25% of its size each day. What is its size after 2 days?
+ 360
- 320
- 480
- 40
? 640*Rational(9,16)
> $640\cdot0.75^2=360$. Subtracting 50% would be wrong.
Q medium: The function $h(t)=-16t^2+80t$ gives the height of a ball, in feet, after $t$ seconds. What is its greatest height, in feet?
+ 100
- 2.5
- 80
- 200
? -16*Rational(25,4)+200
> The zeros are 0 and 5, so the vertex is at $t=2.5$: $h(2.5)=-100+200=100$.
Q medium: A garden has a perimeter of 40 meters and an area of 91 square meters. What is the length of its longer side, in meters?
+ 13
- 7
- 20
- 10
? max(solve(x*(20-x)-91,x))
> $x(20-x)=91$ gives $x^2-20x+91=(x-7)(x-13)=0$.
Q medium: The function $V(t)=24000(0.9)^t$ gives the value of a truck, in dollars, $t$ years after it was bought. What does $V(3)\approx17500$ mean?
+ Three years after it was bought, the truck is worth about 17,500 dollars.
- The truck loses about 17,500 dollars in three years.
- The truck loses about 17,500 dollars each year.
- After about 17,500 days, the truck is worth 3 dollars.
? 24000*Rational(729,1000)==17496
> The input is the time, and the output is the value.
Q medium: Two positive numbers differ by 3, and their product is 88. What is the greater number?
+ 11
- 8
- 14
- 44
? max(solve(x*(x-3)-88,x))
> $x(x-3)=88$ gives $(x-11)(x+8)=0$.
Q medium: A population of 1,500 doubles every 8 years. What is the population after 24 years?
+ 12,000
- 4,500
- 9,000
- 36,000
? 1500*2**3==12000
> 24 years are 3 periods: $1500\cdot2^3$.
Q hard: A shop sells 100 lamps per month at 20 dollars each. For each increase of 1 dollar in the price, it sells 2 fewer lamps. Which price, in dollars, gives the greatest income?
+ 35
- 15
- 25
- 50
? 20+Rational(50-20,2)
> The income is $(20+x)(100-2x)$ with the zeros $-20$ and $50$. The vertex is at $x=15$, so the price is $20+15=35$.
Q hard: In a right triangle, one leg is 7 centimeters longer than the other, and the hypotenuse is 17 centimeters. What is the area of the triangle, in square centimeters?
+ 60
- 120
- 68
- 40
? Rational(8*15,2)
> $x^2+(x+7)^2=289$ gives $x^2+7x-120=0$, so $x=8$. The legs are 8 and 15.
Q hard: The function $h(t)=-5t^2+20t+60$ gives the height of a stone, in meters, after $t$ seconds. For how many seconds is the stone more than 75 meters high?
+ 2
- 3
- 4
- 6
? max(solve(-5*x**2+20*x-15,x))-min(solve(-5*x**2+20*x-15,x))
> $-5t^2+20t+60=75$ gives $t^2-4t+3=0$, so $t=1$ and $t=3$.
Q medium num: An app has 800 users. The number of users grows by 50% each month. How many users does it have after 2 months?
+ 1800
? 800*Rational(9,4)
> $800\cdot1.5^2=1800$.
Q hard num: A farmer uses 100 meters of fence for three sides of a rectangular field. A river is the fourth side, and the two sides that meet the river have the length $x$ meters. The area is 1,200 square meters, and $x<25$. What is the value of $x$?
+ 20
? min(solve(x*(100-2*x)-1200,x))
> $x(100-2x)=1200$ gives $x^2-50x+600=0$, so $x=20$ or $x=30$. Only 20 is less than 25.
=== 7.11 Quadratic graphs
minutes: 45
obj: Change between the three forms of a quadratic function
obj: Find an equation from the vertex or the zeros and one more point
obj: Use symmetry to find missing points
## Symmetry is your friend

Every parabola is a mirror image of itself. Two points at the same height tell you where the axis is, and the axis gives you the vertex.

**Before you start:** score at least 80% in lesson 3.11.

:::definition Quick review
- Standard $ax^2+bx+c$: $y$-intercept $c$. Factored $a(x-r)(x-s)$: zeros. Vertex form $a(x-h)^2+k$: vertex $(h,k)$.
- Axis: $x=-\frac{b}{2a}=\frac{r+s}{2}$.
- $a$ is the same in all three forms.
- **New: two points at the same height** are equally far from the axis.
:::

:::key To find an equation you need three facts
The vertex counts as two, and so do the two zeros. One more point gives $a$.
:::

![A parabola with zeros -2 and 4 and y-intercept -4](/course-img/digital-sat-math/7-11-parabola.svg)

## Worked examples

:::example From the graph
The zeros are $-2$ and $4$: $y=a(x+2)(x-4)$. The point $(0,-4)$ gives $-8a=-4$, so $a=\frac12$. The axis is $x=1$, and the vertex is $(1,-4.5)$.
:::

:::example Into vertex form
$y=2x^2-12x+23$

$2(x^2-6x)+23=2(x-3)^2-18+23=2(x-3)^2+5$. The minimum value is 5.
:::

:::example Symmetry
A parabola passes through $(1,6)$ and $(7,6)$, and its minimum is 2. The axis is $x=4$, so the vertex is $(4,2)$. $6=a(1-4)^2+2$ gives $a=\frac49$.
:::

## Guided practice

1. What is the maximum of $y=-x^2+6x-1$?
2. A parabola with the axis $x=5$ has one zero at $x=2$. Where is the other?

:::answer Check your work
1: at $x=3$: $-9+18-1=8$. 2: equally far on the other side: $x=8$.
:::

## Independent practice

1. Write $y=x^2-4x-12$ in factored form and in vertex form.
2. A parabola has the vertex $(-1,3)$ and passes through $(1,-5)$. Find $a$.

:::answer Check your work
1: $(x-6)(x+2)$ and $(x-2)^2-16$. 2: $-5=4a+3$, so $a=-2$.
:::

## SAT strategy

"Which form shows … as a constant or coefficient?" Match the feature with the form: maximum or minimum with the vertex form, $x$-intercepts with the factored form, $y$-intercept with the standard form. Then check that the choice is really equivalent.

:::tip Calculator technique
Type the function and click the vertex and the intercepts. With two points of the same height, their mean gives the axis, so you do not even need the graph.
:::

:::warning Common mistakes
- Forgetting to multiply by $a$ when you take the number out of the bracket: $2(x-3)^2$ takes out 18, not 9.
- Reading $(x+1)^2$ as $h=1$.
- Giving the $x$-value of the vertex as the minimum value.
:::

:::challenge Take it further
The parabola $y=x^2+bx+c$ has the vertex $(3,-4)$. What is $f(10)$ if $f(-4)=45$?
:::
:::answer Solution
$10$ and $-4$ are both 7 away from the axis $x=3$. So $f(10)=f(-4)=45$.
:::

## Summary

- Three facts give the equation.
- Mean of two points at the same height: the axis.
- Take care of $a$ when you complete the square.

## Practice assignment

(a) Write $y=3x^2+6x-9$ in all three forms. (b) Find the parabola with zeros $1$ and $7$ and maximum 18. (c) A parabola passes through $(-2,5)$ and $(6,5)$: what is its axis? (d) Draw $y=-\frac12(x-2)^2+4$ with five points. (e) For which $k$ is the minimum of $x^2-8x+k$ equal to 1?
--- quiz
Q easy: What is the axis of symmetry of the graph of $y=x^2-10x+3$?
+ $x=5$
- $x=-5$
- $x=10$
- $x=3$
? Rational(10,2)==5
> $x=-\frac{b}{2a}=\frac{10}{2}=5$.
Q easy: At which values of $x$ does the graph of $y=4(x-1)(x+7)$ cross the $x$-axis?
+ 1 and $-7$
- $-1$ and 7
- 4, 1 and $-7$
- 4 and 28
? sorted(solve(4*(x-1)*(x+7),x))==[-7,1]
> A product is 0 when one of the brackets is 0. The factor 4 is never 0.
Q medium: The graph of a quadratic function is shown.

![A parabola with zeros -2 and 4 and y-intercept -4](/course-img/digital-sat-math/7-11-parabola.svg)

Which equation is it?
+ $y=\frac{1}{2}(x+2)(x-4)$
- $y=(x+2)(x-4)$
- $y=\frac{1}{2}(x-2)(x+4)$
- $y=2(x+2)(x-4)$
? ((x+2)*(x-4)/2).subs(x,0)==-4
> The zeros give $a(x+2)(x-4)$. The point $(0,-4)$ gives $-8a=-4$, so $a=\frac12$.
Q medium: What is the minimum value of $f(x)=2x^2-8x+11$?
+ 3
- 2
- 11
- 7
? (2*x**2-8*x+11).subs(x,2)
> The vertex is at $x=2$, and $f(2)=8-16+11=3$.
Q medium: Which expression is equivalent to $x^2+12x+30$ and shows the minimum value as a constant?
+ $(x+6)^2-6$
- $(x+6)^2+30$
- $(x+12)^2-114$
- $x(x+12)+30$
? eq((x+6)**2-6,x**2+12*x+30)
> $(x+6)^2=x^2+12x+36$, and $36-6=30$. The last choice is equivalent but does not show the minimum.
Q medium: What are the $x$-intercepts of the graph of $y=-(x-3)^2+16$?
+ 7 and $-1$
- 3 and 16
- $-7$ and 1
- 19 and $-13$
? sorted(solve(-(x-3)**2+16,x))==[-1,7]
> $(x-3)^2=16$, so $x-3=\pm4$.
Q medium: A parabola has the vertex $(4,-3)$ and passes through $(6,5)$. Its equation is $y=a(x-4)^2-3$. What is the value of $a$?
+ 2
- 4
- $\frac{1}{2}$
- 8
? Rational(5+3,4)
> $5=4a-3$, so $a=2$.
Q hard: The graph of $y=x^2+bx+c$ crosses the $x$-axis at 3 and 9, where $b$ and $c$ are constants. What is the value of $b+c$?
+ 15
- 39
- 27
- $-15$
? -12+27
> $(x-3)(x-9)=x^2-12x+27$.
Q hard: The graph of $f(x)=ax^2+bx+c$ opens downward and has the vertex $(2,5)$. Which must be true?
+ $c<5$
- $c>5$
- $c=5$
- $b<0$
? (-(x-2)**2+5).subs(x,0)<5 and expand(-(x-2)**2+5).coeff(x,1)>0
> $c=f(0)$. The greatest value is 5, and it is reached only at $x=2$. So $f(0)$ is less than 5.
Q hard: The minimum value of $f(x)=x^2-6x+k$ is 4, where $k$ is a constant. What is the value of $k$?
+ 13
- 4
- 9
- 22
? solve(9-18+x-4,x)[0]
> $f(3)=9-18+k=k-9=4$.
Q medium num: What is the $x$-coordinate of the vertex of the graph of $y=3x^2-18x+5$?
+ 3
? Rational(18,6)
> $x=-\frac{-18}{2\cdot3}=3$.
Q hard num: The graph of $y=x^2+bx+c$ passes through $(1,8)$ and $(9,8)$, where $b$ and $c$ are constants. What is the minimum value of $y$?
+ -8
? 8-16
> The axis is $x=5$, and $y=(x-5)^2+k$. At $x=1$: $16+k=8$, so $k=-8$.
=== 7.12 Exponential graphs
minutes: 40
obj: Read the equation of a shifted exponential graph
obj: Rewrite an exponential function to show a certain value
obj: Find zeros and unknown constants of exponential functions
## Same curve, new form

$4\cdot2^{x+3}$ and $32\cdot2^x$ are the same function. The SAT asks which form shows the $y$-intercept, or the growth over a longer period. The power rules do the work.

**Before you start:** score at least 80% in lesson 3.12.

:::definition Quick review
- $y=a\cdot b^x$: $y$-intercept $a$; growth for $b>1$, decay for $0<b<1$ (with $a>0$).
- $y=a\cdot b^x+k$: asymptote $y=k$, $y$-intercept $a+k$.
- **New: shift.** $b^{x+h}=b^h\cdot b^x$. A shift to the left is the same as a new factor in front.
- **New: longer steps.** From $x$ to $x+n$ the value (without $k$) is multiplied by $b^n$.
:::

:::key Zero of a shifted graph
$a\cdot b^x+k=0$ has a solution only if $k$ and $a$ have different signs. Isolate the power, then compare bases.
:::

![The graph of y = 2 to the x minus 4, with y-intercept -3 and zero 2](/course-img/digital-sat-math/7-12-shifted.svg)

## Worked examples

:::example Read the graph
The graph of $y=2^x+k$ comes close to $y=-4$ on the left, so $k=-4$. Check: at $x=0$, $1-4=-3$ ✓. Zero: $2^x=4$, so $x=2$ ✓.
:::

:::example Show the $y$-intercept
$f(x)=5\cdot3^{x+2}=5\cdot9\cdot3^x=45\cdot3^x$. The $y$-intercept is 45.
:::

:::example Longer steps
$g(x)=200(1.05)^x$. By what percent does $g$ grow when $x$ increases by 3? $1.05^3\approx1.158$: about 15.8%, a bit more than $3\cdot5\%$.
:::

## Guided practice

1. What are the $y$-intercept and the asymptote of $y=4\cdot3^x-6$?
2. Write $2^{x-1}$ in the form $a\cdot2^x$.

:::answer Check your work
1: $(0,-2)$ and $y=-6$. 2: $\frac12\cdot2^x$.
:::

## Independent practice

1. A graph $y=a\cdot b^x$ passes through $(1,6)$ and $(3,54)$ with $b>0$. Find $a$ and $b$.
2. Find the zero of $y=5^x-125$.

:::answer Check your work
1: $b^2=9$, so $b=3$ and $a=2$. 2: $x=3$.
:::

## SAT strategy

Use $x=0$ first. In every form, the value at 0 is quick to calculate, and it removes most wrong choices. If two choices are left, use $x=1$.

:::tip Calculator technique
Graph the function and one choice together. If they are the same function, you see only one curve. For the asymptote, zoom out to the side where the graph becomes flat.
:::

:::warning Common mistakes
- Adding instead of multiplying: $2^{x+3}=8\cdot2^x$, not $2^x+8$.
- Forgetting $k$ for the $y$-intercept.
- Taking the asymptote for a value that the graph reaches.
:::

:::challenge Take it further
For which $x$ is $3\cdot2^x=2\cdot2^{x+1}-8$?
:::
:::answer Solution
$2\cdot2^{x+1}=4\cdot2^x$. So $8=4\cdot2^x-3\cdot2^x=2^x$ and $x=3$.
:::

## Summary

- Asymptote $k$, $y$-intercept $a+k$.
- $b^{x+h}=b^h\cdot b^x$.
- Steps of $n$: factor $b^n$.

## Practice assignment

(a) Draw $y=3\left(\frac12\right)^x+1$ and mark the asymptote. (b) Write $7\cdot2^{x+4}$ with the $y$-intercept as a constant. (c) Find $a$ and $b$ if $y=a\cdot b^x$ passes through $(0,12)$ and $(2,3)$. (d) Find the zero of $y=2\cdot3^x-18$. (e) By what percent does $50(1.2)^x$ grow in two steps?
--- quiz
Q easy: What is the $y$-intercept of the graph of $y=6\cdot4^x$?
+ $(0,6)$
- $(0,24)$
- $(0,4)$
- $(0,1)$
? 6*4**0==6
> At $x=0$, $4^0=1$.
Q easy: Which function increases as $x$ increases?
+ $f(x)=0.3(1.2)^x$
- $f(x)=1.2(0.3)^x$
- $f(x)=5\left(\frac{2}{3}\right)^x$
- $f(x)=8(0.99)^x$
? Rational(12,10)>1
> With a positive number in front, the base must be greater than 1.
Q medium: The graph of $y=2^x+k$ is shown, where $k$ is a constant.

![The graph of y = 2 to the x minus 4, with y-intercept -3 and zero 2](/course-img/digital-sat-math/7-12-shifted.svg)

What is the value of $k$?
+ $-4$
- $-3$
- 2
- 4
? -3-1
> At $x=0$: $1+k=-3$, so $k=-4$. This is also the height of the asymptote.
Q medium: The graph of $y=a\cdot b^x$ passes through $(0,20)$ and $(2,5)$, where $a$ and $b$ are positive. What is the value of $b$?
+ $\frac{1}{2}$
- $\frac{1}{4}$
- $\frac{1}{8}$
- 2
? sqrt(Rational(5,20))
> $a=20$ and $20b^2=5$, so $b^2=\frac14$ and $b=\frac12$.
Q medium: What is the $y$-intercept of the graph of $y=5\cdot3^x+2$?
+ $(0,7)$
- $(0,5)$
- $(0,2)$
- $(0,17)$
? 5+2==7
> At $x=0$: $5\cdot1+2=7$.
Q medium: Which function is equivalent to $f(x)=4\cdot2^{x+3}$?
+ $f(x)=32\cdot2^x$
- $f(x)=8^{x+3}$
- $f(x)=12\cdot2^x$
- $f(x)=4\cdot2^x+8$
? all(4*2**(k+3)==32*2**k for k in range(6))
> $2^{x+3}=2^3\cdot2^x=8\cdot2^x$, and $4\cdot8=32$.
Q medium: The function $f(x)=a\cdot b^x$ decreases as $x$ increases, and $a>0$. Which must be true?
+ $0<b<1$
- $b<0$
- $b>1$
- $b=1$
? Rational(1,2)**3<Rational(1,2)**2
> Each step multiplies by $b$. The value becomes smaller but stays positive when $b$ is between 0 and 1.
Q hard: Which value of $x$ is the zero of the function $f(x)=2\cdot3^x-54$?
+ 3
- 27
- 9
- 18
? 2*3**3-54==0
> $3^x=27$, so $x=3$.
Q hard: The graph of $y=a\cdot2^x+k$ passes through $(0,1)$ and $(1,5)$, where $a$ and $k$ are constants. What is the value of $k$?
+ $-3$
- 4
- 1
- $-4$
? solve([x+y-1,2*x+y-5],[x,y])[y]
> $a+k=1$ and $2a+k=5$. Subtract: $a=4$, so $k=-3$.
Q hard: By what percent does the value of $f(x)=10(1.1)^x$ increase when $x$ increases by 2?
+ 21%
- 20%
- 10%
- 22%
? Rational(11,10)**2-1==Rational(21,100)
> The factor for two steps is $1.1^2=1.21$.
Q medium num: The function $f$ is defined by $f(x)=7\cdot2^x$. What is the value of $f(4)$?
+ 112
? 7*2**4
> $2^4=16$, and $7\cdot16=112$.
Q hard num: The graph of $y=5\cdot b^x$ passes through $(3,40)$, where $b$ is a constant. What is the value of $y$ when $x=2$?
+ 20
? 5*cbrt(8)**2
> $b^3=8$ gives $b=2$. Then $5\cdot2^2=20$.
=== 7.13 Polynomial and other nonlinear graphs
minutes: 45
obj: Write the equation of a polynomial from its graph
obj: Use the remainder and factor theorems with tables and constants
obj: Follow a point through shifts of a graph
## Zeros tell the story

A polynomial graph is almost completely described by its zeros and one more point. A table can give the same information: a 0 in the second row means a factor.

**Before you start:** score at least 80% in lesson 3.13.

:::definition Quick review
- $p(c)=0$ means that $x-c$ is a factor. Otherwise $p(c)$ is the remainder.
- Single factor: the graph crosses the axis. Squared factor: it touches the axis.
- $f(x-h)+k$: right $h$, up $k$.
- **New: rational function.** $y=\dfrac{a}{x-h}+k$ has the vertical asymptote $x=h$ and the horizontal asymptote $y=k$.
:::

:::key From graph to equation
1. Write a factor for each zero, squared where the graph touches.
2. Put a number $a$ in front.
3. Use one more point to find $a$.
:::

![A cubic graph that crosses the x-axis at 0 and touches it at 3, and passes through (1, 2)](/course-img/digital-sat-math/7-13-cubic.svg)

## Worked examples

:::example From the graph
The graph crosses at 0 and touches at 3: $y=ax(x-3)^2$. The point $(1,2)$ gives $4a=2$, so $a=\frac12$.
:::

:::example Unknown constant
$p(x)=2x^3+kx^2-5x+6$ has the remainder 20 when it is divided by $x-2$. So $p(2)=16+4k-10+6=20$ and $k=2$.
:::

:::example Follow a point
$(4,-1)$ lies on $y=f(x)$. On $y=f(x+3)+5$ the point moves 3 to the left and 5 up: $(1,4)$.
:::

## Guided practice

1. What is the $y$-intercept of $y=2(x+1)(x-3)^2$?
2. What are the asymptotes of $y=\dfrac{4}{x+2}-3$?

:::answer Check your work
1: $2\cdot1\cdot9=18$. 2: $x=-2$ and $y=-3$.
:::

## Independent practice

1. $p(-1)=0$, $p(2)=0$ and $p(5)=7$. Name two factors of $p(x)$ and one remainder.
2. $x-3$ is a factor of $x^3-4x^2+kx+6$. Find $k$.

:::answer Check your work
1: $x+1$ and $x-2$ are factors; dividing by $x-5$ leaves the remainder 7. 2: $27-36+3k+6=0$, so $k=1$.
:::

## SAT strategy

Tables of a polynomial have one interesting place: the 0 in the second row. The matching $x$ gives the factor, with the opposite sign. The $y$-values of the other columns are only remainders.

:::tip Calculator technique
Graph your equation and compare the zeros and one extra point with the picture. For a remainder, define `p(x)` and type `p(2)`.
:::

:::warning Common mistakes
- Using $x-0=x$ as "no factor". The zero 0 gives the factor $x$.
- Forgetting $a$. The zeros alone do not fix the graph.
- Moving $f(x+3)$ to the right.
:::

:::challenge Take it further
$p(x)=x^3+ax+b$ has the factors $x-1$ and $x-2$. Find $a$, $b$ and the third zero.
:::
:::answer Solution
$1+a+b=0$ and $8+2a+b=0$. Subtract: $a=-7$ and $b=6$. The zeros add to 0, because there is no $x^2$ term, so the third is $-3$.
:::

## Summary

- Zeros give factors, one point gives $a$.
- 0 in a table: a factor. Other values: remainders.
- Inside the bracket: left and right, opposite sign. Outside: up and down.

## Practice assignment

(a) Find a polynomial with a double zero at $-1$, a zero at 4 and the $y$-intercept $-8$. (b) Find the remainder of $x^4-3x+2$ divided by $x+1$. (c) Draw $y=\frac{2}{x-1}+3$ with both asymptotes. (d) $(0,6)$ lies on $f$: which point lies on $-f(x-2)$? (e) Find $k$ so that $x+2$ is a factor of $x^3+kx+4$.
--- quiz
Q easy: What are all zeros of $p(x)=(x-4)^2(x+1)$?
+ 4 and $-1$
- $-4$ and 1
- 4, 2 and $-1$
- 16 and $-1$
? sorted(solve((x-4)**2*(x+1),x))==[-1,4]
> The factor $(x-4)$ appears twice, but it gives only one zero.
Q easy: How does the graph of $y=f(x-5)$ compare with the graph of $y=f(x)$?
+ It is moved 5 units to the right.
- It is moved 5 units to the left.
- It is moved 5 units down.
- It is moved 5 units up.
> A number subtracted inside the brackets moves the graph to the right.
Q medium: The graph of a polynomial function is shown.

![A cubic graph that crosses the x-axis at 0 and touches it at 3, and passes through (1, 2)](/course-img/digital-sat-math/7-13-cubic.svg)

Which equation defines the function?
+ $y=\frac{1}{2}x(x-3)^2$
- $y=\frac{1}{2}x^2(x-3)$
- $y=x(x-3)^2$
- $y=\frac{1}{2}x(x+3)^2$
? (x*(x-3)**2/2).subs(x,1)==2
> It crosses at 0 and touches at 3, so $y=ax(x-3)^2$. The point $(1,2)$ gives $a=\frac12$.
Q medium: What is the remainder when $2x^3-x+5$ is divided by $x+1$?
+ 4
- 6
- 2
- 0
? (2*x**3-x+5).subs(x,-1)
> $p(-1)=-2+1+5=4$.
Q medium: Which of these is a factor of $p(x)=x^3-7x+6$?
+ $x+3$
- $x-3$
- $x+1$
- $x+2$
? (x**3-7*x+6).subs(x,-3)==0 and all((x**3-7*x+6).subs(x,c)!=0 for c in (3,-1,-2))
> $p(-3)=-27+21+6=0$. For the others, $p(3)$, $p(-1)$ and $p(-2)$ are all 12.
Q medium: The table shows values of a polynomial $p$.

| $x$ | $-2$ | 0 | 1 | 4 |
|---|---|---|---|---|
| $p(x)$ | 6 | $-3$ | $-6$ | 0 |

Which must be a factor of $p(x)$?
+ $x-4$
- $x+4$
- $x+3$
- $x-6$
> $p(4)=0$, so $x-4$ is a factor. $p(0)=-3$ is only the $y$-intercept.
Q medium: What is the $y$-intercept of the graph of $y=-2(x-1)(x+3)(x-5)$?
+ $(0,-30)$
- $(0,30)$
- $(0,15)$
- $(0,-2)$
? (-2*(x-1)*(x+3)*(x-5)).subs(x,0)==-30
> $-2\cdot(-1)\cdot3\cdot(-5)=-30$.
Q hard: The polynomial $p(x)=x^3+ax^2-4x+b$ has the factor $x-2$, where $a$ and $b$ are constants. Which equation must be true?
+ $b=-4a$
- $b=4a$
- $b=-2a$
- $b=a$
? expand((x**3+3*x**2-4*x-12).subs(x,2))==0
> $p(2)=8+4a-8+b=0$, so $b=-4a$.
Q hard: The point $(2,9)$ lies on the graph of $y=f(x)$. Which point must lie on the graph of $y=f(x+1)-4$?
+ $(1,5)$
- $(3,5)$
- $(1,13)$
- $(3,13)$
? (2-1,9-4)==(1,5)
> The graph moves 1 to the left and 4 down.
Q hard: Which are the asymptotes of the graph of $y=\dfrac{6}{x-2}+1$?
+ $x=2$ and $y=1$
- $x=-2$ and $y=1$
- $x=2$ and $y=6$
- $x=1$ and $y=2$
? abs(6/Rational(10**6)+1-1)<Rational(1,1000)
> At $x=2$ the denominator is 0. For very large $x$, the fraction is nearly 0, so $y$ comes close to 1.
Q medium num: When $x^3+kx+2$ is divided by $x-2$, the remainder is 4, where $k$ is a constant. What is the value of $k$?
+ -3
? solve(8+2*x+2-4,x)[0]
> $8+2k+2=4$, so $2k=-6$.
Q hard num: The function $p(x)=a(x+1)(x-2)^2$ satisfies $p(3)=8$, where $a$ is a constant. What is the value of $p(0)$?
+ 8
? Rational(8,4)*4
> $p(3)=a\cdot4\cdot1=8$ gives $a=2$. Then $p(0)=2\cdot1\cdot4=8$.
