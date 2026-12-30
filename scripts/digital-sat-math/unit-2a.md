=== 2.1 Ratios, rates, and proportions
minutes: 50
obj: Write and simplify ratios, and tell part-to-part from part-to-whole
obj: Solve proportions by cross-multiplying or with a unit rate
obj: Split a total in a given ratio
## Comparing by division

Recipes, maps, speeds and prices all compare two amounts by dividing them. Most of these questions take two steps, so they are quick marks when you set them up well.

**Before you start:** you should be able to simplify fractions and solve an equation such as $\frac{x}{12}=\frac{5}{4}$.

## The idea

:::definition Words to know
- **Ratio:** compares two amounts, such as $3:5$ or $\frac35$.
- **Part-to-part:** 3 red to 5 blue. **Part-to-whole:** 3 red out of 8.
- **Rate:** a ratio of different units, such as miles per hour.
- **Unit rate:** the amount for **one**, such as 60 miles in 1 hour.
- **Proportion:** two equal ratios, $\dfrac ab=\dfrac cd$, so $ad=bc$.
:::

:::key Two ways to solve
1. **Unit rate:** divide to find the amount for one, then multiply.
2. **Proportion:** keep the same unit in the same place on both sides, then cross-multiply.
:::

## Worked examples

:::example Unit rate
A printer prints 84 pages in 6 minutes. How many pages does it print in 11 minutes?

1. In one minute: $84\div 6=14$ pages.
2. In 11 minutes: $14\cdot 11=154$ pages.
:::

:::example Proportion
On a map, 3 centimeters stand for 40 kilometers. Two towns are 10.5 centimeters apart on the map. What is the real distance?

1. $\dfrac{3}{40}=\dfrac{10.5}{d}$, with centimeters on top on both sides.
2. $3d=420$, so $d=140$ kilometers.
:::

:::example Splitting a total
Ana and Ben share 91 dollars in the ratio $4:3$. How much does Ana get?

1. There are $4+3=7$ equal parts.
2. One part is $91\div 7=13$ dollars.
3. Ana gets $4\cdot 13=52$ dollars. Ben gets 39. Check: $52+39=91$. ✓
:::

## Guided practice

1. A class has 12 girls and 18 boys. What is the ratio of girls to **all** students?
2. 5 pounds of rice cost 8 dollars. What do 12 pounds cost?

:::answer Check your work
1: the whole is 30, so $\frac{12}{30}=\frac25$. The ratio $12:18$ would be girls to boys. 2: one pound costs 1.60 dollars, so 12 pounds cost 19.20 dollars.
:::

## Independent practice

1. A car uses 9 gallons for 288 miles. How far does it go on 14 gallons?
2. Paint is mixed blue to yellow in the ratio $5:2$. How much yellow goes with 35 liters of blue?

:::answer Check your work
1: 32 miles per gallon, so 448 miles. 2: 35 is 5 parts, so one part is 7 and the yellow is 14 liters.
:::

## SAT strategy

Write the units next to the numbers before you calculate. If the units are in different places on the two sides, turn one fraction over. Then ask whether the answer should be larger or smaller. This catches most mistakes.

:::tip Calculator technique
You can type a proportion into the graphing calculator as it is, with $x$ for the unknown: `3/40 = 10.5/x`. A vertical line appears at the answer, $x=140$.
:::

:::warning Common mistakes
- Using part-to-part when the question gives the total.
- Adding instead of multiplying: from $3:5$, the ratio $6:8$ is not equal, but $6:10$ is.
- Swapping the units on one side of the proportion.
:::

:::challenge Take it further
The ratio of $a$ to $b$ is $2:3$, and the ratio of $b$ to $c$ is $4:5$. What is the ratio of $a$ to $c$?
:::
:::answer Solution
$\dfrac ac=\dfrac ab\cdot\dfrac bc=\dfrac23\cdot\dfrac45=\dfrac{8}{15}$, so the ratio is $8:15$.
:::

## Summary

- Decide first: part-to-part or part-to-whole.
- Unit rate: find one, then multiply.
- For a split, add the parts and divide the total by the sum.

## Practice assignment

(a) 7 tickets cost 101.50 dollars: find the cost of 4. (b) Split 240 in the ratio $5:3$. (c) A recipe for 6 people uses 450 grams of pasta: how much for 10? (d) A scale model is $1:24$, and the real car is 4.8 meters long: find the model's length in centimeters.
--- quiz
Q easy: The ratio of cats to dogs at a shelter is $3:4$. There are 28 dogs. How many cats are there?
+ 21
- 12
- 27
- 37
? 28*Rational(3,4)
> 28 dogs are 4 parts, so one part is 7. The cats are $3\cdot 7=21$.
Q easy: A machine fills 135 bottles in 9 minutes. At this rate, how many bottles does it fill in 20 minutes?
+ 300
- 146
- 180
- 270
? 135/9*20
> One minute: $135\div 9=15$ bottles. In 20 minutes: $15\cdot 20=300$.
Q easy: What value of $x$ satisfies $\frac{x}{15}=\frac{8}{20}$?
+ 6
- 3
- 10
- 37.5
? solve(x/15-Rational(8,20),x)[0]
> $20x=120$, so $x=6$.
Q easy: A bag has 6 red and 9 green marbles. What fraction of the marbles are red?
+ $\frac{2}{5}$
- $\frac{2}{3}$
- $\frac{3}{5}$
- $\frac{1}{6}$
? Rational(6,15)
> The whole is $6+9=15$, so $\frac{6}{15}=\frac25$. The fraction $\frac23$ compares red with green.
Q medium: Two friends share a prize of 360 dollars in the ratio $5:7$. How much more does one friend get than the other, in dollars?
+ 60
- 30
- 150
- 210
? 360*Rational(7-5,12)
> There are 12 parts of 30 dollars. The difference is $7-5=2$ parts, which is 60 dollars.
Q medium: On a drawing, 2 inches stand for 15 feet. A room is 5.2 inches long on the drawing. What is its real length, in feet?
+ 39
- 18.2
- 78
- 34.5
? Rational(52,10)*15/2
> One inch stands for 7.5 feet, and $5.2\cdot 7.5=39$.
Q medium: A runner covers 2.5 miles in 20 minutes. At this speed, how many minutes does she need for 7 miles?
+ 56
- 50
- 140
- 17.5
? 7*20/Rational(5,2)
> One mile takes $20\div 2.5=8$ minutes, so 7 miles take 56 minutes.
Q medium: A drink is made from juice and water in the ratio $2:7$. How many liters of juice are in 36 liters of the drink?
+ 8
- 10.3
- 28
- 4
? 36*Rational(2,9)
> The drink has $2+7=9$ parts of 4 liters. The juice is $2\cdot 4=8$ liters.
Q hard: The ratio of $x$ to $y$ is $5:6$, and the ratio of $y$ to $z$ is $9:4$. What is the ratio of $x$ to $z$?
+ $15:8$
- $5:4$
- $2:1$
- $10:27$
? Rational(5,6)*Rational(9,4)==Rational(15,8)
> $\frac xz=\frac xy\cdot\frac yz=\frac56\cdot\frac94=\frac{45}{24}=\frac{15}{8}$. This is true for every value of $y$.
Q hard: Six identical pumps empty a pool in 10 hours. How many hours do 4 of these pumps need?
+ 15
- 6.7
- 12
- 40
? 6*10/Integer(4)
> The job takes $6\cdot 10=60$ pump-hours. With 4 pumps: $60\div 4=15$. Fewer pumps need more time, so a direct proportion is wrong here.
Q easy num: A store sells 4 notebooks for 11 dollars. At this rate, what is the cost, in dollars, of 10 notebooks?
+ 27.5
? Rational(11,4)*10
> One notebook costs 2.75 dollars, so 10 cost 27.50 dollars.
Q hard num: The ratio of boys to girls in a club is $3:5$. After 6 more boys join, the ratio is $3:4$. How many girls are in the club?
+ 40
? 5*solve(4*(3*x+6)-3*5*x,x)[0]
> Let the club have $3k$ boys and $5k$ girls. $\frac{3k+6}{5k}=\frac34$ gives $12k+24=15k$, so $k=8$ and there are 40 girls.
=== 2.2 Unit conversion
minutes: 45
obj: Convert units by multiplying with fractions equal to 1
obj: Convert rates such as miles per hour to feet per second
obj: Convert square and cubic units correctly
## Let the units do the work

The SAT gives you the conversion facts you need. Your job is to decide whether to multiply or divide. If you write the units, they decide for you.

**Before you start:** finish lesson 2.1.

## The idea

A conversion factor is a fraction equal to 1, such as $\dfrac{60\text{ min}}{1\text{ h}}$. Multiplying by it changes the unit but not the amount.

:::definition Facts worth knowing
| Length | Time | Mass and volume |
|---|---|---|
| 1 foot = 12 inches | 1 hour = 60 minutes = 3,600 seconds | 1 kilogram = 1,000 grams |
| 1 yard = 3 feet | 1 day = 24 hours | 1 liter = 1,000 milliliters |
| 1 kilometer = 1,000 meters | 1 week = 7 days | 1 pound = 16 ounces |
:::

:::key The rule
Put the unit you want to **remove** on the opposite side of the fraction. It cancels, and the unit you want is left.
:::

## Worked examples

:::example One step
Convert 7.5 feet to inches.

$$7.5\text{ ft}\cdot\frac{12\text{ in}}{1\text{ ft}}=90\text{ in}$$
:::

:::example A rate
Convert 45 miles per hour to feet per second. (1 mile = 5,280 feet)

$$\frac{45\text{ mi}}{1\text{ h}}\cdot\frac{5280\text{ ft}}{1\text{ mi}}\cdot\frac{1\text{ h}}{3600\text{ s}}=\frac{237600}{3600}=66\text{ ft per second}$$
:::

:::example Square units
How many square inches are in 3 square feet?

1 foot = 12 inches, so 1 square foot is $12\cdot 12=144$ square inches. Then $3\cdot 144=432$. Multiplying by 12 only once would be wrong.
:::

## Guided practice

1. Convert 250 minutes to hours. Do you multiply or divide by 60?
2. How many cubic feet are in 1 cubic yard?

:::answer Check your work
1: divide, because an hour is longer: $250\div 60=4\frac16$ hours. 2: $3^3=27$.
:::

## Independent practice

1. A snail moves 18 inches per minute. How many feet does it move in 1 hour?
2. A tap drips 5 milliliters per minute. How many liters is that in one day?

:::answer Check your work
1: $18\cdot 60=1080$ inches, which is 90 feet. 2: $5\cdot 60\cdot 24=7200$ milliliters, which is 7.2 liters.
:::

## SAT strategy

Before you calculate, ask: should the number get **larger or smaller**? Smaller units need a larger number. If your result goes the wrong way, you multiplied where you should have divided.

:::tip Calculator technique
Type the whole chain in one line, with brackets around each fraction: `45*(5280/1)*(1/3600)`. Typing it in one go avoids rounding in between.
:::

:::warning Common mistakes
- Converting only one part of a rate, such as the miles but not the hours.
- Using the length factor for an area or a volume. Square it or cube it.
- Rounding after each step instead of at the end.
:::

:::challenge Take it further
Gold has a density of 19.3 grams per cubic centimeter. What is the density in kilograms per cubic meter?
:::
:::answer Solution
1 cubic meter is $100^3=1{,}000{,}000$ cubic centimeters. So $19.3\cdot 1{,}000{,}000$ grams $=19{,}300{,}000$ grams $=19{,}300$ kilograms per cubic meter.
:::

## Summary

- Multiply by fractions equal to 1 and cancel units.
- For a rate, convert the top and the bottom.
- Area: square the factor. Volume: cube it.

## Practice assignment

(a) 3.2 kilometers to meters; (b) 90 kilometers per hour to meters per second; (c) 2 square meters to square centimeters; (d) a heart beats 72 times per minute: how many times per day? Write every unit in your working.
--- quiz
Q easy: How many inches are in 4.5 feet? (1 foot = 12 inches)
+ 54
- 16.5
- 48
- 0.375
? Rational(9,2)*12
> One foot is 12 inches, so $4.5\cdot 12=54$.
Q easy: A film lasts 135 minutes. How long is that in hours?
+ 2.25
- 1.35
- 2.15
- 2.35
? Rational(135,60)
> $135\div 60=2.25$ hours, which is 2 hours and 15 minutes.
Q easy: A bag holds 2.4 kilograms of flour. How many grams is that? (1 kilogram = 1,000 grams)
+ 2,400
- 240
- 24,000
- 0.0024
? Rational(24,10)*1000
> Grams are smaller, so the number is larger: $2.4\cdot 1000=2400$.
Q easy: How many ounces are in 6.25 pounds? (1 pound = 16 ounces)
+ 100
- 96
- 22.25
- 2.56
? Rational(25,4)*16
> $6.25\cdot 16=100$.
Q medium: A pipe carries 12 gallons per minute. How many quarts does it carry per second? (1 gallon = 4 quarts)
+ 0.8
- 0.05
- 3
- 48
? Rational(12*4,60)
> $12\cdot 4=48$ quarts per minute, and $48\div 60=0.8$ quarts per second.
Q medium: A cyclist rides at 24 kilometers per hour. How many meters does she ride in 1 minute? (1 kilometer = 1,000 meters)
+ 400
- 40
- 1,440
- 6.67
? Rational(24000,60)
> 24 kilometers are 24,000 meters per hour. Divide by 60: 400 meters per minute.
Q medium: A floor has an area of 18 square yards. What is its area in square feet? (1 yard = 3 feet)
+ 162
- 54
- 6
- 324
? 18*9
> 1 square yard is $3\cdot 3=9$ square feet, and $18\cdot 9=162$.
Q medium: A car uses 1 gallon of fuel for every 35 miles. Fuel costs 4.20 dollars per gallon. What does the fuel for a 150-mile trip cost, in dollars?
+ 18
- 14.70
- 22.05
- 35.71
? Rational(150,35)*Rational(42,10)
> $150\div 35$ gallons, times 4.20 dollars: $\frac{150\cdot 4.2}{35}=18$.
Q hard: A tank has a volume of 0.5 cubic meters. How many liters does it hold? (1 liter = 1,000 cubic centimeters and 1 meter = 100 centimeters)
+ 500
- 50
- 5
- 5,000
? Rational(1,2)*100**3/1000
> 1 cubic meter is $100^3=1{,}000{,}000$ cubic centimeters, so 0.5 cubic meters are 500,000. Divide by 1,000: 500 liters.
Q hard: Light travels about 186,000 miles per second. Which is closest to the distance, in miles, that light travels in one day?
+ $1.6\times 10^{10}$
- $2.7\times 10^{8}$
- $6.7\times 10^{8}$
- $4.5\times 10^{6}$
? abs(186000*86400-1.6*10**10)<0.1*10**10
> One day has $60\cdot 60\cdot 24=86{,}400$ seconds. $186{,}000\cdot 86{,}400\approx 1.6\times 10^{10}$.
Q medium num: A train travels at 90 miles per hour. How many feet does it travel in 1 second? (1 mile = 5,280 feet)
+ 132
? Rational(90*5280,3600)
> $\frac{90\cdot 5280}{3600}=132$.
Q hard num: A wall needs 1 liter of paint for every 12 square meters. The wall is 600 centimeters long and 300 centimeters high. How many liters of paint does it need? (1 meter = 100 centimeters)
+ 1.5
? Rational(6*3,12)
> The wall is 6 meters by 3 meters, so 18 square meters. $18\div 12=1.5$ liters.
=== 2.3 Percentages
minutes: 55
obj: Find a percent of a number, and find what percent one number is of another
obj: Increase or decrease a number with one multiplication
obj: Work backward from the result of a percent change
## One multiplier for every percent

Percent questions look different, but nearly all of them have the same shape: a starting value, a multiplier and a result. When you know two of the three, you can find the third.

**Before you start:** you should know that 35% is 0.35 and be able to finish lesson 2.1.

## The idea

$$\text{start}\times\text{multiplier}=\text{result}$$

:::definition Multipliers
| Change | Multiplier | Example |
|---|---|---|
| $p\%$ of a number | $\frac{p}{100}$ | 40% of: $0.40$ |
| increase by $p\%$ | $1+\frac{p}{100}$ | up 15%: $1.15$ |
| decrease by $p\%$ | $1-\frac{p}{100}$ | down 15%: $0.85$ |

$$\text{percent change}=\frac{\text{new}-\text{old}}{\text{old}}\cdot 100\%$$
:::

:::key The start is 100%
A percent change is always measured from the **old** value. Find the old value first.
:::

## Worked examples

:::example What percent?
18 of 48 students walk to school. What percent is that?

$\dfrac{18}{48}=0.375$, so 37.5%.
:::

:::example Percent increase
A rent goes up from 800 to 920 dollars. $\dfrac{920-800}{800}=0.15$, so the increase is 15%.
:::

:::example Working backward
After a 30% discount, a bag costs 63 dollars. What was the original price?

1. The multiplier is $1-0.30=0.70$.
2. $0.70x=63$, so $x=90$ dollars.

Adding 30% to 63 gives 81.90, which is wrong: the 30% was taken from 90, not from 63.
:::

:::example Two changes in a row
A price of 200 dollars goes up 10% and then down 10%: $200\cdot 1.10\cdot 0.90=198$. The changes do not cancel, because the second 10% is taken from a larger number.
:::

## Guided practice

1. What multiplier stands for "8% tax is added"?
2. A number is increased by 25% and becomes 60. Write the equation.

:::answer Check your work
1: 1.08. 2: $1.25x=60$, so $x=48$.
:::

## Independent practice

1. What is 6% of 250?
2. A town shrinks from 12,500 to 11,000 people. Find the percent decrease.
3. 45 is 60% of which number?

:::answer Check your work
1: 15. 2: $\frac{1500}{12500}=0.12$, so 12%. 3: $0.6x=45$, so 75.
:::

## SAT strategy

When no starting number is given, **choose 100**. "The price rises 20% and then falls 25%": 100 becomes 120 and then 90, so the total change is a 10% decrease.

:::tip Calculator technique
Type `0.7x = 63` into the graphing calculator to work backward. For a percent of a number you can also type `35% of 240` exactly like that.
:::

:::warning Common mistakes
- Dividing by the new value instead of the old one.
- Adding percents that follow each other: +10% and +10% is $1.1^2=1.21$, so +21%.
- Writing 5% as 0.5. It is 0.05.
:::

:::challenge Take it further
$x$ is 25% greater than $y$. By what percent is $y$ less than $x$?
:::
:::answer Solution
Take $y=100$, so $x=125$. The difference 25 is measured from $x$: $\frac{25}{125}=0.20$. So $y$ is 20% less than $x$.
:::

## Summary

- Start × multiplier = result.
- Percent change: divide by the old value.
- Changes in a row: multiply the multipliers.

## Practice assignment

(a) A 48-dollar meal has a 15% tip: find the total. (b) A score rises from 560 to 644: find the percent increase. (c) After an 8% tax, a price is 70.20 dollars: find the price before tax. (d) A value falls 20% and then rises 20%: what percent of the original is left?
--- quiz
Q easy: What is 15% of 80?
+ 12
- 1.2
- 65
- 95
? Rational(15,100)*80
> $0.15\cdot 80=12$.
Q easy: 27 is what percent of 60?
+ 45%
- 27%
- 33%
- 222%
? Rational(27,60)*100==45
> $\frac{27}{60}=0.45$, which is 45%.
Q easy: A shirt costs 40 dollars. Its price is increased by 5%. What is the new price, in dollars?
+ 42
- 40.05
- 45
- 60
? 40*Rational(105,100)
> $40\cdot 1.05=42$.
Q easy: Which expression is the result of decreasing $x$ by 12%?
+ $0.88x$
- $0.12x$
- $1.12x$
- $x-0.12$
? 1-Rational(12,100)==Rational(88,100)
> $x-0.12x=0.88x$.
Q medium: The number of members of a club rose from 150 to 186. What is the percent increase?
+ 24%
- 19%
- 36%
- 80%
? Rational(186-150,150)*100==24
> $\frac{36}{150}=0.24$. The 36 is measured from the old value, 150.
Q medium: After a 35% discount, a coat costs 91 dollars. What was the original price, in dollars?
+ 140
- 122.85
- 126
- 260
? 91/Rational(65,100)
> $0.65x=91$, so $x=140$. Adding 35% to 91 would give 122.85, the trap answer.
Q medium: A population grows by 20% in one year and by 30% in the next. What is the total percent increase over the two years?
+ 56%
- 50%
- 60%
- 25%
? (Rational(12,10)*Rational(13,10)-1)*100==56
> $1.20\cdot 1.30=1.56$, which is an increase of 56%.
Q medium: In a survey, 40% of 250 people were under 30. Of the people under 30, 65% owned a bicycle. How many people under 30 owned a bicycle?
+ 65
- 100
- 163
- 26
? 250*Rational(4,10)*Rational(65,100)
> 40% of 250 is 100 people. 65% of those 100 is 65.
Q hard: The price of a stock fell by 20% in one month. By what percent must it rise to return to its original price?
+ 25%
- 20%
- 40%
- 80%
? (1/Rational(8,10)-1)*100==25
> Start with 100. It falls to 80. To get back it must rise by 20, and $\frac{20}{80}=0.25$.
Q hard: The value of $a$ is 160% of $b$, and $b$ is 75% of $c$. What percent of $c$ is $a$?
+ 120%
- 85%
- 235%
- 213%
? Rational(160,100)*Rational(75,100)*100==120
> $a=1.60\cdot 0.75c=1.2c$, so $a$ is 120% of $c$.
Q medium num: A restaurant bill is 65 dollars before a 20% tip is added. What is the total, in dollars?
+ 78
? 65*Rational(12,10)
> $65\cdot 1.20=78$.
Q hard num: A 6% tax is added to the price of a table. The total cost is 371 dollars. What is the price of the table, in dollars, before tax?
+ 350
? 371/Rational(106,100)
> $1.06x=371$, so $x=350$.
=== 2.4 Center, spread, and shape of distributions
minutes: 55
obj: Find the mean, median, mode and range of a data set
obj: Predict how a change or an outlier affects each of them
obj: Compare the spread of two data sets without calculating the standard deviation
## Describing many numbers with a few

A long list of numbers says little. One number for the center and one for the spread already tell a story. The SAT rarely asks for long calculations here. It asks what **changes** when the data change.

**Before you start:** you should be able to add a short list and divide.

## The idea

:::definition Words to know
- **Mean:** sum ÷ how many. It is the balance point.
- **Median:** the middle value of the **ordered** list. With an even count, it is the mean of the two middle values.
- **Mode:** the value that appears most often.
- **Range:** greatest − least.
- **Standard deviation:** the typical distance from the mean. More spread means a larger value. You never calculate it by hand on the SAT.
- **Outlier:** a value far from all the others.
:::

![A dot plot with most values between 1 and 4 and one value at 14](/course-img/digital-sat-math/2-4-dots.svg)

The nine values are 1, 2, 2, 3, 3, 3, 4, 4, 14. The median is the 5th value, 3. The mean is $\frac{36}{9}=4$. The outlier 14 pulls the mean up, but not the median.

:::key Resistant or not
- The **median** hardly moves when one value is extreme.
- The **mean, range and standard deviation** move a lot.
- A long tail to the right usually makes the mean larger than the median. A long tail to the left makes it smaller.
:::

## Worked examples

:::example A missing value
The mean of 8, 11, 15 and $x$ is 12. Find $x$.

The sum must be $4\cdot 12=48$. So $x=48-34=14$.
:::

:::example Median from a frequency table
| Siblings | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Students | 5 | 9 | 4 | 3 |

There are 21 students, so the median is the 11th value. The first 5 are 0, and the next 9 are 1 (values 6 to 14). The median is 1.
:::

:::example Compare spreads
Set A: 9, 10, 10, 11. Set B: 2, 8, 12, 18. Both have a mean of 10. The values of B lie further from 10, so B has the larger standard deviation.
:::

## Guided practice

1. Find the mean and the median of 4, 9, 5, 12, 5.
2. Every value in a data set is increased by 3. What happens to the mean? To the range?

:::answer Check your work
1: ordered 4, 5, 5, 9, 12: the median is 5 and the mean is $\frac{35}{5}=7$. 2: the mean goes up by 3. The range stays the same, because both ends move together.
:::

## Independent practice

1. The mean of 5 numbers is 20. One of them, 32, is removed. What is the mean of the other four?
2. Which changes more when the largest value 40 is corrected to 400: the mean or the median?

:::answer Check your work
1: $100-32=68$ and $68\div 4=17$. 2: the mean. The middle value stays where it is.
:::

## SAT strategy

Turn every mean into a **sum**: mean × count. Sums can be added and subtracted; means cannot. This one step solves almost every "a value is added" or "two groups are combined" question.

:::tip Calculator technique
Type the list with a name, `A = [4,9,5,12,5]`. Then `mean(A)`, `median(A)` and `stdev(A)` give the values at once.
:::

:::warning Common mistakes
- Finding the median before putting the list in order.
- In a frequency table, taking the middle of the **values** and not of the students.
- Averaging two means when the groups have different sizes.
:::

:::challenge Take it further
A class of 12 students has a mean of 70. Another class of 18 students has a mean of 80. What is the mean of all 30 students?
:::
:::answer Solution
The sums are $12\cdot 70=840$ and $18\cdot 80=1440$. The mean is $\frac{2280}{30}=76$. It is closer to 80, because that class is larger.
:::

## Summary

- Mean × count = sum.
- Order the data before you look for the median.
- Outliers move the mean, the range and the standard deviation, but hardly the median.

## Practice assignment

(a) Find the mean, median, mode and range of 6, 3, 8, 3, 10, 6, 6. (b) The mean of 7 numbers is 13: what must an 8th number be to make the mean 14? (c) Write two sets of 5 numbers with the same mean and different standard deviations. (d) Write a set of 5 numbers whose mean is greater than its median, and explain why.
--- quiz
Q easy: What is the median of the data set 7, 3, 12, 9, 4?
+ 7
- 12
- 9
- 35
? sorted([7,3,12,9,4])[2]
> In order: 3, 4, 7, 9, 12. The middle value is 7. The number 12 is only in the middle of the unordered list.
Q easy: What is the mean of 6, 10, 11 and 17?
+ 11
- 10.5
- 44
- 9
? Rational(6+10+11+17,4)
> $\frac{44}{4}=11$. The value 10.5 is the median.
Q easy: What is the range of the data set 14, 9, 21, 30, 17?
+ 21
- 16
- 17
- 30
? 30-9
> Range = greatest − least: $30-9=21$.
Q easy: Each value of a data set is increased by 5. Which of these does **not** change?
+ The range
- The mean
- The median
- The greatest value
? (max([6,9])-min([6,9]))==(max([1,4])-min([1,4]))
> The greatest and the least value both go up by 5, so their difference stays the same.
Q medium: The mean of 5 test scores is 82. The first four scores are 75, 88, 90 and 79. What is the fifth score?
+ 78
- 82
- 83
- 410
? 5*82-(75+88+90+79)
> The sum must be $5\cdot 82=410$. The four scores add to 332, and $410-332=78$.
Q medium: The table shows how many goals a team scored in each of its games.

| Goals | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Games | 3 | 6 | 4 | 5 | 1 |

What is the median number of goals?
+ 2
- 1
- 1.5
- 4
? sorted([0]*3+[1]*6+[2]*4+[3]*5+[4])[9]
> There are 19 games, so the median is the 10th value. Values 1 to 3 are 0, and values 4 to 9 are 1. The 10th value is 2.
Q medium: Data set A is 48, 49, 50, 51, 52. Data set B is 30, 40, 50, 60, 70. Which statement is true?
+ The means are equal, and B has the greater standard deviation.
- The means are equal, and A has the greater standard deviation.
- B has the greater mean and the greater standard deviation.
- The means and the standard deviations are equal.
? sum([48,49,50,51,52])==sum([30,40,50,60,70])
> Both means are 50. The values of B lie further away from 50.
Q medium: The ages of 9 people at a table are between 20 and 28. A person aged 85 joins them. Which value changes the least?
+ The median
- The mean
- The range
- The standard deviation
> One extreme value moves the middle of the ordered list by half a step at most. The other three depend on how far away 85 is.
Q hard: The mean of 8 numbers is 25. When two of the numbers are removed, the mean of the other 6 is 21. What is the mean of the two removed numbers?
+ 37
- 29
- 23
- 74
? Rational(8*25-6*21,2)
> The sums are 200 and 126. The two numbers add to 74, so their mean is 37.
Q hard: A data set has 25 different positive integers. The greatest value is replaced by a value 100 greater. Which statement must be true?
+ The mean increases by 4 and the median does not change.
- The mean increases by 100 and the median does not change.
- The mean and the median both increase by 4.
- The mean increases by 4 and the range does not change.
? Rational(100,25)==4
> The sum goes up by 100, so the mean goes up by $\frac{100}{25}=4$. The 13th value stays the same. The range goes up by 100.
Q medium num: The mean of 9, 14, 20 and $k$ is 15.5. What is the value of $k$?
+ 19
? 4*Rational(31,2)-43
> The sum must be $4\cdot 15.5=62$, and $62-43=19$.
Q hard num: A group of 10 workers has a mean wage of 18 dollars per hour, and a group of 15 workers has a mean wage of 23 dollars per hour. What is the mean wage, in dollars per hour, of all 25 workers?
+ 21
? Rational(10*18+15*23,25)
> $\frac{180+345}{25}=\frac{525}{25}=21$. The value 20.5 would ignore the group sizes.
=== 2.5 Data representations
minutes: 50
obj: Read bar graphs, histograms, dot plots and box plots
obj: Find totals, fractions and medians from a graph
obj: Say what a graph can and cannot tell you
## Read before you calculate

Graph questions give you everything you need. Marks are lost by reading the wrong axis or missing the scale, not by hard mathematics.

**Before you start:** finish lesson 2.4.

## The idea

:::definition Which graph shows what
| Graph | Shows | You can read |
|---|---|---|
| Bar graph | amounts of categories | each amount |
| Dot plot | every single value | mean, median, range, all exactly |
| Histogram | how many values lie in each interval | counts per interval, but no single values |
| Box plot | five numbers | least, $Q_1$, median, $Q_3$, greatest |

**Interquartile range:** $IQR=Q_3-Q_1$. It is the width of the box and holds the middle half of the data.
:::

![A box plot: least 10, first quartile 16, median 20, third quartile 28, greatest 40](/course-img/digital-sat-math/2-5-box.svg)

Here the range is $40-10=30$ and the $IQR$ is $28-16=12$.

:::key Quarters
Each of the four parts of a box plot holds about **25% of the data**. A long part does not hold more values. Its values are only more spread out.
:::

## Worked examples

:::example Histogram
![A histogram of travel times with bars of height 4, 9, 6, 3 and 2](/course-img/digital-sat-math/2-5-hist.svg)

The bars show the travel times of students, in minutes. Each interval includes its left end but not its right end.

1. How many students are there? $4+9+6+3+2=24$.
2. How many travel at least 20 minutes? $6+3+2=11$.
3. In which interval is the median? It lies between the 12th and 13th value. The first bar holds values 1 to 4 and the second 5 to 13. So the median is at least 10 and less than 20.
:::

:::example Box plot
In the box plot above, about what percent of the values are greater than 28? 28 is $Q_3$, so about 25%.
:::

## Guided practice

Use the histogram.

1. What fraction of the students travel less than 10 minutes?
2. Can you find the exact range?

:::answer Check your work
1: $\frac{4}{24}=\frac16$. 2: no. You know the intervals but not the least and the greatest value.
:::

## Independent practice

1. A box plot has its box from 35 to 50 and a median of 44. What is the $IQR$?
2. Two box plots have the same range, but A's box is much wider. Which data set has the more spread-out middle half?

:::answer Check your work
1: 15. 2: A, because the box width is the $IQR$.
:::

## SAT strategy

Read three things first: the title, the labels of both axes and the **step** of the scale. Then read the question. Often one choice uses the wrong axis and another reads the bar one step too high.

:::tip Calculator technique
Copy the values of a dot plot into a list and use `median(A)`. To save typing, use `join`: `A = join([2,2],[3,3,3])`. You can also draw your own `boxplot(A)` to check a choice.
:::

:::warning Common mistakes
- Reading a mean from a box plot. It shows the median, not the mean.
- Thinking a longer part of the box holds more data.
- Taking the height of the tallest histogram bar for the greatest value.
:::

:::challenge Take it further
A data set has the five numbers 10, 16, 20, 28 and 40. A new value of 60 is added. Which of the five numbers must change?
:::
:::answer Solution
Only the greatest value must change, from 40 to 60. The quartiles and the median may move a little, depending on the values near them.
:::

## Summary

- Title, axes, scale: read them first.
- Histogram: counts per interval, no exact values.
- Box plot: five numbers, 25% of the data in each part.

## Practice assignment

(a) Draw a dot plot of 5, 6, 6, 7, 7, 7, 8, 10 and mark the median. (b) Find its five numbers and draw the box plot. (c) Draw a histogram of the same data with the intervals 5–6, 7–8 and 9–10. (d) Name one thing that the dot plot shows and the histogram does not.
--- quiz
Q easy: The bar graph shows how many books the students of a school borrowed in one week.

![Bars: grade 9: 12, grade 10: 18, grade 11: 15, grade 12: 9](/course-img/digital-sat-math/2-5-q-bars.svg)

How many books did grades 9 and 12 borrow together?
+ 21
- 27
- 24
- 30
? 12+9
> Read the two bars and add: $12+9=21$.
Q easy: The box of a box plot goes from 22 to 37, and the line inside the box is at 30. What is the interquartile range?
+ 15
- 7
- 8
- 30
? 37-22
> $IQR=Q_3-Q_1=37-22=15$.
Q easy: A dot plot shows one dot above 2, three dots above 3, two dots above 4 and one dot above 6. How many values are in the data set?
+ 7
- 4
- 15
- 6
? 1+3+2+1
> Each dot is one value: $1+3+2+1=7$.
Q easy: Which measure can be read directly from a box plot?
+ The median
- The mean
- The mode
- The number of values
> The line inside the box is the median. The other three do not appear in a box plot.
Q medium: The bar graph shows how many books the students of a school borrowed in one week.

![Bars: grade 9: 12, grade 10: 18, grade 11: 15, grade 12: 9](/course-img/digital-sat-math/2-5-q-bars.svg)

What fraction of the books were borrowed by grade 10?
+ $\frac{1}{3}$
- $\frac{1}{2}$
- $\frac{1}{4}$
- $\frac{3}{5}$
? Rational(18,12+18+15+9)
> The total is 54, and $\frac{18}{54}=\frac13$.
Q medium: A histogram of 40 test scores has these counts: 50–59: 5, 60–69: 8, 70–79: 14, 80–89: 9, 90–99: 4. In which interval is the median?
+ 70–79
- 60–69
- 80–89
- It cannot be found from the histogram.
? 5+8<20 and 5+8+14>=21
> The median lies between the 20th and 21st score. 13 scores are below 70, and 27 are below 80. So both lie in 70–79.
Q medium: A box plot of 200 weights has $Q_1=12$, a median of 18 and $Q_3=20$. About how many weights are between 12 and 18?
+ 50
- 100
- 150
- 6
? 200/4
> The part from $Q_1$ to the median holds about 25% of the values: $0.25\cdot 200=50$.
Q medium: The five numbers of set X are 5, 10, 20, 30, 45. The five numbers of set Y are 5, 18, 20, 23, 45. Which statement is true?
+ The ranges are equal, and X has the greater interquartile range.
- The ranges are equal, and Y has the greater interquartile range.
- X has the greater median.
- X has the greater range.
? 30-10>23-18
> Both ranges are 40 and both medians are 20. The $IQR$ is 20 for X and 5 for Y.
Q hard: A dot plot shows 4 dots above 1, 6 dots above 2, 5 dots above 3 and 1 dot above 10. If the value 10 is removed, which statement is true?
+ The mean decreases and the median stays the same.
- The mean and the median both decrease.
- The mean stays the same and the median decreases.
- The mean and the median both stay the same.
? sorted([1]*4+[2]*6+[3]*5+[10])[7:9]==[2,2] and sorted([1]*4+[2]*6+[3]*5)[7]==2 and Rational(41,16)>Rational(31,15)
> With 16 values, the 8th and 9th are both 2. With 15 values, the 8th is 2. The median stays 2. The mean falls from $\frac{41}{16}\approx 2.56$ to $\frac{31}{15}\approx 2.07$.
Q hard: A histogram has the intervals 0–9, 10–19, 20–29 and 30–39 for whole numbers. The counts are 3, 7, 8 and 2. Which is a possible range of the data?
+ 25
- 20
- 40
- 45
? 30-9<=25<=39-0 and not 30-9<=20
> The least value is 0 to 9 and the greatest is 30 to 39. So the range is at least $30-9=21$ and at most $39-0=39$. Only 25 fits.
Q easy num: A box plot has a least value of 13, a median of 27 and a greatest value of 52. What is the range?
+ 39
? 52-13
> Range = greatest − least: $52-13=39$. The median is not needed.
Q hard num: A dot plot shows 2 dots above 4, 5 dots above 6, 2 dots above 7 and 1 dot above 8. What is the mean of the data?
+ 6
? Rational(2*4+5*6+2*7+8,10)
> The sum is $8+30+14+8=60$ for 10 values, so the mean is 6.
