=== 2.6 Scatterplots
minutes: 50
obj: Describe the relationship in a scatterplot as positive, negative or none
obj: Use a line of best fit to predict, and say what its slope and intercept mean
obj: Compare an actual value with the value the line predicts
## Is there a pattern?

A scatterplot puts two measurements of the same person or thing on one graph. The points rarely lie on a line. But a line can still describe the trend, and then you can use it to predict.

**Before you start:** finish lessons 1.3 and 1.4.

## The idea

![A scatterplot of test points against hours studied, with the line y = 2x plus 10](/course-img/digital-sat-math/2-6-scatter.svg)

:::definition Words to know
- **Positive association:** the points rise from left to right. **Negative:** they fall.
- **Strong:** the points lie close to a line. **Weak:** they are widely scattered.
- **Line of best fit:** the line that follows the points as closely as possible.
- **Residual:** actual value − predicted value. It is positive when the point lies above the line.
:::

:::key Actual or predicted?
- **Actual:** read the height of the **point**.
- **Predicted:** read the height of the **line**, or put $x$ into its equation.
:::

## Worked examples

:::example Meaning of slope and intercept
In the graph, $y=2x+10$, where $x$ is the hours studied and $y$ the points in a quiz.

- Slope 2: for each additional hour, the model **predicts** 2 more points.
- Intercept 10: the model predicts 10 points for 0 hours.
:::

:::example Residual
One student studied 5 hours and got 22 points. The line predicts $2\cdot 5+10=20$. The residual is $22-20=2$, so the student did 2 points better than predicted.
:::

:::example Find the line
A line of best fit passes through $(2,14)$ and $(8,26)$. The slope is $\frac{26-14}{8-2}=2$, and $14=2\cdot 2+b$ gives $b=10$. So $y=2x+10$.
:::

## Guided practice

1. What does the line $y=2x+10$ predict for 7 hours?
2. A student studied 7 hours and got 25 points. Does the point lie above or below the line?

:::answer Check your work
1: 24 points. 2: above, because $25>24$. The residual is 1.
:::

## Independent practice

1. The line of best fit for the value of a car, in thousands of dollars, is $y=24-1.8x$, where $x$ is its age in years. What does 1.8 mean?
2. What does this model predict for a car that is 5 years old?

:::answer Check your work
1: the predicted value falls by 1,800 dollars each year. 2: $24-9=15$, so 15,000 dollars.
:::

## SAT strategy

"Which equation is the best model?" needs only two looks. Uphill or downhill gives the sign of the slope. Where the line would meet the $y$-axis gives the intercept. This usually leaves one choice. Check whether the $x$-axis starts at 0 before you read the intercept.

:::tip Calculator technique
Type the points into a table and then `y1 ~ mx1 + b`. The calculator shows $m$ and $b$ of the line of best fit. For a curved pattern, try `y1 ~ a*b^(x1)`.
:::

:::warning Common mistakes
- Reading the point when the question asks for the predicted value.
- Predicting far outside the data. The pattern may not go on.
- Saying that $x$ **causes** $y$. A scatterplot only shows that they go together.
:::

:::challenge Take it further
The line of best fit is $y=0.8x+12$. A point with $x=30$ has a residual of $-5$. What is the actual $y$-value?
:::
:::answer Solution
The line predicts $0.8\cdot 30+12=36$. Actual − 36 = −5, so the actual value is 31.
:::

## Summary

- Point = actual, line = predicted.
- Slope: predicted change in $y$ for each step in $x$.
- Residual: actual − predicted.

## Practice assignment

(a) Measure the height and the arm span of at least 6 people and draw a scatterplot. (b) Draw a line of best fit by eye and find its equation from two points on the line. (c) Predict the arm span for a height of 160 centimeters. (d) Find the residual of one of your points.
--- quiz
Q easy: In a scatterplot, the points fall from the upper left to the lower right and lie close to a line. Which describes the association?
+ Strong and negative
- Strong and positive
- Weak and negative
- No association
> Falling points mean a negative association. Points close to a line mean a strong one.
Q easy: The line of best fit $y=3x+15$ predicts the height $y$, in centimeters, of a plant after $x$ weeks. What height does it predict after 6 weeks?
+ 33
- 18
- 24
- 90
? 3*6+15
> $3\cdot 6+15=33$.
Q easy: The line of best fit for ice cream sales is $y=12x-80$, where $x$ is the temperature in degrees and $y$ the number of cones sold. What does 12 mean?
+ For each additional degree, the model predicts 12 more cones.
- At 0 degrees, the model predicts 12 cones.
- For each additional cone, the temperature rises by 12 degrees.
- The shop always sells at least 12 cones.
> 12 is multiplied by the temperature, so it is the predicted change for each degree.
Q easy: A point in a scatterplot lies above the line of best fit. What does this mean?
+ The actual $y$-value is greater than the predicted one.
- The actual $y$-value is less than the predicted one.
- The point is a mistake.
- The association is positive.
> The height of the point is the actual value, and the height of the line is the predicted one.
Q medium: The scatterplot shows 8 points and a line of best fit.

![Eight points falling from (1, 28) to (8, 5) with a line from (0, 30)](/course-img/digital-sat-math/2-6-q-scatter.svg)

For how many of the points is the actual $y$-value greater than the predicted value?
+ 4
- 3
- 5
- 8
? sum(1 for a,b in [(1,28),(2,23),(3,22),(4,17),(5,16),(6,11),(7,10),(8,5)] if b>30-3*a)
> Count the points above the line: those at $x=1$, 3, 5 and 7.
Q medium: The scatterplot shows 8 points and a line of best fit.

![Eight points falling from (1, 28) to (8, 5) with a line from (0, 30)](/course-img/digital-sat-math/2-6-q-scatter.svg)

Which equation is the line of best fit?
+ $y=30-3x$
- $y=30+3x$
- $y=10-3x$
- $y=30-\frac{1}{3}x$
? [30-3*i for i in (0,10)]==[30,0]
> The line starts at 30 on the $y$-axis and falls to 0 at $x=10$, so its slope is $-\frac{30}{10}=-3$.
Q medium: A line of best fit passes through $(10,42)$ and $(30,72)$. What does it predict for $x=24$?
+ 63
- 36
- 57
- 66
? 42+Rational(30,20)*14
> The slope is $\frac{30}{20}=1.5$. From $x=10$ to 24 is 14 steps: $42+14\cdot 1.5=63$.
Q medium: For the ages 5 to 12, the line of best fit for a child's height is $y=6.2x+78$, where $x$ is the age in years and $y$ the height in centimeters. Why should it not be used for a person aged 40?
+ 40 is far outside the ages in the data.
- The slope is not a whole number.
- The line predicts a negative height.
- The association is negative.
? Rational(62,10)*40+78>300
> People stop growing. The model would predict $6.2\cdot 40+78=326$ centimeters.
Q hard: The line of best fit is $y=-1.5x+90$. For $x=20$, the actual value is 8 less than the predicted value. What is the actual value?
+ 52
- 60
- 68
- 112
? -Rational(3,2)*20+90-8
> The line predicts $-30+90=60$, and $60-8=52$.
Q hard: For the trips of a delivery truck, the line of best fit is $f=0.4d+3$, where $d$ is the distance in miles and $f$ the fuel used in liters. Two trips differ by 35 miles. By how many liters does the predicted fuel differ?
+ 14
- 17
- 87.5
- 38
? Rational(4,10)*35
> A difference uses only the slope: $0.4\cdot 35=14$. The intercept 3 cancels.
Q easy num: The line $y=2.5x+4$ is a line of best fit. A data point is $(6,22)$. What is the difference between its actual and its predicted $y$-value?
+ 3
? 22-(Rational(5,2)*6+4)
> The line predicts $15+4=19$, and $22-19=3$.
Q hard num: A line of best fit has a slope of 4 and predicts 50 for $x=9$. For which value of $x$ does it predict 86?
+ 18
? 9+Rational(86-50,4)
> The prediction must rise by 36, which takes $36\div 4=9$ steps: $9+9=18$.
=== 2.7 Linear and exponential growth
minutes: 50
obj: Decide whether a situation is linear or exponential
obj: Write an exponential function from a start value and a growth factor
obj: Compare linear and exponential growth over time
## Adding or multiplying?

This lesson has one big question: does the amount change by the same **number** each time, or by the same **percent**? The answer decides which kind of function you need.

**Before you start:** finish lessons 1.3 and 2.3.

## The idea

![A straight line and an exponential curve that both start at 100; the curve overtakes the line](/course-img/digital-sat-math/2-7-growth.svg)

:::definition Two kinds of growth
| | Linear | Exponential |
|---|---|---|
| In each step | **add** the same number | **multiply** by the same factor |
| Words | 50 more each year | 50% more each year, doubles, halves |
| Function | $f(t)=a+bt$ | $f(t)=a\cdot b^t$ |
| Graph | a line | a curve |

$a$ is the start value. In $a\cdot b^t$, growth by $r\%$ gives $b=1+\frac{r}{100}$, and decay by $r\%$ gives $b=1-\frac{r}{100}$.
:::

:::key Test a table
When $x$ goes up in equal steps:
- equal **differences** mean linear;
- equal **ratios** mean exponential.
:::

## Worked examples

:::example Read a table
| $t$ | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| $P$ | 80 | 120 | 180 | 270 |

Differences: 40, 60, 90 (not equal). Ratios: $\frac{120}{80}=\frac{180}{120}=\frac{270}{180}=1.5$. So it is exponential: $P=80(1.5)^t$.
:::

:::example Decay
A car worth 20,000 dollars loses 15% of its value each year. The factor is $1-0.15=0.85$, so $V(t)=20000(0.85)^t$. After 2 years: $20000\cdot 0.7225=14{,}450$ dollars.
:::

:::example Doubling
A colony of 300 cells doubles every 4 hours. After $t$ hours there have been $\frac t4$ doublings, so $N(t)=300\cdot 2^{t/4}$. After 12 hours: $300\cdot 2^3=2400$.
:::

## Guided practice

1. "A town gains 250 people each year." Linear or exponential?
2. "A debt grows by 2% each month." Write the factor.

:::answer Check your work
1: linear, because it adds the same number. 2: 1.02, and the growth is exponential.
:::

## Independent practice

1. Write a function for 500 dollars that grow by 4% per year.
2. A tank with 90 liters loses 6 liters per hour. Write a function.
3. A medicine of 200 milligrams halves every hour. How much is left after 3 hours?

:::answer Check your work
1: $A(t)=500(1.04)^t$. 2: $V(t)=90-6t$. 3: $200\cdot\left(\frac12\right)^3=25$ milligrams.
:::

## SAT strategy

For "Which describes the relationship?" questions, look for the words. "The same **amount**" is linear. "The same **percent**", "times", "doubles" and "half" are exponential. Then decide whether it goes up or down. Those two decisions give the answer.

:::tip Calculator technique
Type both functions and zoom out to see where the curve overtakes the line. To find when $500(1.04)^t$ reaches 800, type `y = 500*1.04^x` and `y = 800` and click the point where they cross.
:::

:::warning Common mistakes
- Writing growth of 4% as $b=0.04$ or $b=1.4$. It is 1.04.
- Multiplying $a\cdot b$ before taking the power. The power comes first.
- Thinking that 15% decay takes away the same number each year. Each year it takes 15% of what is **left**.
:::

:::challenge Take it further
An amount triples every 5 years. By what factor does it grow in 15 years?
:::
:::answer Solution
15 years are three periods of 5 years, so the factor is $3^3=27$, not $3\cdot 3=9$.
:::

## Summary

- Same number added: linear. Same factor multiplied: exponential.
- Growth factor: $1+$ rate. Decay factor: $1-$ rate.
- In the long run, exponential growth overtakes linear growth.

## Practice assignment

(a) Make a table for $100+30t$ and $100(1.2)^t$ for $t=0$ to 8 and find when the second is larger. (b) Write a function for a 1,500-dollar computer that loses 25% of its value each year, and find its value after 3 years. (c) Write one linear and one exponential situation from your own life.
--- quiz
Q easy: A savings account starts with 400 dollars, and 30 dollars are added each month. Which type of function models the balance?
+ Increasing linear
- Increasing exponential
- Decreasing linear
- Decreasing exponential
> The same number is added each month, so it is linear and it goes up.
Q easy: Which situation is modeled by an exponential function?
+ The number of cells doubles every hour.
- A candle gets 2 centimeters shorter every hour.
- A worker earns 18 dollars every hour.
- A tank gains 5 liters every minute.
> Doubling multiplies by the same factor. The other three add or subtract the same number.
Q easy: A population of 250 birds grows by 8% each year. Which function gives the number of birds after $t$ years?
+ $P(t)=250(1.08)^t$
- $P(t)=250(0.08)^t$
- $P(t)=250(1.8)^t$
- $P(t)=250+1.08t$
? 250+Rational(8,100)*250==250*Rational(108,100)
> Growing by 8% means multiplying by $1+0.08=1.08$ each year.
Q easy: The table shows values of a function $g$.

| $x$ | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| $g(x)$ | 5 | 15 | 45 | 135 |

Which equation defines $g$?
+ $g(x)=5\cdot 3^x$
- $g(x)=3\cdot 5^x$
- $g(x)=5+10x$
- $g(x)=15^x$
? [5*3**i for i in range(4)]==[5,15,45,135]
> The start value is 5, and each value is 3 times the one before.
Q medium: The function $V(t)=18000(0.88)^t$ gives the value of a machine, in dollars, after $t$ years. By what percent does the value fall each year?
+ 12%
- 88%
- 1.2%
- 0.88%
? (1-Rational(88,100))*100==12
> $0.88=1-0.12$, so 12% is lost each year and 88% is left.
Q medium: An investment of 600 dollars grows by 10% per year. What is its value, in dollars, after 2 years?
+ 726
- 720
- 660
- 1,200
? 600*Rational(11,10)**2
> $600\cdot 1.1^2=600\cdot 1.21=726$. The value 720 adds 60 dollars twice and forgets the growth on the first 60.
Q medium: A sample of 640 grams halves every day. After how many days are 20 grams left?
+ 5
- 4
- 6
- 32
? log(Integer(640)/20,2)
> $640\to 320\to 160\to 80\to 40\to 20$ takes 5 days.
Q medium: Plan A starts with 100 dollars and adds 20 dollars each year. Plan B starts with 100 dollars and grows by 20% each year. Which statement is true?
+ After 1 year the plans are equal, and after that plan B is ahead.
- After 1 year plan B is ahead, and after that the plans are equal.
- Plan A is always ahead.
- The plans are always equal.
? 100+20==100*Rational(12,10) and 140<144
> Both have 120 dollars after 1 year. After 2 years A has 140 and B has 144, and the gap keeps growing.
Q hard: A culture of 50 bacteria triples every 6 hours. Which function gives the number of bacteria after $t$ hours?
+ $N(t)=50\cdot 3^{\frac{t}{6}}$
- $N(t)=50\cdot 3^{6t}$
- $N(t)=50\cdot 6^{\frac{t}{3}}$
- $N(t)=150\cdot 6^{t}$
? 50*3**Rational(6,6)==150
> In $t$ hours there are $\frac t6$ periods of 6 hours. Check: $t=6$ gives $50\cdot 3=150$.
Q hard: The exponential function $f$ has $f(0)=16$ and $f(2)=25$. What is the value of $f(1)$?
+ 20
- 20.5
- 18
- 22.5
? 16*sqrt(Rational(25,16))
> $16b^2=25$ gives $b=\frac54$, so $f(1)=16\cdot\frac54=20$. The value 20.5 would be right for a linear function.
Q medium num: A forest has 1,200 trees. Each year the number grows by 50%. How many trees are there after 2 years?
+ 2700
? 1200*Rational(9,4)
> $1200\cdot 1.5^2=1200\cdot 2.25=2700$.
Q hard num: The function $h(x)=a\cdot b^x$ has $h(1)=6$ and $h(2)=15$. What is the value of $a$?
+ 2.4
? 6/Rational(15,6)
> $b=\frac{15}{6}=2.5$, and $a=\frac{6}{2.5}=2.4$.
=== 2.8 Probability and relative frequency
minutes: 50
obj: Find a probability as a fraction, decimal or percent
obj: Read probabilities from a two-way table
obj: Choose the right total when the question says "given that"
## What are the chances?

Nearly every probability question on the SAT is a table question. You find two numbers in the table and divide. The skill is to choose the right number for the bottom of the fraction.

**Before you start:** you should be able to simplify fractions and finish lesson 2.3.

## The idea

$$P(\text{event})=\frac{\text{number of outcomes you want}}{\text{number of all possible outcomes}}$$

:::definition Words to know
- A probability lies between 0 (impossible) and 1 (certain).
- **Not:** $P(\text{not }A)=1-P(A)$.
- **Relative frequency:** how often something happened ÷ how often it was tried. It estimates the probability.
- **Conditional probability:** "given that" or "of the …" makes the total smaller. Only that group counts.
:::

| | Bus | Walk | Total |
|---|---|---|---|
| Grade 9 | 24 | 16 | 40 |
| Grade 10 | 36 | 24 | 60 |
| Total | 60 | 40 | 100 |

:::key The bottom of the fraction
- "A **student** is chosen at random": all students, 100.
- "A **grade 9 student** is chosen": only grade 9, 40.
- "**Given that** the student walks": only walkers, 40.
:::

## Worked examples

:::example All students
What is the probability that a student is in grade 9 and takes the bus? $\dfrac{24}{100}=0.24$.
:::

:::example Given that
A student walks. What is the probability that the student is in grade 10? Only the 40 walkers count: $\dfrac{24}{40}=0.6$.
:::

:::example Or
What is the probability that a student is in grade 9 **or** walks?

$40+40-16=64$ students, because the 16 who are both must not be counted twice. So $\dfrac{64}{100}=0.64$.
:::

## Guided practice

Use the table.

1. What is the probability that a student takes the bus?
2. What is the probability that a grade 10 student takes the bus?

:::answer Check your work
1: $\frac{60}{100}=0.6$. 2: only grade 10 counts: $\frac{36}{60}=0.6$.
:::

## Independent practice

1. A bag has 5 red, 3 blue and 4 green marbles. Find the probability of **not** drawing blue.
2. A spinner landed on red 45 times in 180 spins. Estimate how often it lands on red in 1,000 spins.

:::answer Check your work
1: $1-\frac{3}{12}=\frac34$. 2: the relative frequency is $\frac{45}{180}=0.25$, so about 250 times.
:::

## SAT strategy

Before you look for numbers, underline the group in the question: "of the students who…", "given that…", "a randomly chosen adult". Put a finger on that row or column in the table. Its total is the bottom of your fraction.

:::tip Calculator technique
Answers are often simplified fractions. Type `24/40` and click the fraction button to switch between decimal and fraction. That makes it easy to compare with the choices.
:::

:::warning Common mistakes
- Dividing by the grand total when only one group counts.
- Counting the overlap twice in an "or" question.
- Using a total row as if it were a group.
:::

:::challenge Take it further
A box has red and blue pens. The probability of drawing red is $\frac{3}{8}$. There are 15 red pens. How many blue pens must be added so that the probability of red is $\frac14$?
:::
:::answer Solution
There are $15\div\frac38=40$ pens. For $\frac14$, 15 red pens need 60 pens in total. So 20 blue pens must be added.
:::

## Summary

- Wanted ÷ possible.
- "Given that" and "of the" make the total smaller.
- "Or": add, then subtract the overlap.

## Practice assignment

Ask at least 20 people two yes-or-no questions, such as "Do you have a pet?" and "Do you like cooking?" (a) Make a two-way table with totals. (b) Find the probability that a person says yes to both. (c) Find the probability of a pet given that the person likes cooking. (d) Explain in one sentence why (b) and (c) are different.
--- quiz
Q easy: A bag contains 4 red, 6 blue and 10 white marbles. What is the probability of drawing a blue marble?
+ $\frac{3}{10}$
- $\frac{3}{7}$
- $\frac{1}{6}$
- $\frac{3}{5}$
? Rational(6,20)
> There are 20 marbles, and $\frac{6}{20}=\frac{3}{10}$.
Q easy: The probability of rain tomorrow is 0.35. What is the probability that it does not rain?
+ 0.65
- 0.35
- 0.75
- 1.35
? 1-Rational(35,100)
> The two probabilities add to 1: $1-0.35=0.65$.
Q easy: The table shows how 90 people travel to work.

| | Car | Train | Total |
|---|---|---|---|
| Office A | 20 | 30 | 50 |
| Office B | 25 | 15 | 40 |
| Total | 45 | 45 | 90 |

One person is chosen at random. What is the probability that the person works in office B and travels by car?
+ $\frac{5}{18}$
- $\frac{5}{8}$
- $\frac{5}{9}$
- $\frac{4}{9}$
? Rational(25,90)
> 25 of all 90 people: $\frac{25}{90}=\frac{5}{18}$.
Q easy: A coin was tossed 80 times and showed heads 36 times. What is the relative frequency of heads?
+ 0.45
- 0.36
- 0.5
- 0.8
? Rational(36,80)
> $\frac{36}{80}=0.45$. It is close to 0.5 but does not have to be equal.
Q medium: The table shows how 90 people travel to work.

| | Car | Train | Total |
|---|---|---|---|
| Office A | 20 | 30 | 50 |
| Office B | 25 | 15 | 40 |
| Total | 45 | 45 | 90 |

A person who travels by train is chosen at random. What is the probability that this person works in office A?
+ $\frac{2}{3}$
- $\frac{1}{3}$
- $\frac{3}{5}$
- $\frac{5}{9}$
? Rational(30,45)
> Only the 45 people who take the train count: $\frac{30}{45}=\frac23$.
Q medium: In a class of 30 students, 18 play a sport, 12 play an instrument and 7 do both. What is the probability that a student chosen at random does at least one of the two?
+ $\frac{23}{30}$
- 1
- $\frac{37}{30}$
- $\frac{11}{30}$
? Rational(18+12-7,30)
> $18+12-7=23$, because the 7 who do both must be counted only once.
Q medium: A quality check finds 6 broken lamps in a sample of 150. About how many broken lamps are expected in a delivery of 4,000?
+ 160
- 24
- 240
- 900
? Rational(6,150)*4000
> $\frac{6}{150}=0.04$, and $0.04\cdot 4000=160$.
Q medium: A number is chosen at random from the integers 1 to 25. What is the probability that it is a multiple of 4?
+ $\frac{6}{25}$
- $\frac{1}{4}$
- $\frac{4}{25}$
- $\frac{1}{5}$
? Rational(len([i for i in range(1,26) if i%4==0]),25)
> The multiples are 4, 8, 12, 16, 20 and 24. That is 6 of 25 numbers.
Q hard: A group has 80 people. 45% of them are adults, and 25% of the adults wear glasses. A person is chosen at random. What is the probability that the person is an adult who wears glasses?
+ 0.1125
- 0.25
- 0.20
- 0.70
? Rational(45,100)*Rational(25,100)
> There are 36 adults, and 9 of them wear glasses. $\frac{9}{80}=0.1125$, the same as $0.45\cdot 0.25$.
Q hard: In a box, the probability of drawing a green ball is $\frac{2}{7}$. After 6 green balls are added, there are 48 balls in the box. What is the probability of drawing a green ball now?
+ $\frac{3}{8}$
- $\frac{2}{7}$
- $\frac{1}{4}$
- $\frac{8}{13}$
? (42*Rational(2,7)+6)/48
> Before, there were 42 balls, and $\frac27\cdot 42=12$ were green. Now 18 of 48 are green: $\frac{18}{48}=\frac38$.
Q medium num: Of 120 visitors, 75 bought a ticket online. Of those 75, 30 also bought a map. A visitor who bought a ticket online is chosen at random. What is the probability that this visitor also bought a map?
+ 2/5
? Rational(30,75)
> Only the 75 online buyers count: $\frac{30}{75}=\frac25$.
Q hard num: A jar has only red and yellow candies. The probability of taking a red one is $\frac{5}{9}$. There are 24 yellow candies. How many red candies are there?
+ 30
? 24/Rational(4,9)*Rational(5,9)
> Yellow is $\frac49$ of the jar, so there are $24\div\frac49=54$ candies, and $54-24=30$ are red.
=== 2.9 Data inferences
minutes: 45
obj: Use a random sample to estimate a value for the whole population
obj: Use a margin of error to give a range of plausible values
obj: Say how the sample size changes the margin of error
## From a few to all

Nobody can ask every voter or measure every fish. A good sample gives an estimate for the whole group, and the margin of error says how far off it may be.

**Before you start:** finish lessons 2.3 and 2.8.

## The idea

:::definition Words to know
- **Population:** the whole group you want to know about.
- **Sample:** the part you really measure.
- **Random sample:** everyone in the population has the same chance to be chosen.
- **Margin of error:** how far the estimate may reasonably be from the true value.
:::

:::key Two calculations
1. **Estimate a number:** sample proportion × population size.
2. **Plausible range:** estimate − margin to estimate + margin.
:::

## Worked examples

:::example Estimate a total
In a random sample of 60 students, 21 bring lunch from home. The school has 900 students.

$\dfrac{21}{60}=0.35$, and $0.35\cdot 900=315$. So about 315 students bring lunch.
:::

:::example Margin of error
A random sample estimates the mean height of the sunflowers in a field at 162 centimeters, with a margin of error of 4 centimeters.

The plausible range for the mean is $162-4=158$ to $162+4=166$ centimeters. This is about the **mean** of all sunflowers. A single flower may well be 140 or 180 centimeters tall.
:::

:::example Compare two samples
Sample A has 100 people and sample B has 1,000 people from the same city. Both are random. Sample B has the smaller margin of error, because a larger sample gives a more exact estimate.
:::

## Guided practice

A random sample of 200 voters shows 46% for a plan, with a margin of error of 5 percentage points.

1. What is the plausible range?
2. Can we be sure that less than half of all voters support the plan?

:::answer Check your work
1: 41% to 51%. 2: no, because values above 50% are also in the range.
:::

## Independent practice

1. 9 of 75 randomly chosen parts are too heavy. Estimate the number in a delivery of 2,000.
2. How could you make the margin of error smaller?

:::answer Check your work
1: $\frac{9}{75}=0.12$, so about 240 parts. 2: take a larger random sample.
:::

## SAT strategy

Wrong choices are often too **certain** or talk about the wrong **group**. Look out for "exactly", "all" and "must". A correct conclusion uses careful words such as "plausible", "about" and "estimated", and names the population from which the sample was taken.

:::tip Calculator technique
Type the estimate in one line: `21/60*900`. For a range, type `162-4` and `162+4`. The mathematics is short, so spend the time you save on reading the choices.
:::

:::warning Common mistakes
- Using the margin of error for single values. It belongs to the mean or the proportion.
- Saying that the true value **must** lie in the range. It is plausible, not certain.
- Forgetting to subtract as well as add.
:::

:::challenge Take it further
Scientists catch 80 fish, mark them and put them back. Later they catch 60 fish, and 12 of them are marked. Estimate how many fish are in the lake.
:::
:::answer Solution
In the second catch, $\frac{12}{60}=\frac15$ are marked. If that is true for the whole lake, 80 is one fifth of all fish: about 400 fish.
:::

## Summary

- Sample proportion × population = estimate.
- Estimate ± margin = plausible range for the mean or proportion.
- A larger random sample gives a smaller margin of error.

## Practice assignment

(a) Of 50 randomly chosen light bulbs, 3 do not work. Estimate the number in 3,500. (b) A sample gives a mean of 7.4 hours of sleep with a margin of error of 0.3: write the range and one correct sentence about it. (c) Write one **wrong** conclusion from (b) and explain the mistake.
--- quiz
Q easy: In a random sample of 40 students, 14 own a cat. The school has 600 students. What is the best estimate for the number of students who own a cat?
+ 210
- 14
- 240
- 390
? Rational(14,40)*600
> $\frac{14}{40}=0.35$, and $0.35\cdot 600=210$.
Q easy: A random sample estimates the mean mass of the apples in an orchard at 150 grams, with a margin of error of 6 grams. Which is the plausible range for the mean mass of all the apples?
+ 144 to 156 grams
- 150 to 156 grams
- 147 to 153 grams
- 0 to 156 grams
? (150-6,150+6)==(144,156)
> Subtract and add the margin of error: $150-6=144$ and $150+6=156$.
Q easy: Which change would most likely make the margin of error of a survey smaller?
+ Asking a larger random sample
- Asking a smaller random sample
- Asking only friends
- Asking each person twice
> A larger random sample gives a more exact estimate.
Q easy: A researcher wants to know how many hours the students of a school sleep. She asks 50 students chosen at random from the school. What is the population?
+ All students of the school
- The 50 students
- All students in the country
- The number of hours of sleep
> The population is the whole group she wants to know about. The 50 students are the sample.
Q medium: In a random sample of 250 residents of a town, 62% want a new library. The margin of error is 6 percentage points. Which conclusion is best supported?
+ It is plausible that 60% of all residents of the town want a new library.
- Exactly 62% of all residents of the town want a new library.
- It is plausible that 70% of all residents of the town want a new library.
- At most 56% of all residents of the town want a new library.
? 62-6<=60<=62+6 and 70>68
> The plausible range is 56% to 68%. It contains 60% but not 70%.
Q medium: A random sample of 120 screws from a box of 5,000 has 3 bent screws. What is the best estimate for the number of bent screws in the box?
+ 125
- 42
- 150
- 360
? Rational(3,120)*5000
> $\frac{3}{120}=0.025$, and $0.025\cdot 5000=125$.
Q medium: The mean commute in a random sample of workers of a company is 32 minutes, with a margin of error of 3 minutes. Which statement is correct?
+ The mean commute of all workers of the company is plausibly between 29 and 35 minutes.
- Every worker of the company has a commute between 29 and 35 minutes.
- No worker of the company has a commute of 50 minutes.
- The mean commute of all workers in the country is between 29 and 35 minutes.
? (32-3,32+3)==(29,35)
> The margin of error belongs to the mean of the group from which the sample was taken, not to single workers or to other groups.
Q medium: Two random samples from the same population give these results. Sample 1: mean 48, margin of error 5. Sample 2: mean 50, margin of error 2. Which is the most likely reason for the difference in the margins of error?
+ Sample 2 was larger.
- Sample 1 was larger.
- Sample 2 had a larger mean.
- Sample 1 was not from the population.
> A smaller margin of error usually comes from a larger sample.
Q hard: A poll of randomly chosen voters gives candidate K 52% with a margin of error of 3 percentage points. Which conclusion is best supported?
+ It is plausible that K has the support of less than half of all voters.
- K has the support of more than half of all voters.
- K has the support of 55% of all voters.
- It is not plausible that K has the support of 54% of all voters.
? 52-3<50 and 54<=52+3
> The range is 49% to 55%. It contains values below 50%, so a majority is likely but not certain.
Q hard: Biologists mark 150 turtles and set them free. Later they catch 90 turtles, and 18 of them are marked. What is the best estimate for the number of turtles in the area?
+ 750
- 258
- 540
- 2,700
? 150/Rational(18,90)
> $\frac{18}{90}=\frac15$ of the turtles are marked. So 150 is about one fifth of all: $150\cdot 5=750$.
Q easy num: In a random sample of 80 customers, 28 paid in cash. What is the best estimate for the number who pay in cash among 2,000 customers?
+ 700
? Rational(28,80)*2000
> $\frac{28}{80}=0.35$, and $0.35\cdot 2000=700$.
Q medium num: An estimate for a mean has a margin of error of 2.5, and the plausible range goes from 41 to 46. What is the estimate?
+ 43.5
? Rational(41+46,2)
> The estimate is the middle of the range: $41+2.5=43.5$.
=== 2.10 Evaluating statistical claims
minutes: 45
obj: Tell an experiment from an observational study
obj: Decide whether a study can show cause and effect
obj: Decide to which group a result can be applied
## Can we believe it?

"People who drink tea live longer." Does the tea do it? This lesson has almost no calculation. It gives you two questions that answer every item of this type.

**Before you start:** finish lesson 2.9.

## The idea

:::definition Words to know
- **Observational study:** the researchers only watch or ask. They change nothing.
- **Experiment:** the researchers decide who gets which treatment.
- **Random selection:** who gets **into** the study is decided by chance.
- **Random assignment:** who gets **which treatment** is decided by chance.
- **Bias:** the sample does not represent the group, for example because only fans were asked.
:::

:::key Two questions, two answers
| Was there… | If yes, you may… |
|---|---|
| random **selection** from a group? | apply the result to **that whole group** |
| random **assignment** to treatments? | say that the treatment **caused** the difference |

If the answer is no, you may not.
:::

## Worked examples

:::example Observation
Researchers ask 500 randomly selected adults of a city about sleep and stress. Those who sleep more report less stress.

- Random selection: yes, so the link applies to the adults of the city.
- Random assignment: no, so we cannot say that sleep **reduces** stress. Perhaps less stress leads to better sleep.
:::

:::example Experiment with volunteers
60 volunteers are randomly assigned to app A or app B to learn words. Group A learns clearly more.

- Random assignment: yes, so app A caused the better result **for people like these volunteers**.
- Random selection: no, so we cannot be sure about all people.
:::

:::example Bias
A radio station asks its listeners to call in and vote on a new stadium. Only people who listen and care strongly will call. The result does not represent the city, no matter how many people call.
:::

## Guided practice

1. Students choose for themselves whether to join a study group. The group has better grades. Did the group cause it?
2. What would have to change so that a cause can be shown?

:::answer Check your work
1: we cannot tell. Students who join may already work harder. 2: students would have to be randomly assigned to the study group or to no group.
:::

## Independent practice

1. 100 patients are randomly selected from a hospital and randomly assigned to two treatments. Which conclusions are allowed?
2. A survey about public transport is done only at a bus stop. What is the problem?

:::answer Check your work
1: both: a cause can be shown, and the result applies to the patients of the hospital. 2: bias. People who never take the bus are left out.
:::

## SAT strategy

Underline two things in the text: **how people got into the study** and **who decided about the treatment**. Then drop every choice that claims a cause without random assignment, and every choice that names a larger group than the one the sample came from.

:::tip Calculator technique
You do not need one here. These are the fastest questions on the test if you use the two questions above. Save the time for a longer problem.
:::

:::warning Common mistakes
- "It was a random sample, so it shows a cause." Random **selection** says nothing about causes.
- "The sample was very large, so it must be right." A large biased sample is still biased.
- Applying a result from one school to all schools.
:::

:::challenge Take it further
In summer, both ice cream sales and swimming accidents go up. Does ice cream cause accidents? Name the third factor.
:::
:::answer Solution
No. Hot weather raises both. A third factor that affects both amounts is the usual reason why an observation cannot show a cause.
:::

## Summary

- Random selection: apply the result to the whole group.
- Random assignment: a cause can be shown.
- Neither: the result is only about the people in the study.

## Practice assignment

(a) Find a headline that claims a cause, such as "Chess makes children smarter". (b) Write down whether the study was an observation or an experiment. (c) Name a third factor that could explain the result. (d) Plan an experiment in 3 or 4 sentences that could show the cause.
--- quiz
Q easy: Researchers record how much coffee people drink and how well they sleep. They do not change anybody's habits. What kind of study is this?
+ An observational study
- An experiment with random assignment
- An experiment without random assignment
- A two-way table
> The researchers only observe. In an experiment they would decide who drinks coffee.
Q easy: A school wants to know what its students think about the cafeteria. Which sample is best?
+ 60 students chosen at random from a list of all students
- The first 60 students in the cafeteria line
- 60 students from one sports team
- 60 students who send in a complaint
> Only a random choice from the full list gives every student the same chance.
Q easy: What makes it possible to say that a treatment caused a difference?
+ Random assignment of the participants to the treatments
- A large number of participants
- Random selection of the participants from the population
- Asking the participants for their opinion
> Random assignment makes the groups alike apart from the treatment.
Q easy: An online shop asks visitors of its website to rate the website. Why might the result not represent all people in the country?
+ Only people who visit the website can answer.
- The survey is an experiment.
- The website has too many visitors.
- The visitors were randomly assigned.
> People who never use the website are left out, so the sample is biased.
Q medium: From all members of a gym, 80 were chosen at random. Those who train in the morning reported more energy than those who train in the evening. Which conclusion is best supported?
+ Among the members of the gym, morning training is associated with more energy.
- Training in the morning causes the members to have more energy.
- Among all adults, morning training is associated with more energy.
- Training in the evening causes the members to have less energy.
> The members were randomly selected, so the link applies to the gym. They chose their training time themselves, so no cause can be shown.
Q medium: 120 volunteers with headaches were randomly assigned to a new tablet or to a tablet without medicine. The new tablet group had clearly shorter headaches. Which conclusion is best supported?
+ The new tablet caused shorter headaches for the volunteers in the study.
- The new tablet will shorten the headaches of every person.
- There is a link, but no cause can be shown.
- The tablet without medicine caused longer headaches.
> Random assignment allows a cause. The volunteers were not randomly selected, so the result cannot be applied to everyone.
Q medium: A town has 8,000 households. The council sends a survey to 400 randomly selected households, and all of them answer. To which group can the results be applied?
+ All households in the town
- Only the 400 households
- All households in the country
- Only households that agree with the council
> The 400 were randomly selected from the households of the town, so the result can be applied to all of them.
Q medium: A newspaper prints a question and 12,000 readers send in an answer. Which statement about the result is true?
+ It may be biased, because the readers decided themselves whether to answer.
- It cannot be biased, because the sample is very large.
- It cannot be biased, because the readers were randomly selected.
- It shows a cause, because many readers answered.
> People with strong opinions are more likely to answer. A large sample does not remove this bias.
Q hard: A teacher wants to test whether music helps students to learn. Which plan allows the conclusion that music causes a difference for the students of her school?
+ Select 60 students of the school at random, and assign them at random to learn with or without music.
- Ask 60 randomly selected students of the school whether they learn with music, and compare their grades.
- Let 60 volunteers decide whether to learn with or without music, and compare their results.
- Let her own class learn with music and another class without music.
> A cause needs random assignment. A result for the whole school needs random selection. Only one plan has both.
Q hard: A study of 2,000 randomly selected adults in a state finds that people with larger gardens are healthier on average. Which is the best reason why this does not show that gardens improve health?
+ People were not randomly assigned to gardens, and another factor, such as income, may affect both.
- The sample of 2,000 adults is too small.
- The adults were not randomly selected.
- The study was carried out in only one state.
> The sample was random and large. But nobody assigned the gardens, so a third factor could explain the link.
Q medium num: In an experiment with 90 volunteers, twice as many people get the new treatment as the old one. How many get the new treatment?
+ 60
? 90*Rational(2,3)
> The volunteers are split in the ratio $2:1$, so $\frac23\cdot 90=60$ get the new treatment.
Q hard num: A survey is sent to 1,250 randomly selected people, and 38% of them answer. Of those who answer, 60% are in favor. How many people are known to be in favor?
+ 285
? 1250*Rational(38,100)*Rational(60,100)
> $0.38\cdot 1250=475$ people answer, and $0.60\cdot 475=285$ are in favor.
