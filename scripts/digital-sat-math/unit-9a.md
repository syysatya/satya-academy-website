=== 9.1 Solving linear equations and inequalities
minutes: 45
obj: Find constants that give no solution or infinitely many solutions
obj: Solve equations for an expression or in terms of another letter
obj: Count integer solutions of a compound inequality
## The equation is not the problem

At the advanced level you rarely just solve for $x$. You decide for which constant there is a solution, or you find a whole expression in one step. Compare both sides before you start to calculate.

**Before you start:** score at least 80% in lesson 5.1.

:::definition Quick review
- Write both sides as $ax+b=cx+d$.
- $a\ne c$: one solution. $a=c$ and $b\ne d$: none. $a=c$ and $b=d$: infinitely many.
- Multiply or divide an inequality by a negative number: turn the sign around.
- **New: letters as coefficients.** Before you divide by $a-3$ in an inequality, you must know its sign.
:::

:::key "The solution is ..."
If a question gives you the solution, put it into the equation. What is left is an equation for the constant.
:::

## Worked examples

:::example No solution
For which $a$ and $b$ does $a(x-1)=4x+b$ have no solution?

$ax-a=4x+b$. The $x$ terms must agree: $a=4$. The constants must differ: $-4\ne b$.
:::

:::example Sign of a letter
Solve $kx+2>x+10$ for $k<1$.

$(k-1)x>8$. Because $k-1$ is negative, the sign turns around: $x<\dfrac{8}{k-1}$.
:::

:::example Count integers
$-5<\dfrac{3-2x}{3}\le1$. Times 3: $-15<3-2x\le3$. Minus 3: $-18<-2x\le0$. Divide by $-2$: $9>x\ge0$. The integers are 0 to 8, so there are 9.
:::

## Guided practice

1. For which $k$ is $3(kx-2)=12x-6$ true for every $x$?
2. The solution to $4x-c=10$ is $x=c$. Find $c$.

:::answer Check your work
1: $3k=12$, so $k=4$, and the constants agree. 2: $4c-c=10$, so $c=\frac{10}{3}$.
:::

## Independent practice

1. Solve $\dfrac{x-1}{2}-\dfrac{x+3}{5}=1$.
2. How many integers satisfy $2<\dfrac{x+7}{3}<6$?

:::answer Check your work
1: $5x-5-2x-6=10$, so $x=7$. 2: $6<x+7<18$, so $-1<x<11$: the integers 0 to 10, which are 11.
:::

## SAT strategy

"No solution" and "infinitely many" start in the same way: make the $x$ terms equal. Only then look at the constants. If a choice says "must be true", check that it excludes the other case.

:::tip Calculator technique
Type both sides as `y=` with a slider for the constant. Parallel lines: no solution. One line on top of the other: infinitely many.
:::

:::warning Common mistakes
- Forgetting to multiply the constant in front of a bracket.
- Forgetting the second condition, the constants, for "no solution".
- Counting an end point that is not included.
:::

:::challenge Take it further
For which $m$ is the solution of $mx-6=2x$ a positive integer, if $m$ is an integer?
:::
:::answer Solution
$x=\frac{6}{m-2}$. So $m-2$ is 1, 2, 3 or 6, and $m$ is 3, 4, 5 or 8.
:::

## Summary

- Compare coefficients first.
- A given solution goes into the equation.
- Know the sign before you divide an inequality.

## Practice assignment

(a) Find $a$ and $b$ so that $2(ax+3)=10x+b$ has infinitely many solutions. (b) Solve $5(x-a)=3x+a$ for $x$. (c) How many integers satisfy $-7\le 5-3x<11$? (d) For which $k$ is $x=-2$ the solution of $k(x+5)=4x+k$? (e) Write an equation with no solution that does not look like one.
--- quiz
Q easy: If $4(x+3)-2(x+3)=18$, what is the value of $x+3$?
+ 9
- 6
- 3
- 18
? solve(2*x-18,x)[0]
> Treat $x+3$ as one thing: 4 of them minus 2 of them are 2 of them, so $2(x+3)=18$.
Q medium: What is the solution to $\dfrac{2x-5}{3}-\dfrac{x+1}{2}=1$?
+ 19
- 13
- 14
- 5
? solve((2*x-5)/3-(x+1)/2-1,x)[0]
> Multiply by 6: $4x-10-3x-3=6$, so $x=19$.
Q medium: If $7-2(3x-4)\le 3$, what is the least possible value of $9x-1$?
+ 17
- 2
- 11
- 18
? 9*solve(15-6*x-3,x)[0]-1
> $15-6x\le3$ gives $x\ge2$. Then $9x-1\ge17$.
Q medium: If $5x+2a=3x-a+12$, what is $x$ in terms of $a$?
+ $\dfrac{12-3a}{2}$
- $\dfrac{12-a}{2}$
- $\dfrac{12+3a}{2}$
- $12-3a$
? eq(5*(12-3*y)/2+2*y,3*(12-3*y)/2-y+12)
> $2x=12-3a$. Then divide the whole right side by 2.
Q hard: The equation $\dfrac{ax+6}{3}=2x+b$ is true for every $x$, where $a$ and $b$ are constants. What is the value of $ab$?
+ 12
- 36
- 4
- 8
? 6*2
> $\frac a3=2$ gives $a=6$, and $b=\frac63=2$.
Q hard: For which value of $k$ does $4(kx-3)+5=2x(k+5)-7$ have infinitely many solutions?
+ 5
- 10
- $\frac{5}{3}$
- There is no such value.
? solve(4*x-2*(x+5),x)[0]
> Left: $4kx-7$. Right: $(2k+10)x-7$. The constants agree, and $4k=2k+10$ gives $k=5$.
Q hard: The equation $p(x+2)=5x+q$ has no solution, where $p$ and $q$ are constants. Which must be true?
+ $p=5$ and $q\ne10$
- $p=5$ and $q=10$
- $p\ne5$ and $q=10$
- $p=5$ and $q\ne2$
? 5*2==10
> $px+2p=5x+q$. The $x$ terms must agree, so $p=5$. The constants 10 and $q$ must differ.
Q hard: How many integers $x$ satisfy $-3<\dfrac{5-2x}{4}\le2$?
+ 10
- 9
- 11
- 8
? len([k for k in range(-30,31) if Rational(5-2*k,4)>-3 and Rational(5-2*k,4)<=2])
> $-12<5-2x\le8$ gives $8.5>x\ge-1.5$. The integers from $-1$ to 8 are 10 numbers.
Q hard: If $a<3$, which describes all solutions to $ax-7>3x+5$?
+ $x<\dfrac{12}{a-3}$
- $x>\dfrac{12}{a-3}$
- $x<\dfrac{-2}{a-3}$
- $x>\dfrac{12}{a+3}$
? all(((1*k-7>3*k+5)==(k<Rational(12,-2))) for k in range(-20,20))
> $(a-3)x>12$. Because $a-3$ is negative, dividing turns the sign around.
Q hard: The solution to $5(x-c)=2(x+7)$ is $x=2c$, where $c$ is a constant. What is the value of $c$?
+ 14
- 7
- 28
- $\frac{14}{9}$
? solve(5*(2*x-x)-2*(2*x+7),x)[0]
> Put in $x=2c$: $5c=4c+14$, so $c=14$.
Q medium num: What is the solution to $0.6(x+15)=0.35x+14$?
+ 20
? solve(Rational(6,10)*(x+15)-Rational(35,100)*x-14,x)[0]
> $0.6x+9=0.35x+14$, so $0.25x=5$ and $x=20$.
Q hard num: The equations $2(x+m)=7x-11$ and $3x-4=8$ have the same solution, where $m$ is a constant. What is the value of $m$?
+ 4.5
? solve(2*(4+x)-28+11,x)[0]
> The second equation gives $x=4$. Then $8+2m=17$, so $m=4.5$.
=== 9.2 Linear equation word problems
minutes: 50
obj: Set up equations for work, mixture and motion with several stages
obj: Handle percent changes that follow each other
obj: Answer exactly the question that is asked
## One unknown, several stages

Hard word problems tell a story in stages: first one pump, then two; first a markup, then a discount. Make one line for each stage. The equation is the sum, or the product, of the lines.

**Before you start:** score at least 80% in lesson 5.2.

:::definition Quick review
- Work: rate = 1 job ÷ time. Parts of the job add up to 1.
- Mixture: the pure part = percent × amount. Water has 0%.
- Motion: distance = speed × time. Toward each other: add the speeds.
- Percent: 60% more is $\times1.6$, 25% off is $\times0.75$.
- **New: evaporation.** The water goes, and the pure part stays the same.
:::

:::key What stays the same?
In every stage something does not change: the salt, the distance, the size of the job. That is your equation.
:::

## Worked examples

:::example Two stages of work
Ana needs 10 hours for a job. After 4 hours Ben joins, and they finish in 3 more hours. How long does Ben need alone?

Ana works 7 hours: $\frac{7}{10}$. Ben does $\frac{3}{10}$ in 3 hours, so his rate is $\frac{1}{10}$. He needs 10 hours.
:::

:::example Evaporation
40 liters of salt water have 6% salt: 2.4 liters. How much water must evaporate to reach 8%?

$\frac{2.4}{40-w}=0.08$ gives $40-w=30$, so 10 liters.
:::

:::example Markup and discount
A price is raised by 40% and then cut by 10%. It is now 63 dollars. $1.4\cdot0.9\cdot p=1.26p=63$, so $p=50$.
:::

## Guided practice

1. Two cyclists 75 miles apart ride toward each other at 12 and 18 miles per hour. The first starts half an hour earlier. How long after the second starts do they meet?
2. The mean of 6 numbers is 15. A seventh number makes the mean 17. Which number is it?

:::answer Check your work
1: $75-6=69$ miles are left, and $\frac{69}{30}=2.3$ hours. 2: $7\cdot17-6\cdot15=29$.
:::

## Independent practice

1. A trip goes out at 40 miles per hour and back at 60. The whole drive takes 5 hours. How far is the place?
2. One pipe fills a tank in 6 hours, and a drain empties it in 9 hours. How full is the tank after 4 hours with both open?

:::answer Check your work
1: $\frac d{40}+\frac d{60}=5$, so $d=120$ miles. 2: $4\left(\frac16-\frac19\right)=\frac{4}{18}=\frac29$.
:::

## SAT strategy

Read the last sentence first and write down the unknown with its unit. After solving, read it again. "How much was poured out?" and "how much is left?" are both among the choices.

:::tip Calculator technique
Type the equation with $x$ exactly as you set it up, fractions and all. The vertical line is the solution. You save the whole simplification.
:::

:::warning Common mistakes
- Averaging speeds: 40 and 60 for equal distances do not give 50.
- Adding percents: $+60\%$ and $-25\%$ is not $+35\%$.
- Letting the first worker stop when the second one starts.
:::

:::challenge Take it further
Two candles have the same height. One burns down in 4 hours, and the other in 6. After how many hours is the first one half as high as the second?
:::
:::answer Solution
$1-\frac t4=\frac12\left(1-\frac t6\right)$. Times 12: $12-3t=6-t$, so $t=3$ hours.
:::

## Summary

- One line per stage.
- Find what stays the same.
- Check the question once more before you choose.

## Practice assignment

(a) A 30% juice drink is mixed with 5 liters of pure juice, and the result is 50% juice: how much drink was there? (b) A car and a truck start together. After 3 hours the car is 45 miles ahead. The truck drives at 50 miles per hour: how fast is the car? (c) A price falls by 20%. By what percent must it rise to return to the start? (d) Three pumps need 4, 6 and 12 hours alone: how long do they need together?
--- quiz
Q easy: A number is decreased by 35%, and the result is 78. What is the number?
+ 120
- 105.3
- 113
- 50.7
? 78/Rational(65,100)
> $0.65n=78$, so $n=120$.
Q medium: The sum of three consecutive even integers is 138. What is the greatest of them?
+ 48
- 46
- 44
- 50
? solve(3*x+6-138,x)[0]+4
> $n+(n+2)+(n+4)=138$ gives $n=44$. The greatest is $n+4=48$.
Q medium: Three pumps fill a pool alone in 6, 9 and 18 hours. How many hours do they need together?
+ 3
- 11
- 6
- 2
? 1/(Rational(1,6)+Rational(1,9)+Rational(1,18))
> $\frac16+\frac19+\frac1{18}=\frac{3+2+1}{18}=\frac13$ of the pool per hour.
Q medium: Maya walks to a lake at 3 miles per hour and jogs back the same way at 6 miles per hour. She moves for 4.5 hours in total. How many miles away is the lake?
+ 9
- 18
- 20.25
- 13.5
? solve(x/3+x/6-Rational(9,2),x)[0]
> $\frac d3+\frac d6=\frac d2=4.5$, so $d=9$. The mean of the two speeds does not work here.
Q hard: A pot contains 20 liters of salt water with 15% salt. How many liters of water must evaporate so that the rest has 25% salt?
+ 8
- 12
- 2
- 5
? solve(3-Rational(1,4)*(20-x),x)[0]
> The 3 liters of salt stay. $\frac{3}{20-w}=0.25$ gives $20-w=12$ and $w=8$.
Q hard: Amir can paint a hall alone in 12 days. He works alone for 3 days. Then Bela joins him, and they finish in 4 more days. How many days would Bela need alone?
+ 9.6
- 8
- 5
- 16
? 4/(1-Rational(7,12))
> Amir works 7 days and paints $\frac{7}{12}$. Bela paints $\frac{5}{12}$ in 4 days, so he needs $4\cdot\frac{12}{5}=9.6$ days.
Q hard: Two towns are 410 miles apart. A train leaves the first town at 60 miles per hour. One hour later, a second train leaves the other town and drives toward it at 80 miles per hour. How many hours after the second train starts do they meet?
+ 2.5
- 3.5
- 2.9
- 5.1
? Rational(410-60,140)
> After one hour 350 miles are left. Together they cover 140 miles per hour, and $\frac{350}{140}=2.5$.
Q hard: A shop raises the cost of a lamp by 60% to get its price. In a sale the price is cut by 25%. The shop still makes a profit of 36 dollars. What was the cost of the lamp, in dollars?
+ 180
- 103
- 216
- 90
? 36/(Rational(16,10)*Rational(3,4)-1)
> The sale price is $1.6\cdot0.75c=1.2c$. The profit is $0.2c=36$, so $c=180$.
Q hard: Eva is twice as old now as Finn was 5 years ago. In 3 years, the sum of their ages will be 44. How old is Eva now?
+ 22
- 16
- 25
- 11
? 2*(solve(2*(x-5)+x+6-44,x)[0]-5)
> $E=2(F-5)$ and $E+F+6=44$. So $3F-10=38$, $F=16$ and $E=22$.
Q hard: Two pipes fill an empty tank alone in 5 hours and in 4 hours. A drain empties the full tank in 10 hours. All three are open for 2 hours. What fraction of the tank is still empty?
+ $\frac{3}{10}$
- $\frac{7}{10}$
- $\frac{1}{10}$
- $\frac{7}{20}$
? 1-2*(Rational(1,5)+Rational(1,4)-Rational(1,10))
> In one hour, $\frac15+\frac14-\frac1{10}=\frac{7}{20}$ is filled. After 2 hours it is $\frac{7}{10}$, so $\frac{3}{10}$ is empty.
Q medium num: A taxi ride costs 4 dollars for the first mile and 0.60 dollars for each additional quarter of a mile. A ride costs 13 dollars. How many miles long is it?
+ 4.75
? 1+Rational(90,6)/4
> $13-4=9$ dollars pay for $\frac{9}{0.6}=15$ quarters, which are 3.75 miles. With the first mile: 4.75.
Q hard num: The mean of the first 5 test scores of a student is 82. The next two scores are equal, and the mean of all 7 is 84. What is each of the two scores?
+ 89
? Rational(7*84-5*82,2)
> The sums are $7\cdot84=588$ and $5\cdot82=410$. The difference, 178, is shared by two scores.
=== 9.3 Linear relationship word problems
minutes: 45
obj: Change the unit or the starting point of a linear model
obj: Build a linear function from two scales or from a price with two steps
obj: Reason about changes without knowing the constant
## Change is enough

Many hard questions need only the slope. If $x$ grows by 5, then $y$ changes by $5m$, whatever the constant is. Look for the word "increase", "more" or "change" before you calculate values.

**Before you start:** score at least 80% in lesson 5.3.

:::definition Quick review
- $y=mx+b$: $m$ is the change per unit, $b$ the value at 0.
- Two points give $m$, then $b$.
- For $ax+by=c$: when $x$ grows by $b$, $y$ changes by $-a$.
- **New: change of unit.** Minutes to hours: $t=60h$. Put it in for $t$.
- **New: price in two steps.** Pay the first part fully, then the higher rate only for the rest.
:::

:::key Percent of the start
"Grows by 5% of the **original** number each year" adds the same amount every year. This is linear, not exponential.
:::

![A falling line through (2, 50) and (6, 30): liters of water against hours](/course-img/digital-sat-math/9-3-tank.svg)

## Worked examples

:::example From the graph
In the figure the water falls from 50 to 30 liters in 4 hours: 5 liters per hour. At the start there were $50+2\cdot5=60$ liters, so $W=60-5t$.
:::

:::example Two steps
Water costs 2 dollars per unit for the first 30 units and 3 dollars for each further unit. For $x>30$: $C=60+3(x-30)=3x-30$.
:::

:::example New unit
A pump moves $V(t)=15t$ liters in $t$ minutes. In $h$ hours it moves $V=15\cdot60h=900h$ liters.
:::

## Guided practice

1. In $4x+6y=96$, $x$ grows by 3. How does $y$ change?
2. A linear function has $f(x+2)-f(x)=7$ for every $x$. Find the slope.

:::answer Check your work
1: $4\cdot3=12$, so $6y$ falls by 12 and $y$ falls by 2. 2: $\frac72$.
:::

## Independent practice

1. A test has 20 points as its lowest and 80 as its highest score. The scores are changed by a linear rule to 0 and 100. What does 50 become?
2. A gym charges 30 dollars per month for the first 6 months and 25 after that. Give the total for $n>6$ months.

:::answer Check your work
1: slope $\frac{100}{60}=\frac53$, so $\frac53\cdot30=50$. 2: $180+25(n-6)=25n+30$.
:::

## SAT strategy

Ask first: do I need a value or a change? For a change, use the slope alone. For a value, use the point that lies closer, and go on from there with the slope.

:::tip Calculator technique
Type two points into a table and use a linear regression, `y1~mx1+b`. You get $m$ and $b$ at once, also for ugly numbers.
:::

:::warning Common mistakes
- Adding 32 when the question asks for a temperature **change**.
- Using the higher price for all units.
- Dividing by 60 when you must multiply.
:::

:::challenge Take it further
The temperature scales Celsius and Fahrenheit agree at one number. Which one?
:::
:::answer Solution
$F=1.8C+32$ with $F=C$: $-0.8C=32$, so $C=-40$.
:::

## Summary

- Changes need only the slope.
- Replace the unit inside the function.
- Two-step prices: full first part plus the rest.

## Practice assignment

(a) $5x-2y=40$: how does $y$ change when $x$ grows by 6? (b) Parking costs 4 dollars for the first 2 hours and 1.50 for each further hour: write the cost for $h>2$. (c) $D(t)=0.2t+3$ with $t$ in minutes: write it with $s$ in seconds. (d) A scale shows 15 for 0 and 75 for 100: find the rule and the number where both agree.
--- quiz
Q easy: A candle is 24 centimeters high and burns down by 1.5 centimeters per hour. Which function gives its height, in centimeters, after $t$ hours?
+ $h(t)=24-1.5t$
- $h(t)=1.5t-24$
- $h(t)=24+1.5t$
- $h(t)=22.5t$
? 24-Rational(3,2)*16==0
> It starts at 24 and loses 1.5 each hour.
Q medium: The graph shows the amount of water in a tank, in liters, as a linear function of the time in hours.

![A falling line through (2, 50) and (6, 30): liters of water against hours](/course-img/digital-sat-math/9-3-tank.svg)

After how many hours is the tank empty?
+ 12
- 10
- 8
- 60
? solve(50-5*(x-2),x)[0]
> The line falls by 20 liters in 4 hours, so 5 per hour. From 30 liters at 6 hours it takes 6 more hours.
Q medium: The formula $F=1.8C+32$ changes degrees Celsius into degrees Fahrenheit. The temperature rises by 25 degrees Celsius. By how many degrees Fahrenheit does it rise?
+ 45
- 77
- 57
- 13.9
? 25*Rational(18,10)
> Only the slope counts for a change: $1.8\cdot25=45$. The 32 cancels.
Q medium: The table shows three pairs of values of a linear relationship.

| $x$ | 3 | 7 | 15 |
|---|---|---|---|
| $y$ | 20 | 32 | 56 |

What is the value of $y$ when $x=20$?
+ 71
- 61
- 76
- 60
? 56+3*5
> The slope is $\frac{32-20}{7-3}=3$. From $x=15$ to $x=20$, $y$ grows by 15.
Q hard: The number of toys sold per week is modeled by $Q=120-4p$, where $p$ is the price in dollars. By how many dollars must the price rise for the number to fall by 30?
+ 7.5
- 22.5
- 30
- 4
? Rational(30,4)
> Each dollar more lowers $Q$ by 4, and $\frac{30}{4}=7.5$. The value 22.5 is the price where $Q=30$.
Q hard: The numbers $x$ and $y$ always satisfy $3x+5y=60$. The value of $x$ increases by 5. What happens to $y$?
+ It decreases by 3.
- It increases by 3.
- It decreases by 5.
- It decreases by 15.
? Rational(3*5,5)==3
> $3x$ grows by 15, so $5y$ must fall by 15, and $y$ falls by 3.
Q hard: The function $V(t)=500+12t$ gives the number of liters in a pool after $t$ **minutes**. Which function gives the number of liters after $h$ **hours**?
+ $500+720h$
- $500+0.2h$
- $30000+720h$
- $500+12h$
? 12*60==720
> $h$ hours are $60h$ minutes: $500+12\cdot60h$. The starting amount does not change.
Q hard: On a new temperature scale, water freezes at 10 and boils at 90. On the Celsius scale these values are 0 and 100. The scales are related by a linear function. At which number do both scales show the same value?
+ 50
- 40
- 80
- There is no such number.
? solve(Rational(80,100)*x+10-x,x)[0]
> $N=0.8C+10$. With $N=C$: $0.2C=10$, so $C=50$.
Q hard: For a linear function $f$, $f(x+4)-f(x)=-10$ for every $x$, and $f(1)=27$. What is the value of $f(9)$?
+ 7
- 17
- 47
- $-53$
? 27-2*10
> From 1 to 9 there are two steps of 4, so the value falls by 20.
Q hard: Electricity costs 0.12 dollars per unit for the first 500 units and 0.20 dollars for each further unit. Which expression gives the cost, in dollars, of $x$ units when $x>500$?
+ $0.2x-40$
- $0.2x+60$
- $0.32x-100$
- $0.12x+100$
? eq(500*Rational(12,100)+Rational(2,10)*(x-500),Rational(2,10)*x-40)
> $0.12\cdot500+0.2(x-500)=60+0.2x-100$.
Q medium num: A town has 340 trees. Each year the town plants a number of trees equal to 5% of the original number. How many trees does it have after 10 years, if none are lost?
+ 510
? 340+10*17
> 5% of 340 is 17, the same every year: $340+170=510$.
Q hard num: The cost of making $n$ shirts is a linear function of $n$. 40 shirts cost 500 dollars, and 90 shirts cost 850 dollars. What is the cost, in dollars, that does not depend on $n$?
+ 220
? 500-40*Rational(350,50)
> The slope is $\frac{350}{50}=7$ dollars per shirt. Then $500-7\cdot40=220$.
=== 9.4 Graphs of linear equations and functions
minutes: 45
obj: Find constants from intercepts, slopes and tables with letters
obj: Move a line in both directions and write the new equation
obj: Use perpendicular bisectors and triangles with the axes
## Letters in the points

The points on hard questions have letters in them: $(k,13)$ and $(2k,25)$. The slope formula works in the same way. It gives you an equation for the letter.

**Before you start:** score at least 80% in lesson 5.4.

:::definition Quick review
- Slope $\frac{y_2-y_1}{x_2-x_1}$. For $ax+by=c$ it is $-\frac ab$.
- Parallel: equal slopes. Perpendicular: the product is $-1$.
- Intercepts: put in $y=0$ or $x=0$.
- **New: move left and right.** $h$ to the left: replace $x$ by $x+h$. Up $k$: add $k$.
- **New: perpendicular bisector.** Through the midpoint, with the negative reciprocal slope.
:::

:::key Triangle with the axes
A line with the intercepts $(p,0)$ and $(0,q)$ makes a triangle with the axes. Its area is $\frac12\lvert p\rvert\cdot\lvert q\rvert$.
:::

![A line through the marked points (-2, 5) and (4, -4)](/course-img/digital-sat-math/9-4-line.svg)

## Worked examples

:::example Into the form ax + by = c
The line in the figure has the slope $\frac{-4-5}{4+2}=-\frac32$. With $(4,-4)$: $y=-\frac32x+2$. Times 2: $3x+2y=4$.
:::

:::example Move
$y=3x+1$ is moved 2 to the right and 5 down. $y=3(x-2)+1-5=3x-10$.
:::

:::example Letters
A line with the slope 4 passes through $(k,1)$ and $(3k,25)$. $\frac{24}{2k}=4$, so $k=3$.
:::

## Guided practice

1. Find the area of the triangle that $2x+5y=20$ makes with the axes.
2. For which $k$ is $kx-3y=8$ perpendicular to $y=-\frac12x$?

:::answer Check your work
1: the intercepts are 10 and 4, so 20. 2: the slope is $\frac k3=2$, so $k=6$.
:::

## Independent practice

1. Find the perpendicular bisector of the segment from $(0,0)$ to $(6,2)$.
2. The line $ax+by=10$ has the intercepts $(5,0)$ and $(0,-2)$. Find $a$ and $b$.

:::answer Check your work
1: midpoint $(3,1)$, slope $-3$: $y=-3x+10$. 2: $a=2$ and $b=-5$.
:::

## SAT strategy

If the choices have the form $ax+by=c$, do not rearrange anything. Put the two marked points into each choice. The first point usually leaves two choices, and the second decides.

:::tip Calculator technique
For two points type `(y_2-y_1)/(x_2-x_1)` with the numbers. To check a shift, graph the old and the new line and compare one point.
:::

:::warning Common mistakes
- Moving left by subtracting: $x-4$ moves to the **right**.
- Reading the slope of $4x+ky=7$ as 4.
- Forgetting that an intercept can be negative, but an area cannot.
:::

:::challenge Take it further
The lines $y=2x+k$ and the axes make a triangle with the area 9. What are the possible values of $k$?
:::
:::answer Solution
The intercepts are $-\frac k2$ and $k$. The area is $\frac{k^2}{4}=9$, so $k=6$ or $k=-6$.
:::

## Summary

- Letters go into the slope formula like numbers.
- Left: $x+h$. Right: $x-h$.
- Midpoint and negative reciprocal give the bisector.

## Practice assignment

(a) Find $k$ if $(1,k)$, $(4,2k)$ and the slope 5 belong to one line. (b) Move $2x-y=3$ by 3 to the left and 4 up. (c) Find the line through $(2,-1)$ perpendicular to $3x-4y=8$. (d) Which quadrants does $y=mx+b$ meet if $m<0$ and $b<0$? (e) Draw two lines that make a triangle with the area 12 with the $x$-axis.
--- quiz
Q easy: What is the slope of a line that is perpendicular to the line $y=-\frac14x+9$?
+ 4
- $-4$
- $\frac{1}{4}$
- $-\frac{1}{4}$
? -1/Rational(-1,4)
> The negative reciprocal of $-\frac14$ is 4.
Q medium: A line is shown.

![A line through the marked points (-2, 5) and (4, -4)](/course-img/digital-sat-math/9-4-line.svg)

Which equation is it?
+ $3x+2y=4$
- $2x+3y=11$
- $3x-2y=20$
- $3x+2y=2$
? 3*(-2)+2*5==4 and 3*4+2*(-4)==4
> Both marked points must work: $-6+10=4$ and $12-8=4$.
Q medium: A line has the $x$-intercept $(6,0)$ and passes through $(2,8)$. What is its $y$-intercept?
+ $(0,12)$
- $(0,8)$
- $(0,10)$
- $(0,-12)$
? 8+2*2==12
> The slope is $\frac{0-8}{6-2}=-2$. Going 2 to the left from $(2,8)$, $y$ grows by 4.
Q medium: The line $4x+ky=7$ is parallel to the line $y=-\frac23x+5$, where $k$ is a constant. What is the value of $k$?
+ 6
- $-6$
- $\frac{8}{3}$
- $\frac{3}{2}$
? solve(4*3-2*x,x)[0]
> The slope is $-\frac4k=-\frac23$, so $k=6$.
Q hard: The line $ax+by=12$ has the intercepts $(4,0)$ and $(0,-3)$, where $a$ and $b$ are constants. What is the value of $a+b$?
+ $-1$
- 7
- 1
- $-12$
? 3-4
> $4a=12$ gives $a=3$, and $-3b=12$ gives $b=-4$.
Q hard: What is the area of the triangle formed by the line $3x+4y=24$ and the two axes?
+ 24
- 48
- 12
- 96
? Rational(8*6,2)
> The intercepts are $(8,0)$ and $(0,6)$, so the area is $\frac12\cdot8\cdot6=24$.
Q hard: The line $y=2x-3$ is moved 4 units to the left and 1 unit up. Which equation is the new line?
+ $y=2x+6$
- $y=2x-10$
- $y=2x+2$
- $y=2x+5$
? eq(2*(x+4)-3+1,2*x+6)
> Left 4: replace $x$ by $x+4$. $2(x+4)-3+1=2x+6$.
Q hard: The function $f$ is linear, with $f(2)=1$ and $f(5)-f(2)=12$. What is the $x$-intercept of the graph of $y=f(x)$?
+ $\left(\frac{7}{4},0\right)$
- $\left(-7,0\right)$
- $\left(\frac{9}{4},0\right)$
- $\left(\frac{1}{4},0\right)$
? solve(1+4*(x-2),x)[0]==Rational(7,4)
> The slope is $\frac{12}{3}=4$. $1+4(x-2)=0$ gives $x=\frac74$.
Q hard: Which line is the perpendicular bisector of the segment from $(1,2)$ to $(7,6)$?
+ $y=-\frac{3}{2}x+10$
- $y=\frac{2}{3}x+\frac{4}{3}$
- $y=-\frac{3}{2}x+4$
- $y=\frac{3}{2}x-2$
? Rational(-3,2)*4+10==4
> The midpoint is $(4,4)$. The segment has the slope $\frac23$, so the bisector has the slope $-\frac32$.
Q hard: In the equation $ax+by=c$, the constants $a$, $b$ and $c$ are all positive. Which quadrant does the line **not** meet?
+ Quadrant III
- Quadrant I
- Quadrant II
- Quadrant IV
> Both intercepts are positive. In quadrant III both $x$ and $y$ are negative, so $ax+by$ cannot be positive.
Q medium num: The line through $(-3,-2)$ and $(5,k)$ has a slope of $\frac34$. What is the value of $k$?
+ 4
? -2+8*Rational(3,4)
> From $-3$ to 5 are 8 steps, and $8\cdot\frac34=6$. So $k=-2+6=4$.
Q hard num: The table shows two pairs of values on the line $y=3x+b$, where $k$ and $b$ are constants.

| $x$ | $k$ | $2k$ |
|---|---|---|
| $y$ | 13 | 25 |

What is the value of $b$?
+ 1
? 13-3*Rational(25-13,3)
> The slope is $\frac{25-13}{2k-k}=\frac{12}{k}=3$, so $k=4$. Then $13=12+b$.
