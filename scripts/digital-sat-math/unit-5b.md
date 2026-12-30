=== 5.5 Solving systems of linear equations
minutes: 45
obj: Solve systems with fractions, decimals and brackets
obj: Combine equations to get an expression directly
obj: Find constants for no solution or infinitely many solutions
## Combine before you solve

The systems at this level look worse than they are. Clear the fractions, line the equations up, and look at what is asked. Very often one addition gives the answer.

**Before you start:** score at least 80% in lesson 1.5.

:::definition Quick review
- Substitution when a variable stands alone; elimination otherwise.
- $ax+by=c$ and $dx+ey=f$: **no solution** when $\frac ad=\frac be\ne\frac cf$; **infinitely many** when all three ratios are equal.
- You may multiply a whole equation by any number except 0.
:::

:::key Build what is asked
Asked for $5x+y$? Try adding the equations, subtracting them, or adding twice one of them. If the left side becomes $5x+y$, the right side is your answer.
:::

## Worked examples

:::example Get the expression directly
$3x+4y=19$ and $2x-3y=2$. What is $5x+y$?

Add the equations: $5x+y=21$. Done.
:::

:::example Fractions first
$\dfrac x3+\dfrac y2=4$ and $x-y=2$.

1. Multiply the first by 6: $2x+3y=24$.
2. From the second, $x=y+2$: $2y+4+3y=24$, so $y=4$ and $x=6$.
:::

:::example Infinitely many
$4x-6y=10$ and $ax+9y=b$ have infinitely many solutions.

The $y$ terms give the factor: $9=-1.5\cdot(-6)$. So $a=-1.5\cdot 4=-6$ and $b=-1.5\cdot 10=-15$.
:::

## Guided practice

1. $x+2y=9$ and $4x-y=1$. Find $5x+y$.
2. For which $k$ do $kx+2y=5$ and $6x+4y=1$ have no solution?

:::answer Check your work
1: add: 10. 2: $\frac k6=\frac24$, so $k=3$. And $\frac51\ne\frac12$, so there is no solution.
:::

## Independent practice

1. Solve $0.5x+0.2y=3$ and $x-y=-1$.
2. $2(x+y)=14$ and $3(x-y)=9$. Find $x$ and $y$.

:::answer Check your work
1: multiply by 10: $5x+2y=30$. With $x=y-1$: $7y=35$, so $y=5$ and $x=4$. 2: $x+y=7$ and $x-y=3$, so $x=5$ and $y=2$.
:::

## SAT strategy

Three quick looks before you calculate: What is asked? Does adding or subtracting give it? Are the left sides multiples of each other? The third look tells you at once whether it is a "how many solutions" question.

:::tip Calculator technique
Type both equations exactly as printed, fractions and all, and click the crossing point. For a question about $5x+y$, put the coordinates you read into the expression: for $(6,4)$, type `5*6+4`. This is the safest way under time pressure.
:::

:::warning Common mistakes
- Multiplying only the left side when you clear fractions.
- Comparing only the $x$ terms and forgetting the constants.
- Losing a sign when subtracting: $-(-3y)=+3y$.
:::

:::challenge Take it further
$x+y=8$, $y+z=11$ and $x+z=9$. What is $x+y+z$?
:::
:::answer Solution
Add all three: $2(x+y+z)=28$, so the sum is 14.
:::

## Summary

- Clear fractions and decimals first.
- Look for a combination that gives the expression.
- Ratios of the coefficients decide the number of solutions.

## Practice assignment

(a) $\frac x4-\frac y3=1$, $x+y=11$; (b) $7x+3y=20$, $2x-3y=7$: find $9x$; (c) find $k$ so that $5x-2y=3$ and $15x+ky=9$ have infinitely many solutions; (d) $3x+y=k$ and $x-y=2k$: write $x$ in terms of $k$.
--- quiz
Q easy: If $2x+3y=13$ and $4x-3y=5$, what is the value of $6x$?
+ 18
- 3
- 8
- 65
? 6*solve([2*x+3*y-13,4*x-3*y-5],[x,y])[x]
> Add the equations: $6x=18$.
Q easy: What is the solution $(x,y)$ to the system $y=x+4$ and $3x+y=16$?
+ $(3,7)$
- $(7,3)$
- $(4,8)$
- $(5,9)$
? solve([y-x-4,3*x+y-16],[x,y])=={x:3,y:7}
> $3x+x+4=16$, so $x=3$ and $y=7$.
Q medium: If $5x-2y=17$ and $x+4y=9$, what is the value of $6x+2y$?
+ 26
- 8
- 25
- 153
? 17+9
> Adding the equations gives $6x+2y$ directly: $17+9=26$.
Q medium: What is the value of $y$ in the solution to the system $\frac{x}{2}+\frac{y}{4}=5$ and $x-y=1$?
+ 6
- 7
- 4
- 19
? solve([x/2+y/4-5,x-y-1],[x,y])[y]
> Multiply by 4: $2x+y=20$. With $x=y+1$: $3y+2=20$, so $y=6$.
Q medium: The system $6x-4y=7$ and $9x+ky=2$ has no solution, where $k$ is a constant. What is the value of $k$?
+ $-6$
- 6
- $-4$
- $-\frac{8}{3}$
? Rational(9,6)*(-4)
> The factor is $\frac96=1.5$, so $k=1.5\cdot(-4)=-6$.
Q medium: If $0.3x+0.5y=2.1$ and $x=2$, what is the value of $y$?
+ 3
- 1.5
- 4.2
- 0.3
? (Rational(21,10)-Rational(6,10))/Rational(1,2)
> $0.6+0.5y=2.1$, so $0.5y=1.5$ and $y=3$.
Q medium: If $3(x+y)=24$ and $x-y=2$, what is the value of $xy$?
+ 15
- 16
- 8
- 48
? prod(solve([x+y-8,x-y-2],[x,y]).values())
> $x+y=8$ and $x-y=2$ give $x=5$ and $y=3$.
Q hard: The system $2x+5y=c$ and $4x+dy=18$ has infinitely many solutions, where $c$ and $d$ are constants. What is the value of $c+d$?
+ 19
- 28
- 14
- 23
? 9+10
> The second equation is twice the first: $d=10$ and $c=9$.
Q hard: If $x+3y=2k$ and $2x-y=11k$, what is $x$ in terms of $k$?
+ $5k$
- $-k$
- $7k$
- $13k$
? solve([x+3*y-2,2*x-y-11],[x,y])[x]==5
> Multiply the second by 3 and add: $7x=35k$, so $x=5k$.
Q hard: If $\frac{x+y}{4}=3$ and $\frac{x-y}{2}=1$, what is the value of $x^2-y^2$?
+ 24
- 14
- 10
- 48
? 12*2
> $x+y=12$ and $x-y=2$. Then $x^2-y^2=(x+y)(x-y)=24$.
Q medium num: If $8x+3y=31$ and $5x+3y=22$, what is the value of $y$?
+ 7/3
? solve([8*x+3*y-31,5*x+3*y-22],[x,y])[y]
> Subtract: $3x=9$, so $x=3$. Then $3y=31-24=7$ and $y=\frac73$.
Q hard num: The solution to the system $ax+2y=16$ and $3x-y=5$ has $x=3$, where $a$ is a constant. What is the value of $a$?
+ 8/3
? Rational(16-2*4,3)
> $9-y=5$ gives $y=4$. Then $3a+8=16$, so $a=\frac83$.
=== 5.6 Systems of linear equations word problems
minutes: 45
obj: Set up systems for mixtures, two-part prices and changing amounts
obj: Choose a system that fits a text, without solving it
obj: Check a solution against the story
## Two stories in one text

A longer text usually hides two equations and some extra numbers. Read it twice: once for the two unknowns, once for the two totals.

**Before you start:** score at least 80% in lesson 1.6.

:::definition Quick review
- "How many" equation and "how much" equation.
- **Mixture:** total amount, and pure part: $0.2x+0.5y=\ldots$
- **Fixed fee and rate:** two bills give $f+r\cdot n_1$ and $f+r\cdot n_2$.
- **Before and after:** use the same letters for "before" and write the changes: $x-5$, $y+5$.
:::

:::key Comparing words
"There are 3 times as many cars as vans" means $c=3v$, not $v=3c$. Test it with numbers: 1 van, 3 cars.
:::

## Worked examples

:::example Fee and rate
A gym bill for 4 classes is 58 dollars and for 9 classes 98 dollars. Both include the same monthly fee.

1. $f+4r=58$ and $f+9r=98$.
2. Subtract: $5r=40$, so $r=8$.
3. $f=58-32=26$. The fee is 26 dollars.
:::

:::example Before and after
Ann and Bob have 60 cards together. After Ann gives Bob 6 cards, they have the same number. How many did Ann have?

$a+b=60$ and $a-6=b+6$, so $a-b=12$. Add: $2a=72$ and $a=36$.
:::

:::example Mixture
How much of a 10% and a 30% solution makes 40 liters of a 15% solution?

$x+y=40$ and $0.1x+0.3y=6$. Multiply the second by 10: $x+3y=60$. Subtract: $2y=20$, so $y=10$ liters of the 30% and 30 liters of the 10% solution.
:::

## Guided practice

1. "A box holds twice as many pens as pencils, 36 in total." Write the system.
2. A number has two digits. Their sum is 9, and the first is 5 more than the second. Find the number.

:::answer Check your work
1: $x=2y$ and $x+y=36$. 2: $a+b=9$ and $a-b=5$ give 7 and 2, so 72.
:::

## Independent practice

1. 5 tables and 8 chairs cost 1,010 dollars. 2 tables and 8 chairs cost 620 dollars. Find the price of a chair.
2. A 95-question test gives 2 points for some questions and 5 for the others, 250 points in total. How many 5-point questions are there?

:::answer Check your work
1: subtract: $3t=390$, so $t=130$ and $8c=360$, $c=45$. 2: $x+y=95$ and $2x+5y=250$ give $3y=60$, so $y=20$.
:::

## SAT strategy

For "Which system represents…", check one choice at a time against **units**. In a money equation, every term must be in dollars. In a "how many" equation, no term has a price. This finds the answer without solving.

:::tip Calculator technique
Let $x$ and $y$ stand for the two unknowns, write down which is which, type both equations and read the crossing point. If the crossing point is not a whole number but you count people, check your equations.
:::

:::warning Common mistakes
- Turning "3 times as many $a$ as $b$" around.
- Changing only one person's cards when something is given away.
- Solving for the wrong unknown.
:::

:::challenge Take it further
A boat needs 3 hours for 36 miles downstream. Upstream it covers only 20 miles in 2.5 hours. How long would it need for 50 miles in still water?
:::
:::answer Solution
$b+c=12$ and $b-c=8$, so $b=10$ miles per hour. 50 miles take 5 hours.
:::

## Summary

- Two unknowns, two totals; ignore extra numbers.
- Check the units of every term.
- Before and after: write the changes into the second equation.

## Practice assignment

Write and solve a system for each: (a) a taxi costs 17 dollars for 5 miles and 26 dollars for 8 miles; (b) 24 coins, quarters and nickels, worth 3.60 dollars; (c) twice as many adults as children pay 12 and 7 dollars, 310 dollars in total; (d) Tim is 5 times as old as his son, and in 6 years he will be 3 times as old.
--- quiz
Q easy: A parking lot has 3 times as many cars as trucks, and 52 vehicles in total. How many trucks are there?
+ 13
- 17
- 39
- 26
? solve([x-3*y,x+y-52],[x,y])[y]
> $c=3t$ and $c+t=52$ give $4t=52$, so $t=13$.
Q easy: A phone plan costs a monthly fee $f$ plus $r$ dollars per gigabyte. The bill is 31 dollars for 3 gigabytes and 43 dollars for 6 gigabytes. What is $r$?
+ 4
- 12
- 19
- 7
? solve([x+3*y-31,x+6*y-43],[x,y])[y]
> Subtract the two bills: $3r=12$, so $r=4$. The fee is 19 dollars.
Q medium: A museum sold $a$ adult tickets for 14 dollars and $c$ child tickets for 6 dollars. It sold 40 more adult than child tickets and took in 1,560 dollars. Which system represents this?
+ $a-c=40$ and $14a+6c=1560$
- $a+c=40$ and $14a+6c=1560$
- $c-a=40$ and $14a+6c=1560$
- $a-c=40$ and $6a+14c=1560$
? solve([x-y-40,14*x+6*y-1560],[x,y])=={x:90,y:50}
> "40 more adult than child" means $a-c=40$. Adults pay 14 dollars.
Q medium: Tea at 12 dollars per pound is mixed with tea at 20 dollars per pound to make 16 pounds worth 15 dollars per pound. How many pounds of the 20-dollar tea are used?
+ 6
- 10
- 8
- 4
? solve([x+y-16,12*x+20*y-240],[x,y])[y]
> $x+y=16$ and $12x+20y=240$. Subtract 12 times the first: $8y=48$, so $y=6$.
Q medium: Kai has 18 more marbles than Lou. After Kai gives Lou 5 marbles, how many more marbles does Kai have than Lou?
+ 8
- 13
- 18
- 23
? 18-10
> Kai loses 5 and Lou gains 5, so the difference falls by 10.
Q medium: Two notebooks and five pens cost 13.50 dollars. Two notebooks and two pens cost 9 dollars. What does one notebook cost, in dollars?
+ 3
- 1.50
- 4.50
- 2.25
? solve([2*x+5*y-Rational(27,2),2*x+2*y-9],[x,y])[x]
> Subtract: $3p=4.5$, so $p=1.5$. Then $2n=9-3=6$ and $n=3$.
Q medium: The sum of the ages of a mother and her daughter is 50. Four years ago, the mother was 5 times as old as the daughter. How old is the daughter now?
+ 11
- 7
- 10
- 39
? solve([x+y-50,x-4-5*(y-4)],[x,y])[y]
> $m+d=50$ and $m-4=5(d-4)$. So $50-d-4=5d-20$, $66=6d$ and $d=11$.
Q hard: A two-digit number is 7 times the sum of its digits. The first digit is 3 more than the second. What is the number?
+ 63
- 36
- 52
- 85
? [10*a+a-3 for a in range(3,10) if 10*a+a-3==7*(2*a-3)][0]
> $10a+b=7(a+b)$ gives $3a=6b$, so $a=2b$. With $a=b+3$: $b=3$ and $a=6$.
Q hard: A solution is 25% acid. After 6 liters of water are added, it is 20% acid. How many liters of the solution were there at first?
+ 24
- 30
- 18
- 12
? solve(x/4-Rational(2,10)*(x+6),x)[0]
> The acid does not change: $0.25x=0.20(x+6)$. So $0.05x=1.2$ and $x=24$.
Q hard: On a test, a right answer earns 4 points, a wrong one loses 1 point, and a blank one gives 0. Nina left 5 of the 50 questions blank and scored 130 points. How many answers were right?
+ 35
- 36
- 30
- 40
? solve([x+y-45,4*x-y-130],[x,y])[x]
> $r+w=45$ and $4r-w=130$. Add: $5r=175$, so $r=35$.
Q medium num: A theater has 27 rows. Some rows have 20 seats and the others 24. There are 580 seats in total. How many rows have 24 seats?
+ 10
? solve([x+y-27,20*x+24*y-580],[x,y])[y]
> $x+y=27$ and $20x+24y=580$. Subtract 20 times the first: $4y=40$, so $y=10$.
Q hard num: With the wind a drone flies 9 miles in 0.5 hours. Against the same wind it needs 0.75 hours for the same distance. What is the speed of the wind, in miles per hour?
+ 3
? solve([x+y-18,x-y-12],[x,y])[y]
> The speeds are $9\div 0.5=18$ and $9\div 0.75=12$. $d+w=18$ and $d-w=12$ give $2w=6$, so $w=3$.
=== 5.7 Linear inequality word problems
minutes: 45
obj: Write inequalities with percents, averages and comparisons
obj: Combine two limits into one range
obj: Round whole-number answers correctly
## Limits from several sides

Real limits come in pairs: at least this much, but not more than that. At this level you turn both into inequalities and then look for the values that satisfy all of them.

**Before you start:** score at least 80% in lesson 1.7.

:::definition Quick review
- At least $\ge$, at most $\le$, more than $>$, fewer than $<$.
- "Between 10 and 20, inclusive": $10\le x\le 20$.
- Greatest allowed: round down. Least needed: round up.
- **New:** "$A$ is cheaper than $B$" becomes cost of $A$ $<$ cost of $B$.
:::

:::key Test the border
Put the border value into the story. If 25 people cost exactly 700 dollars, does "at most 700" allow 25? Yes. Does "less than 700"? No.
:::

## Worked examples

:::example A range
A package must weigh between 8 and 12 pounds, inclusive. The box weighs 1.5 pounds and each book 0.75 pounds. How many books can it hold?

$8\le 1.5+0.75b\le 12$, so $6.5\le 0.75b\le 10.5$ and $8.67\le b\le 14$. The number of books is 9 to 14.
:::

:::example Average
After 5 games Rosa has a mean of 14 points. How many points does she need in game 6 for a mean of at least 16?

$\dfrac{70+p}{6}\ge 16$, so $p\ge 26$.
:::

:::example Which plan?
Shop A prints cards for 25 dollars plus 0.30 dollars each, shop B for 0.45 dollars each. A is cheaper when $25+0.30n<0.45n$, so $n>166.7$: from 167 cards on.
:::

## Guided practice

1. A worker earns 11 dollars per hour, and 20% goes to taxes. How many hours must she work to keep at least 300 dollars?
2. Write "the temperature $t$ stayed above 15 but did not go over 22".

:::answer Check your work
1: $8.8h\ge 300$ gives $h\ge 34.1$, so 35 whole hours. 2: $15<t\le 22$.
:::

## Independent practice

1. A rope of 100 feet is cut into 3 equal pieces and one piece of 16 feet. How long can each equal piece be at most?
2. For how many whole numbers $n$ is $20<3n+2<40$?

:::answer Check your work
1: $3x+16\le 100$, so 28 feet. 2: $6<n<12.67$, so $n$ is 7 to 12: six numbers.
:::

## SAT strategy

When the question asks for "a possible value", you do not need the whole solution. Find the range, then take any choice inside it. When it asks for the **greatest** or **least**, go to the border and test it.

:::tip Calculator technique
Type `8 <= 1.5+0.75x <= 12`. The calculator shades the range of $x$. Read both borders, then decide for yourself which whole numbers fit.
:::

:::warning Common mistakes
- Rounding 8.67 down when it is the lower border. You need 9.
- Taking 20% off the hours instead of off the pay.
- Mixing up the two shops in the inequality.
:::

:::challenge Take it further
A number of students share a bus for 480 dollars. Each should pay at most 15 dollars, and the bus has 45 seats. How many students can come?
:::
:::answer Solution
$\frac{480}{n}\le 15$ gives $n\ge 32$, and $n\le 45$. So 32 to 45 students.
:::

## Summary

- Two limits make a range.
- Lower border: round up. Upper border: round down.
- Cheaper: write one cost less than the other.

## Practice assignment

(a) A lift holds at most 1,800 pounds: how many people of 165 pounds can use it with a 300-pound machine? (b) A mean of 4 tests must be from 80 to 90; the first three are 78, 85 and 91: find the range for the fourth. (c) Compare a card for 60 dollars plus 4 dollars per visit with 9 dollars per visit. (d) Write a story for $50\le 8x+10\le 90$.
--- quiz
Q easy: A bridge allows trucks of at most 26,000 pounds. A truck weighs 11,000 pounds when empty. Which inequality gives the allowed load $x$, in pounds?
+ $x\le 15000$
- $x<15000$
- $x\ge 15000$
- $x\le 37000$
? 26000-11000==15000
> $11000+x\le 26000$, so $x\le 15000$.
Q easy: Each side of a square garden must be more than 6 but no more than 9 meters long. Which inequality gives the possible perimeters $P$, in meters?
+ $24<P\le 36$
- $6<P\le 9$
- $24\le P<36$
- $12<P\le 18$
? (4*6,4*9)==(24,36)
> $P=4s$. Multiply all three parts of $6<s\le 9$ by 4.
Q medium: A taxi costs 3.50 dollars plus 2.25 dollars per mile. Eli has 26 dollars. What is the greatest whole number of miles he can ride?
+ 10
- 11
- 9
- 13
? floor((26-Rational(7,2))/Rational(9,4))
> $3.5+2.25m\le 26$ gives $2.25m\le 22.5$, so $m\le 10$.
Q medium: A bag must weigh at least 40 and at most 50 pounds. It weighs 7 pounds when empty, and each jar weighs 4 pounds. What is the least number of jars that can be in the bag?
+ 9
- 8
- 10
- 12
? ceiling(Rational(40-7,4))
> $7+4j\ge 40$ gives $j\ge 8.25$, so at least 9 jars. They weigh 43 pounds with the bag, which is allowed.
Q medium: Studio A charges 60 dollars plus 12 dollars per hour. Studio B charges 20 dollars per hour. For which numbers of hours $h$ is studio B cheaper?
+ $h<7.5$
- $h>7.5$
- $h<5$
- $h>3.75$
? Rational(60,8)==Rational(15,2)
> $20h<60+12h$ gives $8h<60$, so $h<7.5$.
Q medium: The mean of three numbers is at most 20. Two of the numbers are 17 and 25. What is the greatest possible value of the third number?
+ 18
- 20
- 21
- 60
? 60-42
> The sum is at most 60: $42+x\le 60$, so $x\le 18$.
Q medium: A charity gets 85% of every ticket sold. A ticket costs 12 dollars. What is the least number of tickets that must be sold so that the charity gets at least 1,000 dollars?
+ 99
- 98
- 84
- 97
? ceiling(1000/(12*Rational(85,100)))
> The charity gets 10.20 dollars per ticket. $10.2n\ge 1000$ gives $n\ge 98.04$, so 99 tickets.
Q hard: A machine makes 40 parts per hour. It must make at least 500 parts, and it stops for one break of 45 minutes. What is the least total time, in hours, that it needs?
+ 13.25
- 12.5
- 11.75
- 13
? Rational(500,40)+Rational(3,4)
> The work takes $\frac{500}{40}=12.5$ hours. With the break of 0.75 hours, it is 13.25 hours.
Q hard: A teacher buys pens for 2 dollars and folders for 3 dollars. She buys 4 more pens than folders and spends at most 60 dollars. What is the greatest number of folders she can buy?
+ 10
- 14
- 12
- 11
? floor(Rational(60-8,5))
> With $f$ folders: $2(f+4)+3f\le 60$, so $5f\le 52$ and $f\le 10.4$.
Q hard: A number $n$ satisfies both $3n-4>11$ and $\frac{n}{2}+1\le 7$. How many whole numbers $n$ are possible?
+ 7
- 6
- 8
- 5
? len([n for n in range(-50,50) if 3*n-4>11 and Rational(n,2)+1<=7])
> $n>5$ and $n\le 12$: the numbers 6 to 12. That is 7 numbers.
Q medium num: A salesman earns 450 dollars per week plus 8% of his sales. What is the least amount of sales, in dollars, for which he earns at least 610 dollars in a week?
+ 2000
? Rational(610-450)/Rational(8,100)
> $450+0.08s\ge 610$ gives $0.08s\ge 160$, so $s\ge 2000$.
Q hard num: A club has 220 dollars. A room costs 45 dollars, and food costs 6.50 dollars per person. The club wants to keep at least 20 dollars. What is the greatest number of people it can feed?
+ 23
? floor(Rational(220-45-20)/Rational(13,2))
> $45+6.5p\le 200$ gives $p\le 23.8$, so 23 people.
=== 5.8 Graphs of linear systems and inequalities
minutes: 45
obj: Write a system of inequalities from a shaded region
obj: Find the greatest or least value in a region
obj: Find constants from a known solution point
## Reading regions

In lesson 1.8 you tested points. Now you go the other way: from the picture to the inequalities, and from the region to its corners.

**Before you start:** score at least 80% in lesson 1.8.

:::definition Quick review
- $y>$ or $y\ge$: above the line. $y<$ or $y\le$: below it.
- Solid line: the border counts. Dashed line: it does not.
- $x\ge a$: to the right of a vertical line. $y\le b$: below a horizontal line.
- A solution must satisfy **every** inequality.
:::

:::key Corners matter
The greatest or least $x$ or $y$ in a region is at a **corner**. Find the corner by solving the system of the two border lines.
:::

![The region above y = 0, below y = 2x and below y = -x + 6, with corners (0, 0), (2, 4) and (6, 0)](/course-img/digital-sat-math/5-8-region.svg)

## Worked examples

:::example From picture to system
The region above has three borders.

1. Bottom: the $x$-axis, solid, region above: $y\ge 0$.
2. Left: through $(0,0)$ and $(2,4)$, so $y=2x$, region below: $y\le 2x$.
3. Right: through $(2,4)$ and $(6,0)$, so $y=-x+6$, region below: $y\le -x+6$.
:::

:::example Greatest value
What is the greatest $y$ in this region? The highest corner is where $2x=-x+6$: $x=2$ and $y=4$. So the greatest $y$ is 4.
:::

:::example A known solution
$(3,-1)$ is a solution of $y\ge 2x+k$. What values can $k$ have?

$-1\ge 6+k$, so $k\le -7$.
:::

## Guided practice

1. Which corner of the region has the greatest $x$?
2. Is $(1,3)$ in the region?

:::answer Check your work
1: $(6,0)$. 2: $3\le 2$ is false, so no.
:::

## Independent practice

1. Find the corner of the region $y\ge x-1$ and $y\ge -2x+5$. Does it have a greatest or a least $y$?
2. For which $a$ is $(a,4)$ a solution of $y<3x-2$?

:::answer Check your work
1: $x-1=-2x+5$ gives $x=2$ and $y=1$. The region lies above both lines, so 1 is the least $y$. 2: $4<3a-2$, so $a>2$.
:::

## SAT strategy

"If $(a,b)$ is a solution, what is the maximum possible value of $b$?" sounds hard but is only a corner question. Set the two borders equal, solve, and give the $y$-coordinate. Check that the borders are solid; otherwise the value is not reached.

:::tip Calculator technique
Type the inequalities and click the corners of the overlap. If the region is very large, zoom out until you see where the lines cross.
:::

:::warning Common mistakes
- Giving the $x$-value of the corner when $b$ is asked.
- Shading before $y$ stands alone.
- Taking the crossing point as a solution when one line is dashed.
:::

:::challenge Take it further
For which values of $k$ does the system $y\ge x+k$, $y\le x+2$ have solutions?
:::
:::answer Solution
The lines are parallel. There is a strip between them, or at least the line itself, when $k\le 2$.
:::

## Summary

- Picture to system: line, side, solid or dashed.
- Extreme values are at corners.
- A known solution gives an inequality for the constant.

## Practice assignment

(a) Draw the region $y\le 3$, $y\ge x$, $x\ge 0$ and list its corners. (b) Find the greatest $y$ for $y\le 5x$ and $y\le -x+18$. (c) Write the system for the triangle with the corners $(0,0)$, $(0,5)$ and $(5,0)$. (d) $(2,k)$ satisfies $y<4x-1$ and $y\ge x$: find all $k$.
--- quiz
Q easy: Which point $(x,y)$ satisfies the system $y\ge 2x$ and $y<x+3$?
+ $(1,3)$
- $(1,4)$
- $(3,5)$
- $(4,8)$
? 3>=2 and 3<4 and not 4<4 and not 5>=6 and not 8<7
> $3\ge 2$ and $3<4$ are both true.
Q easy: A region lies to the left of the solid line $x=4$ and above the dashed line $y=1$. Which system describes it?
+ $x\le 4$ and $y>1$
- $x<4$ and $y\ge 1$
- $x\ge 4$ and $y>1$
- $x\le 1$ and $y>4$
> Left of a solid vertical line is $x\le 4$. Above a dashed horizontal line is $y>1$.
Q medium: The shaded region is the solution of a system.

![The region above y = 0, below y = 2x and below y = -x + 6, with corners (0, 0), (2, 4) and (6, 0)](/course-img/digital-sat-math/5-8-region.svg)

Which inequality is **not** part of the system?
+ $y\ge -x+6$
- $y\ge 0$
- $y\le 2x$
- $y\le -x+6$
? not 0>=-1+6
> The region lies below the line $y=-x+6$, so the sign must be $\le$.
Q medium: The point $(k,5)$ is a solution to $y>-2x+11$. Which describes all possible values of $k$?
+ $k>3$
- $k<3$
- $k>8$
- $k<-3$
? all((5>-2*k+11)==(k>3) for k in range(-20,20))
> $5>-2k+11$ gives $2k>6$, so $k>3$.
Q medium: What is the greatest possible value of $y$ for a solution $(x,y)$ to the system $y\le 3x+2$ and $y\le -x+10$?
+ 8
- 2
- 10
- 6
? solve([y-3*x-2,y+x-10],[x,y])[y]
> The corner is where $3x+2=-x+10$: $x=2$ and $y=8$. The value 2 is the $x$-coordinate.
Q medium: The graphs of $y=ax+1$ and $y=3x-b$ intersect at $(2,5)$, where $a$ and $b$ are constants. What is the value of $a+b$?
+ 3
- 1
- 5
- $-1$
? 2+1
> $5=2a+1$ gives $a=2$. $5=6-b$ gives $b=1$.
Q medium: Which system has no solution?
+ $y>2x+3$ and $y<2x-1$
- $y<2x+3$ and $y>2x-1$
- $y>2x+3$ and $y>2x-1$
- $y<2x+3$ and $y<-2x-1$
> The lines are parallel. $y$ would have to lie above the upper line and below the lower one.
Q hard: The point $(a,b)$ is a solution to the system $x+y\le 12$ and $y\ge 2x$. What is the greatest possible value of $a$?
+ 4
- 8
- 12
- 6
? solve(3*x-12,x)[0]
> $2a\le b\le 12-a$ is possible only when $2a\le 12-a$, so $3a\le 12$ and $a\le 4$.
Q hard: The solutions of $y\ge 0$, $x\ge 1$ and $y\le -2x+10$ form a triangle. What is its area?
+ 16
- 25
- 20
- 32
? Rational((5-1)*8,2)
> The corners are $(1,0)$, $(5,0)$ and $(1,8)$. The area is $\frac12\cdot 4\cdot 8=16$.
Q hard: The point $(0,0)$ is **not** a solution to $y\le mx+k$. Which must be true?
+ $k<0$
- $k>0$
- $m<0$
- $m>0$
? not 0<=-1
> At $(0,0)$ the inequality says $0\le k$. It is false exactly when $k<0$. The value of $m$ does not matter.
Q medium num: The lines $2x+y=13$ and $y=x+1$ intersect at $(p,q)$. What is the value of $pq$?
+ 20
? prod(solve([2*x+y-13,y-x-1],[x,y]).values())
> $3x+1=13$ gives $p=4$ and $q=5$, so $pq=20$.
Q hard num: The point $(3,k)$ is a solution to both $y\le 4x-5$ and $y\ge x+1$. What is the difference between the greatest and the least possible value of $k$?
+ 3
? (4*3-5)-(3+1)
> $k\le 7$ and $k\ge 4$. The difference is 3.
