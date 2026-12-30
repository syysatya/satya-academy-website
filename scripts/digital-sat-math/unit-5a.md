=== 5.1 Solving linear equations and inequalities
minutes: 45
obj: Solve for an expression such as 4x − 6 without finding x first
obj: Find a constant that gives no solution or infinitely many
obj: Solve compound inequalities
## From solving to seeing

You can already solve $3x+5=20$. At this level the SAT hides the same equation behind fractions, constants or a clever question. The student who looks for five seconds first is faster than the one who starts to expand.

**Before you start:** score at least 80% in lesson 1.1.

:::definition Quick review
- Multiply **every** term by the common denominator to clear fractions.
- $ax+b=cx+d$: one solution if $a\ne c$; none if $a=c$ and $b\ne d$; infinitely many if both are equal.
- **New: compound inequality.** In $-3<2x+1\le 9$, do the same step to all **three** parts.
:::

:::key Look at what is asked
If the question wants $6x-9$ and you have $2x-3$, multiply by 3. You never need $x$.
:::

## Worked examples

:::example Solve for an expression
If $\dfrac{2x-3}{5}=7$, what is the value of $6x-9$?

1. $2x-3=35$.
2. $6x-9=3(2x-3)=3\cdot 35=105$.
:::

:::example No solution
For which $k$ does $\dfrac12(kx-8)=3x+1$ have no solution?

1. Left side: $\frac k2x-4$.
2. The $x$ terms must be equal: $\frac k2=3$, so $k=6$.
3. The numbers $-4$ and $1$ are different, so there really is no solution. ✓
:::

:::example Compound inequality
Solve $-5\le 3-2x<9$.

1. Subtract 3: $-8\le -2x<6$.
2. Divide by $-2$ and reverse **both** signs: $4\ge x>-3$.
3. In the usual order: $-3<x\le 4$.
:::

## Guided practice

1. If $4(x+1)=22$, what is $2(x+1)$?
2. For which $a$ does $a(x+3)=5x+15$ have infinitely many solutions?

:::answer Check your work
1: half of 22, so 11. 2: $5x+15=5(x+3)$, so $a=5$.
:::

## Independent practice

1. If $7-3x=1$, what is $12x-5$?
2. Solve $1<\dfrac{x-4}{3}\le 5$.
3. Solve $\dfrac{x+1}{2}-\dfrac{x-3}{6}=4$.

:::answer Check your work
1: $x=2$, so 19. 2: $3<x-4\le 15$, so $7<x\le 19$. 3: multiply by 6: $3x+3-x+3=24$, so $x=9$.
:::

## SAT strategy

Cover the answer choices and underline the last line of the question. Then ask: can I reach this by multiplying, dividing or adding to what I have? If yes, one step is enough. If not, solve for $x$.

:::tip Calculator technique
For "infinitely many" or "no solution", graph both sides with a slider for the constant. Move the slider until the lines are parallel or lie on top of each other.
:::

:::warning Common mistakes
- $-\dfrac{x-3}{6}$ becomes $-x+3$ after multiplying by 6, not $-x-3$.
- Reversing only one of the two signs in a compound inequality.
- Saying "no solution" without checking that the numbers are different.
:::

:::challenge Take it further
The solution of $3(x-p)=2x+9$ is 5 more than the solution of $3(x-p)=2x+4$. Is this true for every $p$?
:::
:::answer Solution
The solutions are $x=3p+9$ and $x=3p+4$. Their difference is always 5, so it is true for every $p$.
:::

## Summary

- Go for the expression that is asked.
- Constants: compare $x$ terms first, then numbers.
- Compound inequality: every step on all three parts.

## Practice assignment

(a) If $5(2x+3)=65$, find $4x+6$. (b) Find $c$ so that $3(2x-c)=6x+12$ has infinitely many solutions. (c) Solve $-7<5-4x\le 13$. (d) Solve $\frac{3x-1}{4}=\frac{x+5}{2}$. (e) Write your own equation with no solution that contains a fraction.
--- quiz
Q easy: If $5(x-2)=35$, what is the value of $x-2$?
+ 7
- 9
- 5
- 30
? Rational(35,5)
> Divide both sides by 5. The value 9 is $x$.
Q easy: What is the solution to $\dfrac{3x}{4}=x-3$?
+ 12
- $-12$
- 3
- 4
? solve(3*x/4-x+3,x)[0]
> Multiply by 4: $3x=4x-12$, so $x=12$.
Q medium: If $\dfrac{4x-1}{3}=9$, what is the value of $8x-2$?
+ 54
- 27
- 7
- 56
? 8*solve((4*x-1)/3-9,x)[0]-2
> $4x-1=27$, and $8x-2=2(4x-1)=54$.
Q medium: What is the solution to $\dfrac{x+4}{3}-\dfrac{x-2}{4}=2$?
+ 2
- $-2$
- 14
- 10
? solve((x+4)/3-(x-2)/4-2,x)[0]
> Multiply by 12: $4x+16-3x+6=24$, so $x=2$.
Q medium: Which describes all solutions to $-4<3x+5\le 14$?
+ $-3<x\le 3$
- $-3\le x<3$
- $\frac{1}{3}<x\le \frac{19}{3}$
- $-9<x\le 9$
? all((-4<3*v+5<=14)==(-3<v<=3) for v in range(-20,20))
> Subtract 5 from all three parts: $-9<3x\le 9$. Then divide by 3.
Q medium: The equation $6x-k=3(2x+5)$ has infinitely many solutions, where $k$ is a constant. What is the value of $k$?
+ $-15$
- 15
- $-5$
- 5
? solve(x+15,x)[0]
> The right side is $6x+15$. So $-k=15$ and $k=-15$.
Q medium: If $2x+7\ge 15$, what is the least possible value of $6x+1$?
+ 25
- 4
- 24
- 45
? 6*4+1
> $2x\ge 8$ gives $x\ge 4$. The least value of $6x+1$ is $6\cdot 4+1=25$.
Q hard: For which value of $a$ does the equation $\dfrac{2}{3}(6x-9)=ax+4$ have no solution?
+ 4
- 6
- $-6$
- 12
? Rational(2,3)*6
> The left side is $4x-6$. For $a=4$ the $x$ terms are equal and $-6\ne 4$.
Q hard: If $3(x+y)-2(x-y)=20$ and $y=2$, what is the value of $x$?
+ 10
- 18
- 14
- 4
? solve(3*(x+2)-2*(x-2)-20,x)[0]
> The left side is $x+5y$. With $y=2$: $x+10=20$, so $x=10$.
Q hard: Which describes all solutions to $-11\le 4-5x<19$?
+ $-3<x\le 3$
- $-3\le x<3$
- $x<-3$ or $x\ge 3$
- $3\le x<-3$
? all((-11<=4-5*v<19)==(-3<v<=3) for v in range(-20,20))
> Subtract 4: $-15\le -5x<15$. Dividing by $-5$ reverses both signs: $3\ge x>-3$.
Q medium num: If $\dfrac{x}{2}+\dfrac{x}{5}=\dfrac{21}{10}$, what is the value of $x$?
+ 3
? solve(x/2+x/5-Rational(21,10),x)[0]
> Multiply by 10: $5x+2x=21$, so $x=3$.
Q hard num: The equation $k(2x-3)+4=10x-11$ is true for every value of $x$, where $k$ is a constant. What is the value of $k$?
+ 5
? solve(-3*x+4+11,x)[0]
> $2k=10$ gives $k=5$. Check the numbers: $-3\cdot 5+4=-11$.
=== 5.2 Linear equation word problems
minutes: 45
obj: Set up equations with percents, mixtures and fractions of a total
obj: Solve distance and work problems with a table
obj: Decide which quantity to call x
## More words, same equation

Medium word problems have the same short equation as before. But now they contain a percent, two speeds or something that changes on the way. A small table puts everything in its place.

**Before you start:** score at least 80% in lesson 1.2, and know percent multipliers from 2.3.

:::definition Quick review
| Type | Each row of the table |
|---|---|
| Mixture | percent × amount = pure part |
| Distance | speed × time = distance |
| Work | rate × time = part of the job |
| Price | price × number = money |

A job done alone in $n$ hours has the rate $\frac1n$ per hour.
:::

:::key What to call x
Take the quantity that the others are compared with. "Ben is 4 years older than Ana, and Carl is twice as old as Ana": call Ana $x$.
:::

## Worked examples

:::example Distance
Two trains leave the same station in opposite directions at 60 and 75 miles per hour. After how many hours are they 405 miles apart?

Together they move apart at 135 miles per hour: $60t+75t=405$, so $t=3$.
:::

:::example A percent on top
A store adds 40% to its cost and then gives 25% off. A customer pays 63 dollars. What did the store pay?

$x\cdot 1.40\cdot 0.75=63$, so $1.05x=63$ and $x=60$ dollars.
:::

:::example Work together
Ada paints a fence in 6 hours and Bo in 3 hours. Together, in $t$ hours:

$\dfrac t6+\dfrac t3=1$. Multiply by 6: $t+2t=6$, so $t=2$ hours.
:::

## Guided practice

1. A salary rises by 5% to 2,520 dollars. Write the equation for the old salary.
2. A walker (4 miles per hour) starts 1 hour before a runner (6 miles per hour). When does the runner catch up?

:::answer Check your work
1: $1.05s=2520$, so $s=2400$. 2: with $t$ hours for the runner, $4(t+1)=6t$, so $t=2$ hours.
:::

## Independent practice

1. How many liters of water must be added to 12 liters of a 20% solution to make it 15%?
2. A third of a number is 10 more than a fifth of it. Find the number.

:::answer Check your work
1: the pure part stays $2.4$: $0.15(12+w)=2.4$, so $12+w=16$ and $w=4$. 2: $\frac n3=\frac n5+10$, so $5n=3n+150$ and $n=75$.
:::

## SAT strategy

Before you solve, estimate. If two pumps need 6 and 3 hours alone, together they need **less than 3**. If a price before a discount is asked, it must be **higher**. Two of the four choices often fail this test.

:::tip Calculator technique
Type the equation as it stands, with $x$ as the unknown: `x*1.4*0.75 = 63`. Read the $x$-value of the vertical line. So you avoid mistakes when you rearrange decimals.
:::

:::warning Common mistakes
- Adding the times of two workers. Add their **rates**.
- Subtracting the head start instead of adding it.
- Taking 40% − 25% = 15% for two percent changes in a row.
:::

:::challenge Take it further
A car drives to a town at 40 miles per hour and back at 60 miles per hour. What is its average speed for the whole trip?
:::
:::answer Solution
Take 120 miles each way: 3 hours and 2 hours. The average is $\frac{240}{5}=48$ miles per hour, not 50.
:::

## Summary

- Make a table: rate × amount = result.
- Work problems: add the rates.
- Estimate first, then solve.

## Practice assignment

(a) Two cyclists 78 miles apart ride toward each other at 12 and 14 miles per hour: when do they meet? (b) Mix 8 pounds of nuts at 6 dollars with nuts at 11 dollars to get a mix worth 8 dollars per pound. (c) A tap fills a tub in 12 minutes and a drain empties it in 20: how long does it take to fill it with the drain open? (d) A price including 8% tax is 97.20 dollars: find the price before tax.
--- quiz
Q easy: The sum of a number and 40% of the number is 98. What is the number?
+ 70
- 58.8
- 39.2
- 68.6
? 98/Rational(14,10)
> $1.4x=98$, so $x=70$.
Q easy: Two cars leave the same place in opposite directions at 50 and 65 miles per hour. After how many hours are they 460 miles apart?
+ 4
- 3
- 7.1
- 9.2
? Rational(460,115)
> $50t+65t=115t=460$, so $t=4$.
Q medium: Lea is 6 years younger than Max. In 4 years, Max will be 1.5 times as old as Lea. How old is Lea now?
+ 8
- 12
- 14
- 18
? solve(x+6+4-Rational(3,2)*(x+4),x)[0]
> $x+10=1.5(x+4)$ gives $x+10=1.5x+6$, so $x=8$. Max is 14.
Q medium: A shop raises a price by 50% and then takes 20% off. The final price is 84 dollars. What was the price at the start, in dollars?
+ 70
- 64.6
- 58.8
- 100.8
? 84/(Rational(3,2)*Rational(8,10))
> $x\cdot 1.5\cdot 0.8=1.2x=84$, so $x=70$.
Q medium: Machine A fills an order in 10 hours, and machine B fills it in 15 hours. How many hours do they need together?
+ 6
- 5
- 12.5
- 25
? 1/(Rational(1,10)+Rational(1,15))
> $\frac{t}{10}+\frac{t}{15}=1$. Multiply by 30: $3t+2t=30$, so $t=6$.
Q medium: How many pounds of coffee at 9 dollars per pound must be mixed with 10 pounds at 15 dollars per pound to get a mixture worth 13 dollars per pound?
+ 5
- 10
- 4
- 20
? solve(9*x+150-13*(x+10),x)[0]
> $9x+150=13(x+10)$ gives $20=4x$, so $x=5$.
Q medium: One quarter of the students in a club play chess, and one third play tennis. The other 20 students do neither, and nobody does both. How many students are in the club?
+ 48
- 34
- 35
- 60
? solve(x/4+x/3+20-x,x)[0]
> $\frac{x}{4}+\frac{x}{3}+20=x$. So $20=\frac{5}{12}x$ and $x=48$.
Q hard: A bus leaves at 8:00 and drives at 48 miles per hour. A car leaves the same place at 8:30 and follows at 60 miles per hour. At what time does the car catch up with the bus?
+ 10:30
- 10:00
- 11:00
- 9:30
? solve(48*(x+Rational(1,2))-60*x,x)[0]==2
> With $t$ hours for the car: $48(t+0.5)=60t$, so $24=12t$ and $t=2$. That is 2 hours after 8:30.
Q hard: A tank has 30 liters of a 40% juice drink. Some of the drink is poured out and replaced by the same amount of water. Now the drink has 28% juice. How many liters were poured out?
+ 9
- 3.6
- 12
- 21
? solve(Rational(4,10)*(30-x)-Rational(28,100)*30,x)[0]
> The juice left is $0.4(30-x)$, and it must be $0.28\cdot 30=8.4$. So $30-x=21$ and $x=9$.
Q hard: Ivy spends $\frac{1}{4}$ of her money on a book and then $\frac{2}{3}$ of the rest on a game. She has 18 dollars left. How much money did she have at the start, in dollars?
+ 72
- 54
- 216
- 96
? 18/(Rational(3,4)*Rational(1,3))
> After the book $\frac34$ is left, and after the game $\frac13$ of that: $\frac14x=18$, so $x=72$.
Q medium num: A plumber works alone for 2 hours at 45 dollars per hour. Then a helper joins, and together they cost 70 dollars per hour. The total bill is 335 dollars. How many hours do they work together?
+ 3.5
? Rational(335-90,70)
> $90+70t=335$, so $70t=245$ and $t=3.5$.
Q hard num: A pipe fills a pool in 8 hours. A leak would empty the full pool in 24 hours. How many hours does it take to fill the empty pool with the leak?
+ 12
? 1/(Rational(1,8)-Rational(1,24))
> Each hour $\frac18-\frac1{24}=\frac{2}{24}=\frac{1}{12}$ of the pool is filled.
=== 5.3 Linear relationship word problems
minutes: 45
obj: Interpret slope, intercept and whole terms in context
obj: Build a linear model when the data are given in steps other than 1
obj: Change a model when the unit or the starting point changes
## What does this number mean?

At this level the SAT often gives you the finished equation and asks about one number in it. The wrong choices all sound possible. Units decide which one is right.

**Before you start:** score at least 80% in lesson 1.3.

:::definition Quick review
- $m=\dfrac{\text{change in }y}{\text{change in }x}$, with the unit "$y$-units per $x$-unit".
- $b$ is the value at $x=0$.
- In $C=12h+0.4m+30$: 0.4 is the price per mile, $0.4m$ the total for all miles, and 30 the fixed part.
:::

:::key Let the units speak
Number times variable must give the unit of the result. If $C$ is in dollars and $m$ in miles, then 0.4 must be **dollars per mile**.
:::

![Two cost lines: plan A starts at 20 and rises by 5 per hour, plan B starts at 0 and rises by 9 per hour](/course-img/digital-sat-math/5-3-plans.svg)

## Worked examples

:::example Steps other than 1
A spring is 12 centimeters long with no weight. Every 50 grams make it 1.5 centimeters longer. Write its length $L$ for a weight of $w$ grams.

The rate is $\frac{1.5}{50}=0.03$ centimeters per gram, so $L=12+0.03w$.
:::

:::example Change of unit
$d=65t$ gives the distance in miles after $t$ **hours**. For the time $s$ in **minutes**, $t=\frac{s}{60}$, so $d=\frac{65}{60}s=\frac{13}{12}s$.
:::

:::example A new starting point
$P=1200+35t$ gives the population $t$ years after 2010. Write it for $n$ years after 2015.

$t=n+5$, so $P=1200+35(n+5)=1375+35n$. The rate stays the same; only the start changes.
:::

## Guided practice

Use the graph.

1. What do both plans cost per hour?
2. After how many hours do they cost the same?

:::answer Check your work
1: plan A 5 dollars and plan B 9 dollars. 2: $20+5h=9h$, so $h=5$.
:::

## Independent practice

1. The temperature falls by 2 degrees for every 300 meters of height. At the bottom it is 24 degrees. Write $T$ for a height of $h$ meters.
2. A phone has 3,400 songs' worth of memory left when it holds 600 songs, and 2,900 left when it holds 1,100. How many songs can it hold in total?

:::answer Check your work
1: $T=24-\frac{2}{300}h=24-\frac{h}{150}$. 2: each song takes one place, so $3400+600=4000$.
:::

## SAT strategy

For "What does 0.4 represent?", say the unit aloud first: dollars per mile. Then drop every choice that has another unit. Watch for "the total cost of" (a whole term) against "the cost of each" (a number alone).

:::tip Calculator technique
For two data points with awkward numbers, put them in a table and use `y1 ~ mx1 + b`. Then type `m*37+b` to get the value for 37 directly.
:::

:::warning Common mistakes
- Using 1.5 as the slope when the step is 50 grams.
- Changing the rate when only the starting year changes.
- Taking the value at the first data point for $b$.
:::

:::challenge Take it further
A taxi costs 4 dollars for the first mile and 2.50 dollars for each further mile. Write the cost $C$ for $m$ miles, with $m\ge 1$.
:::
:::answer Solution
There are $m-1$ further miles: $C=4+2.5(m-1)=2.5m+1.5$.
:::

## Summary

- Units tell you what a number means.
- Rate = change in $y$ ÷ change in $x$, also for steps of 50.
- A new start changes $b$, not $m$.

## Practice assignment

(a) A candle loses 3 millimeters every 4 minutes and starts at 180 millimeters: write $h(t)$ and find when it is gone. (b) Rewrite $C=15h$ (hours) for a time in minutes. (c) $V=5000-400t$ counts years from 2018: rewrite it from 2021. (d) Explain every number in $T=8+1.2a+0.9c$, where $a$ and $c$ are adults and children on a bus.
--- quiz
Q easy: The equation $y=250+18x$ gives the total number of stamps in a collection after $x$ weeks. What does 18 represent?
+ The number of stamps added each week
- The number of stamps at the start
- The number of weeks
- The total number of stamps
> 18 is multiplied by the number of weeks, so its unit is stamps per week.
Q easy: A pool has 600 gallons and is filled at 45 gallons every 3 minutes. Which function gives the number of gallons after $t$ minutes?
+ $G(t)=600+15t$
- $G(t)=600+45t$
- $G(t)=45+600t$
- $G(t)=600+135t$
? 600+15*3==645
> The rate for one minute is $\frac{45}{3}=15$.
Q medium: The cost, in dollars, of a delivery is $C=6+0.8w+1.5d$, where $w$ is the weight in pounds and $d$ the distance in miles. What does $1.5d$ represent?
+ The part of the cost that depends on the distance
- The cost for each mile
- The distance in miles
- The total cost of the delivery
> 1.5 is the cost for each mile. Multiplied by the number of miles, $1.5d$ is the whole charge for the distance.
Q medium: The height of a plant is a linear function of time. It was 11 centimeters after 4 days and 20 centimeters after 10 days. What was its height, in centimeters, after 16 days?
+ 29
- 26
- 31
- 32
? 20+Rational(20-11,6)*6
> From day 4 to day 10 is 6 days, and so is from day 10 to day 16. The plant grows another 9 centimeters.
Q medium: The function $d(t)=90-12t$ gives the distance, in miles, of a boat from the harbor after $t$ hours. After how many hours does it reach the harbor?
+ 7.5
- 78
- 12
- 6.5
? Rational(90,12)
> At the harbor the distance is 0: $12t=90$, so $t=7.5$.
Q medium: The equation $F=0.5n+3$ gives the fee, in dollars, for $n$ minutes of parking. Mia parks 40 minutes longer than Tom. How much more does she pay, in dollars?
+ 20
- 23
- 40
- 43
? Rational(40,2)
> A difference depends only on the rate: $0.5\cdot 40=20$. The 3 dollars cancel.
Q medium: Two cost lines are shown.

![Two cost lines: plan A starts at 20 and rises by 5 per hour, plan B starts at 0 and rises by 9 per hour](/course-img/digital-sat-math/5-3-plans.svg)

For which number of hours is plan A cheaper than plan B?
+ 7
- 3
- 4
- 5
? 20+5*7<9*7 and 20+5*5==9*5
> The lines cross at 5 hours. After that the line of plan A is lower. At 5 hours both cost 45 dollars.
Q hard: The function $S(t)=48+6t$ gives the number of members of a club $t$ months after January. Which function gives the number of members $n$ months after June of the same year?
+ $M(n)=78+6n$
- $M(n)=48+6n$
- $M(n)=78+11n$
- $M(n)=54+6n$
? 48+6*5==78
> June is 5 months after January: $t=n+5$. So $48+6(n+5)=78+6n$.
Q hard: The speed of sound in air is about $v=331+0.6T$ meters per second, where $T$ is the temperature in degrees Celsius. By how many degrees must the temperature rise for the speed to increase by 9 meters per second?
+ 15
- 5.4
- 9.6
- 340
? 9/Rational(6,10)
> $0.6\cdot\Delta T=9$, so $\Delta T=15$.
Q hard: A linear function $f$ gives the value of a machine, in dollars, $x$ years after it was bought. $f(2)=8200$ and $f(5)=6250$. What was the price of the machine, in dollars?
+ 9,500
- 8,850
- 10,150
- 8,200
? 8200+2*Rational(8200-6250,3)
> The value falls by $\frac{1950}{3}=650$ per year. Two years earlier: $8200+1300=9500$.
Q medium num: A printer uses 3 milliliters of ink for every 20 pages. A cartridge holds 45 milliliters. How many milliliters are left after 160 pages?
+ 21
? 45-3*Rational(160,20)
> 160 pages are 8 steps of 20 pages: $8\cdot 3=24$ milliliters. $45-24=21$.
Q hard num: The equation $y=1.25x+k$ describes a linear relationship, where $k$ is a constant. When $x=12$, $y=40$. What is $y$ when $x=0$?
+ 25
? 40-Rational(5,4)*12
> $40=15+k$, so $k=25$. This is the value at $x=0$.
=== 5.4 Graphs of linear equations and functions
minutes: 45
obj: Find a line from conditions such as parallel, perpendicular or through a point
obj: Move and reflect lines
obj: Find unknown constants from points, slopes and intercepts
## Lines with conditions

Now the SAT rarely asks "what is the slope?" It gives you a condition, such as "perpendicular to" or "moved up 3", and often a letter in place of a number. The tools are the same as in lesson 1.4.

**Before you start:** score at least 80% in lesson 1.4.

:::definition Quick review
- Slope through two points: $\dfrac{y_2-y_1}{x_2-x_1}$. In $Ax+By=C$ it is $-\dfrac AB$.
- Parallel: same slope. Perpendicular: $m_1m_2=-1$.
- $y=f(x)+k$ moves the line up by $k$. $y=f(x-h)$ moves it right by $h$.
- **New:** a reflection in the $x$-axis changes the sign of every $y$; a reflection in the $y$-axis changes the sign of every $x$.
:::

:::key A point on the line
"The line passes through $(a,b)$" always means: put $a$ for $x$ and $b$ for $y$, and the equation is true.
:::

![Line k through (0, 5) and (4, -1)](/course-img/digital-sat-math/5-4-line.svg)

## Worked examples

:::example Perpendicular through a point
Line $k$ is shown above. Line $n$ is perpendicular to $k$ and passes through $(6,2)$. Find $n$.

1. Slope of $k$: $\frac{-1-5}{4}=-\frac32$. So $n$ has the slope $\frac23$.
2. $2=\frac23\cdot 6+b$, so $b=-2$.
3. $y=\frac23x-2$.
:::

:::example Move a line
The line $y=2x-1$ is moved 3 to the right and 4 up.

$y=2(x-3)-1+4=2x-3$. The slope stays the same.
:::

:::example An unknown constant
The line $3x+ky=18$ has the slope $-\frac12$. Then $-\frac3k=-\frac12$, so $k=6$.
:::

## Guided practice

1. Where does the line through $(2,3)$ and $(6,11)$ cross the $y$-axis?
2. The line $y=-3x+6$ is reflected in the $y$-axis. What is its new equation?

:::answer Check your work
1: slope 2, $3=4+b$, so at $-1$. 2: replace $x$ by $-x$: $y=3x+6$.
:::

## Independent practice

1. The points $(1,4)$, $(3,k)$ and $(7,16)$ lie on one line. Find $k$.
2. The line $y=\frac34x-9$ meets the axes at $A$ and $B$. Find the area of the triangle $OAB$.

:::answer Check your work
1: the slope is $\frac{12}{6}=2$, so $k=4+4=8$. 2: the intercepts are $-9$ and $12$, so the area is $\frac12\cdot 9\cdot 12=54$.
:::

## SAT strategy

If the choices are equations, use the point first. Put it into each choice. This often leaves one or two, and then the slope decides. That is faster than building the equation yourself.

:::tip Calculator technique
Type the equation with the letter as a slider: `3x+ky=18`. Add the given point or a second line, and move the slider until the condition is met. Then confirm the value by hand.
:::

:::warning Common mistakes
- Moving right with $x+h$. Right is $x-h$.
- Forgetting to put the bracket: $2(x-3)-1$, not $2x-3-1$.
- Reading $-\frac AB$ as $\frac AB$.
:::

:::challenge Take it further
The lines $y=mx+4$ and $y=2x+b$ meet at $(3,-2)$. Find $m+b$.
:::
:::answer Solution
$-2=3m+4$ gives $m=-2$. $-2=6+b$ gives $b=-8$. So $m+b=-10$.
:::

## Summary

- A point on the line makes the equation true.
- Moves change $b$, not the slope. Reflections change the sign of the slope.
- Three points on one line: equal slopes.

## Practice assignment

(a) Find the line through $(-2,5)$ parallel to $4x-2y=7$. (b) Find the line through $(3,-1)$ perpendicular to $y=\frac12x$. (c) Move $y=-x+2$ by 5 to the left and 1 down. (d) Find $a$ if $(a,2a)$ lies on $y=5x-12$. (e) Find $k$ so that $kx-4y=8$ and $3x+2y=1$ are parallel.
--- quiz
Q easy: What is the slope of the line $7x+2y=20$?
+ $-\frac{7}{2}$
- $\frac{7}{2}$
- $-\frac{2}{7}$
- 7
? diff(solve(7*x+2*y-20,y)[0],x)
> $2y=20-7x$, so $y=10-\frac72x$.
Q easy: The graph of $y=4x+1$ is moved down 6 units. What is the equation of the new line?
+ $y=4x-5$
- $y=-2x+1$
- $y=4x+7$
- $y=4x-6$
? 1-6==-5
> Moving down subtracts 6 from every $y$: $4x+1-6$.
Q medium: Which line passes through $(4,-3)$ and is parallel to $x+2y=6$?
+ $y=-\frac{1}{2}x-1$
- $y=\frac{1}{2}x-5$
- $y=2x-11$
- $y=-\frac{1}{2}x+3$
? (-x/2-1).subs(x,4)==-3
> $x+2y=6$ has the slope $-\frac12$. $-3=-\frac12\cdot 4+b$ gives $b=-1$.
Q medium: The points $(2,1)$, $(5,k)$ and $(8,13)$ lie on one line. What is the value of $k$?
+ 7
- 6
- 9
- 5
? 1+Rational(13-1,6)*3
> The slope is $\frac{12}{6}=2$, so $k=1+2\cdot 3=7$.
Q medium: Line $k$ is shown.

![Line k through (0, 5) and (4, -1)](/course-img/digital-sat-math/5-4-line.svg)

Which equation is line $k$?
+ $3x+2y=10$
- $3x-2y=10$
- $2x+3y=15$
- $3x+2y=5$
? 2*5==10 and 3*4-2==10
> Test the points: $(0,5)$ gives $2\cdot 5=10$, and $(4,-1)$ gives $12-2=10$.
Q medium: The line $y=ax-7$ passes through the point $(3,8)$, where $a$ is a constant. What is the $x$-intercept of the line?
+ $\frac{7}{5}$
- 5
- $-7$
- $\frac{5}{7}$
? solve(5*x-7,x)[0]
> $8=3a-7$ gives $a=5$. Then $5x-7=0$ gives $x=\frac75$.
Q medium: The function $f$ is linear, with $f(0)=9$ and $f(6)=0$. What is the slope of the graph of $y=f(x)+4$?
+ $-\frac{3}{2}$
- $-\frac{2}{3}$
- $\frac{5}{2}$
- $\frac{3}{2}$
? Rational(0-9,6)
> The slope of $f$ is $-\frac96=-\frac32$. Moving the graph up does not change it.
Q hard: The line $2x+3y=24$ is reflected in the $x$-axis. Which equation is the new line?
+ $2x-3y=24$
- $2x+3y=-24$
- $3x+2y=24$
- $2x-3y=-24$
? solve(2*x-24,x)[0]==12 and -3*(-8)==24
> Replace $y$ by $-y$. The $x$-intercept 12 stays, and the $y$-intercept changes from 8 to $-8$.
Q hard: The lines $y=\frac{a}{3}x+2$ and $y=-\frac{6}{a+3}x-1$ are perpendicular, where $a>0$. What is the value of $a$?
+ 3
- 6
- 1
- 9
? solve(x/3*(-6)/(x+3)+1,x)[0]
> The product of the slopes must be $-1$: $\frac{6a}{3(a+3)}=1$. So $6a=3a+9$ and $a=3$.
Q hard: In the $xy$-plane, the line with slope $\frac{2}{5}$ through $(5,6)$ also passes through $(-10,c)$. What is the value of $c$?
+ 0
- 4
- $-2$
- 12
? 6+Rational(2,5)*(-15)
> From $x=5$ to $x=-10$ is $-15$: $6+\frac25\cdot(-15)=6-6=0$.
Q medium num: The line $5x+ky=30$ has the $y$-intercept $(0,4)$. What is the value of the constant $k$?
+ 7.5
? Rational(30,4)
> With $x=0$ and $y=4$: $4k=30$, so $k=7.5$.
Q hard num: The line through $(1,k)$ and $(k,10)$ has a slope of 2. What is the value of $k$?
+ 4
? solve(10-x-2*(x-1),x)[0]
> $\frac{10-k}{k-1}=2$ gives $10-k=2k-2$, so $k=4$.
