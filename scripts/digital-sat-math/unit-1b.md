=== 1.5 Solving systems of linear equations
minutes: 55
obj: Solve a system by substitution and by elimination, and choose the faster way
obj: Decide how many solutions a system has by comparing slopes and intercepts
obj: Find an expression such as x + y directly, without solving for each variable
## Two conditions at once

One equation with two variables has endless solutions. A second equation picks out the pair that satisfies both. On a graph, that pair is the point where two lines meet.

**Before you start:** finish lessons 1.1 and 1.4.

## The idea

![The lines y = x plus 1 and y = minus 2x plus 7 meet at the point (2, 3)](/course-img/digital-sat-math/1-5-system.svg)

The point $(2,3)$ lies on both lines, so $x=2,\ y=3$ is the solution of the system $y=x+1$ and $y=-2x+7$.

:::definition How many solutions?
| Lines | Slopes and intercepts | Solutions |
|---|---|---|
| cross once | different slopes | one |
| parallel | same slope, different intercepts | none |
| the same line | same slope, same intercept | infinitely many |

For $ax+by=c$ and $dx+ey=f$: no solution when $\dfrac ad=\dfrac be\ne\dfrac cf$, and infinitely many when all three ratios are equal.
:::

:::key Which method?
- **Substitution** when one variable already stands alone, as in $y=2x-1$.
- **Elimination** when both equations are in the form $ax+by=c$.
:::

## Worked examples

:::example Substitution
$y=2x-1$ and $3x+2y=19$.

1. Replace $y$: $3x+2(2x-1)=19$.
2. $7x-2=19$, so $x=3$.
3. $y=2(3)-1=5$. The solution is $(3,5)$.
:::

:::example Elimination
$2x+3y=7$ and $5x-2y=8$.

1. Multiply the first by 2 and the second by 3: $4x+6y=14$ and $15x-6y=24$.
2. Add: $19x=38$, so $x=2$.
3. $4+3y=7$, so $y=1$. Check: $10-2=8$. ✓
:::

:::example No need for both variables
If $3x+y=17$ and $x+3y=11$, what is $x+y$? Look at both equations first. Adding them gives $4x+4y=28$, so $x+y=7$ in one step.
:::

## Guided practice

1. Which method would you choose for $x=4y$ and $x+2y=18$?
2. For which $k$ does the system $2x+3y=5$, $4x+ky=1$ have no solution?

:::answer Check your work
1: substitution: $6y=18$, $y=3$, $x=12$. 2: the left sides must be multiples: $4=2\cdot 2$, so $k=2\cdot 3=6$. And $1\ne 2\cdot 5$, so there is no solution.
:::

## Independent practice

1. $x+y=10$, $x-y=4$.
2. $4x-3y=1$, $y=x-1$.
3. How many solutions does $y=3x+2$, $6x-2y=-4$ have?

:::answer Check your work
1: add: $2x=14$, so $(7,3)$. 2: $4x-3x+3=1$, so $x=-2$ and $y=-3$. 3: the second equation is $y=3x+2$ again, so infinitely many.
:::

## SAT strategy

Look at what is asked. If it is $x+y$, $x-y$ or $5x$, try adding or subtracting the equations before you start solving. The SAT often builds the numbers so that this works.

:::tip Calculator technique
Type both equations exactly as they are given and click the point where the lines cross. This is the fastest way when the numbers are awkward. For "no solution" questions, make $k$ a slider and watch for the moment the lines become parallel.
:::

:::warning Common mistakes
- Multiplying the left side of an equation but not the right side.
- Subtracting equations and losing a minus sign. Multiply by $-1$ and add instead.
- Giving $x$ when the question asks for $y$.
:::

:::challenge Take it further
The system $ax+4y=12$ and $3x+by=9$ has infinitely many solutions. Find $a$ and $b$.
:::
:::answer Solution
The second equation times $\frac43$ gives $4x+\frac43by=12$. So $a=4$ and $\frac43b=4$, which gives $b=3$.
:::

## Summary

- The solution of a system is the point on both lines.
- Substitute when a variable stands alone; eliminate when it does not.
- Same slope means none or infinitely many solutions.

## Practice assignment

Solve each system by hand, then check it by graphing: (a) $y=3x-4$, $2x+y=11$; (b) $5x+2y=4$, $3x-2y=12$; (c) $3x+4y=10$, $2x-3y=1$; (d) find $k$ so that $6x-9y=4$ and $2x-ky=7$ have no solution.
--- quiz
Q easy: If $y=3x$ and $x+y=20$, what is the value of $x$?
+ 5
- 15
- $\frac{20}{3}$
- 10
? solve([y-3*x,x+y-20],[x,y])[x]
> $x+3x=20$, so $x=5$.
Q easy: What is the solution $(x,y)$ to the system $x+y=9$ and $x-y=5$?
+ $(7,2)$
- $(2,7)$
- $(4,5)$
- $(14,-5)$
? solve([x+y-9,x-y-5],[x,y])=={x:7,y:2}
> Add the equations: $2x=14$, so $x=7$ and $y=2$.
Q easy: Two lines in the $xy$-plane have the same slope and different $y$-intercepts. How many solutions does the system of their equations have?
+ Zero
- Exactly one
- Exactly two
- Infinitely many
> The lines are parallel and never meet.
Q easy: The graphs of $y=2x-5$ and $y=-x+4$ intersect at the point $(a,b)$. What is the value of $b$?
+ 1
- 3
- $-3$
- 9
? solve([y-2*x+5,y+x-4],[x,y])[y]
> $2x-5=-x+4$ gives $x=3$, so $b=-3+4=1$. The value 3 is $a$.
Q medium: If $4x+3y=27$ and $2x-3y=-9$, what is the value of $y$?
+ 5
- 3
- 9
- 13
? solve([4*x+3*y-27,2*x-3*y+9],[x,y])[y]
> Add: $6x=18$, so $x=3$. Then $12+3y=27$ and $y=5$. The value 3 is $x$.
Q medium: If $5x+2y=17$ and $2x+5y=11$, what is the value of $x+y$?
+ 4
- 3
- 28
- 7
? sum(solve([5*x+2*y-17,2*x+5*y-11],[x,y]).values())
> Add the equations: $7x+7y=28$, so $x+y=4$.
Q medium: What is the solution $(x,y)$ to the system $3x-2y=16$ and $y=-2x-1$?
+ $(2,-5)$
- $(-5,2)$
- $(2,5)$
- $(-2,3)$
? solve([3*x-2*y-16,y+2*x+1],[x,y])=={x:2,y:-5}
> $3x-2(-2x-1)=16$ gives $7x+2=16$, so $x=2$ and $y=-5$.
Q medium: How many solutions does the system $4x-6y=10$ and $-2x+3y=-5$ have?
+ Infinitely many
- Zero
- Exactly one
- Exactly two
? simplify(4*x-6*y-10+2*(-2*x+3*y+5))==0
> The first equation is $-2$ times the second, so both describe the same line.
Q hard: In the system $3x+ky=8$ and $9x-12y=5$, $k$ is a constant. For which value of $k$ does the system have no solution?
+ $-4$
- 4
- $-36$
- $\frac{9}{4}$
? Rational(-12,3)
> The left sides must be multiples: $9=3\cdot 3$, so $-12=3k$ and $k=-4$. Since $3\cdot 8\ne 5$, the lines are parallel.
Q hard: If $\frac{x}{2}+\frac{y}{3}=5$ and $\frac{x}{4}-\frac{y}{3}=1$, what is the value of $xy$?
+ 24
- 8
- 11
- 15
? prod(solve([x/2+y/3-5,x/4-y/3-1],[x,y]).values())
> Add: $\frac34x=6$, so $x=8$. Then $4+\frac y3=5$ and $y=3$. So $xy=24$.
Q medium num: If $7x-4y=30$ and $3x-4y=6$, what is the value of $x$?
+ 6
? solve([7*x-4*y-30,3*x-4*y-6],[x,y])[x]
> Subtract the equations: $4x=24$, so $x=6$.
Q hard num: The system $6x+ay=15$ and $4x+10y=b$ has infinitely many solutions, where $a$ and $b$ are constants. What is the value of $a+b$?
+ 25
? 15+10
> The first equation is $\frac32$ times the second. So $a=\frac32\cdot 10=15$ and $15=\frac32b$ gives $b=10$. The sum is 25.
=== 1.6 Systems of linear equations word problems
minutes: 50
obj: Write two equations from one situation
obj: Tell a "how many" equation from a "how much" equation
obj: Interpret the solution of a system in context
## Two unknowns, two sentences

When a problem has two unknown amounts, look for two separate facts. Each fact becomes one equation. Often one counts **things** and the other counts **value**.

**Before you start:** finish lessons 1.2 and 1.5.

## The idea

:::key The two standard equations
$$\underbrace{x+y=\text{number of items}}_{\text{how many}}\qquad\underbrace{ax+by=\text{total value}}_{\text{how much}}$$

Here $a$ and $b$ are the value, weight, price or points of one item of each kind.
:::

:::definition Other pairs of facts
- **Compare two plans:** $y=\text{start}_1+\text{rate}_1x$ and $y=\text{start}_2+\text{rate}_2x$. The crossing point is where both cost the same.
- **Two orders:** each receipt gives one equation in the same two prices.
- **With and against a current:** speeds $b+c$ and $b-c$.
:::

## Worked examples

:::example How many and how much
A cafe sold 85 drinks: teas for 2 dollars and coffees for 3 dollars. The total was 215 dollars. How many coffees were sold?

1. Let $t$ = teas and $c$ = coffees.
2. How many: $t+c=85$. How much: $2t+3c=215$.
3. Double the first: $2t+2c=170$. Subtract: $c=45$.
4. 45 coffees and 40 teas. Check: $80+135=215$. ✓
:::

:::example Two receipts
3 notebooks and 2 pens cost 16 dollars. 1 notebook and 4 pens cost 12 dollars. What does a pen cost?

1. $3n+2p=16$ and $n+4p=12$.
2. Multiply the second by 3: $3n+12p=36$.
3. Subtract the first: $10p=20$, so $p=2$ dollars.
:::

:::example Break-even
Plan A costs 40 dollars plus 5 dollars per class. Plan B costs 9 dollars per class. $40+5x=9x$ gives $x=10$. After 10 classes both cost 90 dollars; for **more** than 10 classes, plan A is cheaper.
:::

## Guided practice

A parking lot has 30 vehicles, cars (4 wheels) and motorcycles (2 wheels), with 104 wheels in total.

1. Write the "how many" equation.
2. Write the wheel equation.
3. How many motorcycles are there?

:::answer Check your work
1: $c+m=30$. 2: $4c+2m=104$. 3: from the first, $4c+4m=120$. Subtract: $2m=16$, so $m=8$.
:::

## Independent practice

1. The sum of two numbers is 47 and their difference is 13. Find the larger one.
2. A boat travels 24 miles downstream in 2 hours and 24 miles back upstream in 3 hours. Find the speed of the current.

:::answer Check your work
1: $2x=60$, so 30. 2: $b+c=12$ and $b-c=8$. Subtract: $2c=4$, so the current is 2 miles per hour.
:::

## SAT strategy

"Which system represents this situation?" needs no solving. Find the total that counts **items** and make sure it has no prices beside it. Then match each price to the right letter. The usual wrong choice swaps the two totals.

:::tip Calculator technique
Graph both equations with $x$ and $y$ in place of your letters and click the crossing point. Write down which letter is which before you start, because it is easy to read off the wrong coordinate.
:::

:::warning Common mistakes
- Putting the money total with the "how many" equation.
- Swapping the letters: $x$ was teas, but the answer is given for coffees.
- For plans, giving the break-even number when the question asks which plan is cheaper.
:::

:::challenge Take it further
A test has 40 questions. A right answer earns 5 points and a wrong answer costs 2 points. Ravi answered every question and scored 130 points. How many did he get right?
:::
:::answer Solution
$r+w=40$ and $5r-2w=130$. Double the first: $2r+2w=80$. Add: $7r=210$, so $r=30$. Check: $150-20=130$. ✓
:::

## Summary

- Two unknowns need two facts.
- Keep "how many" and "how much" apart.
- Say what each letter means, and answer for the right one.

## Practice assignment

Write a system for each and solve it: (a) 60 coins, nickels and dimes, worth 4.25 dollars; (b) 2 adult and 3 child tickets cost 57 dollars, 1 adult and 2 child tickets cost 33 dollars; (c) phone plan A is 25 dollars plus 0.10 dollars per message, plan B is 10 dollars plus 0.25 dollars per message: when are they equal, and which is cheaper for 150 messages?
--- quiz
Q easy: A baker sells $m$ muffins for 3 dollars each and $c$ cookies for 2 dollars each. She sells 50 items for 120 dollars in total. Which system represents this situation?
+ $m+c=50$ and $3m+2c=120$
- $m+c=120$ and $3m+2c=50$
- $3m+c=50$ and $m+2c=120$
- $m+c=50$ and $2m+3c=120$
? solve([x+y-50,3*x+2*y-120],[x,y])=={x:20,y:30}
> 50 counts items, so it has no prices beside it. 120 is money: 3 dollars per muffin and 2 per cookie.
Q easy: The sum of two numbers is 36. One number is 8 greater than the other. What is the greater number?
+ 22
- 14
- 18
- 28
? solve([x+y-36,x-y-8],[x,y])[x]
> $x+y=36$ and $x-y=8$. Add: $2x=44$, so $x=22$.
Q easy: Gym A costs 20 dollars per month plus a 60-dollar joining fee. Gym B costs 35 dollars per month with no joining fee. After how many months is the total cost the same?
+ 4
- 3
- 5
- 12
? solve(60+20*x-35*x,x)[0]
> $60+20m=35m$, so $15m=60$ and $m=4$.
Q easy: A farm has chickens (2 legs) and goats (4 legs): 25 animals and 70 legs in total. How many goats are there?
+ 10
- 15
- 20
- 35
? solve([x+y-25,2*x+4*y-70],[x,y])[y]
> $c+g=25$ and $2c+4g=70$. Subtract twice the first: $2g=20$, so $g=10$.
Q medium: Two shirts and three caps cost 72 dollars. Four shirts and one cap cost 84 dollars. What is the cost, in dollars, of one cap?
+ 12
- 18
- 15
- 24
? solve([2*x+3*y-72,4*x+y-84],[x,y])[y]
> Double the first equation: $4s+6c=144$. Subtract the second: $5c=60$, so $c=12$. A shirt costs 18.
Q medium: A quiz has 2-point and 5-point questions. There are 26 questions worth 100 points in total. How many 5-point questions are there?
+ 16
- 10
- 13
- 20
? solve([x+y-26,2*x+5*y-100],[x,y])[y]
> $a+b=26$ and $2a+5b=100$. Subtract twice the first: $3b=48$, so $b=16$.
Q medium: A plane flies 1,200 miles with the wind in 2 hours and returns against the same wind in 3 hours. What is the speed of the plane in still air, in miles per hour?
+ 500
- 100
- 480
- 600
? solve([x+y-600,x-y-400],[x,y])[x]
> $p+w=600$ and $p-w=400$. Add: $2p=1000$, so $p=500$. The wind is 100, and the average of the two trips, 480, is not the answer.
Q medium: The system $x+y=18$ and $0.25x+0.10y=3$ describes a jar of quarters ($x$) and dimes ($y$). What does the solution $x=8$ mean?
+ There are 8 quarters in the jar.
- There are 8 dimes in the jar.
- The quarters are worth 8 dollars.
- There are 8 more quarters than dimes.
? solve([x+y-18,x/4+y/10-3],[x,y])[x]==8
> $x$ is the number of quarters. Check: 8 quarters and 10 dimes are 2.00 + 1.00 = 3 dollars.
Q hard: A chemist mixes a 10% acid solution and a 40% acid solution to get 60 milliliters of a 30% acid solution. How many milliliters of the 40% solution are used?
+ 40
- 20
- 30
- 45
? solve([x+y-60,x/10+4*y/10-18],[x,y])[y]
> $x+y=60$ and $0.1x+0.4y=18$. Multiply the second by 10: $x+4y=180$. Subtract: $3y=120$, so $y=40$.
Q hard: Ana is now 4 times as old as Ben. In 6 years she will be 2.5 times as old as Ben. How old is Ana now?
+ 24
- 6
- 30
- 36
? solve([x-4*y,x+6-Rational(5,2)*(y+6)],[x,y])[x]
> $a=4b$ and $a+6=2.5(b+6)$. So $4b+6=2.5b+15$, $1.5b=9$, $b=6$ and $a=24$.
Q medium num: A band sold 300 tickets for 3,900 dollars. Floor tickets cost 15 dollars and balcony tickets cost 10 dollars. How many floor tickets were sold?
+ 180
? solve([x+y-300,15*x+10*y-3900],[x,y])[x]
> $10f+10b=3000$. Subtract from $15f+10b=3900$: $5f=900$, so $f=180$.
Q hard num: Three pens and four pencils cost 10.50 dollars. Five pens and two pencils cost 14 dollars. What is the cost, in dollars, of one pen?
+ 2.5
? solve([3*x+4*y-Rational(21,2),5*x+2*y-14],[x,y])[x]
> Double the second equation: $10p+4c=28$. Subtract $3p+4c=10.5$: $7p=17.5$, so $p=2.5$.
=== 1.7 Linear inequality word problems
minutes: 50
obj: Translate at least, at most, no more than and exceeds into the right sign
obj: Write one inequality or a system of inequalities from a situation
obj: Round the answer in the direction that makes sense
## Limits instead of exact totals

A budget, a weight limit, a minimum score: real limits are inequalities. The algebra is the same as before. The marks are lost in the direction of the sign and in the rounding.

**Before you start:** finish lessons 1.1 and 1.2.

## The idea

:::definition Words and signs
| Words | Sign |
|---|---|
| at least, no less than, a minimum of | $\ge$ |
| at most, no more than, a maximum of, up to | $\le$ |
| more than, exceeds, over | $>$ |
| less than, fewer than, under | $<$ |
:::

:::key Test the word with a number
Not sure about "at least 10"? Ask: is 11 allowed? Yes. So the amount can be larger: $x\ge 10$.
:::

:::key Rounding
When you count people, boxes or tickets, the answer is a whole number.
- "What is the **greatest** number you can buy?" Round **down**.
- "What is the **least** number you need?" Round **up**.
:::

## Worked examples

:::example A budget
A party room costs 120 dollars plus 14 dollars per guest. The budget is at most 400 dollars. What is the greatest number of guests?

1. $120+14g\le 400$.
2. $14g\le 280$, so $g\le 20$.
3. The greatest number is 20.
:::

:::example Rounding up
Priya has 260 points and earns 35 points per game. She needs at least 500 points. What is the least number of games?

$260+35n\ge 500$ gives $35n\ge 240$, so $n\ge 6.857\ldots$ Six games are not enough. She needs 7.
:::

:::example Two limits at once
An elevator carries at most 2,000 pounds and at most 12 people. With $a$ adults of 170 pounds and $c$ children of 70 pounds:

$$170a+70c\le 2000\qquad a+c\le 12$$

One inequality is "how much", the other is "how many", just as in lesson 1.6.
:::

## Guided practice

1. Write "a number $n$ is no more than 15".
2. A shop must sell more than 80 items. It sells 12 per day. Write an inequality for the days $d$.
3. What is the least whole number of days?

:::answer Check your work
1: $n\le 15$. 2: $12d>80$. 3: $d>6.67$, so 7 days.
:::

## Independent practice

1. A truck can carry at most 3,500 pounds. The driver weighs 180 pounds and each box 45 pounds. What is the greatest number of boxes?
2. A student has scores of 82, 91 and 78. What is the lowest fourth score that gives a mean of at least 85?

:::answer Check your work
1: $180+45b\le 3500$, $b\le 73.8$, so 73 boxes. 2: $\frac{251+s}{4}\ge 85$, so $s\ge 89$.
:::

## SAT strategy

If the choices are inequalities, test an **easy case** from the story. In the party example, 0 guests cost 120 dollars, which is allowed. Any choice that calls 0 guests impossible is out.

:::tip Calculator technique
Type the inequality with $x$ as the variable, such as `120+14x <= 400`. The graphing calculator shades every solution. Read the edge of the shading, then round in the sensible direction.
:::

:::warning Common mistakes
- Reading "at least" as $\le$ because of the word "least".
- Rounding 73.8 to 74 when the limit would be broken.
- Forgetting to subtract the fixed amount first.
:::

:::challenge Take it further
Plan A costs 18 dollars per month plus 0.05 dollars per message. Plan B costs 9 dollars plus 0.11 dollars per message. For which numbers of messages is plan A cheaper?
:::
:::answer Solution
$18+0.05m<9+0.11m$ gives $9<0.06m$, so $m>150$. Plan A is cheaper from 151 messages on.
:::

## Summary

- At least: $\ge$. At most: $\le$.
- Two limits make two inequalities.
- Greatest allowed: round down. Least needed: round up.

## Practice assignment

(a) You have 75 dollars. Entry is 11 dollars and each ride is 4 dollars. How many rides at most? (b) A company needs at least 1,000 dollars profit; each item gives 23 dollars and the costs are 340 dollars. How many items at least? (c) Write a system: Sam works at most 20 hours a week, earns 12 dollars per hour tutoring and 9 dollars per hour in a shop, and wants at least 200 dollars.
--- quiz
Q easy: A movie theater has 180 seats. Which inequality describes the number of people $p$ who can be seated?
+ $p\le 180$
- $p\ge 180$
- $p<180$
- $p>180$
> 180 people fit, so 180 is allowed, but no more: $p\le 180$.
Q easy: To ride the roller coaster a person must be at least 48 inches tall. Which inequality describes the allowed heights $h$, in inches?
+ $h\ge 48$
- $h\le 48$
- $h>48$
- $h<48$
> "At least 48" allows 48 and everything above it.
Q easy: Tom has 50 dollars. He buys a book for 14 dollars and wants to buy pens for 3 dollars each. Which inequality gives the possible numbers of pens $n$?
+ $14+3n\le 50$
- $14+3n\ge 50$
- $17n\le 50$
- $3n\le 50$
? (14+3*x).subs(x,12)==50
> The book and the pens together cost at most 50 dollars.
Q easy: Lena saves 25 dollars each week and already has 60 dollars. What is the least number of weeks she needs to have at least 210 dollars?
+ 6
- 5
- 7
- 9
? ceiling(Rational(210-60,25))
> $60+25w\ge 210$ gives $w\ge 6$.
Q medium: A van can carry at most 1,150 pounds. The driver weighs 175 pounds, and each crate weighs 60 pounds. What is the greatest number of crates the van can carry?
+ 16
- 17
- 19
- 16.25
? floor(Rational(1150-175,60))
> $175+60c\le 1150$ gives $c\le 16.25$. A 17th crate would break the limit, so 16.
Q medium: A caterer charges 250 dollars plus 18 dollars per person. Which inequality gives the numbers of people $p$ for which the cost is more than 700 dollars?
+ $p>25$
- $p\ge 25$
- $p<25$
- $p>38$
? Rational(700-250,18)==25
> $250+18p>700$ gives $18p>450$, so $p>25$. At exactly 25 people the cost is 700, which is not more than 700.
Q medium: A gardener plants $r$ roses and $t$ tulips. Roses cost 6 dollars and tulips 2 dollars. She wants at least 40 plants and will spend no more than 150 dollars. Which system represents this?
+ $r+t\ge 40$ and $6r+2t\le 150$
- $r+t\le 40$ and $6r+2t\ge 150$
- $r+t\ge 150$ and $6r+2t\le 40$
- $6r+2t\ge 40$ and $r+t\le 150$
? 10+35>=40 and 60+70<=150
> The number of plants is at least 40. The money is at most 150.
Q medium: Four test scores have a mean of 84. What is the least score on a fifth test that makes the mean of all five at least 86?
+ 94
- 86
- 88
- 90
? solve((336+x)/5-86,x)[0]
> The four scores add to $4\cdot 84=336$. $\frac{336+s}{5}\ge 86$ gives $s\ge 430-336=94$.
Q hard: Company X rents a car for 45 dollars plus 0.20 dollars per mile. Company Y charges 30 dollars plus 0.32 dollars per mile. For which numbers of miles $m$ is Company X cheaper?
+ $m>125$
- $m<125$
- $m>75$
- $m>28.8$
? Rational(15,1)/Rational(12,100)==125
> $45+0.20m<30+0.32m$ gives $15<0.12m$, so $m>125$.
Q hard: A worker packs small boxes in 3 minutes each and large boxes in 7 minutes each. In a 60-minute shift she must pack at least 12 boxes. What is the greatest number of large boxes she can pack?
+ 6
- 8
- 5
- 7
? max(l for l in range(9) for s in range(21) if 7*l+3*s<=60 and l+s>=12)
> $3s+7l\le 60$ and $s+l\ge 12$. With as few boxes as allowed, $s=12-l$: $36-3l+7l\le 60$, so $4l\le 24$ and $l\le 6$.
Q easy num: A lift can carry at most 900 kilograms. Each sack weighs 40 kilograms. What is the greatest number of sacks the lift can carry?
+ 22
? floor(Rational(900,40))
> $40s\le 900$ gives $s\le 22.5$, so 22 sacks.
Q hard num: A printer needs 90 seconds to warm up and then prints 25 pages per minute. What is the least whole number of minutes, counted from switching it on, after which at least 210 pages have been printed?
+ 10
? ceiling(Rational(210,25)+Rational(3,2))
> Printing 210 pages takes $\frac{210}{25}=8.4$ minutes. With 1.5 minutes of warm-up that is 9.9 minutes, so the least whole number is 10.
=== 1.8 Graphs of linear systems and inequalities
minutes: 55
obj: Graph a linear inequality with the right line style and shading
obj: Test whether a point is a solution of a system of inequalities
obj: Match a system of inequalities with its graph
## Solutions you can see

An equation gives a line. An inequality gives a whole **region** beside that line. A system of two inequalities gives the region where both shadings overlap.

**Before you start:** finish lessons 1.4, 1.5 and 1.7.

## The idea

![The region above the solid line y = x minus 1 and below the dashed line y = minus x plus 5](/course-img/digital-sat-math/1-8-region.svg)

The dark region holds every solution of $y\ge x-1$ and $y<-x+5$.

:::definition Rules for the graph
| Sign | Line | Shade (when $y$ stands alone) |
|---|---|---|
| $y>\ldots$ | dashed | above |
| $y\ge\ldots$ | solid | above |
| $y<\ldots$ | dashed | below |
| $y\le\ldots$ | solid | below |

A point on a dashed line is **not** a solution. A point on a solid line is.
:::

:::key The sure test
Put the coordinates of a point into **every** inequality. All of them must be true. The point $(0,0)$ is the easiest to test when it is not on a line.
:::

## Worked examples

:::example Solve for y first
Graph $2x-3y>6$.

1. $-3y>-2x+6$.
2. Divide by $-3$ and reverse: $y<\frac23x-2$.
3. Dashed line with slope $\frac23$ and intercept $-2$; shade below.
4. Test $(0,0)$: $0>6$ is false, so the side without the origin is shaded. ✓
:::

:::example Test points in a system
Which of $(1,1)$, $(4,2)$ and $(0,5)$ satisfies $y<2x+1$ and $x+y\ge 3$?

- $(1,1)$: $1<3$ is true, but $2\ge 3$ is false.
- $(4,2)$: $2<9$ is true and $6\ge 3$ is true. ✓
- $(0,5)$: $5<1$ is false.
:::

:::example From graph to inequality
A solid line passes through $(0,4)$ and $(2,0)$, and the origin is shaded. The line is $y=-2x+4$. The origin gives $0$ and $4$, and $0\le 4$. So the inequality is $y\le -2x+4$.
:::

## Guided practice

1. Is $(3,-2)$ a solution of $y\le -x+1$?
2. The line of $y>4x$ is dashed. Is $(1,4)$ a solution?
3. Which side of $x\ge 2$ is shaded?

:::answer Check your work
1: $-2\le -2$ is true, so yes. 2: $4>4$ is false, so no. 3: the right side, where $x$ is larger. The line $x=2$ is vertical and solid.
:::

## Independent practice

1. Write $4x+2y\le 10$ with $y$ alone.
2. Does the system $y>x+3$, $y<x-1$ have any solutions?
3. For $y\ge x$ and $y\le 6$, what is the greatest possible value of $x$?

:::answer Check your work
1: $y\le -2x+5$. 2: no: the lines are parallel and the shaded sides point away from each other. 3: $x\le y\le 6$, so $x=6$.
:::

## SAT strategy

You rarely have to draw. Choose one point that is clearly inside the shaded region and put it into the choices. Usually only one survives. If two survive, look at the lines: dashed or solid decides.

:::tip Calculator technique
Type both inequalities into the graphing calculator in any form. The overlap appears darker. Then type a point such as `(4,2)` and see where it lands.
:::

:::warning Common mistakes
- Shading "above" for $>$ before $y$ stands alone.
- Forgetting to reverse the sign when dividing by a negative number.
- Checking a point in only one of the two inequalities.
:::

:::challenge Take it further
The point $(k,3k)$ satisfies both $y\le 2x+5$ and $x+y\ge 8$. What are all possible values of $k$?
:::
:::answer Solution
$3k\le 2k+5$ gives $k\le 5$. $4k\ge 8$ gives $k\ge 2$. So $2\le k\le 5$.
:::

## Summary

- Get $y$ alone, then above for $>$ and below for $<$.
- Solid includes the line; dashed does not.
- A solution of a system must satisfy every inequality.

## Practice assignment

(a) Graph $y<\frac12x+2$ and $y\ge -x$ on one grid and shade the overlap. (b) Give one point inside the region, one on its border that counts, and one on its border that does not. (c) Write the system for a region above the dashed line $y=3$ and to the left of the solid line $x=5$. Upload a photo of your graph for marking.
--- quiz
Q easy: Which point is a solution to $y>2x+1$?
+ $(0,4)$
- $(1,3)$
- $(2,1)$
- $(3,5)$
? 4>1 and not 3>3 and not 1>5 and not 5>7
> $4>2(0)+1=1$ is true. For $(1,3)$, $3>3$ is false: the point is on the line.
Q easy: The graph of $y\le -x+6$ has which kind of boundary line and shading?
+ Solid line, shaded below
- Solid line, shaded above
- Dashed line, shaded below
- Dashed line, shaded above
> $\le$ includes the line, so it is solid. "Less than" is below.
Q easy: Which inequality is equivalent to $3x+y<8$?
+ $y<-3x+8$
- $y>-3x+8$
- $y<3x+8$
- $y>3x-8$
? solve(3*x+y-8,y)[0]==8-3*x
> Subtract $3x$ from both sides. Nothing was divided by a negative number, so the sign stays.
Q easy: The graph shows a system of two linear equations.

![Two lines that cross at the point (4, 1)](/course-img/digital-sat-math/1-8-q-lines.svg)

What is the solution $(x,y)$ to the system?
+ $(4,1)$
- $(1,4)$
- $(0,-3)$
- $(0,3)$
? solve([y-x+3,y+x/2-3],[x,y])=={x:4,y:1}
> The solution is the point where the lines cross.
Q medium: Which point $(x,y)$ satisfies both $y\ge x-2$ and $y<3$?
+ $(1,2)$
- $(6,2)$
- $(0,3)$
- $(5,1)$
? 2>=-1 and 2<3 and not 2>=4 and not 3<3 and not 1>=3
> $2\ge -1$ and $2<3$ are both true. $(0,3)$ fails because $3<3$ is false.
Q medium: The shaded region is the graph of one inequality.

![The region below a dashed line through (0, 2) and (4, 0)](/course-img/digital-sat-math/1-8-q-region.svg)

Which inequality is it?
+ $y<-\frac{1}{2}x+2$
- $y\le -\frac{1}{2}x+2$
- $y>-\frac{1}{2}x+2$
- $y<-2x+2$
? (-x/2+2).subs(x,4)==0
> The line passes through $(0,2)$ and $(4,0)$, so its slope is $-\frac12$. It is dashed and the region is below: $<$.
Q medium: Which inequality is equivalent to $5x-2y\ge 12$?
+ $y\le \frac{5}{2}x-6$
- $y\ge \frac{5}{2}x-6$
- $y\le -\frac{5}{2}x+6$
- $y\ge \frac{5}{2}x+6$
? solve(5*x-2*y-12,y)[0]==Rational(5,2)*x-6
> $-2y\ge -5x+12$. Dividing by $-2$ reverses the sign: $y\le \frac52x-6$.
Q medium: For the system $y>x+4$ and $y<x+1$, how many points $(x,y)$ are solutions?
+ None
- Exactly one
- Exactly two
- Infinitely many
> $y$ would have to be more than $x+4$ and also less than $x+1$. That is impossible.
Q hard: The point $(a,b)$ is a solution to the system $y\le 15x+3000$ and $y\le 5x$. What is the greatest possible value of $b$ when $a=400$?
+ 2,000
- 9,000
- 3,000
- 5,000
? min(15*400+3000,5*400)==2000
> At $x=400$ the limits are $9000$ and $2000$. $b$ must satisfy both, so $b\le 2000$.
Q hard: The point $(k,2)$ is a solution to both $y\ge 2x-8$ and $x+y>1$. Which describes all possible values of $k$?
+ $-1<k\le 5$
- $-1\le k<5$
- $k\ge 5$
- $k>-1$
? 2>=2*5-8 and not 2>=2*Rational(51,10)-8 and not -1+2>1
> $2\ge 2k-8$ gives $k\le 5$. $k+2>1$ gives $k>-1$. Together: $-1<k\le 5$.
Q medium num: The graphs of $y=3x-2$ and $y=-x+10$ intersect at $(p,q)$. What is the value of $q$?
+ 7
? solve([y-3*x+2,y+x-10],[x,y])[y]
> $3x-2=-x+10$ gives $x=3$, so $q=-3+10=7$.
Q hard num: The points that satisfy $y\le -2x+12$, $y\ge 0$ and $x\ge 0$ form a triangle. What is the area of the triangle, in square units?
+ 36
? Rational(12*6,2)
> The corners are $(0,0)$, $(6,0)$ and $(0,12)$. The area is $\frac12\cdot 6\cdot 12=36$.
