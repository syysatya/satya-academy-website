=== 1.1 Solving linear equations and inequalities
minutes: 50
obj: Solve linear equations with brackets, fractions and the variable on both sides
obj: Decide whether an equation has one solution, no solution or infinitely many
obj: Solve linear inequalities and reverse the sign at the right moment
## Why this lesson comes first

About a third of the SAT Math section is algebra, and almost all of it ends with a linear equation to solve. If this step is quick and safe, you gain time for everything else.

**Before you start:** you should be able to add, subtract and multiply negative numbers and fractions, and expand $3(x-2)$.

## The idea

An equation is a balance. Whatever you do to one side, you do to the other, and the balance holds. Solving means undoing what was done to $x$, in reverse order, until $x$ stands alone.

:::definition Words to know
- **Linear equation:** the variable has no power, root or denominator of its own, as in $3x-7=11$.
- **Solution:** a value that makes the equation true.
- **Inequality:** compares with $<$, $>$, $\le$ or $\ge$. It usually has many solutions.
:::

:::key The four-step routine
1. Clear fractions: multiply **every** term by the common denominator.
2. Expand brackets and collect like terms on each side.
3. Bring the $x$ terms to one side and the numbers to the other.
4. Divide by the number in front of $x$.
:::

## Worked examples

:::example Variable on both sides
Solve $5(x-2)=2x+11$.

1. Expand: $5x-10=2x+11$.
2. Subtract $2x$: $3x-10=11$.
3. Add 10: $3x=21$.
4. Divide by 3: $x=7$.

Check: $5(7-2)=25$ and $2(7)+11=25$. ✓
:::

:::example Fractions
Solve $\dfrac{x}{3}+\dfrac{x}{4}=14$.

Multiply every term by 12: $4x+3x=168$. So $7x=168$ and $x=24$.
:::

:::example An inequality with a negative coefficient
Solve $7-2x\le 15$.

Subtract 7: $-2x\le 8$. Divide by $-2$ and **reverse the sign**: $x\ge -4$.

Check with $x=0$: $7\le 15$ is true, and 0 is in $x\ge -4$. ✓
:::

## How many solutions?

After you simplify both sides to $ax+b=cx+d$:

| What you see | Solutions | Example |
|---|---|---|
| $a\ne c$ | exactly one | $3x+1=2x+5$ |
| $a=c$ and $b\ne d$ | none | $3x+1=3x+5$ |
| $a=c$ and $b=d$ | infinitely many | $3x+1=3x+1$ |

## Guided practice

1. $4x-9=2x+7$. Which term will you move first?
2. $\dfrac{2x-1}{5}=3$. What do you multiply by?
3. For which $k$ does $kx+4=6x+9$ have no solution?

:::answer Check your work
1: subtract $2x$, then $2x=16$, $x=8$. 2: multiply by 5, then $2x-1=15$, $x=8$. 3: the $x$ terms must match and the numbers must not, so $k=6$.
:::

## Independent practice

1. Solve $3(2x+1)-4x=17$.
2. Solve $\dfrac{x}{2}-\dfrac{x}{5}=6$.
3. Solve $9-4x>1$.

:::answer Check your work
1: $2x+3=17$, so $x=7$. 2: multiply by 10: $5x-2x=60$, so $x=20$. 3: $-4x>-8$, so $x<2$.
:::

## SAT strategy

Read what the question asks for **before** you solve. If $3x+6=21$ and the question wants $x+2$, divide by 3 straight away: $x+2=7$. You never need $x$.

:::tip Calculator technique
In the graphing calculator, enter the left side as $y_1$ and the right side as $y_2$. The $x$-value where the two lines cross is the solution. Lines that never meet mean no solution; one line on top of the other means infinitely many. Try it in our [graphing calculator](https://satyaacademy.org/tools/functions/graphing-calculator).
:::

:::warning Common mistakes
- Multiplying only the first term in a bracket: $-2(x-5)$ is $-2x+10$, not $-2x-5$.
- Forgetting to multiply the whole numbers when clearing fractions.
- Reversing an inequality after **subtracting**. Only multiplying or dividing by a negative number reverses it.
:::

:::challenge Take it further
The equation $a(2x-3)=8x+b$ is true for every value of $x$. Find $a+b$.
:::
:::answer Solution
$2ax-3a=8x+b$. The $x$ terms match when $2a=8$, so $a=4$. The numbers match when $b=-3a=-12$. So $a+b=-8$.
:::

## Summary

- Undo operations in reverse order, the same on both sides.
- Same $x$ terms on both sides: none or infinitely many solutions.
- Multiply or divide by a negative number: turn the inequality sign around.

## Practice assignment

Solve and check each one by substituting: (a) $6x-5=4x+13$; (b) $2(3x-4)=5(x+1)$; (c) $\dfrac{3x}{4}=x-2$; (d) $5-3x\ge 20$; (e) find $c$ so that $4x+c=2(2x+7)$ has infinitely many solutions. Show each step on paper and upload a photo if your teacher has set this as homework.
--- quiz
Q easy: If $3x-7=11$, what is the value of $x$?
+ 6
- 4
- 18
- $\frac{4}{3}$
? solve(3*x-7-11,x)[0]
> Add 7 to both sides: $3x=18$. Divide by 3: $x=6$.
Q easy: Which value of $x$ makes $5x+4=2x+19$ true?
+ 5
- 3
- $\frac{23}{7}$
- 15
? solve(5*x+4-2*x-19,x)[0]
> Subtract $2x$ and 4: $3x=15$, so $x=5$.
Q easy: Which inequality is equivalent to $-4x<20$?
+ $x>-5$
- $x<-5$
- $x>5$
- $x<-24$
? all((-4*v<20)==(v>-5) for v in range(-20,20))
> Dividing by $-4$ reverses the sign: $x>-5$.
Q easy: If $2(x+3)=16$, what is the value of $x+3$?
+ 8
- 5
- 13
- 32
? solve(2*(x+3)-16,x)[0]+3
> The question asks for $x+3$, not $x$. Divide both sides by 2: $x+3=8$.
Q medium: What is the solution to $\dfrac{x}{2}+\dfrac{x}{3}=10$?
+ 12
- 2
- 25
- 60
? solve(x/2+x/3-10,x)[0]
> Multiply every term by 6: $3x+2x=60$, so $5x=60$ and $x=12$.
Q medium: If $4(2x-1)-3(x+2)=5$, what is the value of $x$?
+ 3
- $\frac{7}{5}$
- $\frac{11}{5}$
- 15
? solve(4*(2*x-1)-3*(x+2)-5,x)[0]
> Expand: $8x-4-3x-6=5$. Then $5x-10=5$, so $x=3$.
Q medium: How many solutions does $3(x+4)=3x+7$ have?
+ Zero
- Exactly one
- Exactly two
- Infinitely many
? solve(3*(x+4)-3*x-7,x)==[]
> The left side is $3x+12$. The $x$ terms are equal but $12\ne 7$, so no value of $x$ works.
Q medium: Which of the following is the solution to $8-3x\ge 2$?
+ $x\le 2$
- $x\ge 2$
- $x\le -2$
- $x\ge -2$
? all((8-3*v>=2)==(v<=2) for v in range(-20,20))
> Subtract 8: $-3x\ge -6$. Divide by $-3$ and reverse the sign: $x\le 2$.
Q hard: In the equation $kx-9=5(x-2)+1$, $k$ is a constant. For which value of $k$ does the equation have infinitely many solutions?
+ 5
- $-9$
- 1
- 6
? expand(5*(x-2)+1)==5*x-9
> The right side is $5x-10+1=5x-9$. Both sides are identical when $k=5$.
Q hard: If $\dfrac{3x+2}{4}-\dfrac{x-1}{2}=3$, what is the value of $x$?
+ 8
- 4
- 6
- 12
? solve((3*x+2)/4-(x-1)/2-3,x)[0]
> Multiply every term by 4: $3x+2-2(x-1)=12$. Then $x+4=12$, so $x=8$. Watch the sign: $-2(x-1)=-2x+2$.
Q easy num: What value of $x$ satisfies $7x-3=2x+12$?
+ 3
? solve(7*x-3-2*x-12,x)[0]
> $5x=15$, so $x=3$.
Q hard num: The equation $a(3x+1)=12x+b$ has infinitely many solutions, where $a$ and $b$ are constants. What is the value of $a+b$?
+ 8
? 4+4
> $3ax+a=12x+b$. Matching the $x$ terms gives $3a=12$, so $a=4$. Matching the numbers gives $b=a=4$. So $a+b=8$.
=== 1.2 Linear equation word problems
minutes: 50
obj: Turn a sentence into a linear equation in one variable
obj: Choose a variable and say exactly what it stands for
obj: Answer the question that was asked, with a sensible unit
## From words to an equation

These questions test reading as much as algebra. The equation is usually short. The hard part is to translate carefully and to notice what the question really wants.

**Before you start:** finish lesson 1.1.

## The idea

Most SAT word problems in one variable have the same skeleton:

$$\text{fixed amount}+\text{rate}\times\text{number}=\text{total}$$

:::definition Words that become symbols
| Words | Symbol |
|---|---|
| is, was, equals, results in | $=$ |
| each, per, every | multiply by the number of items |
| 5 more than $n$ | $n+5$ |
| 5 less than $n$ | $n-5$ |
| three times the sum of $n$ and 2 | $3(n+2)$ |
| consecutive integers | $n,\ n+1,\ n+2$ |
| consecutive even or odd integers | $n,\ n+2,\ n+4$ |
:::

:::key Four steps
1. **Name it:** write "let $h$ = number of hours", not just "$h$".
2. **Translate** one phrase at a time.
3. **Solve.**
4. **Go back** to the last line of the question. Is $h$ what they asked for?
:::

## Worked examples

:::example Fixed fee and rate
A plumber charges 45 dollars for a visit plus 60 dollars per hour. A bill was 225 dollars. How many hours did the plumber work?

1. Let $h$ = number of hours.
2. $45+60h=225$.
3. $60h=180$, so $h=3$.
4. The plumber worked 3 hours.
:::

:::example Two unknown amounts, one variable
A theater sold 200 tickets. Adult tickets cost 12 dollars and student tickets 8 dollars, and the total was 1,960 dollars. How many adult tickets were sold?

1. Let $a$ = adult tickets. Then the student tickets are $200-a$.
2. $12a+8(200-a)=1960$.
3. $12a+1600-8a=1960$, so $4a=360$ and $a=90$.
4. The question asks for adult tickets: 90. Check: $90\cdot 12+110\cdot 8=1080+880=1960$. ✓
:::

:::example Consecutive integers
The sum of three consecutive even integers is 78. What is the largest?

Let the integers be $n,\ n+2,\ n+4$. Then $3n+6=78$, so $n=24$. The largest is $n+4=28$. Answering 24 is the trap.
:::

## Guided practice

1. "Seven less than twice a number is 19." Write the equation. (Careful: which number is subtracted?)
2. A tank holds 500 liters and drains at 25 liters per minute. Write an equation for the time $t$ when 150 liters are left.

:::answer Check your work
1: $2n-7=19$, so $n=13$. 2: $500-25t=150$, so $t=14$ minutes.
:::

## Independent practice

1. A gym costs 30 dollars to join and 20 dollars per month. After how many months is the total 270 dollars?
2. A rope of 60 feet is cut into two pieces. One is 3 times as long as the other. Find the longer piece.

:::answer Check your work
1: $30+20m=270$, $m=12$. 2: $s+3s=60$, $s=15$, so the longer piece is 45 feet.
:::

## SAT strategy

When the answers are numbers and the equation does not come to you, **test the choices**. Start with a middle value. If it is too large, you can drop every larger choice at once.

:::tip Calculator technique
Graph the total as a line and the target as a horizontal line. For the plumber, graph $y=45+60x$ and $y=225$. They cross at $x=3$. This is also a quick way to check an answer you found by hand.
:::

:::warning Common mistakes
- Writing "5 less than $n$" as $5-n$.
- Using $n,\ n+1,\ n+2$ for even or odd integers.
- Stopping at $x$ when the question asks for the other quantity.
- Mixing units, such as minutes in one term and hours in another.
:::

:::challenge Take it further
A 40-liter mixture is 30% juice. How many liters of pure juice must be added to make a mixture that is 50% juice?
:::
:::answer Solution
Juice now: $0.3\cdot 40=12$ liters. After adding $j$ liters: $12+j=0.5(40+j)$. So $12+j=20+0.5j$, $0.5j=8$ and $j=16$ liters. Check: $28/56=0.5$. ✓
:::

## Summary

- Fixed amount + rate × number = total.
- One variable can describe two groups: $a$ and $200-a$.
- Read the last sentence again before you choose an answer.

## Practice assignment

For each, define your variable in words, write the equation and solve it: (a) a taxi charges 4 dollars plus 2.50 dollars per mile, and a ride costs 29 dollars; (b) the sum of three consecutive integers is 141, find the smallest; (c) 45 coins, all dimes and quarters, are worth 7.80 dollars, find the number of quarters; (d) a phone is 180 dollars after a 25% discount, find the original price.
--- quiz
Q easy: A streaming service charges a 10-dollar sign-up fee and 8 dollars per month. Which equation gives the number of months $m$ for which the total cost is 74 dollars?
+ $10+8m=74$
- $8+10m=74$
- $18m=74$
- $10m-8=74$
? solve(10+8*x-74,x)[0]==8
> The fee is paid once and 8 dollars is paid $m$ times.
Q easy: Seven less than three times a number $n$ is 20. What is the value of $n$?
+ 9
- $\frac{13}{3}$
- 27
- 6
? solve(3*x-7-20,x)[0]
> $3n-7=20$, so $3n=27$ and $n=9$.
Q easy: A candle is 24 centimeters tall and burns down 1.5 centimeters each hour. After how many hours is it 15 centimeters tall?
+ 6
- 9
- 10
- 16
? solve(24-Rational(3,2)*x-15,x)[0]
> $24-1.5h=15$, so $1.5h=9$ and $h=6$.
Q easy: Maya has 12 more stickers than Leo. Together they have 58 stickers. How many stickers does Leo have?
+ 23
- 29
- 35
- 46
? solve(x+x+12-58,x)[0]
> Leo has $n$ and Maya $n+12$: $2n+12=58$, so $n=23$. Maya's 35 is the trap answer.
Q medium: A school sold 150 raffle tickets. Child tickets cost 3 dollars and adult tickets cost 5 dollars. The total was 610 dollars. How many adult tickets were sold?
+ 80
- 70
- 75
- 122
? solve(5*x+3*(150-x)-610,x)[0]
> $5a+3(150-a)=610$ gives $2a+450=610$, so $a=80$.
Q medium: The sum of three consecutive odd integers is 87. What is the greatest of the three integers?
+ 31
- 27
- 29
- 30
? solve(x+x+2+x+4-87,x)[0]+4
> $n+(n+2)+(n+4)=87$ gives $n=27$. The greatest is $n+4=31$.
Q medium: A rectangle is 5 centimeters longer than it is wide. Its perimeter is 62 centimeters. What is its length, in centimeters?
+ 18
- 13
- 26
- 28.5
? solve(2*(x+x+5)-62,x)[0]+5
> $2(w+w+5)=62$ gives $2w+5=31$, so $w=13$. The question asks for the length: 18.
Q medium: After a 20% discount, a jacket costs 68 dollars. What was the original price, in dollars?
+ 85
- 54.40
- 81.60
- 88
? solve(Rational(8,10)*x-68,x)[0]
> The sale price is 80% of the original: $0.8p=68$, so $p=85$. Adding 20% to 68 gives 81.60, which is wrong because the discount was taken from the larger price.
Q hard: Printer A prints 30 pages per minute and has already printed 120 pages. Printer B starts now and prints 45 pages per minute. After how many minutes will both have printed the same number of pages?
+ 8
- 4
- 2.67
- 12
? solve(120+30*x-45*x,x)[0]
> $120+30t=45t$, so $15t=120$ and $t=8$.
Q hard: How many liters of a 60% salt solution must be mixed with 20 liters of a 15% salt solution to make a 30% salt solution?
+ 10
- 5
- 20
- 40
? solve(Rational(6,10)*x+3-Rational(3,10)*(20+x),x)[0]
> Salt: $0.6x+0.15(20)=0.3(x+20)$. So $0.6x+3=0.3x+6$, $0.3x=3$ and $x=10$.
Q medium num: A ribbon that is 84 inches long is cut into two pieces. One piece is 6 times as long as the other. What is the length, in inches, of the longer piece?
+ 72
? solve(7*x-84,x)[0]*6
> $s+6s=84$, so $s=12$ and the longer piece is $6\cdot 12=72$.
Q hard num: A container is $\frac{1}{4}$ full of water. After 9 liters are added, it is $\frac{5}{8}$ full. What is the capacity of the container, in liters?
+ 24
? solve(x/4+9-5*x/8,x)[0]
> $\frac14c+9=\frac58c$, so $9=\frac38c$ and $c=24$.
=== 1.3 Linear relationship word problems
minutes: 50
obj: Explain what the slope and the starting value mean in a real situation
obj: Write a linear function from a description, a table or two data points
obj: Use the function to predict a value or to find when a value is reached
## Two numbers tell the whole story

A linear relationship changes by the same amount in every step. Two numbers describe it completely: where it starts and how fast it changes. SAT questions love to ask what one of those numbers **means**.

**Before you start:** finish lesson 1.2.

## The idea

$$y=mx+b$$

:::definition In a real situation
- $m$ is the **rate of change**: how much $y$ changes when $x$ goes up by 1. Its unit is "$y$-units per $x$-unit".
- $b$ is the **starting value**: $y$ when $x=0$.
- A negative $m$ means that $y$ goes down.
:::

:::key Rate from two points
$$m=\frac{y_2-y_1}{x_2-x_1}$$

Then put one point into $y=mx+b$ to find $b$.
:::

![Water in a tank: the line starts at 80 liters and falls by 5 liters every minute](/course-img/digital-sat-math/1-3-tank.svg)

The tank starts with 80 liters ($b=80$) and loses 5 liters per minute ($m=-5$). So $V=80-5t$. It is empty when $80-5t=0$, at $t=16$.

## Worked examples

:::example Interpret a number
The function $C(n)=350+12n$ gives the cost, in dollars, of printing $n$ shirts. What does 12 mean?

12 multiplies $n$, so it is the rate: each additional shirt adds 12 dollars. The 350 is the cost before any shirt is printed.
:::

:::example Build the function from two points
A plant was 14 cm tall in week 2 and 23 cm tall in week 5. It grows at a constant rate. Write its height $h$ in week $w$.

1. Rate: $m=\dfrac{23-14}{5-2}=3$ cm per week.
2. Use week 2: $14=3\cdot 2+b$, so $b=8$.
3. $h=3w+8$. Check week 5: $15+8=23$. ✓
:::

:::example From a table
| $x$ | 0 | 4 | 8 |
|---|---|---|---|
| $f(x)$ | 50 | 38 | 26 |

$x$ goes up by 4 and $f(x)$ goes down by 12. So $m=\dfrac{-12}{4}=-3$, and $f(x)=50-3x$.
:::

## Guided practice

1. A phone battery is at 100% and loses 8% per hour of video. Write $B(h)$.
2. What does the 100 mean? What does the 8 mean?
3. When is the battery at 28%?

:::answer Check your work
1: $B(h)=100-8h$. 2: 100 is the charge at the start; 8 is the drop in percentage points per hour. 3: $100-8h=28$, so $h=9$.
:::

## Independent practice

1. A cyclist is 12 miles from home after 1 hour and 40 miles from home after 3 hours, at constant speed. Write the distance $d$ after $t$ hours.
2. In $P=18t+240$, $P$ is a town's population $t$ years after 2010. What happens every year?

:::answer Check your work
1: $m=\frac{28}{2}=14$ and $b=-2$, so $d=14t-2$ (the cyclist started after the clock did). 2: the population grows by 18 people.
:::

## SAT strategy

For "What is the best interpretation of…" questions, first decide **which kind of number** it is. Is it multiplied by the variable? Then it is a rate, and the right answer contains a word such as "per", "each" or "every". Does it stand alone? Then it is a starting value. This removes two choices before you read the details.

:::tip Calculator technique
Type the table into the graphing calculator and run a linear regression: `y1 ~ mx1 + b`. It gives $m$ and $b$ at once. Two points are enough.
:::

:::warning Common mistakes
- Dividing $x$-change by $y$-change.
- Taking the first number in a table as $b$ when its $x$ is not 0.
- Ignoring the step in $x$. If $x$ goes up by 4, divide by 4.
:::

:::challenge Take it further
$F$ is a linear function of $C$. $F=32$ when $C=0$, and $F=212$ when $C=100$. If a temperature rises by 15 units of $C$, by how many units of $F$ does it rise?
:::
:::answer Solution
The rate is $\frac{212-32}{100}=1.8$. A **change** uses only the rate: $1.8\cdot 15=27$. Adding 32 would be wrong, because that is the starting value.
:::

## Summary

- Multiplied by the variable: rate. Standing alone: starting value.
- Two points give $m$; one point then gives $b$.
- For a change in $y$, use only the rate.

## Practice assignment

(a) Write a function for a pool with 900 gallons that fills at 60 gallons per minute. (b) A car is worth 21,000 dollars after 2 years and 15,600 dollars after 5 years; it loses value at a constant rate. Write $V(t)$ and find the value when it was new. (c) Make up a situation for $y=40-2.5x$ and explain both numbers in full sentences.
--- quiz
Q easy: The function $T(m)=65+4m$ gives the temperature, in degrees Fahrenheit, of an oven $m$ minutes after it is switched on. What does 65 represent?
+ The temperature when the oven is switched on
- The number of degrees the temperature rises each minute
- The number of minutes until the oven is hot
- The highest temperature of the oven
> 65 stands alone. It is $T(0)$, the temperature at the start.
Q easy: A taxi ride of $x$ miles costs $y=3.5+2.2x$ dollars. By how much does the cost increase for each additional mile?
+ 2.20 dollars
- 3.50 dollars
- 5.70 dollars
- 1.30 dollars
> The number multiplied by $x$ is the cost per mile.
Q easy: A library has 1,200 books and buys 35 books each month. Which function gives the number of books $B$ after $n$ months?
+ $B(n)=1200+35n$
- $B(n)=35+1200n$
- $B(n)=1235n$
- $B(n)=1200-35n$
? (1200+35*x).subs(x,2)==1270
> Start with 1,200 and add 35 for each of the $n$ months.
Q easy: The table shows values of the linear function $f$.

| $x$ | 0 | 1 | 2 |
|---|---|---|---|
| $f(x)$ | 7 | 11 | 15 |

Which equation defines $f$?
+ $f(x)=4x+7$
- $f(x)=7x+4$
- $f(x)=4x+11$
- $f(x)=x+7$
? [(4*x+7).subs(x,i) for i in (0,1,2)]==[7,11,15]
> $f(0)=7$ and the values go up by 4.
Q medium: A candle's height is a linear function of time. It is 26 centimeters tall after 1 hour and 17 centimeters tall after 4 hours. How tall was the candle when it was lit, in centimeters?
+ 29
- 26
- 23
- 35
? 26-Rational(17-26,3)*1
> The rate is $\frac{17-26}{4-1}=-3$ cm per hour. One hour earlier the candle was 3 cm taller: $26+3=29$.
Q medium: The equation $30h+0.5m=210$ describes a repair bill, where $h$ is the number of hours of work and $m$ the number of miles driven. What is the best interpretation of $0.5m$?
+ The charge, in dollars, for driving $m$ miles
- The charge, in dollars, for each mile
- The number of miles driven in half an hour
- The total bill, in dollars
> 0.5 is the charge per mile. Multiplied by the number of miles, $0.5m$ is the total charge for driving.
Q medium: The table shows values of a linear function $g$.

| $x$ | 2 | 5 | 11 |
|---|---|---|---|
| $g(x)$ | 20 | 14 | 2 |

What is the value of $g(0)$?
+ 24
- 20
- 26
- 22
? 20-(Rational(14-20,3))*2
> The slope is $\frac{14-20}{5-2}=-2$. From $x=2$ back to $x=0$ the value rises by 4: $20+4=24$.
Q medium: A water tank is drained at a constant rate. After 3 minutes it holds 170 gallons, and after 8 minutes it holds 95 gallons. After how many minutes in total is the tank empty?
+ $14\frac{1}{3}$
- $11\frac{1}{3}$
- 13
- 15
? solve(170-15*(x-3),x)[0]==Rational(43,3)
> The rate is $\frac{95-170}{5}=-15$ gallons per minute. From 170 gallons it takes $\frac{170}{15}=11\frac13$ more minutes, so $3+11\frac13=14\frac13$ in total.
Q hard: For the linear function $f$, $f(3)=10$ and $f(7)=28$. If $f(k)=55$, what is the value of $k$?
+ 13
- 12
- 15
- 17
? solve(10+Rational(18,4)*(x-3)-55,x)[0]
> The slope is $\frac{18}{4}=4.5$. From 28 to 55 is 27, and $27\div 4.5=6$. So $k=7+6=13$.
Q hard: The formula $R=1.8C+491.67$ converts a temperature of $C$ degrees Celsius to $R$ degrees Rankine. A temperature increases by 20 degrees Celsius. By how many degrees Rankine does it increase?
+ 36
- 11.11
- 527.67
- 455.67
? Rational(18,10)*20
> A change depends only on the rate: $1.8\cdot 20=36$. The starting value 491.67 cancels.
Q easy num: The function $h(t)=150-12t$ gives the height, in meters, of an elevator $t$ seconds after it starts to go down. What is its height, in meters, after 5 seconds?
+ 90
? 150-12*5
> $h(5)=150-60=90$.
Q medium num: The cost of a party is a linear function of the number of guests. It is 230 dollars for 10 guests and 320 dollars for 16 guests. What is the cost, in dollars, for each additional guest?
+ 15
? Rational(320-230,6)
> $\frac{320-230}{16-10}=\frac{90}{6}=15$.
=== 1.4 Graphs of linear equations and functions
minutes: 55
obj: Read slope and intercepts from a graph or an equation
obj: Write the equation of a line in slope-intercept, point-slope or standard form
obj: Use slopes to recognise parallel and perpendicular lines
## A line in one look

If you can go from a graph to its equation, and back, in a few seconds, many SAT questions become easy marks. It is also the base for quadratics and systems later.

**Before you start:** finish lesson 1.3.

## The idea

![The line y = 2x minus 4 with its x-intercept 2, its y-intercept minus 4, and a slope triangle](/course-img/digital-sat-math/1-4-line.svg)

The line crosses the $y$-axis at $-4$. From there, 1 step to the right goes 2 up. So its equation is $y=2x-4$.

:::definition Formulas for lines
| Name | Form | Good for |
|---|---|---|
| Slope-intercept | $y=mx+b$ | reading $m$ and $b$ |
| Point-slope | $y-y_1=m(x-x_1)$ | a slope and any point |
| Standard | $Ax+By=C$ | finding both intercepts |

- **$x$-intercept:** put $y=0$. **$y$-intercept:** put $x=0$.
- In $Ax+By=C$ the slope is $-\dfrac{A}{B}$.
- **Parallel:** equal slopes. **Perpendicular:** $m_1\cdot m_2=-1$.
- Horizontal: $y=c$, slope 0. Vertical: $x=c$, no slope.
:::

## Worked examples

:::example Two points
Find the line through $(-2,7)$ and $(4,-5)$.

1. $m=\dfrac{-5-7}{4-(-2)}=\dfrac{-12}{6}=-2$.
2. $y-7=-2(x+2)$.
3. $y=-2x+3$. Check $(4,-5)$: $-8+3=-5$. ✓
:::

:::example Intercepts from standard form
For $3x-4y=24$: with $y=0$, $x=8$. With $x=0$, $y=-6$. The slope is $-\dfrac{3}{-4}=\dfrac34$.
:::

:::example Perpendicular line
Line $k$ is perpendicular to $y=\frac23x+1$ and passes through $(6,-1)$. Its slope is $-\frac32$. Then $-1=-\frac32\cdot 6+b$, so $b=8$ and $y=-\frac32x+8$.
:::

## Guided practice

1. What are the slope and the $y$-intercept of $2x+5y=20$?
2. A line passes through $(0,3)$ and $(6,0)$. What is its equation?
3. What is the slope of a line parallel to $y=7-4x$?

:::answer Check your work
1: $y=-\frac25x+4$, so slope $-\frac25$ and intercept 4. 2: $y=-\frac12x+3$. 3: $-4$. The slope is the number with $x$, wherever it stands.
:::

## Independent practice

1. Find the $x$-intercept of $y=5x-35$.
2. A line has slope 3 and passes through $(2,1)$. Where does it cross the $y$-axis?
3. Are $6x+3y=5$ and $y=-2x+9$ parallel, perpendicular or neither?

:::answer Check your work
1: $x=7$. 2: $y=3x-5$, so at $-5$. 3: both slopes are $-2$, so they are parallel.
:::

## SAT strategy

When a graph is given, find $b$ first and drop every choice with the wrong $y$-intercept. Then look at the direction: uphill means positive slope. Often only one choice is left and you never compute $m$.

:::tip Calculator technique
You can type a line in **any** form into the graphing calculator, such as `3x-4y=24`. Click the points where it meets the axes to read the intercepts. To check an answer, type the points from the question too and see whether the line goes through them.
:::

:::warning Common mistakes
- Reading the slope of $2x+5y=20$ as 2. Solve for $y$ first.
- Using the reciprocal without changing the sign for a perpendicular line.
- Counting squares when the two axes have different scales. Read the numbers.
:::

:::challenge Take it further
The line $y=mx+6$, with $m<0$, forms a triangle with the two axes. The triangle has an area of 12 square units. Find $m$.
:::
:::answer Solution
The $y$-intercept is 6 and the $x$-intercept is $-\frac6m$. The area is $\frac12\cdot 6\cdot\left(-\frac6m\right)=-\frac{18}{m}=12$, so $m=-\frac32$.
:::

## Summary

- $y=mx+b$ shows slope and $y$-intercept at once.
- Put $y=0$ for the $x$-intercept.
- Parallel: same slope. Perpendicular: negative reciprocal.

## Practice assignment

(a) Draw $y=-\frac34x+3$ and mark both intercepts. (b) Find the line through $(1,5)$ and $(3,-1)$. (c) Find the line through $(4,2)$ perpendicular to $y=2x$. (d) Find $k$ if the line through $(2,k)$ and $(5,11)$ has slope 3. Check (b) to (d) by graphing.
--- quiz
Q easy: What is the slope of the line $y=5-3x$?
+ $-3$
- 5
- 3
- $-\frac{3}{5}$
? diff(5-3*x,x)
> The slope is the number multiplied by $x$, including its sign.
Q easy: What is the $y$-intercept of the graph of $4x+2y=18$?
+ $(0,9)$
- $(0,18)$
- $(0,4.5)$
- $(9,0)$
? solve(2*y-18,y)[0]==9
> Put $x=0$: $2y=18$, so $y=9$.
Q easy: What is the slope of the line that passes through $(1,4)$ and $(5,12)$?
+ 2
- $\frac{1}{2}$
- 8
- 3
? Rational(12-4,5-1)
> $\frac{12-4}{5-1}=\frac84=2$.
Q easy: The graph of the linear function $f$ is shown.

![A line through (0, 3) and (6, 0)](/course-img/digital-sat-math/1-4-q-line.svg)

Which equation defines $f$?
+ $f(x)=-\frac{1}{2}x+3$
- $f(x)=\frac{1}{2}x+3$
- $f(x)=-2x+3$
- $f(x)=-\frac{1}{2}x+6$
? [(-x/2+3).subs(x,i) for i in (0,6)]==[3,0]
> The line crosses the $y$-axis at 3 and falls 3 while it goes 6 to the right, so the slope is $-\frac36=-\frac12$.
Q medium: Which equation represents the line that passes through $(3,-2)$ and has slope 4?
+ $y=4x-14$
- $y=4x-2$
- $y=4x+10$
- $y=4x-11$
? (4*x-14).subs(x,3)==-2
> $y+2=4(x-3)$, so $y=4x-14$.
Q medium: Line $p$ is parallel to $6x-2y=7$. What is the slope of line $p$?
+ 3
- $-3$
- 6
- $-\frac{1}{3}$
? diff(solve(6*x-2*y-7,y)[0],x)
> Solve for $y$: $y=3x-\frac72$. Parallel lines have equal slopes.
Q medium: Which line is perpendicular to $y=-\frac{4}{5}x+2$?
+ $y=\frac{5}{4}x-3$
- $y=\frac{4}{5}x-3$
- $y=-\frac{5}{4}x+2$
- $y=-\frac{4}{5}x-\frac{1}{2}$
? Rational(5,4)*Rational(-4,5)==-1
> The slopes must multiply to $-1$: $-\frac45\cdot\frac54=-1$.
Q medium: The graph of $5x-3y=45$ crosses the $x$-axis at $(a,0)$ and the $y$-axis at $(0,b)$. What is the value of $a+b$?
+ $-6$
- 24
- 6
- $-24$
? 9-15
> With $y=0$, $a=9$. With $x=0$, $b=-15$. So $a+b=-6$.
Q hard: In the $xy$-plane, the line through $(2,k)$ and $(8,3k)$ has slope $\frac{5}{3}$. What is the value of $k$?
+ 5
- $\frac{5}{2}$
- 10
- 15
? solve((3*x-x)/6-Rational(5,3),x)[0]
> $\frac{3k-k}{8-2}=\frac{2k}{6}=\frac{k}{3}=\frac53$, so $k=5$.
Q hard: The graph of $y=f(x)$ is the line $y=2x+1$. The graph of $y=g(x)$ is the graph of $f$ moved down 5 units. What is the $x$-intercept of the graph of $g$?
+ $(2,0)$
- $(-3,0)$
- $(0,-4)$
- $(-\frac{1}{2},0)$
? solve(2*x+1-5,x)[0]==2
> $g(x)=2x+1-5=2x-4$. Then $2x-4=0$ gives $x=2$.
Q easy num: What is the $x$-coordinate of the $x$-intercept of the graph of $y=4x-10$?
+ 5/2
? Rational(10,4)
> $4x-10=0$ gives $x=\frac{10}{4}=\frac52$. You may type 5/2 or 2.5.
Q hard num: The line $y=-\frac{3}{4}x+c$ passes through $(8,1)$. What is the $x$-coordinate of the point where it crosses the $x$-axis?
+ 28/3
? solve(-3*x/4+7,x)[0]
> $1=-6+c$ gives $c=7$. Then $\frac34x=7$, so $x=\frac{28}{3}$. As a decimal, type 9.333.
