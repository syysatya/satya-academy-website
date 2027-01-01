=== 10.1 Ratios, rates, and proportions
minutes: 45
obj: Solve problems with direct and inverse proportion, including squares
obj: Use one letter for the parts of a ratio when amounts change
obj: Combine worker, time and output in one rate
## One letter for all parts

A ratio of $4:5$ means $4k$ and $5k$. With this one letter $k$, nearly every hard ratio problem becomes a short equation, also when people join or leave.

**Before you start:** score at least 80% in lesson 6.1.

:::definition Quick review
- Direct proportion: $\frac yx$ stays the same. Inverse: $xy$ stays the same.
- Chain of ratios: make the shared part equal, then read off.
- Work: output = workers × time × rate of one worker.
- **New: squares.** "$y$ is proportional to $x^2$" means $\frac{y}{x^2}$ is constant. "Inversely proportional to the square of $d$" means $Id^2$ is constant.
:::

:::key Find the constant first
Use the complete pair of values to find the quotient or the product that never changes. Then use it for the second pair.
:::

## Worked examples

:::example People change
The ratio of adults to children is $3:4$. After 6 adults leave, it is $1:2$. So $\frac{3k-6}{4k}=\frac12$, which gives $6k-12=4k$ and $k=6$. There were 18 adults and 24 children.
:::

:::example Square
The braking distance is proportional to the square of the speed. At 20 miles per hour it is 24 feet. At 50 it is $24\cdot\left(\frac{50}{20}\right)^2=150$ feet.
:::

:::example Mixing two mixtures
5 liters with the ratio $2:3$ of oil to vinegar contain 2 liters of oil. 8 liters with $1:3$ contain 2 liters. Together: 4 liters of oil and 9 liters of vinegar.
:::

## Guided practice

1. $a:b=4:3$ and $b:c=2:5$. Find $a:c$.
2. 6 workers need 10 days for a job. After 4 days 3 more workers come. How many more days are needed?

:::answer Check your work
1: $8:6$ and $6:15$, so $8:15$. 2: $6\cdot6=36$ worker-days are left, and $\frac{36}{9}=4$ days.
:::

## Independent practice

1. $y$ is inversely proportional to $x^2$, and $y=18$ for $x=2$. Find $y$ for $x=6$.
2. If $\frac xy=\frac37$, find $\frac{x+y}{y-x}$.

:::answer Check your work
1: $18\cdot4=72$ and $\frac{72}{36}=2$. 2: take $x=3$, $y=7$: $\frac{10}{4}=\frac52$.
:::

## SAT strategy

If only a ratio is given, choose the simplest numbers that have it, such as $x=5$ and $y=2$. The value of any fraction in $x$ and $y$ of the same degree will be right.

:::tip Calculator technique
Type `(4x-8)/(5x+8)=1/2` and read the line for $k$. Then multiply back: the question wants people, not $k$.
:::

:::warning Common mistakes
- Adding ratios: $1:3$ and $2:3$ do not make $3:6$ unless the amounts fit.
- Forgetting to square the factor.
- Giving $k$ as the answer.
:::

:::challenge Take it further
Gold and silver are in the ratio $2:3$ in one ring and $3:2$ in another of the same mass. What is the ratio if both are melted together?
:::
:::answer Solution
Each ring has 5 equal parts: $2+3=5$ parts of gold and $3+2=5$ of silver. The ratio is $1:1$.
:::

## Summary

- Parts with one letter.
- Constant quotient or constant product.
- Count worker-days for work that changes.

## Practice assignment

(a) $2x:3y=4:9$: find $x:y$. (b) 8 taps fill a pool in 9 hours: how long do 6 need? (c) The force between magnets is inversely proportional to the square of the distance: what happens if the distance is halved? (d) The ratio of wins to losses is $5:3$. After 4 more losses it is $1:1$: how many wins?
--- quiz
Q easy: Eight identical tickets cost 92 dollars. What do 14 of these tickets cost, in dollars?
+ 161
- 150
- 184
- 147
? Rational(92*14,8)
> One ticket costs 11.50 dollars, and $14\cdot11.50=161$.
Q medium: The ratio of $a$ to $b$ is $3:4$, and $2a+b=50$. What is the value of $b$?
+ 20
- 15
- 5
- 25
? 4*solve(2*3*x+4*x-50,x)[0]
> With $a=3k$ and $b=4k$: $6k+4k=50$, so $k=5$ and $b=20$.
Q medium: If $\frac xy=\frac52$, what is the value of $\dfrac{3x-y}{x+y}$?
+ $\frac{13}{7}$
- $\frac{17}{7}$
- 2
- $\frac{13}{10}$
? Rational(3*5-2,5+2)
> Only the ratio counts, so take $x=5$ and $y=2$: $\frac{15-2}{7}$.
Q medium: Three workers pave 30 square meters in 4 hours. At the same rate, how many square meters do 5 workers pave in 6 hours?
+ 75
- 50
- 45
- 90
? Rational(30,12)*30
> One worker paves $\frac{30}{3\cdot4}=2.5$ square meters per hour. $5\cdot6\cdot2.5=75$.
Q hard: Jug A holds 8 liters of a drink with juice and water in the ratio $1:3$. Jug B holds 10 liters with juice and water in the ratio $2:3$. Both are poured together. What is the ratio of juice to water now?
+ $1:2$
- $3:4$
- $3:5$
- $1:3$
? Rational(2+4,6+6)==Rational(1,2)
> Juice: $2+4=6$ liters. Water: $6+6=12$ liters. The ratio is $6:12$.
Q hard: The quantity $y$ is proportional to the square of $x$. When $x=3$, $y=45$. What is $y$ when $x=5$?
+ 125
- 75
- 225
- 135
? Rational(45,9)*25
> $\frac{y}{x^2}=\frac{45}{9}=5$, so $y=5\cdot25$. The value 75 forgets the square.
Q hard: A gear with 24 teeth drives a gear with 40 teeth. The larger gear makes 90 turns per minute. How many turns per minute does the smaller gear make?
+ 150
- 54
- 106
- 216
? Rational(40*90,24)
> Teeth times turns is the same for both: $\frac{40\cdot90}{24}=150$. The smaller gear turns faster.
Q hard: The ratio of boys to girls in a camp is $4:5$. After 8 boys leave and 8 girls arrive, the ratio is $1:2$. How many children were in the camp at the start?
+ 72
- 8
- 36
- 64
? 9*solve(2*(4*x-8)-(5*x+8),x)[0]
> $\frac{4k-8}{5k+8}=\frac12$ gives $8k-16=5k+8$, so $k=8$. At the start there were $9k=72$.
Q hard: If $a:b=3:5$ and $b:c=2:7$, what is $a:c$?
+ $6:35$
- $3:7$
- $10:21$
- $5:12$
? Rational(3,5)*Rational(2,7)==Rational(6,35)
> Make $b$ equal: $a:b=6:10$ and $b:c=10:35$.
Q hard: The brightness of a lamp is inversely proportional to the square of the distance from it. At 4 meters the brightness is 50 units. What is it, in units, at 10 meters?
+ 8
- 20
- 125
- 3.2
? Rational(50*16,100)
> $50\cdot4^2=800$ stays the same, and $\frac{800}{10^2}=8$.
Q medium num: In the same time, machine A makes 5 parts and machine B makes 3. Together they made 216 parts. How many parts did machine A make?
+ 135
? Rational(216*5,8)
> 216 parts are 8 equal shares of 27. Machine A has 5 of them.
Q hard num: Twelve machines can finish an order in 8 days. After 3 days, 2 of the machines break down. How many more days do the other machines need to finish the order?
+ 6
? Rational(12*5,10)
> Work for $12\cdot5=60$ machine-days is left. 10 machines need 6 days.
=== 10.2 Unit conversion
minutes: 40
obj: Convert speeds, densities and other rates in two units at once
obj: Convert areas and volumes with squared and cubed factors
obj: Solve problems with several conversions in a chain
## Write the chain

Hard conversion problems are not deep. They are long. If you write every factor as a fraction with its units, the wrong order becomes visible at once, because the units do not cancel.

**Before you start:** score at least 80% in lesson 6.2.

:::definition Quick review
- A factor such as $\frac{1000\text{ m}}{1\text{ km}}$ equals 1. Choose the direction that cancels the old unit.
- Rates have two units. Convert the top and the bottom.
- Area: square the factor. Volume: cube it.
- **New: depth times area.** Rain of 0.5 inch on a roof is a volume: first bring both to the same unit.
- **New: scale models.** Scale $1:50$ means areas $1:50^2$ and volumes $1:50^3$.
:::

:::key Larger unit, smaller number
300 people per square mile are fewer per square kilometer, because a square kilometer is smaller. Use this check every time.
:::

## Worked examples

:::example Two units at once
90 kilometers per hour $=\frac{90\cdot1000}{3600}=25$ meters per second.
:::

:::example Rain
2 inches of rain fall on a garden of 60 by 50 feet. The volume is $3000\cdot\frac{2}{12}=500$ cubic feet.
:::

:::example Density
1.2 grams per cubic centimeter: one cubic meter has $100^3=1{,}000{,}000$ cubic centimeters, so 1,200,000 grams, which are 1,200 kilograms per cubic meter.
:::

## Guided practice

1. A tap drips 4 milliliters every 10 seconds. How many liters is that per hour?
2. A model of a statue has the scale $1:10$ and needs 30 grams of paint. How much does the statue need?

:::answer Check your work
1: 360 times 4 milliliters are 1.44 liters. 2: an area, so $30\cdot100=3000$ grams.
:::

## Independent practice

1. Change 88 feet per second into miles per hour. (1 mile = 5,280 feet)
2. A plane uses 2.5 liters of fuel per kilometer and flies 800 kilometers per hour. How much fuel does it use in 90 minutes?

:::answer Check your work
1: $\frac{88\cdot3600}{5280}=60$. 2: 1,200 kilometers, so 3,000 liters.
:::

## SAT strategy

The question gives you every conversion that you need, usually in brackets at the end. If you did not use one of them, or used one twice, ask why. For areas you use it twice, and for volumes three times.

:::tip Calculator technique
Type the whole chain in one line, such as `72*1000/3600`. Do not round in the middle. Round only when the question asks for it.
:::

:::warning Common mistakes
- Using 3 instead of 9 for square yards to square feet.
- Multiplying inches by square feet.
- Converting only the top of a rate.
:::

:::challenge Take it further
A car needs 30 miles per gallon. How many liters is that per 100 kilometers? (1 mile = 1.6 kilometers, 1 gallon = 3.8 liters, one decimal)
:::
:::answer Solution
48 kilometers need 3.8 liters, so 100 kilometers need $\frac{3.8\cdot100}{48}\approx7.9$ liters.
:::

## Summary

- Fractions with units, and the units cancel.
- Square for areas, cube for volumes.
- Check whether the number should grow or shrink.

## Practice assignment

(a) 0.8 kilograms per liter in grams per milliliter; (b) 5 centimeters of snow on 2 square kilometers: how many cubic meters? (c) A snail moves 1.5 millimeters per second: how many meters per hour? (d) Gold costs 60 dollars per gram: what does a cube with a side of 1 centimeter cost? (19.3 grams per cubic centimeter)
--- quiz
Q easy: How many seconds are in 3.5 hours?
+ 12,600
- 210
- 1,260
- 21,000
? Rational(7,2)*3600
> One hour has 3,600 seconds, and $3.5\cdot3600=12600$.
Q medium: A car drives at 72 kilometers per hour. What is its speed in meters per second? (1 kilometer = 1,000 meters)
+ 20
- 1.2
- 259.2
- 200
? Rational(72*1000,3600)
> 72,000 meters in 3,600 seconds.
Q medium: A rectangular field is 660 feet long and 330 feet wide. What is its area, in acres? (1 acre = 43,560 square feet)
+ 5
- 0.2
- 2.5
- 10
? Rational(660*330,43560)
> $660\cdot330=217800$ square feet, and $\frac{217800}{43560}=5$.
Q medium: A car uses 8 liters of fuel per 100 kilometers. About how many gallons does it use for 475 kilometers? (1 gallon = 3.8 liters)
+ 10
- 38
- 144.4
- 12.5
? Rational(475*8,100)/Rational(38,10)
> It uses $4.75\cdot8=38$ liters, and $\frac{38}{3.8}=10$.
Q hard: Aluminum has a density of 2.7 grams per cubic centimeter. What is its density in kilograms per cubic **meter**?
+ 2,700
- 2.7
- 0.0027
- 270
? Rational(27,10)*100**3/1000
> A cubic meter has $100^3$ cubic centimeters, so 2,700,000 grams, which are 2,700 kilograms.
Q hard: A ship sails at 20 knots. One knot is 1.15 miles per hour. How many miles does the ship sail in 45 minutes?
+ 17.25
- 15
- 23
- 13.04
? 20*Rational(115,100)*Rational(3,4)
> $20\cdot1.15=23$ miles per hour, and $23\cdot\frac34=17.25$.
Q hard: Half an inch of rain falls on a flat roof of 30 feet by 40 feet. About how many gallons of water is that? (1 foot = 12 inches, 1 cubic foot = 7.5 gallons)
+ 375
- 4,500
- 80
- 50
? 1200*Rational(1,24)*Rational(15,2)
> Half an inch is $\frac{1}{24}$ foot. The volume is $\frac{1200}{24}=50$ cubic feet, and $50\cdot7.5=375$.
Q hard: A region has 300 people per square mile. Which is closest to its population density in people per square kilometer? (1 mile = 1.6 kilometers)
+ 117
- 188
- 480
- 768
? abs(300/Rational(256,100)-117)<1
> One square mile is $1.6^2=2.56$ square kilometers, and $\frac{300}{2.56}\approx117$.
Q hard: A model of a water tank is built at the scale $1:50$. The model holds 0.2 liters. How many cubic meters does the real tank hold? (1 cubic meter = 1,000 liters)
+ 25
- 0.01
- 0.5
- 2.5
? Rational(2,10)*50**3/1000
> Volumes grow by $50^3=125000$: $0.2\cdot125000=25000$ liters.
Q hard: Carpet X costs 18 dollars per square **yard**, and carpet Y costs 2.25 dollars per square **foot**. How many dollars does a customer save with carpet X for 300 square feet? (1 yard = 3 feet)
+ 75
- 1,125
- 25
- 225
? 300*Rational(9,4)-Rational(300,9)*18
> Carpet X costs $\frac{18}{9}=2$ dollars per square foot. The difference is $0.25\cdot300=75$.
Q medium num: A wheel has a circumference of 2.2 meters. How many full turns does it make on a distance of 3.3 kilometers?
+ 1500
? Rational(33000,22)
> $\frac{3300}{2.2}=1500$.
Q hard num: A broken tap loses 5 milliliters of water every 12 seconds. How many liters does it lose in one day? (1 liter = 1,000 milliliters)
+ 36
? Rational(86400,12)*5/1000
> A day has 86,400 seconds, which are 7,200 times 12 seconds. $7200\cdot5=36000$ milliliters.
=== 10.3 Percentages
minutes: 45
obj: Work with unknown percents and percent changes that follow each other
obj: Use the part that does not change in drying and mixing problems
obj: Tell percent and percentage points apart
## Percent of what?

Nearly every wrong answer in this lesson comes from the wrong base. 20% of the old price and 20% of the new price are different numbers. Write "of what" next to every percent sign.

**Before you start:** score at least 80% in lesson 6.3.

:::definition Quick review
- Increase by $p\%$: factor $1+\frac{p}{100}$. Decrease: $1-\frac{p}{100}$.
- Several changes: multiply the factors.
- Back to the start: divide by the factor.
- **New: percentage points.** From 8% to 6% is a fall of 2 percentage **points**, but of 25 **percent**, because $\frac28=25\%$.
- **New: the part that stays.** When fruit dries, only the water changes. The dry part stays the same.
:::

:::key Unknown percent twice
Up by $p\%$ and then down by $p\%$ gives the factor $\left(1+\frac p{100}\right)\left(1-\frac p{100}\right)=1-\frac{p^2}{10000}$. It is always a loss.
:::

## Worked examples

:::example Drying
50 kilograms of mushrooms are 92% water. They are dried until they are 20% water. The dry part is $8\%\cdot50=4$ kilograms. Afterward it is 80% of the mass, so the mass is $\frac{4}{0.8}=5$ kilograms.
:::

:::example Two discounts
30% off and then 5 dollars off cost the same as 40% off. $0.7p-5=0.6p$, so $p=50$.
:::

:::example The second change
Sales rise by 56% over two years, and by 30% in the first. The second factor is $\frac{1.56}{1.3}=1.2$: 20%.
:::

## Guided practice

1. $a$ is 20% less than $b$, and $b$ is 25% greater than $c$. Compare $a$ and $c$.
2. 24% of $x$ is 60% of 30. Find $x$.

:::answer Check your work
1: $a=0.8\cdot1.25c=c$. They are equal. 2: $0.24x=18$, so 75.
:::

## Independent practice

1. A bank's rate rises from 2% to 3%. Describe the change in two ways.
2. A salesman gets 10% of the sales over 5,000 dollars. He got 340 dollars. What were his sales?

:::answer Check your work
1: one percentage point, or 50 percent. 2: $5000+3400=8400$ dollars.
:::

## SAT strategy

No start value? Use 100. Then every percent change is a simple number, and the final result is already the percent. If two quantities are compared, put 100 for the one after the word "of" or "than".

:::tip Calculator technique
Type factors, not percents: `100*1.1*1.2`. For an unknown percent type `(1+x/100)(1-x/100)=0.96` and take the positive solution.
:::

:::warning Common mistakes
- Adding the percents of two changes.
- Taking "25% less than $b$" as $b-25$.
- Calling 2 percentage points "2 percent".
:::

:::challenge Take it further
A shop mixes up two signs. It gives 20% off and then adds 10% tax, instead of first the tax and then the discount. Who wins?
:::
:::answer Solution
Nobody: $0.8\cdot1.1=1.1\cdot0.8$. The order does not matter.
:::

## Summary

- Name the base of every percent.
- Multiply factors, divide to go back.
- Percentage points are differences of percents.

## Practice assignment

(a) The price of a ticket rises by 12% to 84 dollars: what was it before? (b) 200 grams of a 5% salt solution: how much water must evaporate to get 8%? (c) A share falls by 20% three times: what is the total loss in percent? (d) Find a newspaper sentence with a percent and write down its base.
--- quiz
Q easy: 84 is 120% of which number?
+ 70
- 100.8
- 64
- 67.2
? 84/Rational(12,10)
> $1.2n=84$, so $n=70$.
Q medium: A number is increased by 25%. By what percent must the result be decreased to return to the original number?
+ 20%
- 25%
- 75%
- 80%
? 1-1/Rational(5,4)==Rational(1,5)
> Take 100: it becomes 125. Going back is 25 of 125, which is 20%.
Q medium: If 60% of $x$ is equal to 45% of 80, what is the value of $x$?
+ 60
- 21.6
- 36
- 107
? Rational(45*80,60)
> $45\%$ of 80 is 36, and $\frac{36}{0.6}=60$.
Q medium: A jacket costs 120 dollars. It is sold at 25% off, and then a tax of 8% is added to the reduced price. What does the customer pay, in dollars?
+ 97.20
- 99.60
- 90.00
- 82.80
? 120*Rational(3,4)*Rational(108,100)
> $120\cdot0.75\cdot1.08=90\cdot1.08=97.20$.
Q hard: 100 kilograms of fresh fruit are 90% water. The fruit is dried until it is 60% water. What is its mass then, in kilograms?
+ 25
- 70
- 40
- 16.7
? 10/Rational(4,10)
> The dry part is 10 kilograms and stays the same. Now it is 40% of the mass, and $\frac{10}{0.4}=25$.
Q hard: A price is increased by $p$% and then decreased by $p$%. The final price is 4% lower than the first one. What is the value of $p$, if $p>0$?
+ 20
- 4
- 2
- 16
? max(solve((1+x/100)*(1-x/100)-Rational(96,100),x))
> $1-\frac{p^2}{10000}=0.96$ gives $p^2=400$.
Q hard: The population of a town grew by 32% over two years. It grew by 10% in the first year. By what percent did it grow in the second year?
+ 20%
- 22%
- 16%
- 12%
? Rational(132,110)==Rational(12,10)
> The factors multiply: $\frac{1.32}{1.1}=1.2$.
Q hard: The number $a$ is 40% less than $b$, and $b$ is 50% greater than $c$. What percent of $c$ is $a$?
+ 90%
- 110%
- 60%
- 30%
? Rational(6,10)*Rational(15,10)==Rational(9,10)
> $a=0.6b=0.6\cdot1.5c=0.9c$.
Q hard: A coupon takes 20% off the price of a bag and then another 10 dollars off. This is the same as 30% off the original price. What is the original price, in dollars?
+ 100
- 50
- 33.33
- 90
? solve(Rational(8,10)*x-10-Rational(7,10)*x,x)[0]
> $0.8p-10=0.7p$, so $0.1p=10$.
Q hard: The unemployment rate of a city fell from 8% to 6%. Which statement is correct?
+ It fell by 2 percentage points, which is a decrease of 25%.
- It fell by 2%.
- It fell by 25 percentage points.
- It fell by 2 percentage points, which is a decrease of 2%.
? Rational(8-6,8)==Rational(1,4)
> The difference of the rates is 2 points. Compared with the old rate, this is $\frac28=25\%$.
Q medium num: 35% of 40% of a number is 42. What is the number?
+ 300
? 42/(Rational(35,100)*Rational(4,10))
> $0.35\cdot0.4=0.14$, and $\frac{42}{0.14}=300$.
Q hard num: A saleswoman earns 800 dollars per month plus 12% of the part of her sales that is greater than 3,000 dollars. Last month she earned 1,250 dollars. What were her sales, in dollars?
+ 6750
? 3000+450/Rational(12,100)
> The commission is 450 dollars, so $\frac{450}{0.12}=3750$ dollars lie over the first 3,000.
=== 10.4 Center, spread, and shape of distributions
minutes: 45
obj: Use sums to solve hard problems about means
obj: Predict how changes of the data affect mean, median, range and standard deviation
obj: Build a data set that fits given conditions
## Think in sums

A mean hides a sum. As soon as you write the sum, groups can be joined, values corrected and missing numbers found. For the standard deviation no formula is needed: ask how far the values lie from the mean.

**Before you start:** score at least 80% in lesson 6.4.

:::definition Quick review
- Sum = mean × number of values.
- Median: the middle value, or the mean of the two middle ones.
- Standard deviation: the typical distance from the mean. Close together means small.
- Add a number to all values: center moves, spread stays. Multiply all: both are multiplied.
- **New: adding values at the mean** makes the standard deviation smaller.
- **New: building a set.** Write empty places, fill in the median and the mode, then use the sum.
:::

:::key One wrong value
If one of $n$ values changes by $d$, the mean changes by $\frac dn$. You need nothing else.
:::

![A dot plot of 9 values from 2 to 6, highest at 4](/course-img/digital-sat-math/10-4-dots.svg)

## Worked examples

:::example Add values
The data in the figure have the mean 4. If two more values 4 are added, the mean stays 4, but more values lie right at the mean. So the standard deviation falls.
:::

:::example Build a set
Five different positive integers have the median 10 and the mean 9. What is the largest possible value? The sum is 45. Make the others small: 1, 2, 10, 11. The largest is $45-24=21$.
:::

:::example Weighted mean
10 tests have the mean 70 and 15 tests the mean 80. Together: $\frac{700+1200}{25}=76$.
:::

## Guided practice

1. 20 values have the mean 31. One value, 49, should be 29. Find the right mean.
2. All values are multiplied by 3, and then 2 is subtracted. The old standard deviation was 5. What is the new one?

:::answer Check your work
1: the change is $-\frac{20}{20}=-1$, so 30. 2: $3\cdot5=15$. Subtracting has no effect.
:::

## Independent practice

1. The mean of 6 numbers is 14. Two of them have the mean 20. What is the mean of the other four?
2. A set has 8 different values. The largest is removed. What happens to the median?

:::answer Check your work
1: $\frac{84-40}{4}=11$. 2: it was between the 4th and 5th value, and now it is the 4th, so it falls.
:::

## SAT strategy

"Must be true" questions about median and mean: build one tiny example, such as 1, 2, 3, and change it as described. One example can remove three choices.

:::tip Calculator technique
`mean([2,3,3,4])`, `median(...)` and `stdev(...)` work in the calculator. For a frequency table, type the sum of the products divided by the sum of the counts.
:::

:::warning Common mistakes
- Averaging two means of groups with different sizes.
- Dividing by the number of rows in a frequency table.
- Believing that a larger range always means a larger standard deviation.
:::

:::challenge Take it further
Five numbers have the mean, the median and the only mode 7, and the range is 10. Find such a set.
:::
:::answer Solution
For example 2, 7, 7, 7, 12: the sum is 35, and the range is 10.
:::

## Summary

- Work with sums.
- Spread is the distance from the mean.
- Fill in the places of an ordered set.

## Practice assignment

(a) The mean of 12 numbers is 25. Three numbers with the mean 29 are added: find the new mean. (b) Write two sets with the same mean and range, but different standard deviations. (c) Six positive integers have the median 5: what is the least possible mean? (d) What happens to mean and median if the largest of 9 values is doubled?
--- quiz
Q easy: Ten values are in order from least to greatest. The fifth value is 14, and the sixth is 19. What is the median?
+ 16.5
- 14
- 19
- 5.5
? Rational(14+19,2)
> With an even number of values, the median is the mean of the two middle ones.
Q medium: In a course, 12 students of class A have a mean score of 80, and 18 students of class B have a mean score of 90. What is the mean score of all 30 students?
+ 86
- 85
- 84
- 87
? Rational(12*80+18*90,30)
> The sums are 960 and 1,620, together 2,580. $\frac{2580}{30}=86$.
Q medium: All four data sets have a mean of 15. Which one has the greatest standard deviation?
+ 5, 5, 25, 25
- 14, 15, 15, 16
- 10, 15, 15, 20
- 5, 15, 15, 25
? 4*10**2>2*10**2>2*5**2>2
> In the first set every value is 10 away from the mean. In the others, some or all values lie closer.
Q medium: A data set has a mean of 11 and a range of 6. Each value is multiplied by 2, and then 3 is added. What are the new mean and the new range?
+ Mean 25 and range 12
- Mean 25 and range 15
- Mean 22 and range 12
- Mean 25 and range 6
? (2*11+3,2*6)==(25,12)
> Adding 3 moves all values by the same amount, so it does not change the range.
Q hard: Five positive integers have a median of 8, a mean of 7, and 12 as their only mode. What is the least of the five integers?
+ 1
- 2
- 3
- 5
? {min(a,b) for a in range(1,8) for b in range(1,8) if a!=b and a+b+8+12+12==35}=={1}
> The set is $a, b, 8, 12, 12$ with the sum 35, so $a+b=3$. This gives 1 and 2.
Q hard: The mean of 30 values was calculated as 50. Then a mistake was found: one value was entered as 56 but should be 65. What is the correct mean?
+ 50.3
- 59
- 50.9
- 49.7
? 50+Rational(9,30)
> The sum grows by 9, so the mean grows by $\frac{9}{30}=0.3$.
Q hard: The table shows the values of a data set.

| Value | 1 | 2 | 3 | 4 | 12 |
|---|---|---|---|---|---|
| Frequency | 4 | 6 | 5 | 3 | 2 |

By how much is the mean greater than the median?
+ 0.85
- 0.35
- 1.4
- 1.35
? Rational(4+12+15+12+24,20)-Rational(5,2)
> The mean is $\frac{67}{20}=3.35$. The 10th and 11th values are 2 and 3, so the median is 2.5.
Q hard: A data set has 9 different values and a median of 20. A tenth value that is greater than all the others is added. Which statement must be true?
+ The new median is greater than 20.
- The new median is 20.
- The new median is 25.
- The new mean is greater than 20.
> The new median is the mean of the fifth value, 20, and the sixth, which is greater than 20.
Q hard: The dot plot shows 9 values.

![A dot plot of 9 values from 2 to 6, highest at 4](/course-img/digital-sat-math/10-4-dots.svg)

Two more values, both 4, are added. What happens to the mean and the standard deviation?
+ The mean stays the same, and the standard deviation decreases.
- The mean stays the same, and the standard deviation increases.
- Both stay the same.
- The mean increases, and the standard deviation decreases.
? sum([2,3,3,4,4,4,5,5,6])==36 and Rational(12,11)<Rational(12,9)
> The mean is 4. The new values lie exactly at the mean, so the typical distance from it becomes smaller.
Q hard: The mean of $x$, $y$ and $z$ is 12. The mean of $x$, $y$, $z$, $v$ and $w$ is 15. What is the mean of $v$ and $w$?
+ 19.5
- 18
- 39
- 16.5
? Rational(75-36,2)
> The sums are 75 and 36. The difference, 39, is $v+w$.
Q medium num: The mean of four consecutive odd integers is 24. What is the greatest of them?
+ 27
? solve(4*x-12-96,x)[0]
> The numbers lie evenly around 24: 21, 23, 25 and 27.
Q hard num: The 20 students of a class have a mean score of 74. The 12 students who passed have a mean score of 82. What is the mean score of the other 8 students?
+ 62
? Rational(20*74-12*82,8)
> $1480-984=496$, and $\frac{496}{8}=62$.
=== 10.5 Data representations
minutes: 45
obj: Find medians and limits for the mean in a histogram
obj: Compare box plots and decide what they do not show
obj: Find missing frequencies from a mean
## What the picture hides

A histogram hides the exact values, and a box plot hides the number of values and the mean. Hard questions ask what you can still say for sure. Think of the smallest and the largest possible case.

**Before you start:** score at least 80% in lesson 6.5.

:::definition Quick review
- Histogram: count from the left to find the interval of the median.
- Box plot: each of the four parts holds about 25% of the data.
- Interquartile range: $Q_3-Q_1$.
- **New: limits for the mean.** Put every value at the left end of its interval for the least possible mean. Put it at the right end for an upper limit.
- **New: relative frequency.** The bars show fractions of the total. They add up to 1.
:::

:::key Missing frequency
Multiply each value by its count, add, and set the sum equal to mean × total count. The unknown $k$ is in both places.
:::

![A histogram of 40 travel times with the counts 6, 10, 14, 8 and 2](/course-img/digital-sat-math/10-5-hist.svg)

## Worked examples

:::example Median interval
In the histogram, the 20th and 21st of the 40 values decide. The first two bars hold 16 values, and the third goes up to 30. So the median lies between 20 and 30.
:::

:::example Limits of the mean
For three intervals 0–10, 10–20 and 20–30 with the counts 2, 5 and 3, the least possible mean is $\frac{0\cdot2+10\cdot5+20\cdot3}{10}=11$.
:::

:::example Missing count
The values 1, 2 and 5 have the counts 4, $k$ and 2, and the mean is 2.2. $4+2k+10=2.2(6+k)$ gives $14+2k=13.2+2.2k$, so $0.2k=0.8$ and $k=4$.
:::

## Guided practice

1. What fraction of the people in the histogram travel less than 20 minutes?
2. A box plot has the quartiles 30 and 50 and stands for 60 values. About how many are at most 50?

:::answer Check your work
1: $\frac{16}{40}=\frac25$. 2: three quarters: 45.
:::

## Independent practice

1. The bars of a relative frequency histogram have the heights 0.1, 0.35, $x$ and 0.2. Find $x$.
2. Can two different data sets have the same box plot?

:::answer Check your work
1: $1-0.65=0.35$. 2: yes. Only five numbers are fixed.
:::

## SAT strategy

With statements to choose from, ask of each one: can I read this, or do I only believe it? Box plots never show the mean or the number of values. Histograms never show single values.

:::tip Calculator technique
For a frequency table type `(1*5+2*x+3*8+4*3)/(16+x)=2.5`. The calculator gives the missing count.
:::

:::warning Common mistakes
- Taking a longer part of a box plot for more data.
- Counting a bar twice when you look for the median.
- Using the heights of the bars as values.
:::

:::challenge Take it further
What is the greatest possible range of the data in the histogram, if all values are whole numbers and 50 is not included?
:::
:::answer Solution
From 0 to 49: the range can be at most 49.
:::

## Summary

- Count to the middle for the median.
- Ends of the intervals give limits.
- Longer part of a box: more spread, not more data.

## Practice assignment

(a) Find the upper limit for the mean of the histogram above. (b) Draw two box plots with the same range and different interquartile ranges. (c) The values 0, 1, 2 and 3 have the counts 6, 8, $k$ and 2, and the mean is 1.25: find $k$. (d) Write one true and one doubtful statement about the box plots of two classes.
--- quiz
Q easy: The histogram shows the travel times of 40 people, in minutes.

![A histogram of 40 travel times with the counts 6, 10, 14, 8 and 2](/course-img/digital-sat-math/10-5-hist.svg)

How many people travel at least 30 minutes?
+ 10
- 8
- 2
- 24
? 8+2
> The last two bars have the heights 8 and 2.
Q medium: The histogram shows the travel times of 40 people, in minutes.

![A histogram of 40 travel times with the counts 6, 10, 14, 8 and 2](/course-img/digital-sat-math/10-5-hist.svg)

In which interval does the median lie?
+ From 20 to 30 minutes
- From 10 to 20 minutes
- From 30 to 40 minutes
- It cannot be decided.
? 6+10<20 and 6+10+14>=21
> The 20th and 21st values count. 16 values lie in the first two bars, and 30 in the first three.
Q medium: The box plots show the points of the players of two teams.

![Two box plots: team A with 10, 20, 25, 40, 50 and team B with 15, 22, 30, 34, 45](/course-img/digital-sat-math/10-5-boxes.svg)

How much greater is the interquartile range of team A than that of team B?
+ 8
- 10
- 5
- 6
? (40-20)-(34-22)
> Team A: $40-20=20$. Team B: $34-22=12$.
Q medium: The box plots show the points of the players of two teams.

![Two box plots: team A with 10, 20, 25, 40, 50 and team B with 15, 22, 30, 34, 45](/course-img/digital-sat-math/10-5-boxes.svg)

About what percent of the players of team A have between 20 and 25 points?
+ 25%
- 5%
- 12.5%
- 50%
? 50-25==25
> Between the first quartile and the median lies one quarter of the data, however short this part is.
Q hard: The histogram shows the travel times of 40 people, in minutes. Each bar includes its left end but not its right end.

![A histogram of 40 travel times with the counts 6, 10, 14, 8 and 2](/course-img/digital-sat-math/10-5-hist.svg)

What is the least possible mean of the 40 times?
+ 17.5
- 22.5
- 20
- 27.5
? Rational(0*6+10*10+20*14+30*8+40*2,40)
> Put every value at the left end: $\frac{0+100+280+240+80}{40}=\frac{700}{40}$.
Q hard: The box plots show the points of the players of two teams.

![Two box plots: team A with 10, 20, 25, 40, 50 and team B with 15, 22, 30, 34, 45](/course-img/digital-sat-math/10-5-boxes.svg)

Which statement is supported by the box plots?
+ The points of team A are more spread out, but team B has the greater median.
- Team A has the greater mean.
- Team B has more players than team A.
- More than half of the players of team A have more than 30 points.
? 50-10>45-15 and 30>25
> Range and interquartile range are greater for A, and the medians are 25 and 30. Box plots show neither the mean nor the number of players.
Q hard: The table shows a data set with a mean of 2.5.

| Value | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Frequency | 5 | $k$ | 8 | 3 |

What is the value of $k$?
+ 2
- 4
- 5
- 1
? solve(41+2*x-Rational(5,2)*(16+x),x)[0]
> $5+2k+24+12=2.5(16+k)$ gives $41+2k=40+2.5k$, so $0.5k=1$.
Q hard: A data set has 15 different values. Two new values are added: one is less than the least value, and the other is greater than the greatest value. Which of these **cannot** change?
+ The median
- The mean
- The range
- The interquartile range
> One value is added on each side, so the middle value stays in the middle.
Q hard: A relative frequency histogram has the intervals 0–10, 10–20, 20–30, 30–40 and 40–50 with the heights 0.15, 0.25, 0.30, 0.20 and 0.10. What fraction of the values that are at least 20 are at least 30?
+ $\frac{1}{2}$
- $\frac{3}{10}$
- $\frac{3}{5}$
- $\frac{1}{3}$
? Rational(30,60)
> At least 20: $0.3+0.2+0.1=0.6$. At least 30: 0.3. The fraction is $\frac{0.3}{0.6}$.
Q hard: 40 students of grade 9 read 3 books on average, 60 students of grade 10 read 5, and $n$ students of grade 11 read 4. The mean for all students is 4.1 books. What is the value of $n$?
+ 100
- 50
- 10
- 200
? solve(120+300+4*x-Rational(41,10)*(100+x),x)[0]
> $420+4n=410+4.1n$ gives $0.1n=10$.
Q medium num: In the histogram of 40 travel times, the bar from 0 to 10 minutes has the height 6. What percent of the 40 people does this bar stand for?
+ 15
? Rational(600,40)
> $\frac{6}{40}=0.15=15\%$.
Q hard num: A box plot stands for 240 values that are all different. About how many of them are greater than the first quartile?
+ 180
? 240*Rational(3,4)
> Three of the four parts lie above the first quartile: $\frac34\cdot240$.
