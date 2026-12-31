=== 9.5 Solving systems of linear equations
minutes: 45
obj: Choose constants for no solution or infinitely many solutions
obj: Solve systems with letters or with 1/x and 1/y
obj: Find an expression by combining the equations
## Add before you solve

If the question asks for $3x+y$ or $x+y+z$, add or subtract the equations first and look. Very often the answer falls out without knowing $x$.

**Before you start:** score at least 80% in lesson 5.5.

:::definition Quick review
- For $a_1x+b_1y=c_1$ and $a_2x+b_2y=c_2$ compare the ratios $\frac{a_1}{a_2}$, $\frac{b_1}{b_2}$ and $\frac{c_1}{c_2}$.
- All equal: infinitely many solutions. Only the first two equal: none. First two different: one.
- **New: a new letter.** In $\frac1x+\frac1y=5$ use $u=\frac1x$ and $v=\frac1y$. The system is linear in $u$ and $v$.
- **New: solution known.** Put it in, and solve the system for the constants.
:::

:::key Ratios with a constant
$(k-2)x+4y=6$ and $5x+2y=1$ have no solution if $\frac{k-2}{5}=\frac42$. Then check that $\frac61$ is different.
:::

## Worked examples

:::example With 1/x
$\frac2x+\frac1y=8$ and $\frac1x-\frac1y=1$. With $u$ and $v$: $2u+v=8$ and $u-v=1$. Adding: $3u=9$, so $u=3$ and $v=2$. Therefore $x=\frac13$ and $y=\frac12$.
:::

:::example Letters on the right
$x+y=4a$ and $x-y=2a$. Adding: $2x=6a$, so $x=3a$ and $y=a$.
:::

:::example Unknown constants
$(1,2)$ solves $ax+by=8$ and $bx-ay=1$. So $a+2b=8$ and $b-2a=1$. Then $b=2a+1$, $5a+2=8$, $a=\frac65$ and $b=\frac{17}{5}$.
:::

## Guided practice

1. $4x+7y=50$ and $2x-y=4$. Find $x+y$.
2. For which $k$ has $3x-ky=5$, $6x+8y=9$ no solution?

:::answer Check your work
1: adding gives $6x+6y=54$, so 9. 2: $\frac36=\frac{-k}{8}$, so $k=-4$; $\frac59\ne\frac12$, so there is no solution.
:::

## Independent practice

1. $x+y=9$, $y+z=13$ and $x+z=12$. Find $y$.
2. $2x+3y=7k$ and $x-y=k$. Find $x$ and $y$ in terms of $k$.

:::answer Check your work
1: the sum of all is $\frac{34}{2}=17$, so $y=17-12=5$. 2: $x=y+k$, $5y=5k$: $y=k$ and $x=2k$.
:::

## SAT strategy

Write the wanted expression next to the system. Ask: which multiples of the equations give it? Try the sum, the difference and half of each. This takes ten seconds and often saves a minute.

:::tip Calculator technique
Type both equations as they are and click the crossing point. For constants use sliders: parallel lines mean no solution.
:::

:::warning Common mistakes
- Giving $u=\frac1x$ instead of $x$.
- Finding $k$ for parallel lines without checking the constants.
- Multiplying only the left side of an equation.
:::

:::challenge Take it further
For which $k$ do the lines $x+y=5$, $2x-y=4$ and $y=kx-4$ all meet in one point?
:::
:::answer Solution
The first two meet at $(3,2)$. Then $2=3k-4$, so $k=2$.
:::

## Summary

- Combine first, solve later.
- Equal ratios decide the number of solutions.
- $\frac1x$ and $\frac1y$: use new letters.

## Practice assignment

(a) $5x+4y=23$ and $x-2y=1$: find $3x+y$. (b) Find $a$ and $b$ so that $3x+ay=4$ and $bx+10y=8$ have infinitely many solutions. (c) $\frac3x-\frac2y=5$ and $\frac1x+\frac2y=7$. (d) Find a second equation so that $4x-y=2$ and yours have the only solution $(1,2)$.
--- quiz
Q easy: If $7x+2y=30$ and $3x+2y=14$, what is the value of $x$?
+ 4
- 1
- 11
- 16
? Rational(30-14,4)
> Subtract the equations: $4x=16$.
Q medium: If $4x-3y=10$ and $2x+5y=18$, what is the value of $3x+y$?
+ 14
- 28
- 8
- 4
? solve([4*x-3*y-10,2*x+5*y-18],[x,y])[x]*3+solve([4*x-3*y-10,2*x+5*y-18],[x,y])[y]
> Add the equations: $6x+2y=28$. Half of it is $3x+y=14$.
Q medium: What is the value of $y$ in the solution to the system $y=2x-7$ and $5x-3y=16$?
+ 3
- 5
- $-3$
- 2
? solve([y-2*x+7,5*x-3*y-16],[x,y])[y]
> $5x-6x+21=16$ gives $x=5$, and $y=2\cdot5-7=3$.
Q medium: How many solutions does the system $6x-9y=15$ and $-4x+6y=-10$ have?
+ Infinitely many
- Zero
- Exactly one
- Exactly two
? Rational(6,-4)==Rational(-9,6)==Rational(15,-10)
> Both equations are multiples of $2x-3y=5$.
Q hard: The system $ax+3y=10$ and $8x+by=20$ has infinitely many solutions, where $a$ and $b$ are constants. What is the value of $ab$?
+ 24
- 10
- 96
- 48
? 4*6
> The second equation is 2 times the first: $8=2a$ and $b=2\cdot3$. So $a=4$ and $b=6$.
Q hard: If $\frac1x+\frac1y=5$ and $\frac1x-\frac1y=1$, what is the value of $xy$?
+ $\frac{1}{6}$
- 6
- $\frac{5}{6}$
- $\frac{1}{5}$
? Rational(1,3)*Rational(1,2)
> Adding gives $\frac2x=6$, so $x=\frac13$. Then $\frac1y=2$ and $y=\frac12$.
Q hard: The system $(k-2)x+4y=6$ and $5x+2y=1$ has no solution, where $k$ is a constant. What is the value of $k$?
+ 12
- 10
- 4.5
- 8
? solve(x-2-10,x)[0]
> 4 is twice 2, so $k-2$ must be twice 5. This gives $k=12$, and 6 is not twice 1.
Q hard: If $x+2y=5a$ and $3x-y=a$, what is $x+y$ in terms of $a$?
+ $3a$
- $2a$
- $6a$
- $\frac{3a}{2}$
? solve([x+2*y-5,3*x-y-1],[x,y])[x]+solve([x+2*y-5,3*x-y-1],[x,y])[y]==3
> $y=3x-a$ gives $x+6x-2a=5a$. So $x=a$ and $y=2a$.
Q hard: Which equation forms a system **without** a solution together with $3x-2y=8$?
+ $y=\frac{3}{2}x+5$
- $y=\frac{3}{2}x-4$
- $y=-\frac{3}{2}x+5$
- $y=\frac{2}{3}x-4$
? eq(solve(3*x-2*y-8,y)[0],Rational(3,2)*x-4)
> $3x-2y=8$ is $y=\frac32x-4$. A parallel line has the same slope and a different constant.
Q hard: The point $(2,-1)$ is the solution to the system $ax+by=7$ and $bx+ay=1$, where $a$ and $b$ are constants. What is the value of $a+b$?
+ 8
- 2
- 6
- 15
? sum(solve([2*x-y-7,2*y-x-1],[x,y]).values())
> $2a-b=7$ and $2b-a=1$. Adding gives $a+b=8$ at once.
Q medium num: If $\frac x3+\frac y2=7$ and $x=2y$, what is the value of $x$?
+ 12
? 2*solve(2*x/3+x/2-7,x)[0]
> $\frac{2y}{3}+\frac y2=\frac{7y}{6}=7$, so $y=6$ and $x=12$.
Q hard num: If $x+y=17$, $y+z=25$ and $x+z=20$, what is the value of $x+y+z$?
+ 31
? Rational(17+25+20,2)
> Adding all three gives $2(x+y+z)=62$.
=== 9.6 Systems of linear equations word problems
minutes: 50
obj: Set up two equations for prices, mixtures, money and motion
obj: Handle percent changes of two quantities
obj: Solve problems about digits and fractions
## Two facts, two equations

Every hard problem of this kind has two facts. One is usually a total number, and the other a total value: dollars, legs, miles, grams of silver. Find both totals, and the system is there.

**Before you start:** score at least 80% in lesson 5.6.

:::definition Quick review
- Number equation: $x+y=\ldots$ Value equation: $px+qy=\ldots$
- Mixture: percent × amount on both sides.
- 10% off: $0.9s$. 20% off: $0.8j$.
- **New: digits.** A two-digit number with the digits $a$ and $b$ is $10a+b$. Reversed: $10b+a$. The difference is $9(a-b)$.
- **New: fractions.** "Add 3 to both parts" gives $\frac{n+3}{d+3}$. Cross-multiply.
:::

:::key Which one is asked?
Name the unknowns so that the wanted one is $x$. If you can remove the other one, you finish in one step.
:::

## Worked examples

:::example Two discounts
Two caps and a bag cost 70 dollars. In a sale caps are 50% off and bags 10% off, and the same things cost 55. So $2c+b=70$ and $c+0.9b=55$. From the first, $b=70-2c$: $c+63-1.8c=55$, so $c=10$ and $b=50$.
:::

:::example Running and walking
Lia moves for 2 hours, running at 9 and walking at 3 kilometers per hour, and covers 12 kilometers. $r+w=2$ and $9r+3w=12$ give $6r=6$, so she runs for 1 hour.
:::

:::example Digits
The digits of a number add up to 9. The reversed number is 45 greater. $a+b=9$ and $9(b-a)=45$ give $b=7$ and $a=2$: 27.
:::

## Guided practice

1. 15 bills of 5 and 20 dollars are worth 180 dollars. How many are twenties?
2. How much 60% and how much 20% solution give 10 liters of 50%?

:::answer Check your work
1: $75+15t=180$, so 7. 2: $0.6x+0.2(10-x)=5$, so $x=7.5$ and 2.5 liters.
:::

## Independent practice

1. If 1 is added to both parts of a fraction, it equals $\frac12$. If 1 is subtracted from both, it equals $\frac13$. Find it.
2. 10,000 dollars earn 4% and 7% interest, together 520 dollars per year. How much earns 7%?

:::answer Check your work
1: $2n+2=d+1$ and $3n-3=d-1$: $n=3$, $d=7$, so $\frac37$. 2: $400+0.03x=520$, so 4,000 dollars.
:::

## SAT strategy

Use the "all the same" trick for two kinds of things. If all 26 seats were stools with 3 legs, there would be 78 legs. The 15 extra legs come from 15 chairs. This solves many of these problems in your head.

:::tip Calculator technique
Type both equations with $x$ and $y$ and click the crossing point. The hard part is the setup, not the solving. Zoom out if you see no crossing point.
:::

:::warning Common mistakes
- Setting up the percent equation with the new total amount missing.
- Writing a two-digit number as $ab$ or $a+b$.
- Answering with the other unknown.
:::

:::challenge Take it further
A boat needs 3 hours for a distance downstream and 5 hours upstream. How long would a raft need that only drifts?
:::
:::answer Solution
$3(b+c)=5(b-c)$ gives $b=4c$. The distance is $15c$, so the raft needs 15 hours.
:::

## Summary

- One total for the number, one for the value.
- Percent changes: multiply each part.
- Digits: $10a+b$.

## Practice assignment

(a) 200 tickets at 8 and 15 dollars bring 2,300 dollars: how many of each? (b) Two pens and three books cost 33 dollars. After pens rise by 50% and books fall by 10%, the same things cost 36 dollars: find both prices. (c) Find a two-digit number whose digits add up to 10 and which is 36 greater than its reverse. (d) Invent a mixture problem with the answer 6 liters.
--- quiz
Q easy: The sum of two numbers is 58, and their difference is 12. What is the greater number?
+ 35
- 23
- 29
- 46
? Rational(58+12,2)
> Adding $x+y=58$ and $x-y=12$ gives $2x=70$.
Q medium: A jar has 40 coins, all worth 25 cents or 10 cents. Together they are worth 7.30 dollars. How many 25-cent coins are in the jar?
+ 22
- 18
- 20
- 29
? solve(25*x+10*(40-x)-730,x)[0]
> If all were 10-cent coins, the value would be 400 cents. The missing 330 cents are 22 times 15 cents.
Q medium: Almonds cost 11 dollars per kilogram, and raisins cost 4 dollars per kilogram. A shop makes 10 kilograms of a mix that costs 7.50 dollars per kilogram, with $a$ kilograms of almonds and $r$ kilograms of raisins. Which system represents this?
+ $a+r=10$ and $11a+4r=75$
- $a+r=10$ and $11a+4r=7.5$
- $a+r=75$ and $11a+4r=10$
- $a+r=10$ and $4a+11r=75$
? 10*Rational(75,10)==75
> The mix has 10 kilograms and costs $10\cdot7.50=75$ dollars.
Q medium: A room has 26 seats: chairs with 4 legs and stools with 3 legs. The seats have 93 legs in total. How many chairs are there?
+ 15
- 11
- 13
- 16
? 93-3*26
> 26 stools would have 78 legs. Each chair adds one leg, and $93-78=15$.
Q hard: Four shirts and one jacket cost 110 dollars. In a sale, shirts are 10% off and jackets are 20% off, and the same items cost 94 dollars. What is the regular price of one jacket, in dollars?
+ 50
- 15
- 40
- 60
? solve([4*x+y-110,Rational(36,10)*x+Rational(8,10)*y-94],[x,y])[y]
> $4s+j=110$ and $3.6s+0.8j=94$. With $j=110-4s$: $0.4s=6$, so $s=15$ and $j=50$.
Q hard: One alloy has 20% silver, and another has 50% silver. How many grams of the 50% alloy are needed to make 30 grams of an alloy with 40% silver?
+ 20
- 10
- 12
- 15
? solve(Rational(1,2)*x+Rational(1,5)*(30-x)-12,x)[0]
> $0.5x+0.2(30-x)=12$ gives $0.3x=6$, so $x=20$.
Q hard: If 3 is added to both the numerator and the denominator of a fraction, the result equals $\frac23$. If 2 is subtracted from both, the result equals $\frac12$. What is the fraction?
+ $\frac{7}{12}$
- $\frac{5}{9}$
- $\frac{3}{5}$
- $\frac{9}{16}$
? Rational(10,15)==Rational(2,3) and Rational(5,10)==Rational(1,2)
> $3n+9=2d+6$ and $2n-4=d-2$. So $d=2n-2$, $n=7$ and $d=12$.
Q hard: Noor runs at 8 miles per hour and walks at 4 miles per hour. She covers 11 miles in 1.75 hours. How many miles does she walk?
+ 3
- 8
- 0.75
- 4
? 4*(Rational(7,4)-solve(8*x+4*(Rational(7,4)-x)-11,x)[0])
> $8r+4(1.75-r)=11$ gives $r=1$ hour of running. She walks for 0.75 hours, which are 3 miles.
Q hard: For one day, 2 painters and 3 helpers earn 610 dollars in total, and 4 painters and 1 helper earn 870 dollars. How much do 1 painter and 2 helpers earn together in one day, in dollars?
+ 340
- 270
- 305
- 470
? solve([2*x+3*y-610,4*x+y-870],[x,y])[x]+2*solve([2*x+3*y-610,4*x+y-870],[x,y])[y]
> Twice the first minus the second: $5h=350$, so $h=70$ and $p=200$. Then $200+140=340$.
Q hard: Rosa puts 8,000 dollars into two accounts. One pays 3% interest per year, and the other pays 5%. After one year she gets 310 dollars of interest in total. How many dollars did she put into the account with 5%?
+ 3,500
- 4,500
- 4,000
- 6,200
? solve(Rational(5,100)*x+Rational(3,100)*(8000-x)-310,x)[0]
> All at 3% would give 240 dollars. The other 70 dollars are 2% of the amount at 5%: $\frac{70}{0.02}=3500$.
Q medium num: The perimeter of a rectangle is 62 inches, and its length is 7 inches greater than its width. What is the length, in inches?
+ 19
? Rational(31+7,2)
> $l+w=31$ and $l-w=7$, so $2l=38$.
Q hard num: The digits of a two-digit number add up to 11. If the digits are reversed, the new number is 27 less than the original number. What is the original number?
+ 74
? [10*a+b for a in range(1,10) for b in range(10) if a+b==11 and 10*a+b-(10*b+a)==27][0]
> $a+b=11$ and $9(a-b)=27$, so $a-b=3$. This gives $a=7$ and $b=4$.
=== 9.7 Linear inequality word problems
minutes: 45
obj: Find a greatest or least value under two conditions
obj: Compare offers and use tolerances with absolute value
obj: Round in the direction that the story needs
## Two conditions at once

"At most 200 seats" and "at least 1,800 dollars": hard problems have two limits. The extreme value lies where both limits are used up exactly. Replace the inequality signs by equal signs, solve, and then check the direction.

**Before you start:** score at least 80% in lesson 5.7.

:::definition Quick review
- At least: $\ge$. At most, no more than: $\le$. More than: $>$.
- Whole numbers: round down for "greatest", round up for "least".
- Dividing by a negative number turns the sign around.
- **New: tolerance.** "Within 0.4 of 25" is $\lvert x-25\rvert\le0.4$, so $24.6\le x\le25.4$.
- **New: offers.** Offer A is better when cost A < cost B.
:::

:::key Substitute the limit
To make one quantity as large as possible, use the whole of the shared limit: with $a+c\le200$, put $a=200-c$ into the other condition.
:::

## Worked examples

:::example Two limits
A hall has 150 seats. Tickets cost 20 or 10 dollars, and at least 2,000 dollars are needed. How many cheap tickets can be sold at most?

$20(150-c)+10c\ge2000$ gives $3000-10c\ge2000$, so $c\le100$.
:::

:::example A membership
A card costs 24 dollars and gives 20% off. It pays if $24+0.8s<s$, so $s>120$ dollars.
:::

:::example Chain
A box weighs between 12 and 18 kilograms. In pounds (1 kilogram is about 2.2 pounds) this is $26.4<p<39.6$. Change all parts of the chain.
:::

## Guided practice

1. Posters cost 60 dollars to set up and 1.50 each, and they sell for 4 dollars. How many must be sold to make at least 200 dollars of profit?
2. Write as an absolute value: the temperature is between 68 and 74 degrees, both included.

:::answer Check your work
1: $2.5n\ge260$, so 104. 2: $\lvert T-71\rvert\le3$.
:::

## Independent practice

1. A club needs at least 3 times as many players as coaches and has room for 48 people. What is the greatest number of coaches?
2. The length of a rectangle is 4 more than its width, and the perimeter is at most 50. What is the greatest width?

:::answer Check your work
1: $c+3c\le48$, so 12. 2: $4w+8\le50$, so 10.5.
:::

## SAT strategy

After solving, test the number next to your answer. If 24 crates fit, does 25 also fit? This one check finds both rounding mistakes and wrong directions.

:::tip Calculator technique
Type the inequality with $x$, such as `20(150-x)+10x>=2000`. The shaded side shows the direction, so you cannot forget to turn the sign.
:::

:::warning Common mistakes
- Rounding 24.9 up to 25 when the load must stay under the limit.
- Taking the percent of the wrong amount.
- Writing "twice as many A as B" as $2a=b$.
:::

:::challenge Take it further
A shop sells small and large boxes. It wants at least 10 large ones, at least twice as many small as large, and at most 45 in total. How many different numbers of large boxes are possible?
:::
:::answer Solution
$l\ge10$ and $l+2l\le45$, so $l\le15$. The numbers 10 to 15 are 6 values.
:::

## Summary

- Extreme values lie on the limits.
- Round as the story demands and test the next number.
- Tolerance: middle and distance.

## Practice assignment

(a) A truck may carry 5,000 kilograms: 40 boxes of 65 kilograms are loaded. How many more boxes of 90 fit? (b) A gym costs 35 dollars per month, or 6 per visit: from how many visits is the month cheaper? (c) A machine cuts rods of 12 centimeters with an error of at most 0.05: write this in two ways. (d) Write your own problem with two limits and solve it.
--- quiz
Q easy: Omar wants to run at least 30 kilometers this week. He has already run 12.5 kilometers. Which inequality describes the distance $x$, in kilometers, that he still has to run?
+ $x\ge17.5$
- $x\le17.5$
- $x\ge42.5$
- $x>30$
? 30-Rational(25,2)==Rational(35,2)
> $12.5+x\ge30$, so $x\ge17.5$.
Q medium: Printing flyers costs 75 dollars plus 0.40 dollars per flyer. Each flyer is sold for 1 dollar. What is the least number of flyers that must be sold for a profit of at least 150 dollars?
+ 375
- 250
- 225
- 161
? Rational(225*10,6)
> Each flyer brings 0.60 dollars. $0.6n-75\ge150$ gives $n\ge375$.
Q medium: A van can carry at most 1,200 kilograms. The driver weighs 80 kilograms, and each crate weighs 45 kilograms. What is the greatest number of crates it can carry with the driver?
+ 24
- 25
- 26
- 28
? floor(Rational(1120,45))
> $45n\le1120$ gives $n\le24.9$. So 24 crates fit, and 25 are too heavy.
Q medium: Jo has test scores of 78, 85, 91 and 84. What is the least score on the fifth test that gives a mean of at least 86?
+ 92
- 86
- 90
- 88
? 5*86-(78+85+91+84)
> The sum must be at least 430. The four scores add up to 338, so 92 is needed.
Q hard: A theater has 200 seats. Adult tickets cost 12 dollars, and child tickets cost 7 dollars. The theater wants to take in at least 1,800 dollars. What is the greatest number of child tickets it can sell?
+ 120
- 80
- 100
- 257
? solve(12*(200-x)+7*x-1800,x)[0]
> Use all seats: $12(200-c)+7c\ge1800$ gives $5c\le600$, so $c\le120$.
Q hard: A box of at most 60 pencils must contain at least twice as many black pencils as red ones. What is the greatest possible number of red pencils?
+ 20
- 30
- 40
- 15
? max([r for r in range(61) for b in range(61) if r+b<=60 and b>=2*r])
> $b\ge2r$ and $r+b\le60$ give $3r\le60$.
Q hard: A bolt should be 25 millimeters long. A length $x$ that differs from this by no more than 0.4 millimeters is accepted. Which inequality describes all accepted lengths?
+ $\lvert x-25\rvert\le0.4$
- $\lvert x-0.4\rvert\le25$
- $\lvert x+25\rvert\le0.4$
- $\lvert x-25\rvert\ge0.4$
? [k for k in (246,250,254,255) if abs(k-250)<=4]==[246,250,254]
> $\lvert x-25\rvert$ is the distance from 25, and it may be at most 0.4.
Q hard: A store card costs 30 dollars per year and gives 15% off every purchase. For which yearly totals $s$ of regular prices, in dollars, does a customer save money with the card?
+ $s>200$
- $s>450$
- $s>45$
- $s<200$
? 30/Rational(15,100)==200
> The savings $0.15s$ must be greater than 30, so $s>200$.
Q hard: The length of a rectangle is 3 feet more than twice its width. Its perimeter is at most 78 feet. What is the greatest possible length, in feet?
+ 27
- 12
- 25
- 36
? 2*solve(2*(x+2*x+3)-78,x)[0]+3
> $2(w+2w+3)\le78$ gives $w\le12$. The greatest length is $2\cdot12+3=27$.
Q hard: A plant needs a temperature between 59 and 77 degrees Fahrenheit. Which inequality gives this range in degrees Celsius $C$, if $F=1.8C+32$?
+ $15<C<25$
- $27<C<45$
- $33<C<43$
- $15<C<43$
? (Rational(59-32)*10/18,Rational(77-32)*10/18)==(15,25)
> $59<1.8C+32<77$. Subtract 32: $27<1.8C<45$. Divide by 1.8.
Q medium num: Tara earns 14 dollars per hour and keeps 80% of it after taxes. What is the least number of hours she must work to keep at least 560 dollars?
+ 50
? 560/(14*Rational(8,10))
> She keeps $14\cdot0.8=11.20$ dollars per hour, and $\frac{560}{11.2}=50$.
Q hard num: A shelf holds at most 150 kilograms. Boxes of 5 kilograms and boxes of 8 kilograms are put on it, with exactly 3 more of the 5-kilogram boxes than of the 8-kilogram boxes. What is the greatest possible number of 8-kilogram boxes?
+ 10
? floor(Rational(150-15,13))
> $5(n+3)+8n\le150$ gives $13n\le135$, so $n\le10.4$.
=== 9.8 Graphs of linear systems and inequalities
minutes: 45
obj: Match a shaded region with its system, including the kind of line
obj: Find extreme values and areas of regions
obj: Use conditions on the intersection point to find a constant
## Corners decide

A region bounded by lines has its greatest and least values at the corners. Find the corners first. Then areas, greatest values and conditions on constants are simple.

**Before you start:** score at least 80% in lesson 5.8.

:::definition Quick review
- $y>$ or $y\ge$: above the line. $y<$ or $y\le$: below it.
- Dashed line: not included ($<$, $>$). Solid line: included.
- A solution of the system must lie in **both** regions.
- **New: parallel borders.** $y\ge mx+3$ and $y\le mx-1$ have no common point.
- **New: point in a quadrant.** Write the crossing point with the constant, then use the signs of $x$ and $y$.
:::

:::key Meeting on an axis
If two lines meet on the $x$-axis, they have the same $x$-intercept. Find it with the line that has no unknown constant.
:::

![A region above a solid rising line and below a dashed falling line, which meet at (2, 0)](/course-img/digital-sat-math/9-8-region.svg)

## Worked examples

:::example Read a region
The solid line in the figure passes through $(0,-1)$ and $(2,0)$: $y=\frac12x-1$. The dashed line passes through $(0,4)$ and $(2,0)$: $y=-2x+4$. The region lies above the first and below the second.
:::

:::example Greatest x
$y\ge x-2$ and $y\le-x+6$. Both can be true only if $x-2\le-x+6$, so $x\le4$.
:::

:::example Quadrant I
$x+y=6$ and $x-y=k$ meet at $\left(\frac{6+k}{2},\frac{6-k}{2}\right)$. Both coordinates are positive for $-6<k<6$.
:::

## Guided practice

1. Find the area between $y=2x$, $y=-2x+8$ and the $x$-axis.
2. $y=x-4$ and $y=mx+2$ meet on the $x$-axis. Find $m$.

:::answer Check your work
1: the corners are $(0,0)$, $(4,0)$ and $(2,4)$, so 8. 2: at $(4,0)$: $4m+2=0$, so $m=-\frac12$.
:::

## Independent practice

1. Does $y>3x+1$, $y<3x-5$ have a solution?
2. Find the greatest $y$ with $y\le2x+3$ and $y\le-x+9$.

:::answer Check your work
1: no, the borders are parallel and the regions lie on opposite sides. 2: at the corner $x=2$: 7.
:::

## SAT strategy

To match a region, use one test point that is clearly inside, such as $(-1,2)$, and put it into the choices. Then look at the lines: dashed or solid? These two checks are enough.

:::tip Calculator technique
Type the inequalities. The solutions lie where the two colors overlap. Click the corner to read its coordinates.
:::

:::warning Common mistakes
- Accepting a point on a dashed line.
- Taking the region of only one inequality.
- Using the $y$-intercept as a corner when the region does not reach it.
:::

:::challenge Take it further
The lines $y=x$, $y=-x$ and $y=k$ with $k>0$ form a triangle with the area 25. Find $k$.
:::
:::answer Solution
The corners are $(0,0)$, $(k,k)$ and $(-k,k)$. The area is $\frac12\cdot2k\cdot k=k^2=25$, so $k=5$.
:::

## Summary

- Find the corners.
- Test one inside point and check the kind of line.
- Same slope can mean no solution.

## Practice assignment

(a) Draw $y<x+3$ and $y\ge-2x$ and find the corner. (b) Find the area of the region $x\ge1$, $y\ge2$, $x+y\le9$. (c) For which $k$ do $y=2x+1$ and $y=-x+k$ meet in quadrant II? (d) Write a system whose solutions form a square with the area 9.
--- quiz
Q easy: Two lines in the $xy$-plane represent a system of two linear equations. They cross only at the point $(-3,7)$. If $(x,y)$ is the solution to the system, what is the value of $x+y$?
+ 4
- $-3$
- 7
- 10
? -3+7
> The crossing point is the solution: $x=-3$ and $y=7$.
Q medium: The shaded region shows the solutions of a system.

![A region above a solid rising line and below a dashed falling line, which meet at (2, 0)](/course-img/digital-sat-math/9-8-region.svg)

Which system is it?
+ $y\ge\frac{1}{2}x-1$ and $y<-2x+4$
- $y>\frac{1}{2}x-1$ and $y\le-2x+4$
- $y\le\frac{1}{2}x-1$ and $y>-2x+4$
- $y\ge\frac{1}{2}x-1$ and $y>-2x+4$
? 0>=-1 and 0<4
> $(0,0)$ lies in the region: above the solid line, which is included, and below the dashed line, which is not.
Q medium: Which point $(x,y)$ is a solution to the system $y<-x+6$ and $y\ge3x-2$?
+ $(1,4)$
- $(2,4)$
- $(3,1)$
- $(0,-3)$
? [(a,b) for a,b in ((1,4),(2,4),(3,1),(0,-3)) if b<6-a and b>=3*a-2]==[(1,4)]
> $4<5$ and $4\ge1$ are both true. The point $(2,4)$ lies on the border that is not included.
Q medium: The graphs of $y=ax+4$ and $y=(5-a)x-1$ do not intersect, where $a$ is a constant. What is the value of $a$?
+ 2.5
- 5
- $-1$
- 0
? solve(x-(5-x),x)[0]
> The lines must be parallel: $a=5-a$, so $a=2.5$. Their $y$-intercepts are different.
Q hard: The point $(x,y)$ satisfies $y\ge2x-1$ and $y\le-x+8$. What is the greatest possible value of $x$?
+ 3
- 5
- 8
- 7
? solve(2*x-1-(-x+8),x)[0]
> $2x-1\le y\le-x+8$ needs $2x-1\le-x+8$, so $x\le3$. The value 5 is the $y$-coordinate of the corner.
Q hard: What is the area of the triangle that is bounded by the lines $y=x$ and $y=-x+8$ and the $x$-axis?
+ 16
- 32
- 8
- 64
? Rational(8*4,2)
> The corners are $(0,0)$, $(8,0)$ and $(4,4)$. The area is $\frac12\cdot8\cdot4=16$.
Q hard: For which value of $a$ does the system $y\ge ax+3$ and $y\le2x-1$ have **no** solution?
+ 2
- $-2$
- $\frac{1}{2}$
- 0
? all(2*k+3>2*k-1 for k in range(-50,50))
> For $a=2$ the borders are parallel, and the first region lies completely above the second. Lines that are not parallel always leave common points.
Q hard: In which quadrants does the system $y\ge x+3$ and $y\le-x-3$ have solutions that do not lie on an axis?
+ II and III only
- II only
- I and II only
- III and IV only
? sorted({(a>0,b>0) for a in range(-20,21) for b in range(-20,21) if a*b!=0 and b>=a+3 and b<=-a-3})==[(False,False),(False,True)]
> The corner is $(-3,0)$, and the region opens to the left. There $x$ is negative, and $y$ can have both signs.
Q hard: The lines $y=2x-10$ and $y=mx+6$ meet at a point on the $x$-axis. What is the value of the constant $m$?
+ $-\frac{6}{5}$
- $\frac{6}{5}$
- $-\frac{5}{6}$
- $-2$
? solve(5*x+6,x)[0]
> The first line meets the $x$-axis at $(5,0)$. Then $5m+6=0$.
Q hard: The lines $x+y=k$ and $x-y=4$ meet at a point in quadrant IV, where $k$ is a constant. Which describes all possible values of $k$?
+ $-4<k<4$
- $k<4$
- $k>-4$
- $0<k<4$
? [k for k in range(-10,11) if Rational(k+4,2)>0 and Rational(k-4,2)<0]==list(range(-3,4))
> $x=\frac{k+4}{2}$ must be positive, and $y=\frac{k-4}{2}$ must be negative.
Q medium num: The lines $y=3x-5$ and $y=-2x+10$ meet at $(p,q)$. What is the value of $q$?
+ 4
? 3*solve(5*x-15,x)[0]-5
> $3x-5=-2x+10$ gives $x=3$, and $y=3\cdot3-5=4$.
Q hard num: What is the area of the region that is described by $0\le x\le4$, $y\ge0$ and $y\le-x+6$?
+ 16
? integrate(6-x,(x,0,4))
> The region is a trapezoid. The parallel sides have the lengths 6 (at $x=0$) and 2 (at $x=4$), and the width is 4: $\frac{6+2}{2}\cdot4=16$.
