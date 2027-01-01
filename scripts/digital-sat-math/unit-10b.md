=== 10.6 Scatterplots
minutes: 40
obj: Work with residuals to find constants of a line of best fit
obj: Choose between linear, quadratic and exponential models
obj: Judge the effect of units and single points on the line
## The line is a model

The line of best fit is a prediction rule. Hard questions play with the difference between the prediction and the real value, or ask what happens to the rule when the units or the data change.

**Before you start:** score at least 80% in lesson 6.6.

:::definition Quick review
- Residual = actual value − predicted value. Positive: the point lies above the line.
- Slope: predicted change of $y$ for one more unit of $x$.
- Linear: equal differences. Exponential: equal ratios.
- **New: quadratic data.** The differences themselves change by the same amount: 1, 3, 5, 7.
- **New: new units.** If $x$ is measured in minutes instead of hours, the numbers for $x$ are 60 times as large, so the slope is divided by 60.
:::

:::key One point pulls the line
A point far to the right and far below the others pulls that end of the line down. Without it, the slope becomes greater.
:::

![A scatterplot of 9 points with a rising line of best fit](/course-img/digital-sat-math/10-6-scatter.svg)

## Worked examples

:::example Residual from the graph
The line in the figure is $y=2x+5$. For $x=7$ it predicts 19, and the point is $(7,20)$. The residual is 1.
:::

:::example Which model?
$x$: 0, 1, 2, 3 and $y$: 4, 5, 8, 13. The differences are 1, 3, 5, so the data are quadratic: $y=x^2+4$.
:::

:::example Find the slope
For $y=ax+10$ the point $(4,35)$ has the residual 5. The prediction is 30, so $4a=20$ and $a=5$.
:::

## Guided practice

1. The line $y=-2x+50$ predicts 5 too much for $x=12$. What is the actual value?
2. $y=12x+3$ gives the liters after $x$ hours. What is the slope if $x$ is in minutes?

:::answer Check your work
1: $26-5=21$. 2: $\frac{12}{60}=0.2$.
:::

## Independent practice

1. An exponential model is $y=100(0.9)^x$. The actual value for $x=2$ is 84. Find the residual.
2. Is $y$ linear, quadratic or exponential in $x$: 3, 6, 12, 24?

:::answer Check your work
1: $84-81=3$. 2: exponential, with the factor 2.
:::

## SAT strategy

Choices for the equation of a line differ in the slope or in the $y$-intercept. Look at the line, not at the points. Read two places where the line crosses the grid exactly.

:::tip Calculator technique
Put the data in a table. `y1~mx1+b` gives a line, `y1~ax1^2+bx1+c` a parabola and `y1~ab^x1` an exponential curve. Compare how well each one fits.
:::

:::warning Common mistakes
- Predicted minus actual: the sign is then wrong.
- Reading the slope between two data points that are not on the line.
- Concluding that $x$ causes $y$.
:::

:::challenge Take it further
The line $y=mx+2$ has the residuals 1 and $-1$ at $(1,k)$ and $(3,k)$. Find $m$ and $k$.
:::
:::answer Solution
$k-(m+2)=1$ and $k-(3m+2)=-1$. Subtract: $2m=2$, so $m=1$ and $k=4$.
:::

## Summary

- Actual minus predicted.
- Check differences and ratios to choose the model.
- New units change the slope.

## Practice assignment

(a) Find the residuals of $(1,5)$, $(2,6)$ and $(3,10)$ for $y=2x+3$. (b) Which model fits 2, 5, 10, 17, 26? (c) $y=0.4x+7$ with $y$ in dollars: write it with $y$ in cents. (d) Draw 6 points and a line so that exactly two residuals are negative.
--- quiz
Q easy: The scatterplot shows 9 points and a line of best fit.

![A scatterplot of 9 points with a rising line of best fit](/course-img/digital-sat-math/10-6-scatter.svg)

For $x=5$, how much greater is the actual value of $y$ than the predicted one?
+ 2
- 1
- 15
- 17
? 17-15
> The point is $(5,17)$, and the line has the height 15 there.
Q medium: The scatterplot shows 9 points and a line of best fit.

![A scatterplot of 9 points with a rising line of best fit](/course-img/digital-sat-math/10-6-scatter.svg)

Which equation is the line of best fit?
+ $y=2x+5$
- $y=5x+2$
- $y=\frac{1}{2}x+5$
- $y=2x+8$
? 2*5+5==15 and 2*0+5==5
> The line starts at 5 on the $y$-axis and passes through $(5,15)$, so the slope is 2.
Q medium: The scatterplot shows 9 points and a line of best fit.

![A scatterplot of 9 points with a rising line of best fit](/course-img/digital-sat-math/10-6-scatter.svg)

How many of the points lie above the line?
+ 5
- 4
- 3
- 6
? len([1 for a,b in ((1,8),(2,8),(3,12),(4,12),(5,17),(6,15),(7,20),(8,21),(9,24)) if b>2*a+5])
> The points with $x=1, 3, 5, 7$ and 9 lie above it. The point with $x=8$ lies on it.
Q medium: The table shows values of $x$ and $y$.

| $x$ | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| $y$ | 2 | 3 | 6 | 11 | 18 |

Which model fits the data exactly?
+ $y=x^2+2$
- $y=4x+2$
- $y=2\cdot1.5^x$
- $y=x+2$
? [k*k+2 for k in range(5)]==[2,3,6,11,18]
> The differences are 1, 3, 5 and 7. They grow evenly, so the model is quadratic.
Q hard: The line of best fit $y=30x+12$ predicts the number of pages $y$ that are printed in $x$ **hours**. The data are changed so that $x$ is given in **minutes**. What is the slope of the new line?
+ 0.5
- 30
- 1,800
- 0.2
? Rational(30,60)
> 30 pages per hour are $\frac{30}{60}=0.5$ pages per minute.
Q hard: The model $y=50(1.2)^x$ was found for a set of data. The actual value for $x=2$ is 70. What is the residual?
+ $-2$
- 2
- 20
- $-50$
? 70-50*Rational(144,100)
> The model predicts $50\cdot1.44=72$. Actual minus predicted is $70-72$.
Q hard: For the line of best fit $y=ax+4$, the data point $(5,21)$ has a residual of 2, where $a$ is a constant. What is the value of $a$?
+ 3
- 3.4
- 3.8
- 4.6
? Rational(21-2-4,5)
> The predicted value is $21-2=19$. So $5a+4=19$ and $a=3$.
Q hard: For a group of adults, the line of best fit is $w=0.9h-90$, where $h$ is the height in centimeters and $w$ the mass in kilograms. Kim is 170 centimeters tall and has a mass 5 kilograms greater than predicted. What is Kim's mass, in kilograms?
+ 68
- 63
- 58
- 75
? Rational(9,10)*170-90+5
> The prediction is $153-90=63$, and $63+5=68$.
Q hard: In a scatterplot, 11 points lie close to a rising line. A twelfth point lies far to the right of them and far below this line. The twelfth point is removed, and a new line of best fit is drawn. What happens to the slope?
+ It increases.
- It decreases.
- It stays the same.
- It becomes negative.
> The point pulled the right end of the line down. Without it, the line rises more steeply.
Q hard: For 60 cities, the scatterplot of the number of parks and the number of crimes shows a strong positive association. Which statement is justified?
+ Cities in this data set with more parks tend to have more crimes.
- Parks cause crimes.
- A city can lower its number of crimes by closing parks.
- Every city with many parks has many crimes.
> An association describes a tendency. Here the size of the city influences both numbers.
Q medium num: A line of best fit passes through $(2,11)$ and $(10,35)$. What value does it predict for $x=7$?
+ 26
? 11+5*Rational(24,8)
> The slope is $\frac{24}{8}=3$, and $11+5\cdot3=26$.
Q hard num: The residuals of the points $(1,5)$, $(2,6)$ and $(3,10)$ for the line $y=1.8x+k$ add up to 0. What is the value of the constant $k$?
+ 3.4
? (21-Rational(18,10)*6)/3
> The sum of the actual values is 21, and the sum of the predictions is $10.8+3k$. So $3k=10.2$.
=== 10.7 Linear and exponential growth
minutes: 45
obj: Change the time step of an exponential function
obj: Compare linear and exponential change over several steps
obj: Use compound interest and half-life
## Same growth, different clock

An exponential function can be written for years, months or hours. The growth is the same, but the factor belongs to its time step. Hard questions ask you to change the step.

**Before you start:** score at least 80% in lesson 6.7.

:::definition Quick review
- Linear: add the same number per step. Exponential: multiply by the same factor.
- $a\cdot b^{t/n}$: the factor $b$ belongs to a period of $n$.
- Two steps: $b^2$. Half a step: $\sqrt b$.
- **New: compound interest.** At a yearly rate $r$, added $n$ times per year: $P\left(1+\frac rn\right)^{nt}$.
- **New: percent over several steps.** Growth of 50% per step is $1.5^2-1=125\%$ in two steps.
:::

:::key From a long step to a short one
If a quantity is multiplied by 27 in 6 hours, then in 2 hours, a third of this time, it is multiplied by $\sqrt[3]{27}=3$.
:::

![A straight line and an exponential curve that both pass through (0, 10) and (1, 20)](/course-img/digital-sat-math/10-7-growth.svg)

## Worked examples

:::example Compare
Both graphs in the figure start at 10 and reach 20 at $x=1$. The line adds 10 per step: 30, 40, 50. The curve doubles: 40, 80. At $x=2$ the curve is ahead by 10.
:::

:::example Time to a value
5 cells double every 30 minutes. When are there 640? $\frac{640}{5}=128=2^7$, so after 7 periods: 210 minutes.
:::

:::example Yearly percent
A value falls to 81% in two years, by the same percent each year. The yearly factor is $\sqrt{0.81}=0.9$: 10% per year.
:::

## Guided practice

1. 3,000 dollars earn 6% per year, added every month. Write the value after 2 years.
2. An amount triples every 4 days. By what factor does it grow in 12 days?

:::answer Check your work
1: $3000(1.005)^{24}$. 2: $3^3=27$.
:::

## Independent practice

1. $f(0)=7$ and $f(3)=56$ for an exponential function. Find $f(x)$.
2. Which is more after 2 years: 1,000 dollars with 5% per year, or with 50 dollars per year? By how much?

:::answer Check your work
1: $b^3=8$, so $f(x)=7\cdot2^x$. 2: $1102.50$ and $1100$: the 5% give 2.50 dollars more.
:::

## SAT strategy

To interpret $500(1.06)^{t/12}$, ask: when is the exponent exactly 1? At $t=12$. So the 6% belong to 12 months. This one question solves all tasks of this kind.

:::tip Calculator technique
Put $t$-values into a table with the function, and compare them with the story. To find a time, graph the function and the target value and click the crossing point.
:::

:::warning Common mistakes
- Multiplying percents: 50% twice is not 100%.
- Using the yearly rate for every quarter.
- Dividing a factor: a third of the time is the cube root, not a third of the factor.
:::

:::challenge Take it further
A lake plant doubles its area every day and covers the lake after 30 days. When did it cover an eighth of the lake?
:::
:::answer Solution
Three halvings before the end: after 27 days.
:::

## Summary

- The exponent 1 shows the period.
- Steps multiply, parts of steps are roots.
- Interest: rate divided, number of periods multiplied.

## Practice assignment

(a) 200 grams halve every 6 years: how much is left after 24 years? (b) Write $80\cdot16^{t}$ with the factor for a quarter of a year. (c) 4% per year for 3 years: what is the total percent? (d) Plan A adds 100 dollars per year to 1,000, and plan B adds 8%: compare them after 1, 5 and 10 years.
--- quiz
Q easy: The function $f(t)=15000(1.035)^t$ gives the population of a town after $t$ years. By what percent does the population grow each year?
+ 3.5%
- 35%
- 1.035%
- 103.5%
? Rational(1035,1000)-1==Rational(35,1000)
> The factor $1.035$ is $1+0.035$.
Q medium: A medicine has a half-life of 5 hours in the body. A patient has 96 milligrams in her body. How many milligrams are left after 15 hours?
+ 12
- 32
- 24
- 6.4
? Rational(96,8)
> 15 hours are 3 half-lives: $96\to48\to24\to12$.
Q medium: The graphs of a linear function and an exponential function are shown.

![A straight line and an exponential curve that both pass through (0, 10) and (1, 20)](/course-img/digital-sat-math/10-7-growth.svg)

By how much is the exponential function greater at $x=3$?
+ 40
- 20
- 10
- 80
? 10*2**3-(10+30)
> The curve doubles to 80, and the line reaches 40.
Q medium: The function $B(t)=500(1.06)^{\frac{t}{12}}$ gives the balance of an account, in dollars, after $t$ **months**. Which is the best interpretation?
+ The balance grows by 6% every 12 months.
- The balance grows by 6% every month.
- The balance grows by 0.5% every month.
- The balance grows by 12% every 6 months.
> The exponent is 1 when $t=12$, so the factor $1.06$ belongs to 12 months.
Q hard: The function $f(t)=200(1.5)^t$ gives the size of a colony after $t$ hours. By what percent does the colony grow every **2** hours?
+ 125%
- 100%
- 50%
- 225%
? Rational(3,2)**2-1==Rational(125,100)
> The factor for 2 hours is $1.5^2=2.25$, which is a growth of 125%.
Q hard: Two machines are both worth 1,000 dollars now. Machine A loses 10% of its value each year, and machine B loses 90 dollars each year. Which statement is true after 3 years?
+ Machine B is worth 1 dollar more than machine A.
- Machine A is worth 30 dollars more than machine B.
- Machine A is worth 1 dollar more than machine B.
- Both are worth the same.
? 1000-270-1000*Rational(9,10)**3==1
> Machine A: $1000\cdot0.9^3=729$. Machine B: $1000-270=730$.
Q hard: The table shows values of an exponential function.

| $x$ | 0 | 2 | 4 |
|---|---|---|---|
| $y$ | 5 | 20 | 80 |

Which equation defines the function?
+ $y=5\cdot2^x$
- $y=5\cdot4^x$
- $y=5+4x$
- $y=4\cdot5^x$
? [5*2**k for k in (0,2,4)]==[5,20,80]
> The factor is 4 for a step of 2, so it is $\sqrt4=2$ for a step of 1.
Q hard: The value of a machine falls by the same percent each year. After 2 years it is 64% of the original value. By what percent does it fall each year?
+ 20%
- 18%
- 32%
- 36%
? 1-sqrt(Rational(64,100))==Rational(1,5)
> The yearly factor is $\sqrt{0.64}=0.8$.
Q hard: A culture starts with 3 bacteria, and their number doubles every 20 minutes. After how many minutes are there 3,072 bacteria?
+ 200
- 180
- 20,480
- 512
? 20*log(1024,2)
> $\frac{3072}{3}=1024=2^{10}$, so 10 periods of 20 minutes.
Q hard: 2,000 dollars are put into an account with a yearly interest rate of 4%. The interest is added every quarter of a year. Which expression gives the balance, in dollars, after 3 years?
+ $2000(1.01)^{12}$
- $2000(1.04)^{12}$
- $2000(1.01)^{3}$
- $2000(1.04)^{\frac{3}{4}}$
? Rational(4,4)==1 and 4*3==12
> Each quarter brings $\frac{4\%}{4}=1\%$, and 3 years have 12 quarters.
Q medium num: A car is bought for 32,000 dollars and loses 25% of its value each year. What is its value, in dollars, after 3 years?
+ 13500
? 32000*Rational(3,4)**3
> $32000\cdot0.75^3=32000\cdot\frac{27}{64}=13500$.
Q hard num: The number of cells in a sample is multiplied by 27 every 6 hours and grows exponentially. By what number is it multiplied every 2 hours?
+ 3
? cbrt(27)
> 6 hours are three steps of 2 hours, and $3^3=27$.
=== 10.8 Probability and relative frequency
minutes: 45
obj: Find conditional probabilities from tables and percents
obj: Combine two events, with and without replacement
obj: Find unknown numbers from a given probability
## Who is in the bottom of the fraction?

"Of those who walk", "given that", "a flagged item is chosen": these words shrink the group. The bottom of your fraction is that smaller group and not everybody.

**Before you start:** score at least 80% in lesson 6.8.

:::definition Quick review
- Probability = favorable ÷ possible. "Not A" is $1-P(A)$.
- "A or B": $P(A)+P(B)-P(\text{both})$.
- Given B: $\dfrac{P(\text{A and B})}{P(B)}$.
- **New: independent events.** $P(\text{both})=P(A)\cdot P(B)$.
- **New: without replacement.** After the first draw, both the top and the bottom are smaller by one.
- **New: at least one** is $1-P(\text{none})$.
:::

:::key Imagine 1,000
With several percents, imagine 1,000 people and write numbers instead of percents in a table. Then you can read off every probability.
:::

## Worked examples

:::example Flagged
5% of the letters are spam. A filter stops 80% of the spam and 2% of the other letters. Of 1,000 letters, 40 spam and 19 good ones are stopped. A stopped letter is spam with the probability $\frac{40}{59}$.
:::

:::example Without replacement
A bag has 4 red and 6 blue balls. Two are drawn. Both are blue with the probability $\frac{6}{10}\cdot\frac59=\frac13$.
:::

:::example At least one
A player scores with the probability 0.7. In two independent tries she scores at least once with $1-0.3^2=0.91$.
:::

## Guided practice

1. $P(A)=0.6$, $P(B)=0.3$ and $P(\text{both})=0.2$. Find $P(A\text{ or }B)$ and $P(A\text{ given }B)$.
2. A box has $n$ balls and 6 are red. After 4 red ones are added, the probability of red is $\frac12$. Find $n$.

:::answer Check your work
1: $0.7$ and $\frac{0.2}{0.3}=\frac23$. 2: $\frac{10}{n+4}=\frac12$, so $n=16$.
:::

## Independent practice

1. 70% of the students of a school are juniors, and 20% of the juniors and 50% of the others drive. What is the probability that a driver is a junior?
2. Two dice are thrown. What is the probability that the sum is 4?

:::answer Check your work
1: of 100 students 14 and 15 drive, so $\frac{14}{29}$. 2: 1+3, 2+2, 3+1: $\frac{3}{36}=\frac1{12}$.
:::

## SAT strategy

In a table, circle the row or column that belongs to the word after "of" or "given". Its total is the bottom. The cell inside this row or column is the top.

:::tip Calculator technique
Type the fraction and press the fraction button to see it reduced. For typed answers you can enter a fraction or a decimal, for example `6/19`.
:::

:::warning Common mistakes
- Counting people who belong to both groups twice.
- Using the total of the whole table for a "given" question.
- Turning the condition around: "walker in grade 9" is not "grade 9 among the walkers".
:::

:::challenge Take it further
Three people each choose one of 5 days at random. What is the probability that all three days are different?
:::
:::answer Solution
$1\cdot\frac45\cdot\frac35=\frac{12}{25}$.
:::

## Summary

- The condition makes the bottom smaller.
- Percents: imagine 1,000.
- At least one: 1 minus none.

## Practice assignment

(a) A bag has 3 white and 5 black balls. Two are drawn: find the probability of one of each color. (b) 1% of the parts are broken. A test finds 95% of them and flags 3% of the good ones: how likely is a flagged part broken? (c) $P(A)=0.5$ and $P(B)=0.4$ for independent events: find $P(A\text{ or }B)$. (d) Make a two-way table in which the events "girl" and "plays chess" are independent.
--- quiz
Q easy: A fair die with the numbers 1 to 6 is thrown once. What is the probability of a number greater than 4?
+ $\frac{1}{3}$
- $\frac{1}{2}$
- $\frac{2}{3}$
- $\frac{1}{6}$
? Rational(len([k for k in range(1,7) if k>4]),6)
> Only 5 and 6 are greater than 4: $\frac26=\frac13$.
Q medium: The table shows how 120 students come to school.

| | Bus | Walk | Car | Total |
|---|---|---|---|---|
| Grade 9 | 30 | 12 | 18 | 60 |
| Grade 10 | 24 | 26 | 10 | 60 |
| Total | 54 | 38 | 28 | 120 |

A student who walks is chosen at random. What is the probability that the student is in grade 9?
+ $\frac{6}{19}$
- $\frac{1}{5}$
- $\frac{1}{10}$
- $\frac{13}{19}$
? Rational(12,38)
> Only the 38 walkers count, and 12 of them are in grade 9.
Q medium: The table shows how 120 students come to school.

| | Bus | Walk | Car | Total |
|---|---|---|---|---|
| Grade 9 | 30 | 12 | 18 | 60 |
| Grade 10 | 24 | 26 | 10 | 60 |
| Total | 54 | 38 | 28 | 120 |

One of the 120 students is chosen at random. What is the probability that the student is in grade 10 **or** takes the bus?
+ $\frac{3}{4}$
- $\frac{19}{20}$
- $\frac{1}{5}$
- $\frac{9}{20}$
? Rational(60+54-24,120)
> $60+54-24=90$. The 24 students who fit both must be counted only once.
Q medium: A bag contains 5 red and 3 blue marbles. Two marbles are taken out one after the other, without putting the first one back. What is the probability that both are red?
+ $\frac{5}{14}$
- $\frac{25}{64}$
- $\frac{5}{16}$
- $\frac{2}{7}$
? Rational(5,8)*Rational(4,7)
> $\frac58\cdot\frac47=\frac{20}{56}$.
Q hard: 2% of the parts from a factory are broken. A test flags 90% of the broken parts and 5% of the good parts. A flagged part is chosen at random. What is the probability that it is really broken?
+ $\frac{18}{67}$
- $\frac{9}{10}$
- $\frac{18}{49}$
- $\frac{9}{500}$
? Rational(18,18+49)
> Of 1,000 parts, 20 are broken and 18 of them are flagged. Of the 980 good ones, 49 are flagged.
Q hard: 60% of the members of a club are women. 30% of the women and 45% of the men play tennis. A member who plays tennis is chosen at random. What is the probability that this member is a man?
+ $\frac{1}{2}$
- $\frac{9}{20}$
- $\frac{2}{5}$
- $\frac{3}{5}$
? Rational(18,18+18)
> Of 100 members, 18 women and 18 men play tennis.
Q hard: The probability of rain is 0.3 for Saturday and 0.4 for Sunday, and the two events are independent. What is the probability that it rains on at least one of the two days?
+ 0.58
- 0.7
- 0.12
- 0.42
? 1-Rational(7,10)*Rational(6,10)
> No rain at all has the probability $0.7\cdot0.6=0.42$.
Q hard: In a box, the probability of drawing a red pen is $\frac25$. After 4 more red pens are put in, it is $\frac12$. How many pens were in the box at first?
+ 20
- 8
- 16
- 24
? 5*solve(2*(2*x+4)-(5*x+4),x)[0]
> $\frac{2k+4}{5k+4}=\frac12$ gives $4k+8=5k+4$, so $k=4$ and $5k=20$.
Q hard: In a survey, 24 of 40 men own a bicycle. 60 women were also asked. The probability of owning a bicycle is the same for the men and the women of the survey. How many of the 60 women own a bicycle?
+ 36
- 24
- 44
- 40
? 60*Rational(24,40)
> The probability for the men is $\frac{24}{40}=0.6$, and $0.6\cdot60=36$.
Q hard: For two events, $P(A)=0.5$, $P(B)=0.45$ and $P(A\text{ or }B)=0.8$. What is the probability of $A$, given that $B$ happens?
+ $\frac{1}{3}$
- 0.15
- $\frac{3}{10}$
- 0.5
? (Rational(50,100)+Rational(45,100)-Rational(80,100))/Rational(45,100)
> Both happen with the probability $0.5+0.45-0.8=0.15$. Then $\frac{0.15}{0.45}=\frac13$.
Q medium num: A wheel was spun 200 times. The relative frequency of red was 0.235. How many times did the wheel stop on red?
+ 47
? 200*Rational(235,1000)
> $0.235\cdot200=47$.
Q hard num: Of the 90 students of a grade, $\frac23$ do a sport. $\frac14$ of the students who do a sport play an instrument, and $\frac35$ of the others do. How many of the 90 students play an instrument?
+ 33
? 60*Rational(1,4)+30*Rational(3,5)
> 60 students do a sport, and 15 of them play. Of the other 30, 18 play.
=== 10.9 Data inferences
minutes: 40
obj: Turn an estimate and a margin of error into numbers of people
obj: Compare two estimates with overlapping ranges
obj: Decide to which population a result applies
## From the sample to everybody

Hard questions combine three things: an estimate, a margin of error and the right population. Work in this order: percent range first, then multiply by the size of the population, and last, read the conclusion word by word.

**Before you start:** score at least 80% in lesson 6.9.

:::definition Quick review
- Plausible range = estimate ± margin of error.
- The range is about the **mean or proportion of the population**, and not about single people.
- Larger random sample: smaller margin. More varied data: larger margin.
- A sample speaks only for the group from which it was drawn.
- **New: overlap.** If two ranges overlap, the data do not show which value is greater.
- **New: mark and count.** If 12 of 150 caught fish are marked, then about $\frac{12}{150}$ of all fish are marked.
:::

:::key Is a claim plausible?
Calculate the range. A claimed value inside is plausible. A value outside is not plausible. "Plausible" never means "proved".
:::

## Worked examples

:::example Number of people
In a random sample of 500 of the 40,000 residents, 210 want a bridge, with a margin of 4 percentage points. The range is $42\%\pm4\%$: from 15,200 to 18,400 people.
:::

:::example Overlap
School A: $6.5\pm0.3$ hours. School B: $7\pm0.3$. The ranges 6.2 to 6.8 and 6.7 to 7.3 overlap, so a real difference is not shown.
:::

:::example Mark and count
60 birds are marked. Later 9 of 90 birds are marked. $\frac{60}{N}\approx\frac{9}{90}$, so there are about 600 birds.
:::

## Guided practice

1. An estimate lies between 23% and 31%. What are the estimate and the margin?
2. A company says that its bags weigh 500 grams on average. A random sample gives $496\pm3$. Is the claim plausible?

:::answer Check your work
1: 27% and 4 percentage points. 2: no. The range ends at 499.
:::

## Independent practice

1. Three random samples from one town give 15 of 50, 28 of 100 and 62 of 200 for "yes". What is the best estimate?
2. A random sample of the users of a library is asked about reading. To whom does the result apply?

:::answer Check your work
1: together $\frac{105}{350}=30\%$. 2: to all users of this library, and not to the whole town.
:::

## SAT strategy

Wrong choices use strong words: "exactly", "every", "proves", "all people". Correct ones are careful: "about", "plausible", "the mean of all ...". Read for these words first.

:::tip Calculator technique
Type both ends of the range at once as a list: `40000*[0.38,0.46]`. Compare the two numbers with the choices.
:::

:::warning Common mistakes
- Saying that 95% of the people lie in the range.
- Applying the margin in percent to the number of people in the sample.
- Believing that a larger population needs a larger margin.
:::

:::challenge Take it further
A poll gives 48% with a margin of 3 points. A second poll, four times as large, gives 49% with a margin of 1.5 points. Is a majority plausible?
:::
:::answer Solution
The ranges are 45% to 51% and 47.5% to 50.5%. Both contain values over 50%, so a majority is plausible but not shown.
:::

## Summary

- Range first, then the population.
- Overlapping ranges: no clear winner.
- Only the group that was sampled.

## Practice assignment

(a) 18% of a random sample of a city of 250,000 are left-handed, with a margin of 2 points: give the range in people. (b) Explain why asking 1,000 people on one street is worse than 200 at random. (c) 40 deer are marked. Later 6 of 75 are marked: estimate the number of deer. (d) Write a wrong and a right sentence about $72\pm5$ seconds.
--- quiz
Q easy: In a random sample of the 5,000 workers of a company, 24% come by bicycle. What is the best estimate for the number of workers who come by bicycle?
+ 1,200
- 24
- 3,800
- 2,400
? 5000*Rational(24,100)
> $0.24\cdot5000=1200$.
Q medium: From a random sample, the mean waiting time of all patients of a hospital is estimated to lie between 41 and 47 minutes. What are the estimate and the margin of error, in minutes?
+ 44 and 3
- 44 and 6
- 41 and 6
- 47 and 3
? (Rational(41+47,2),Rational(47-41,2))==(44,3)
> The estimate is the middle, and the margin is half of the width.
Q medium: A study is repeated in the same way, but with a random sample that is four times as large. What is most likely to happen to the margin of error?
+ It becomes smaller.
- It becomes larger.
- It stays the same.
- It becomes four times as large.
> More data from a random sample make the estimate more exact.
Q medium: A factory says that its jars hold 500 grams on average. A random sample of 50 jars has a mean of 498 grams with a margin of error of 1.5 grams. Which conclusion is best supported?
+ A mean of 500 grams for all jars is not plausible.
- Every jar holds less than 500 grams.
- The mean of all jars is exactly 498 grams.
- A mean of 500 grams for all jars is plausible.
? 498+Rational(3,2)<500
> The plausible range goes from 496.5 to 499.5 grams, and 500 lies outside. It says nothing about every single jar.
Q hard: In a random sample of 400 residents of a town, 120 use the library. The margin of error is 4.5 percentage points, and the town has 60,000 residents. Which is the plausible range for the number of residents who use the library?
+ 15,300 to 20,700
- 17,955 to 18,045
- 13,500 to 22,500
- 18,000 to 20,700
? (60000*Rational(255,1000),60000*Rational(345,1000))==(15300,20700)
> The estimate is 30%, so the range is 25.5% to 34.5% of 60,000.
Q hard: Two random samples estimate the mean score of two schools. School P: 52 points with a margin of 4. School Q: 57 points with a margin of 3. Which conclusion is best supported?
+ The data do not show which school has the higher mean.
- School Q has the higher mean.
- Both schools have the same mean.
- Every student of school Q has more points than every student of school P.
? 52+4>=57-3
> The ranges 48 to 56 and 54 to 60 overlap, so both orders are plausible.
Q hard: A sports center chooses 80 people at random from all its members **who use the pool**. 70% of them want longer opening hours. To which group can the result be applied?
+ All members of the sports center who use the pool
- All members of the sports center
- Only the 80 people who were asked
- All people who swim
> The sample was drawn only from the pool users, so it says nothing about the other members.
Q hard: A biologist marks 80 fish in a lake. Later she catches 150 fish at random, and 12 of them are marked. What is the best estimate for the number of fish in the lake?
+ 1,000
- 960
- 1,800
- 230
? Rational(80*150,12)
> About $\frac{12}{150}=8\%$ of all fish are marked, and $\frac{80}{0.08}=1000$.
Q hard: A random sample of the trees of a forest has a mean height of 14 meters with a margin of error of 0.8 meters. Which statement is correct?
+ It is plausible that the mean height of all trees of the forest is between 13.2 and 14.8 meters.
- Most trees of the forest are between 13.2 and 14.8 meters high.
- All trees of the sample are between 13.2 and 14.8 meters high.
- The mean height of the sample is between 13.2 and 14.8 meters, but it is not known.
> The margin of error belongs to the mean of the whole forest. It does not describe single trees.
Q hard: From a random sample, 37% of the 2,400 students of a college have a job. The margin of error is 5 percentage points. Which is the greatest plausible number of students with a job?
+ 1,008
- 893
- 888
- 1,200
? 2400*Rational(42,100)
> The upper end is 42%, and $0.42\cdot2400=1008$.
Q medium num: In a random sample of 75 books of a library, 18 are damaged. The library has 3,500 books. What is the best estimate for the number of damaged books?
+ 840
? 3500*Rational(18,75)
> $\frac{18}{75}=0.24$, and $0.24\cdot3500=840$.
Q hard num: Three random samples are taken from the 4,500 households of a town. 22 of 80, 30 of 120 and 28 of 200 households have a dog. With all three samples together, what is the best estimate for the number of households with a dog?
+ 900
? 4500*Rational(22+30+28,80+120+200)
> Together 80 of 400 households have a dog, which is 20%. $0.2\cdot4500=900$.
=== 10.10 Evaluating statistical claims
minutes: 40
obj: Decide whether a study allows a general or a causal conclusion
obj: Find hidden reasons and weak points in a claim
obj: Check claims about rates, risks and graphs with numbers
## Two questions for every study

1. Were the people **selected** at random? Then the result can be applied to the whole population.
2. Were they **assigned** to groups at random? Then the study can show a cause.

Hard questions mix the two. Answer them one after the other.

**Before you start:** score at least 80% in lesson 6.10.

:::definition Quick review
- Random selection → general. Random assignment → cause.
- Observational study: only an association.
- Hidden third reason: something that influences both.
- **New: people who leave.** If many people quit a study, those who stay may be special.
- **New: numbers without a base.** "More accidents" says nothing if you do not know how many drivers there are.
- **New: relative and absolute.** "The risk doubles" can mean from 2 to 4 in 10,000.
:::

:::key Table of conclusions
Selected and assigned at random: cause, for the population. Only assigned: cause, for people like those in the study. Only selected: association, for the population. Neither: association in this group only.
:::

## Worked examples

:::example Volunteers
100 volunteers are randomly assigned to two kinds of shoes. Group 1 has less pain. The shoes are the reason, but only for people like these volunteers.
:::

:::example No base
"Most accidents happen near home, so driving near home is dangerous." People also drive most of the time near home. The rate per mile is missing.
:::

:::example Graph
Two bars show 980 and 1,000 on an axis that starts at 960. The second looks twice as high, but the increase is only $\frac{20}{980}\approx2\%$.
:::

## Guided practice

1. A random sample of adults shows that people with dogs walk more. May we say that getting a dog makes people walk more?
2. A risk rises from 1 to 1.5 in 1,000. Give the change in percent and for 20,000 people.

:::answer Check your work
1: no. Nobody was assigned to have a dog. Active people may choose dogs. 2: 50%, and 10 more cases.
:::

## Independent practice

1. 300 people start a language course by app. The 90 who finish it are happy. Is the app good for everybody?
2. What must a study do so that it can show a cause for all students of a school?

:::answer Check your work
1: unknown. The 210 who stopped were not asked. 2: choose students at random from the school and assign them at random to the groups.
:::

## SAT strategy

Cross out every choice with "causes" if there was no random assignment. Cross out every choice that speaks about "all" if there was no random selection. Usually one choice is left.

:::tip Calculator technique
Check percent claims with two quick divisions: difference ÷ old value, and cases ÷ size of the group. Compare rates, not totals.
:::

:::warning Common mistakes
- Mixing up selection and assignment.
- Believing that a large number of volunteers makes up for a missing random selection.
- Reading bars without looking at the axis.
:::

:::challenge Take it further
Hospital A heals 90% of its patients, and hospital B 80%. Why can B still be the better one?
:::
:::answer Solution
B may treat much harder cases. Compare patients with the same illness in both hospitals.
:::

## Summary

- Selection: for whom? Assignment: is it a cause?
- Ask who is missing and what the base is.
- Look at the axis and at absolute numbers.

## Practice assignment

(a) Plan a study that can show whether breakfast improves test scores in your school. (b) Find a third reason for: towns with more doctors have more sick people. (c) "Our sales grew by 200%": which numbers do you want to see? (d) Rewrite a loaded question in a neutral way.
--- quiz
Q easy: A company has 500 workers. Which method gives a random sample of them?
+ The names of all 500 workers are put in a box, and 50 are drawn.
- The first 50 workers who arrive in the morning are asked.
- 50 workers of the sales office are asked.
- All workers get an email, and the first 50 answers are used.
> Only in the first method does every worker have the same chance to be chosen.
Q medium: In a primary school, children with larger shoes read better. Which is the best explanation?
+ Older children have larger feet and also read better.
- Larger feet help children to read.
- Reading makes the feet grow.
- The measurements must be wrong.
> The age influences both. This is an association without a cause.
Q medium: In a test of a new pill, one group gets the pill, and the other gets a pill of the same look without any medicine. Why?
+ The effect of the medicine can be separated from the effect of believing that one is treated.
- The second group gets better faster in this way.
- The sample becomes random in this way.
- Fewer people are needed in this way.
> Both groups expect to be helped, so a difference must come from the medicine itself.
Q medium: A survey asks: "Do you agree that the city should stop the wasteful stadium project?" What is the main weakness?
+ The wording pushes people toward one answer.
- The question can be answered with yes or no.
- Too few people have heard of the project.
- The question is about only one project.
> The word "wasteful" already contains an opinion.
Q hard: 200 volunteers from a website are randomly assigned to use a sleep app or no app. After a month, the app group sleeps clearly longer. Which conclusion is best supported?
+ The app causes longer sleep for people like these volunteers, but not necessarily for all adults.
- The app causes longer sleep for all adults.
- The app and longer sleep are only associated, and no cause can be shown.
- No conclusion is possible, because the groups were assigned at random.
> Random assignment allows a cause. Without random selection it cannot be applied to all adults.
Q hard: 2,000 adults are randomly selected in a country and asked about coffee and heart disease. Coffee drinkers have less heart disease. Which conclusion is best supported?
+ In this country, drinking coffee and heart disease are negatively associated.
- Coffee protects the adults of this country from heart disease.
- The result is true only for the 2,000 adults.
- Adults with heart disease should drink more coffee.
> Random selection allows a statement about the country. Nobody was assigned to drink coffee, so no cause is shown.
Q hard: "Last year, 60 accidents involved drivers aged 30 to 40, and only 20 involved drivers under 20. So younger drivers are safer." What is the main problem with this claim?
+ It does not consider how many drivers there are in each group.
- It uses data from only one year.
- 60 is three times 20.
- Accidents cannot be counted exactly.
> The rate per driver is needed. There may be many more drivers aged 30 to 40.
Q hard: 200 people start a diet, and 120 of them quit. The other 80 lost 5 kilograms on average. The maker says: "People who start our diet lose 5 kilograms on average." Why is this claim doubtful?
+ People for whom the diet did not work may be the ones who quit.
- 80 people are never enough for a mean.
- 5 kilograms is not a whole percent of the body mass.
- The mean should be replaced by the range.
> The mean describes only those who stayed. The 120 others may have lost nothing.
Q hard: A bar graph shows sales of 96 and 99 units in two years. Its vertical axis starts at 95, so the second bar looks four times as high. Which statement is correct?
+ The sales grew by about 3%.
- The sales were four times as high.
- The sales grew by about 300%.
- The sales grew by about 4%.
? abs(Rational(3,96)-Rational(3,100))<Rational(2,1000)
> $\frac{99-96}{96}\approx3.1\%$. The short axis makes the difference look large.
Q hard: A researcher randomly assigns 60 volunteers of a college to two study methods. She wants a result that applies to **all** 5,000 students of the college. Which change is needed?
+ She must select the participants at random from all 5,000 students.
- She must let the students choose their method.
- She must ask 60 more volunteers.
- She must use only one study method.
> Assignment at random shows the cause. Selection at random makes the result general.
Q medium num: A headline says that a food doubles the risk of an illness. In fact, the risk rises from 2 to 4 cases in 10,000 people. How many additional cases is this for 50,000 people?
+ 10
? 50000*Rational(4-2,10000)
> There are 2 more cases per 10,000 people, and $5\cdot2=10$.
Q hard num: In the control group of a study, 80 of 200 people caught a cold. In the treatment group of 150 people, the **rate** of colds was 30% lower than in the control group. How many people in the treatment group caught a cold?
+ 42
? 150*Rational(80,200)*Rational(7,10)
> The control rate is 40%. 30% lower is $0.7\cdot40\%=28\%$, and $0.28\cdot150=42$.
