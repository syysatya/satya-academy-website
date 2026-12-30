=== 6.6 Scatterplots
minutes: 40
obj: Find and use the equation of a line of best fit from a graph
obj: Work with residuals and with predictions inside and outside the data
obj: Choose between a linear and an exponential model
## From points to a model

You can read a line of best fit. Now you also find its equation, judge how good a prediction is and decide whether a line is the right model at all.

**Before you start:** score at least 80% in lesson 2.6.

:::definition Quick review
- Point = actual, line = predicted. Residual = actual − predicted.
- Slope: predicted change in $y$ for each step in $x$, with units.
- **New: extrapolation.** A prediction outside the range of the data is less reliable.
- **New: which model?** Points along a line: linear. Points that fall or rise by a constant **percent** and flatten out: exponential.
:::

:::key Use the line, not the points
To find the equation, take two points **on the line** where it crosses grid corners. Data points are usually not on the line.
:::

![A scatterplot of car prices against age with the line y = 22 minus 2x](/course-img/digital-sat-math/6-6-scatter.svg)

## Worked examples

:::example Find the equation
The line passes through $(0,22)$ and $(5,12)$. The slope is $\frac{12-22}{5}=-2$, so $y=22-2x$. In words: the model predicts that a car loses 2,000 dollars of value per year ($y$ is in thousands of dollars).
:::

:::example Residual
The car that is 5 years old costs 11 thousand dollars. The line predicts 12. The residual is $11-12=-1$: the car is 1,000 dollars cheaper than predicted.
:::

:::example Too far out
For $x=15$ the line gives $22-30=-8$. A negative price makes no sense. The model works only for ages like those in the data, about 1 to 8 years.
:::

## Guided practice

Use the graph.

1. What price does the line predict for a car that is 4 years old?
2. For which age is the predicted price 8 thousand dollars?

:::answer Check your work
1: $22-8=14$ thousand dollars. 2: $22-2x=8$, so 7 years.
:::

## Independent practice

1. A line of best fit passes through $(10,35)$ and $(30,95)$. Find its equation.
2. The values 80, 61, 44, 33, 25 are measured at $x=0,1,2,3,4$. Is a linear or an exponential model better?

:::answer Check your work
1: the slope is 3, so $y=3x+5$. 2: the differences are $-19,-17,-11,-8$, but each value is about 75% of the one before. Exponential.
:::

## SAT strategy

"What is the best interpretation of the slope?" The right answer has the words **predicts**, **on average** or **about**, and the units of both axes. Drop choices that say "always" or "exactly", or that turn $x$ and $y$ around.

:::tip Calculator technique
Enter the points in a table. Try `y1 ~ mx1+b` and `y1 ~ a*b^(x1)`. The better model has points closer to the curve and an $R^2$ closer to 1.
:::

:::warning Common mistakes
- Finding the slope from two data points instead of two points on the line.
- Forgetting the scale: thousands of dollars, not dollars.
- Calling a residual positive when the point lies below the line.
:::

:::challenge Take it further
The line of best fit is $y=1.5x+b$. The point $(8,20)$ has a residual of 3. Find $b$.
:::
:::answer Solution
The line predicts $20-3=17$ at $x=8$. So $17=12+b$ and $b=5$.
:::

## Summary

- Two points on the line give the equation.
- Residual = actual − predicted.
- Do not trust predictions far outside the data.

## Practice assignment

(a) From the graph above, list the residuals of all eight points. (b) Find the equation of the line through $(4,50)$ and $(14,20)$ and explain its slope for "price against weeks". (c) Find data in the news with two amounts and draw a scatterplot of at least 8 points. (d) Write a sentence about your data that uses "predicts".
--- quiz
Q easy: The line of best fit $y=0.6x+14$ gives the predicted number of visitors $y$, in hundreds, for a temperature of $x$ degrees. What does it predict for 20 degrees?
+ 2,600 visitors
- 26 visitors
- 1,200 visitors
- 3,400 visitors
? (Rational(6,10)*20+14)*100==2600
> $0.6\cdot 20+14=26$, in hundreds: 2,600.
Q easy: A data point is $(12,50)$. The line of best fit predicts 54 for $x=12$. What is the residual?
+ $-4$
- 4
- 104
- $-54$
? 50-54
> Actual minus predicted: $50-54=-4$. The point lies below the line.
Q medium: The scatterplot shows the price $y$, in thousands of dollars, of 8 used cars against their age $x$, in years, with a line of best fit.

![A scatterplot of car prices against age with the line y = 22 minus 2x](/course-img/digital-sat-math/6-6-scatter.svg)

Which is the best interpretation of the slope of the line?
+ The predicted price falls by 2,000 dollars for each additional year of age.
- The predicted price falls by 2 dollars for each additional year of age.
- Each car is exactly 2,000 dollars cheaper than the year before.
- A new car has a predicted price of 2,000 dollars.
? Rational(12-22,5)==-2
> The line falls from 22 to 12 in 5 years: $-2$ thousand dollars per year.
Q medium: The scatterplot shows the price $y$, in thousands of dollars, of 8 used cars against their age $x$, in years, with a line of best fit.

![A scatterplot of car prices against age with the line y = 22 minus 2x](/course-img/digital-sat-math/6-6-scatter.svg)

For how many of the 8 cars is the actual price less than the predicted price?
+ 3
- 2
- 4
- 5
? sum(1 for a,b in [(1,21),(2,17),(3,16),(4,15),(5,11),(6,11),(7,7),(8,6)] if b<22-2*a)
> Count the points below the line: those at 2, 5 and 7 years. The points at 3 and 8 years lie on it.
Q medium: A line of best fit passes through $(4,31)$ and $(12,15)$. What does it predict for $x=9$?
+ 21
- 23
- 19
- 13
? 31-2*5
> The slope is $\frac{15-31}{8}=-2$. From 4 to 9 is 5 steps: $31-10=21$.
Q medium: The table shows the number of bacteria, in thousands, at the end of each hour.

| Hour | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Bacteria | 5 | 10.1 | 19.8 | 40.3 |

Which model fits the data best?
+ Exponential growth by about 100% per hour
- Exponential growth by about 50% per hour
- Linear growth by about 5 thousand per hour
- Linear growth by about 12 thousand per hour
? all(abs(r-2)<0.1 for r in (10.1/5,19.8/10.1,40.3/19.8))
> Each value is about twice the one before. Doubling is an increase of 100%.
Q medium: The data for a line of best fit were taken from children aged 6 to 14. For which age is a prediction the least reliable?
+ 25
- 7
- 10
- 13
? 25>14
> 25 is far outside the range of the data. The pattern may not go on.
Q hard: The line of best fit is $y=4.5x+b$. The point $(6,40)$ has a residual of $-2$. What is the value of $b$?
+ 15
- 11
- 13
- 42
? 42-Rational(9,2)*6
> The line predicts $40+2=42$ at $x=6$. So $42=27+b$ and $b=15$.
Q hard: For a group of trees, the line of best fit is $h=0.8d+3$, where $h$ is the height in meters and $d$ the trunk diameter in centimeters. Tree A has a diameter 15 centimeters greater than tree B. Which statement does the model support?
+ Tree A is predicted to be about 12 meters taller than tree B.
- Tree A is exactly 12 meters taller than tree B.
- Tree A is predicted to be about 15 meters taller than tree B.
- Tree A is predicted to be about 15 meters tall.
? Rational(8,10)*15==12
> The difference uses only the slope: $0.8\cdot 15=12$. It is a prediction, not an exact value.
Q hard: A line of best fit for $y$ against $x$ has a positive slope. All $y$-values were measured in feet and are now written in inches. What happens to the slope and the $y$-intercept of the line?
+ Both are multiplied by 12.
- Only the slope is multiplied by 12.
- Only the $y$-intercept is multiplied by 12.
- Both stay the same.
? expand(12*(2*x+3))==24*x+36
> Every $y$ is multiplied by 12: $12(mx+b)=12mx+12b$.
Q medium num: A line of best fit is $y=-3.5x+92$. For which value of $x$ does it predict $y=50$?
+ 12
? Rational(92-50)/Rational(7,2)
> $-3.5x+92=50$ gives $3.5x=42$, so $x=12$.
Q hard num: The residuals of the points $(2,k)$ and $(5,17)$ for the line $y=3x+4$ are equal. What is the value of $k$?
+ 8
? 10+(17-19)
> At $x=5$ the line predicts 19, so the residual is $-2$. At $x=2$ it predicts 10, so $k=10-2=8$.
=== 6.7 Linear and exponential growth
minutes: 45
obj: Write exponential models with time periods other than 1
obj: Change the time unit of a model
obj: Find when a model reaches a value, by table or by graph
## Every few years

"Doubles every 5 years", "falls by 12% every quarter": the period is no longer one unit. The exponent must count **periods**, not years.

**Before you start:** score at least 80% in lesson 2.7.

:::definition Quick review
- Linear: $a+bt$, the same number added. Exponential: $a\cdot b^t$, the same factor.
- **New: factor $b$ every $n$ units:** $f(t)=a\cdot b^{t/n}$.
- **New: change of unit.** For $t$ in years and $m$ in months, $t=\frac{m}{12}$.
- Percent per period: $b=1.06$ means $+6\%$; $b=0.88$ means $-12\%$.
:::

:::key Check with one period
Put $t=n$ into your model. The exponent must be exactly 1, and the value must be $a\cdot b$.
:::

![The graph of an exponential decay through (0, 64), (1, 32) and (2, 16)](/course-img/digital-sat-math/6-7-decay.svg)

## Worked examples

:::example From the graph
The curve passes through $(0,64)$ and $(1,32)$, so $a=64$ and $b=\frac12$: $y=64\left(\frac12\right)^x$. At $x=5$ the value is $64\cdot\frac{1}{32}=2$.
:::

:::example A period of 6 hours
A culture of 200 cells grows by 50% every 6 hours. After $t$ hours: $N(t)=200(1.5)^{t/6}$.

Check: $N(6)=200\cdot 1.5=300$. ✓ After one day: $200\cdot 1.5^4=1012.5$, about 1,013 cells.
:::

:::example Change the unit
$V(t)=9000(0.84)^t$ with $t$ in years. For $m$ months: $V=9000(0.84)^{m/12}$. The yearly loss is still 16%.
:::

## Guided practice

1. An amount triples every 4 days. Write the model for a start of 30.
2. In $P(t)=500\cdot 2^{t/7}$ with $t$ in years, what happens every 7 years?

:::answer Check your work
1: $30\cdot 3^{t/4}$. 2: the amount doubles.
:::

## Independent practice

1. Plan A adds 80 dollars per year to 1,000 dollars. Plan B adds 7% per year. Which is ahead after 1 year? After 5 years?
2. A lake loses 5% of its fish every 2 years. What percent is left after 6 years?

:::answer Check your work
1: A has 1,080 and B 1,070 after 1 year. After 5 years A has 1,400 and B $1000\cdot 1.07^5\approx 1403$: B is just ahead. 2: $0.95^3\approx 0.857$, so about 85.7%.
:::

## SAT strategy

If the four choices differ only in the exponent, test one period. For "doubles every 7 years", put $t=7$ into each choice. Only $2^{t/7}$ gives exactly 2. No theory needed.

:::tip Calculator technique
To find when a model reaches a value, graph the model and a horizontal line, such as `y=1000*1.07^x` and `y=2000`, and click the crossing point. Set the window first: $x$ from 0 to 20 and $y$ from 0 to 3000.
:::

:::warning Common mistakes
- Writing $b^{nt}$ instead of $b^{t/n}$.
- Dividing the percent by the number of months: 12% per year is not exactly 1% per month.
- Comparing linear and exponential growth only after one period.
:::

:::challenge Take it further
A car loses value exponentially. It was worth 20,000 dollars when new and 12,800 after 2 years. What will it be worth after 3 years?
:::
:::answer Solution
$b^2=\frac{12800}{20000}=0.64$, so $b=0.8$. After 3 years: $12800\cdot 0.8=10{,}240$ dollars.
:::

## Summary

- The exponent counts periods: $t/n$.
- Check the model with one period.
- Exponential growth wins in the long run, but not always at the start.

## Practice assignment

(a) A 40-gram sample halves every 15 minutes: write the model for $t$ minutes and for $h$ hours. (b) Find the value after 45 minutes. (c) Which grows faster at first: 300 + 60 per year, or 300 with 15% per year? When does it change? (d) Find an exponential $f$ with $f(0)=5$ and $f(2)=45$.
--- quiz
Q easy: The function $f(t)=750(0.92)^t$ gives the amount of a chemical, in grams, after $t$ hours. By what percent does the amount fall each hour?
+ 8%
- 92%
- 0.92%
- 9.2%
? (1-Rational(92,100))*100==8
> $0.92=1-0.08$, so 8% is lost each hour.
Q easy: The number of members of a site doubles each year. There are 300 members now. How many will there be in 4 years?
+ 4,800
- 2,400
- 1,200
- 8,100
? 300*2**4
> $300\cdot 2^4=300\cdot 16=4800$.
Q medium: A forest of 6,000 trees grows by 10% every 5 years. Which function gives the number of trees after $t$ years?
+ $T(t)=6000(1.10)^{\frac{t}{5}}$
- $T(t)=6000(1.10)^{5t}$
- $T(t)=6000(1.50)^{t}$
- $T(t)=6000(0.10)^{\frac{t}{5}}$
? 6000*Rational(11,10)**Rational(5,5)==6600
> The exponent counts periods of 5 years. Check: $t=5$ gives $6000\cdot 1.1$.
Q medium: The graph of an exponential function is shown.

![The graph of an exponential decay through (0, 64), (1, 32) and (2, 16)](/course-img/digital-sat-math/6-7-decay.svg)

What is the value of the function at $x=6$?
+ 1
- 2
- 0
- 4
? 64*Rational(1,2)**6
> The value halves with each step: $64\cdot\left(\frac12\right)^6=\frac{64}{64}=1$.
Q medium: The table shows values of two functions.

| $x$ | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| $f(x)$ | 4 | 10 | 16 | 22 |
| $g(x)$ | 4 | 6 | 9 | 13.5 |

Which statement is true?
+ $f$ is linear, and $g$ is exponential.
- $f$ is exponential, and $g$ is linear.
- Both are linear.
- Both are exponential.
? 10-4==16-10 and Rational(6,4)==Rational(9,6)==Rational(27,18)
> $f$ adds 6 each time. $g$ is multiplied by 1.5 each time.
Q medium: The function $N(t)=120\cdot 3^{\frac{t}{8}}$ gives the number of cells after $t$ hours. What is the best interpretation of 8?
+ The number of cells triples every 8 hours.
- The number of cells is multiplied by 8 every 3 hours.
- There are 8 cells at the start.
- The number of cells triples 8 times each hour.
? 120*3**Rational(8,8)==360
> For $t=8$ the exponent is 1, so the number has tripled once.
Q medium: Account A starts with 500 dollars and gains 40 dollars per year. Account B starts with 500 dollars and gains 6% per year. How much more is in A than in B after 2 years, in dollars?
+ 18.20
- 20.00
- 10.00
- 58.20
? 580-500*Rational(106,100)**2
> A has 580. B has $500\cdot 1.06^2=561.80$. The difference is 18.20.
Q hard: The value of a painting grows exponentially. It was 5,000 dollars in 2015 and 7,200 dollars in 2017. What was its value in 2016, in dollars?
+ 6,000
- 6,100
- 6,200
- 5,860
? 5000*sqrt(Rational(7200,5000))
> $b^2=\frac{7200}{5000}=1.44$, so $b=1.2$, and $5000\cdot 1.2=6000$. The value 6,100 would be linear.
Q hard: The function $P(t)=80(1.21)^{t}$ gives a population after $t$ years. Which function gives the population after $h$ half-years?
+ $P=80(1.10)^{h}$
- $P=80(1.105)^{h}$
- $P=80(1.21)^{2h}$
- $P=80(1.42)^{h}$
? sqrt(Rational(121,100))==Rational(11,10)
> $t=\frac h2$, so $1.21^{h/2}=\left(\sqrt{1.21}\right)^h=1.1^h$.
Q hard: A substance decays so that 25% of it is left after 12 days. After how many days is 50% left?
+ 6
- 8
- 9
- 4
? Rational(12,2)
> $25\%=\frac12\cdot\frac12$, so 12 days are two half-lives. One half-life is 6 days.
Q medium num: A colony of 80 ants triples every 10 weeks. How many ants are there after 30 weeks?
+ 2160
? 80*3**3
> 30 weeks are 3 periods: $80\cdot 3^3=80\cdot 27=2160$.
Q hard num: For the exponential function $f$, $f(2)=18$ and $f(4)=162$. What is the value of $f(1)$?
+ 6
? 18/sqrt(Integer(162)/18)
> $b^2=\frac{162}{18}=9$, so $b=3$ and $f(1)=\frac{18}{3}=6$.
=== 6.8 Probability and relative frequency
minutes: 40
obj: Fill in and use incomplete two-way tables
obj: Solve conditional probability problems given in percents
obj: Find unknown counts from a probability
## Build the table yourself

The harder questions do not give you a finished table. They give you percents or a few numbers. Draw the table, fill it in, and the question becomes easy.

**Before you start:** score at least 80% in lesson 2.8.

:::definition Quick review
- Probability = wanted ÷ possible.
- "Given that…", "of the…", "a randomly chosen…" fix the group, the bottom of the fraction.
- "Or": add and subtract the overlap.
- **New:** if only percents are given, imagine **100 or 1,000** people.
:::

:::key Two directions
"Of the students who drive, how many are seniors?" and "Of the seniors, how many drive?" have the same top but different bottoms.
:::

## Worked examples

:::example Complete a table
120 people: 70 are members. 45 members and 20 non-members chose yoga.

| | Yoga | Other | Total |
|---|---|---|---|
| Members | 45 | 25 | 70 |
| Non-members | 20 | 30 | 50 |
| Total | 65 | 55 | 120 |

The probability that a person who chose yoga is a member is $\frac{45}{65}=\frac{9}{13}$.
:::

:::example Percents
30% of the emails are spam. The filter marks 90% of the spam and 5% of the other emails. What part of the marked emails is spam?

Take 1,000 emails: 300 spam, 270 of them marked. Of the 700 others, 35 are marked. So $\frac{270}{305}\approx 0.885$.
:::

:::example Unknown count
A bag has 18 red balls and some white ones. The probability of red is $\frac37$. Then the total is $18\div\frac37=42$, and there are 24 white balls.
:::

## Guided practice

1. In the yoga table, find the probability that a member chose yoga.
2. 60% of a group are women, and 40% of the women have a pet. What part of the whole group are women with a pet?

:::answer Check your work
1: $\frac{45}{70}=\frac{9}{14}$. 2: $0.6\cdot 0.4=0.24$.
:::

## Independent practice

1. In a class of 32, 20 play a sport, 14 play an instrument and 5 do neither. How many do both?
2. A factory has two machines. A makes 60% of the parts with 2% faulty, B makes 40% with 5% faulty. What percent of all parts is faulty?

:::answer Check your work
1: 27 do at least one: $20+14-27=7$. 2: $0.6\cdot 2+0.4\cdot 5=3.2\%$.
:::

## SAT strategy

Underline the words that name the group and write its size at once. Then look for the top number **inside** this group. If you take the top number first, you will too easily divide by the grand total.

:::tip Calculator technique
Compare fractions as decimals: type `45/65` and each choice. This is faster than simplifying, and you notice at once if two choices are close.
:::

:::warning Common mistakes
- Turning "given" around.
- Adding percents that belong to different groups.
- Taking 100 people when a percent of a percent gives half a person. Use 1,000 then.
:::

:::challenge Take it further
A test finds an illness in 95% of the sick and gives a wrong alarm for 10% of the healthy. 2% of the people are sick. What is the probability that a person with a positive test is sick?
:::
:::answer Solution
Of 10,000 people, 200 are sick and 190 of them test positive. Of 9,800 healthy people, 980 test positive. So $\frac{190}{1170}\approx 0.16$. Most alarms are wrong, because so few people are sick.
:::

## Summary

- Draw the table, even if it is not given.
- Only percents? Take 1,000 people.
- Name the group before the top number.

## Practice assignment

(a) 200 students: 110 girls; 66 girls and 45 boys have a bicycle: make the table. (b) Find P(bicycle given boy) and P(boy given bicycle). (c) 70% of a team are adults, 20% of the adults and 50% of the others are new: what percent of the team is new? (d) A box has 12 green balls and P(green) = 0.3: how many balls are there?
--- quiz
Q easy: The probability of drawing a black marble from a bag is $\frac{2}{9}$. There are 45 marbles in the bag. How many are black?
+ 10
- 9
- 20
- 35
? 45*Rational(2,9)
> $\frac29\cdot 45=10$.
Q easy: The table shows how 80 students come to school.

| | Bus | Other | Total |
|---|---|---|---|
| Grade 11 | 21 | 14 | 35 |
| Grade 12 | 18 | 27 | 45 |
| Total | 39 | 41 | 80 |

A grade 11 student is chosen at random. What is the probability that this student comes by bus?
+ $\frac{3}{5}$
- $\frac{21}{80}$
- $\frac{7}{13}$
- $\frac{2}{5}$
? Rational(21,35)
> Only the 35 students of grade 11 count: $\frac{21}{35}=\frac35$.
Q medium: The table shows how 80 students come to school.

| | Bus | Other | Total |
|---|---|---|---|
| Grade 11 | 21 | 14 | 35 |
| Grade 12 | 18 | 27 | 45 |
| Total | 39 | 41 | 80 |

A student is chosen at random. What is the probability that the student is in grade 12 or comes by bus?
+ $\frac{33}{40}$
- $\frac{21}{20}$
- $\frac{9}{40}$
- $\frac{39}{80}$
? Rational(45+39-18,80)
> $45+39-18=66$ students, and $\frac{66}{80}=\frac{33}{40}$.
Q medium: In a group of 50 people, 28 speak Spanish, 19 speak French and 11 speak neither. How many speak both?
+ 8
- 3
- 9
- 11
? 28+19-(50-11)
> 39 people speak at least one: $28+19-39=8$.
Q medium: 70% of the guests of a hotel are tourists. 40% of the tourists and 10% of the other guests rent a car. What percent of all guests rent a car?
+ 31%
- 50%
- 25%
- 28%
? 70*Rational(40,100)+30*Rational(10,100)==31
> Of 100 guests, 28 tourists and 3 others rent a car.
Q medium: A company tests 400 lamps and finds 14 broken. It delivers 6,000 lamps. How many broken lamps should it expect in the delivery?
+ 210
- 84
- 171
- 140
? Rational(14,400)*6000
> The relative frequency is $\frac{14}{400}=0.035$, and $0.035\cdot 6000=210$.
Q medium: 150 people were asked whether they like tea. 90 of them are under 40. 36 people under 40 and 33 of the others like tea. A person who does not like tea is chosen at random. What is the probability that this person is under 40?
+ $\frac{2}{3}$
- $\frac{9}{25}$
- $\frac{3}{5}$
- $\frac{12}{23}$
? Rational(90-36,150-69)
> 54 people under 40 and $60-33=27$ others do not like tea. $\frac{54}{81}=\frac23$.
Q hard: Shop A sells 65% of the phones in a town and shop B the other 35%. 4% of the phones from A and 8% of those from B are returned. A returned phone is chosen at random. What is the probability that it came from shop B?
+ $\frac{14}{27}$
- $\frac{2}{3}$
- $\frac{7}{20}$
- $\frac{13}{27}$
? Rational(28,26+28)
> Of 1,000 phones, 26 of the 650 from A and 28 of the 350 from B are returned. $\frac{28}{54}=\frac{14}{27}$.
Q hard: A jar has red and blue beads. The probability of red is 0.4. After 20 blue beads are taken out, the probability of red is 0.5. How many red beads are in the jar?
+ 40
- 20
- 50
- 100
? solve(Rational(4,10)*x-(x-20)/2,x)[0]*Rational(4,10)
> $0.4n=0.5(n-20)$ gives $n=100$ beads at first, so 40 are red.
Q hard: $\frac{1}{3}$ of the 90 people at a meeting are teachers. The probability that a teacher drives to work is $\frac{3}{5}$, and 48 people drive in total. What is the probability that a person who does not drive is a teacher?
+ $\frac{2}{7}$
- $\frac{2}{5}$
- $\frac{2}{15}$
- $\frac{5}{7}$
? Rational(30-18,90-48)
> There are 30 teachers, and 18 of them drive. 12 of the 42 people who do not drive are teachers: $\frac{12}{42}=\frac27$.
Q medium num: A spinner has red, blue and green areas. The probability of red is 0.45, and blue is twice as likely as green. What is the probability of blue?
+ 11/30
? (1-Rational(45,100))*Rational(2,3)
> Blue and green together have 0.55. Blue has two thirds of it: $\frac{1.1}{3}=\frac{11}{30}\approx 0.3667$.
Q hard num: Of the 240 students in a school, 60% have a phone plan. A student with a phone plan is twice as likely to be a senior as a junior, and nobody else has a plan. How many juniors have a phone plan?
+ 48
? 240*Rational(6,10)/3
> 144 students have a plan. Seniors and juniors are in the ratio $2:1$, so $144\div 3=48$ are juniors.
=== 6.9 Data inferences
minutes: 40
obj: Combine an estimate with its margin of error in counts and percents
obj: Compare two estimates that have margins of error
obj: Judge which change makes an estimate better
## How sure can we be?

An estimate without a margin of error is only half the truth. At this level you turn the margin into numbers of people and compare two results fairly.

**Before you start:** score at least 80% in lesson 2.9.

:::definition Quick review
- Plausible range = estimate ± margin of error.
- The range is about the **population mean or proportion**, not about single values.
- Larger random sample: smaller margin. More varied data: larger margin.
- **New: overlap.** If the ranges of two groups overlap, the data do not show a clear difference.
:::

:::key From percent to people
Turn both ends of the range into numbers: $42\%\pm 3\%$ of 5,000 people is 39% to 45%, so 1,950 to 2,250 people.
:::

## Worked examples

:::example Range in people
In a random sample, 24% of the households recycle glass, with a margin of error of 2 percentage points. The town has 12,000 households.

22% to 26% of 12,000 is 2,640 to 3,120 households.
:::

:::example Compare
Candidate A: 48% ± 3. Candidate B: 45% ± 3. The ranges are 45 to 51 and 42 to 48. They overlap, so the poll does not show who is really ahead.
:::

:::example Which sample?
Two random samples of the same size: heights of all people in a town, and heights of grade 3 children. The first has the larger margin of error, because its values are more spread out.
:::

## Guided practice

1. A mean of 6.4 hours has a margin of error of 0.5. Is a population mean of 7 plausible?
2. The range is 31% to 39%. Find the estimate and the margin.

:::answer Check your work
1: the range is 5.9 to 6.9, so no. 2: the middle is 35%, and the margin is 4 points.
:::

## Independent practice

1. In a sample of 300 of 9,000 workers, 45 cycle to work. The margin of error is 4 percentage points. Give the plausible range as a number of workers.
2. Why does asking 10 times as many volunteers on a website not make the estimate reliable?

:::answer Check your work
1: 15% ± 4, so 11% to 19%, which is 990 to 1,710 workers. 2: the sample is not random. A larger biased sample keeps its bias.
:::

## SAT strategy

Look for the choice with the right **group** and careful words. Then check the number with the range. "Between 39% and 45% of **all residents**" is good. "Between 39% and 45% of the **sample**" is wrong: for the sample you know the exact value.

:::tip Calculator technique
Save the three numbers: `p=0.24`, `m=0.02`, `N=12000`. Then `(p-m)*N` and `(p+m)*N` give both ends of the range without typing mistakes.
:::

:::warning Common mistakes
- Applying the margin to the sample instead of the population.
- Declaring a winner when the ranges overlap.
- Saying "95% of the people sleep between 5.9 and 6.9 hours". The range is about the mean.
:::

:::challenge Take it further
A sample gives 40% with a margin of error of 5 points. A second random sample gives 47% with a margin of 1 point. Can both be right about the same population?
:::
:::answer Solution
The ranges are 35 to 45 and 46 to 48. They do not overlap, so it is not plausible that both describe the same population in the same way. Perhaps one sample was not random.
:::

## Summary

- Turn both ends into people.
- Overlapping ranges: no clear difference.
- Only **random** samples get better with size.

## Practice assignment

(a) 36% ± 4 of 2,500 members: give the range in members. (b) Two brands have mean lives of 820 ± 30 hours and 870 ± 25 hours: compare. (c) Find a poll in the news with a margin of error and write the ranges. (d) Write one correct and one wrong sentence about it.
--- quiz
Q easy: A random sample gives a mean of 58 minutes with a margin of error of 4 minutes. Which value is **not** plausible for the mean of the whole population?
+ 63 minutes
- 55 minutes
- 58 minutes
- 61 minutes
? not 54<=63<=62
> The range is 54 to 62 minutes. 63 lies outside.
Q easy: The plausible range for a proportion is 28% to 36%. What is the margin of error, in percentage points?
+ 4
- 8
- 32
- 64
? Rational(36-28,2)
> The estimate is 32%, and both ends are 4 points away.
Q medium: In a random sample, 35% of the residents of a town of 20,000 want a new park. The margin of error is 3 percentage points. Which is the plausible range for the number of residents who want the park?
+ 6,400 to 7,600
- 7,000 to 7,600
- 6,997 to 7,003
- 5,800 to 8,200
? (20000*32/Integer(100),20000*38/Integer(100))==(6400,7600)
> 32% of 20,000 is 6,400, and 38% is 7,600.
Q medium: A poll gives candidate R 51% and candidate S 47%, each with a margin of error of 3 percentage points. Which conclusion is best supported?
+ The poll does not show clearly who has more support among all voters.
- R has more support than S among all voters.
- Exactly 51% of all voters support R.
- S cannot have more than 47% of all voters.
? 47+3>=51-3
> The ranges are 48 to 54 and 44 to 50. They overlap.
Q medium: A random sample of 80 of the 1,600 trees in a park has 12 sick trees. What is the best estimate for the number of healthy trees in the park?
+ 1,360
- 240
- 1,588
- 1,088
? 1600*(1-Rational(12,80))
> 15% of the sample is sick, so 85% is healthy: $0.85\cdot 1600=1360$.
Q medium: Two random samples of 100 are taken. Sample 1 is from bags that weigh between 9.9 and 10.1 pounds. Sample 2 is from bags that weigh between 5 and 15 pounds. Which statement about the margins of error for the means is most likely true?
+ Sample 2 has the larger margin, because its values vary more.
- Sample 1 has the larger margin, because its values vary less.
- The margins are equal, because the samples have the same size.
- Sample 2 has the larger margin, because its mean is larger.
> With the same size, more varied data give a less exact estimate.
Q medium: The mean time of a random sample of swimmers of a club is 72 seconds, with a margin of error of 5 seconds. Which statement is correct?
+ It is plausible that the mean time of all swimmers of the club is 70 seconds.
- Every swimmer of the club needs between 67 and 77 seconds.
- The mean time of the sample is between 67 and 77 seconds, but not known.
- The mean time of all swimmers of the country is about 72 seconds.
? 67<=70<=77
> 70 lies in the range from 67 to 77. The mean of the sample is known exactly: 72.
Q hard: A researcher has a margin of error of 6 percentage points with a random sample of 250 people. She wants a clearly smaller margin. Which plan is best?
+ Take a random sample of 1,000 people from the same population.
- Ask the same 250 people a second time.
- Ask 1,000 volunteers who answer an online ad.
- Take a random sample of 100 people from the same population.
> A larger random sample gives a smaller margin. Volunteers would make the sample biased.
Q hard: From a random sample, a company estimates that 1,200 of its 8,000 customers will move next year. The margin of error is 2 percentage points. Which is the greatest plausible number of customers who will move?
+ 1,360
- 1,224
- 1,202
- 1,400
? 8000*(Rational(1200,8000)+Rational(2,100))
> $\frac{1200}{8000}=15\%$. The upper end is 17% of 8,000: 1,360. The value 1,224 takes 2% of 1,200, which is wrong.
Q hard: School X: mean 7.1 hours of sleep, margin 0.4. School Y: mean 6.4 hours, margin 0.2. Both samples were random. Which conclusion is best supported?
+ The students of school X sleep more on average than the students of school Y.
- Every student of school X sleeps more than every student of school Y.
- The data do not show any difference between the schools.
- School X has better teachers.
? 71-4>64+2
> The ranges are 6.7 to 7.5 and 6.2 to 6.6. They do not overlap, so the difference of the means is clear.
Q medium num: In a random sample of 125 voters, 45 support a plan. The town has 30,000 voters. What is the best estimate for the number of voters who support the plan?
+ 10800
? Rational(45,125)*30000
> $\frac{45}{125}=0.36$, and $0.36\cdot 30000=10{,}800$.
Q hard num: A random sample estimates that between 540 and 780 of the 3,000 members of a club play tennis. What is the margin of error, in percentage points?
+ 4
? Rational(780-540,2)/3000*100
> 540 is 18% and 780 is 26% of 3,000. Half of the difference of 8 points is 4.
=== 6.10 Evaluating statistical claims
minutes: 40
obj: Decide what a study can conclude from how it was done
obj: Find the weak point in a claim
obj: Improve a study so that it supports a claim
## Claims with holes

News, ads and friends make claims from data every day. This lesson trains you to find the hole in the argument: the wrong group, a missing comparison or a third factor.

**Before you start:** score at least 80% in lesson 2.10.

:::definition Quick review
| | Random assignment | No random assignment |
|---|---|---|
| **Random selection** | cause, for the whole population | link only, for the whole population |
| **No random selection** | cause, only for people like these | link only, only for people like these |

- **Control group:** gets no treatment or the usual one, so that there is something to compare with.
- **Third factor:** something else that affects both amounts.
:::

:::key Two sentences to say
1. "Were they **selected** at random, and from which group?"
2. "Were they **assigned** at random?"
:::

## Worked examples

:::example Full marks
From all 3,000 patients of a clinic, 200 are chosen at random. They are randomly assigned to a new or the usual diet. The new diet group loses more weight.

Selection: yes. Assignment: yes. So the new diet **caused** more weight loss, and this holds for the **patients of this clinic**. It does not hold for all adults.
:::

:::example A hole
"Our app works! After 8 weeks, users improved their scores by 20%."

There is no control group. Perhaps students improve by 20% in 8 weeks anyway, just because they go to school.
:::

:::example Third factor
Cities with more police officers have more crimes. Do police cause crimes? The third factor is the size of the city.
:::

## Guided practice

1. 90 randomly chosen members of a chess club say how long they sleep. To whom can the result be applied?
2. What is missing: "80% of our customers are happy, so our product is the best"?

:::answer Check your work
1: to all members of this chess club. 2: a comparison with other products. Also, unhappy customers may already have left.
:::

## Independent practice

1. Volunteers are randomly assigned to drink coffee or not before a memory test. The coffee group remembers more. What may you conclude?
2. How would you test whether homework help improves grades at your school?

:::answer Check your work
1: coffee caused better memory for people like these volunteers. 2: choose students at random from the school, assign them at random to help or no help, and compare their grades.
:::

## SAT strategy

Use the table above as a grid. Two yes-or-no questions lead to exactly one box, and each wrong choice belongs to one of the other three boxes. You can answer without reading the details of the study.

:::tip Calculator technique
No calculator is needed. These questions should take less than 45 seconds. If you have to think longer, mark the question for review and go on.
:::

:::warning Common mistakes
- Believing a cause because the numbers are impressive.
- Applying a result to "all people" after a local sample.
- Mixing up "selected" and "assigned". Read these words slowly.
:::

:::challenge Take it further
In a study, 500 people choose freely between two diets. Diet A has better results. A friend says: "With 5,000 people, the study would prove it." What do you answer?
:::
:::answer Solution
No. The problem is not the size. People chose their diet themselves, so the groups may differ in many ways. More people do not repair this; random assignment does.
:::

## Summary

- Selection decides **who** the result is about.
- Assignment decides whether there is a **cause**.
- Look for the control group and for a third factor.

## Practice assignment

(a) Find an advertisement that uses a number, and name its weak point. (b) Write the claim again so that it is honest. (c) Describe a study for the claim with random selection and random assignment. (d) Find a pair of amounts that go together because of a third factor.
--- quiz
Q easy: Why does an experiment have a control group?
+ To compare the results of the treatment with something
- To have more people in the study
- To choose the participants at random
- To make the treatment stronger
> Without a comparison, you cannot know whether the change would have happened anyway.
Q easy: From all 900 students of a school, 60 are chosen at random and asked about their breakfast. To whom can the results be applied?
+ All students of this school
- Only the 60 students
- All students in the state
- All people who eat breakfast
> They were randomly selected from the students of this school.
Q medium: Researchers ask randomly selected adults of a country about their income and the number of books they own. People with more books have higher incomes. Which conclusion is best supported?
+ In this country, owning more books is associated with a higher income.
- In this country, owning more books causes a higher income.
- In every country, owning more books is associated with a higher income.
- A higher income causes people of this country to buy more books.
> Random selection allows a statement about the whole country. Nobody was assigned to anything, so no cause can be shown.
Q medium: 80 volunteers are randomly assigned to walk 30 minutes a day or to change nothing. After 10 weeks, the walkers have clearly lower blood pressure. Which conclusion is best supported?
+ For these volunteers, the walking caused lower blood pressure.
- For all people, walking causes lower blood pressure.
- Walking and blood pressure are associated, but no cause can be shown.
- The study shows nothing, because volunteers took part.
> Random assignment shows a cause. The volunteers were not randomly selected, so the result is not about all people.
Q medium: A company writes: "9 out of 10 people who answered our survey on our website love our shoes." What is the main weakness of this claim?
+ People who visit the website and answer are probably already fans.
- The number 9 out of 10 is not a percent.
- The survey should be an experiment.
- The company asked too many people.
> The sample is not random and is biased toward happy customers.
Q medium: In a town, the number of umbrellas sold and the number of car accidents both rise in the same months. Which is the best explanation?
+ Rain affects both amounts.
- Umbrellas cause accidents.
- Accidents cause people to buy umbrellas.
- The data must be wrong.
> Rain is a third factor: people buy umbrellas, and the roads are wet.
Q medium: Which change would allow a study to show that a new teaching method **causes** better results?
+ The students are assigned to the methods at random.
- The number of students is doubled.
- The students are asked whether they liked the method.
- The best students are given the new method.
> Only random assignment makes the groups alike apart from the method.
Q hard: From all the farms of a state, 100 were randomly selected. The farms were then randomly assigned to fertilizer P or Q. Fertilizer P gave a higher harvest. Which conclusion is best supported?
+ For the farms of this state, fertilizer P causes a higher harvest than Q.
- For all farms in the world, fertilizer P causes a higher harvest than Q.
- Only for the 100 farms, there is a link between the fertilizer and the harvest.
- For the farms of this state there is a link, but no cause can be shown.
> Both were random: selection extends the result to the state, and assignment shows the cause.
Q hard: A gym compares members who come 4 times a week with members who come once a week. The first group is fitter. The gym says: "Coming more often makes you fitter." Which fact would weaken this claim the most?
+ Members who were already fit tend to come more often.
- Some members come 3 times a week.
- The gym has 2,000 members.
- Both groups use the same machines.
> Then the fitness could be the reason for coming often, and not the result.
Q hard: Study 1 randomly selects 400 adults of a city and asks about diet and health. Study 2 takes 400 volunteers and randomly assigns them to two diets. Which statement is true?
+ Study 1 can describe the adults of the city, and study 2 can show a cause.
- Study 1 can show a cause, and study 2 can describe the adults of the city.
- Both studies can show a cause.
- Neither study allows any conclusion.
> Random selection: a statement about the population. Random assignment: a cause.
Q medium num: In an experiment, 150 people are randomly assigned to three groups of equal size. In group 1, 18% of the people report less pain. How many people in group 1 report less pain?
+ 9
? 50*Rational(18,100)
> Each group has 50 people, and $0.18\cdot 50=9$.
Q hard num: In the treatment group, 54 of 90 people got better. In the control group, 32 of 80 did. By how many percentage points is the rate of the treatment group higher?
+ 20
? (Rational(54,90)-Rational(32,80))*100
> The rates are 60% and 40%, so the difference is 20 percentage points.
