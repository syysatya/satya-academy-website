=== 11.1 Factoring quadratic and polynomial expressions
minutes: 45
obj: Factor expressions with a bracket, two letters or a cube
obj: Find all possible values of a constant from a factorization
obj: Use a factorization to find a value without solving
## The structure is the answer

At the highest levels you do not factor because the question says so. You factor because the question becomes short when you do. Ask: which pattern is hidden here?

**Before you start:** score at least 80% in lesson 7.1.

:::definition Quick review
- $a^2-b^2=(a-b)(a+b)$, where $a$ and $b$ can be whole brackets.
- A repeated bracket is one letter: $3u^2+5u-2$ with $u=x-1$.
- Grouping: $x^2(x-5)-4(x-5)=(x-5)(x^2-4)$.
- **New: cubes.** $a^3+b^3=(a+b)(a^2-ab+b^2)$ and $a^3-b^3=(a-b)(a^2+ab+b^2)$.
- **New: take out a common product.** $x^2y-xy^2=xy(x-y)$.
:::

:::key All possible values
If $x^2+bx+c=(x+p)(x+q)$ with integers, then $pq=c$. List all pairs for $c$. Each pair gives one value $b=p+q$.
:::

## Worked examples

:::example Three terms make a square
Factor $x^2+10x+25-4y^2$. The first three terms are $(x+5)^2$. So $(x+5)^2-(2y)^2=(x+5-2y)(x+5+2y)$.
:::

:::example A bracket as one letter
$2(x+3)^2-7(x+3)+3$. With $u=x+3$: $(2u-1)(u-3)$. Back: $(2x+5)\cdot x$.
:::

:::example Value without solving
$a-b=5$ and $a^2b-ab^2=40$. Then $ab(a-b)=40$, so $ab=8$.
:::

## Guided practice

1. Factor $8x^3-27$.
2. For how many positive $b$ does $x^2+bx+20$ factor with integers?

:::answer Check your work
1: $(2x-3)(4x^2+6x+9)$. 2: $1\cdot20$, $2\cdot10$, $4\cdot5$: the values 21, 12 and 9, so 3.
:::

## Independent practice

1. Factor $10x^2+x-21$.
2. $(x+y)^2-(x-y)^2=60$. Find $xy$.

:::answer Check your work
1: $(5x-7)(2x+3)$. 2: the left side is $4xy$, so 15.
:::

## SAT strategy

If the question gives a factor, divide in your head: the first terms and the last terms fix the other factor. Only then multiply out the middle.

:::tip Calculator technique
To check a factorization, type `f(x)-g(x)` with the original and your result. The graph must be the line $y=0$.
:::

:::warning Common mistakes
- Writing $a^3+b^3$ as $(a+b)^3$.
- Forgetting to put the bracket back for $u$.
- Stopping before everything is factored.
:::

:::challenge Take it further
Without a calculator: what is $2026^2-2024^2$?
:::
:::answer Solution
$(2026-2024)(2026+2024)=2\cdot4050=8100$.
:::

## Summary

- See squares, cubes and brackets.
- List the pairs for "how many values".
- Factor first, then use what is given.

## Practice assignment

(a) Factor $x^4-13x^2+36$. (b) Factor $4x^2-12x+9-25y^2$. (c) Factor $x^3+2x^2-16x-32$. (d) $x+y=6$ and $x^2y+xy^2=48$: find $xy$. (e) For which positive $k$ does $x^2+kx-12$ factor with integers?
--- quiz
Q easy: Which of these is a factor of $9x^2-49$?
+ $3x+7$
- $9x+7$
- $3x+49$
- $x-7$
? eq((3*x+7)*(3*x-7),9*x**2-49)
> $9x^2-49=(3x)^2-7^2=(3x-7)(3x+7)$.
Q medium: Which expression is equivalent to $12x^2-5x-3$?
+ $(3x+1)(4x-3)$
- $(3x-1)(4x+3)$
- $(6x+1)(2x-3)$
- $(12x+1)(x-3)$
? eq((3*x+1)*(4*x-3),12*x**2-5*x-3)
> $12x^2-9x+4x-3=3x(4x-3)+1(4x-3)$.
Q medium: Which expression is equivalent to $x^2(x-5)-4(x-5)$?
+ $(x-5)(x-2)(x+2)$
- $(x-5)(x-4)(x+4)$
- $(x-5)^2(x-2)$
- $-4x^2(x-5)$
? eq((x-5)*(x-2)*(x+2),x**2*(x-5)-4*(x-5))
> Take out $x-5$: $(x-5)(x^2-4)$. Then factor the difference of squares.
Q medium: Which is the complete factorization of $2x^4-32$ over the real numbers?
+ $2(x-2)(x+2)(x^2+4)$
- $2(x^2-4)(x^2+4)$
- $2(x-2)^2(x+2)^2$
- $2(x-4)(x+4)(x^2+1)$
? eq(2*(x-2)*(x+2)*(x**2+4),2*x**4-32)
> $2(x^4-16)=2(x^2-4)(x^2+4)$, and $x^2-4$ factors again.
Q hard: Which expression is equivalent to $x^2-6x+9-y^2$?
+ $(x-3-y)(x-3+y)$
- $(x-3-y)^2$
- $(x-3)(x+3)-y$
- $(x-y)(x+y)-6x$
? eq((x-3-y)*(x-3+y),x**2-6*x+9-y**2)
> $(x-3)^2-y^2$ is a difference of squares.
Q hard: The expression $x^2+bx+36$ can be written as $(x+p)(x+q)$, where $p$ and $q$ are positive integers. How many different values of $b$ are possible?
+ 5
- 9
- 4
- 37
? len({p+36//p for p in range(1,37) if 36%p==0})
> The pairs are $1\cdot36$, $2\cdot18$, $3\cdot12$, $4\cdot9$ and $6\cdot6$. They give $b=37, 20, 15, 13$ and 12.
Q hard: The expression $6x^2+kx-10$ has the factor $3x-2$, where $k$ is a constant. What is the value of $k$?
+ 11
- $-11$
- 19
- 4
? expand((3*x-2)*(2*x+5)).coeff(x,1)
> The other factor must be $2x+5$. The middle term is $15x-4x=11x$.
Q hard: Which expression is equivalent to $3(x-1)^2+5(x-1)-2$?
+ $(3x-4)(x+1)$
- $(3x-1)(x+2)$
- $(3x+4)(x-1)$
- $3x^2+5x-2$
? eq((3*x-4)*(x+1),3*(x-1)**2+5*(x-1)-2)
> With $u=x-1$: $(3u-1)(u+2)$. Back: $(3x-3-1)(x-1+2)$.
Q hard: Which expression is equivalent to $x^3+27$?
+ $(x+3)(x^2-3x+9)$
- $(x+3)^3$
- $(x+3)(x^2+3x+9)$
- $(x+3)(x^2+9)$
? eq((x+3)*(x**2-3*x+9),x**3+27)
> $a^3+b^3=(a+b)(a^2-ab+b^2)$ with $a=x$ and $b=3$.
Q hard: If $(x+y)^2-(x-y)^2=48$ and $x=3$, what is the value of $y$?
+ 4
- 12
- 16
- 2
? solve((3+x)**2-(3-x)**2-48,x)[0]
> The left side is $4xy$, so $xy=12$ and $y=4$.
Q medium num: The expression $15x^2-x-6$ can be written as $(3x-a)(5x+b)$, where $a$ and $b$ are positive integers. What is the value of $a+b$?
+ 5
? [a+b for a in range(1,7) for b in range(1,7) if a*b==6 and 3*b-5*a==-1][0]
> $ab=6$ and $3b-5a=-1$ give $a=2$ and $b=3$.
Q hard num: If $x-y=3$ and $x^2y-xy^2=54$, what is the value of $xy$?
+ 18
? Rational(54,3)
> $x^2y-xy^2=xy(x-y)=3xy$.
=== 11.2 Radicals and rational exponents
minutes: 45
obj: Solve equations with powers of the same base and with a common factor
obj: Simplify roots inside roots and roots with powers outside
obj: Rationalize denominators with two roots
## Exponents as equations

A hard power question is usually a simple equation about the exponents. First write everything with one base. Then forget the base and look only at the exponents.

**Before you start:** score at least 80% in lesson 7.2.

:::definition Quick review
- $x^{\frac mn}=\sqrt[n]{x^m}$, $(x^a)^b=x^{ab}$, $x^a\cdot x^b=x^{a+b}$.
- $4=2^2$, $8=2^3$, $27=3^3$.
- **New: common factor.** $3^{x+2}-3^x=3^x(9-1)=8\cdot3^x$.
- **New: two roots below.** Multiply by the same roots with the other sign: $(\sqrt7-\sqrt3)(\sqrt7+\sqrt3)=4$.
- **New: root in a root.** $\sqrt{x\sqrt x}=\left(x^{\frac32}\right)^{\frac12}=x^{\frac34}$.
:::

:::key From one power to another
If $x^{\frac23}=9$ with $x>0$, raise both sides to the power $\frac32$: $x=9^{\frac32}=27$.
:::

## Worked examples

:::example Common factor
$2^{x+3}+2^x=72$. Then $2^x(8+1)=72$, so $2^x=8$ and $x=3$.
:::

:::example Out of the cube root
For $x>0$: $\sqrt[3]{54x^5}=\sqrt[3]{27x^3\cdot2x^2}=3x\sqrt[3]{2x^2}$.
:::

:::example Two roots
$\dfrac{2}{\sqrt5+\sqrt3}=\dfrac{2(\sqrt5-\sqrt3)}{5-3}=\sqrt5-\sqrt3$.
:::

## Guided practice

1. $9^a\cdot3^b=3^{10}$ and $a=b+2$. Find $a$.
2. Simplify $\sqrt[3]{x}\cdot\sqrt[6]{x}$ for $x>0$.

:::answer Check your work
1: $2a+b=10$ with $b=a-2$: $3a=12$, so 4. 2: $x^{\frac13+\frac16}=\sqrt x$.
:::

## Independent practice

1. Solve $5^{x+1}-5^x=100$.
2. $x^{\frac34}=8$ and $x>0$. Find $x$.

:::answer Check your work
1: $4\cdot5^x=100$, so $x=2$. 2: $8^{\frac43}=16$.
:::

## SAT strategy

When two unknown exponents appear, the second equation is usually easy. Write the power equation as a linear equation, and you have a normal system.

:::tip Calculator technique
Type both sides as two graphs: `y=3^(x+2)-3^x` and `y=72`. The crossing point gives $x$.
:::

:::warning Common mistakes
- $3^{x+2}-3^x$ is not $3^2$.
- Adding exponents when the powers are added.
- Forgetting the middle term in $(\sqrt7+\sqrt3)^2$.
:::

:::challenge Take it further
Simplify $\sqrt{7+4\sqrt3}$. Tip: find $a$ and $b$ with $(a+\sqrt b)^2$.
:::
:::answer Solution
$(2+\sqrt3)^2=4+4\sqrt3+3$. So the root is $2+\sqrt3$.
:::

## Summary

- One base, then an equation for exponents.
- Take out the smallest power.
- Rationalize with the opposite sign.

## Practice assignment

(a) Solve $8^{x-2}=16^{x-3}$. (b) Simplify $\sqrt[4]{48x^9}$ for $x>0$. (c) Rationalize $\frac{\sqrt6}{\sqrt3-\sqrt2}$. (d) Solve $7\cdot2^x-2^{x+2}=96$. (e) Order $2^{30}$, $3^{20}$ and $5^{10}$ without a calculator.
--- quiz
Q easy: What is the value of $32^{\frac35}$?
+ 8
- 19.2
- 2
- 16
? Rational(32)**Rational(3,5)
> $\sqrt[5]{32}=2$ and $2^3=8$.
Q medium: For $x>0$, which expression is equivalent to $x^{\frac34}\cdot x^{\frac54}$?
+ $x^2$
- $x^{\frac{15}{16}}$
- $x^{\frac12}$
- $x^4$
? Rational(3,4)+Rational(5,4)==2
> $\frac34+\frac54=\frac84=2$.
Q medium: For $x>0$, which expression is equivalent to $\dfrac{\sqrt[3]{x^5}}{x}$?
+ $\sqrt[3]{x^2}$
- $\sqrt[3]{x^4}$
- $\sqrt{x^3}$
- $x^{\frac53}$
? Rational(5,3)-1==Rational(2,3)
> $x^{\frac53-1}=x^{\frac23}$.
Q medium: Which expression is equivalent to $\sqrt{50}-\sqrt{18}+\sqrt{8}$?
+ $4\sqrt{2}$
- $\sqrt{40}$
- $6\sqrt{2}$
- $10\sqrt{2}$
? eq(sqrt(50)-sqrt(18)+sqrt(8),4*sqrt(2))
> $5\sqrt2-3\sqrt2+2\sqrt2=4\sqrt2$.
Q hard: If $3^{x+2}-3^x=72$, what is the value of $x$?
+ 2
- 4
- 3
- 9
? 3**4-3**2==72
> $3^x(9-1)=72$ gives $3^x=9$.
Q hard: Which expression is equivalent to $\dfrac{\sqrt7+\sqrt3}{\sqrt7-\sqrt3}$?
+ $\dfrac{5+\sqrt{21}}{2}$
- $\dfrac{5}{2}$
- $\dfrac{10+\sqrt{21}}{4}$
- $-1$
? eq((sqrt(7)+sqrt(3))/(sqrt(7)-sqrt(3)),(5+sqrt(21))/2)
> Multiply by $\sqrt7+\sqrt3$: $\frac{7+2\sqrt{21}+3}{4}=\frac{10+2\sqrt{21}}{4}$.
Q hard: For $x>1$, $\left(x^{a+b}\right)^{a-b}=x^{24}$, and $a+b=8$. What is the value of $a$?
+ 5.5
- 3
- 11
- 16
? Rational(8+3,2)
> $(a+b)(a-b)=24$, so $a-b=3$. Adding $a+b=8$: $2a=11$.
Q hard: If $4^x\cdot8^y=2^{13}$ and $x-y=4$, what is the value of $x+y$?
+ 6
- 5
- 13
- 4
? sum(solve([2*x+3*y-13,x-y-4],[x,y]).values())
> $2x+3y=13$ and $x=y+4$ give $5y+8=13$, so $y=1$ and $x=5$.
Q hard: For $x>0$, which expression is equivalent to $\sqrt[3]{16x^7}$?
+ $2x^2\sqrt[3]{2x}$
- $4x^3\sqrt[3]{x}$
- $2x^4\sqrt[3]{2}$
- $2x^2\sqrt[3]{8x}$
? 2**3*2==16 and 2*3+1==7
> $16x^7=8x^6\cdot2x$, and $\sqrt[3]{8x^6}=2x^2$.
Q hard: If $x^{\frac23}=9$ and $x>0$, what is the value of $\sqrt x$?
+ $3\sqrt{3}$
- 3
- 27
- $\sqrt{6}$
? eq(sqrt(Rational(9)**Rational(3,2)),3*sqrt(3))
> $x=9^{\frac32}=27$, and $\sqrt{27}=3\sqrt3$.
Q medium num: What is the value of $16^{\frac54}$?
+ 32
? Rational(16)**Rational(5,4)
> $\sqrt[4]{16}=2$ and $2^5=32$.
Q hard num: For $x>1$, $\sqrt{x\sqrt x}=x^k$. What is the value of $k$?
+ 3/4
? (1+Rational(1,2))/2
> $x\sqrt x=x^{\frac32}$, and the outer root halves the exponent.
=== 11.3 Operations with polynomials
minutes: 45
obj: Find single coefficients and the sum of all coefficients
obj: Write a polynomial in powers of a bracket
obj: Use identities for sums, differences and reciprocals
## Work less

Nobody wants you to expand $(3x-1)^3$ completely if only the sum of its coefficients is asked. Put in $x=1$. Hard polynomial questions nearly always have such a shortcut.

**Before you start:** score at least 80% in lesson 7.3.

:::definition Quick review
- One coefficient: pair the terms with the right powers.
- Equal for every $x$: compare coefficients or put in values.
- $a^2+b^2=(a+b)^2-2ab$.
- **New: sum of coefficients.** It is the value at $x=1$.
- **New: cube of a bracket.** $(a+b)^3=a^3+3a^2b+3ab^2+b^3$.
- **New: reciprocal.** $\left(x+\frac1x\right)^2=x^2+2+\frac1{x^2}$.
:::

:::key Powers of a bracket
To write $3x^2+10x+5$ as $a(x+1)^2+b(x+1)+c$: $a$ is the leading coefficient, $c$ the value at $x=-1$, and $b$ follows from $x=0$.
:::

## Worked examples

:::example One coefficient of a product
$x^2$ in $(x^2+3x-1)(2x^2-x+4)$: $x^2\cdot4$, $3x\cdot(-x)$ and $-1\cdot2x^2$. Together $4-3-2=-1$.
:::

:::example Open box
From a 30 by 20 sheet, squares of side $x$ are cut out at the corners, and the sides are folded up. The volume is $x(30-2x)(20-2x)=4x^3-100x^2+600x$.
:::

:::example Reciprocal
$x-\frac1x=4$. Squaring: $x^2-2+\frac1{x^2}=16$, so $x^2+\frac1{x^2}=18$.
:::

## Guided practice

1. What is the sum of the coefficients of $(2x+1)^4$?
2. $x^2+4x+9=(x+1)^2+b(x+1)+c$. Find $b$ and $c$.

:::answer Check your work
1: $3^4=81$. 2: at $-1$: $c=6$. At 0: $9=1+b+6$, so $b=2$.
:::

## Independent practice

1. Expand $(x-3)^3$.
2. Show that $(n+1)^2-(n-1)^2$ is always divisible by 4.

:::answer Check your work
1: $x^3-9x^2+27x-27$. 2: it equals $4n$.
:::

## SAT strategy

"Is equal for all values of $x$" is an invitation to choose $x$. The best choices make a bracket 0. Two or three choices solve the whole question.

:::tip Calculator technique
Define `f(x)` as the product and read `f(1)` and `f(0)`. For the identity, graph both sides and change the sliders until the curves agree.
:::

:::warning Common mistakes
- $(x+2)^3$ is not $x^3+8$.
- Forgetting the 2 in $\left(x+\frac1x\right)^2$.
- Missing one of three pairs for a middle coefficient.
:::

:::challenge Take it further
$a+b+c=10$ and $ab+bc+ca=31$. What is $a^2+b^2+c^2$?
:::
:::answer Solution
$(a+b+c)^2=a^2+b^2+c^2+2(ab+bc+ca)$, so $100-62=38$.
:::

## Summary

- $x=1$: sum of coefficients. $x=0$: constant.
- Use values that make brackets 0.
- Square a sum to reach the squares.

## Practice assignment

(a) Find the coefficient of $x^3$ in $(2x^2-x+3)(x^2+4x-5)$. (b) Write $2x^2-3x+4$ in powers of $x-2$. (c) $a-b=2$ and $a^2+b^2=34$: find $ab$. (d) Show that the product of two odd numbers is odd. (e) Find the sum of the coefficients of $(x^2-3x+4)^5$.
--- quiz
Q easy: Which expression is equivalent to $(2x+3)(4x-1)$?
+ $8x^2+10x-3$
- $8x^2-10x-3$
- $8x^2+14x-3$
- $6x^2+10x+2$
? eq((2*x+3)*(4*x-1),8*x**2+10*x-3)
> $8x^2-2x+12x-3=8x^2+10x-3$.
Q medium: What is the coefficient of $x^3$ in the expansion of $(x^2-4x+1)(x^2+2x-3)$?
+ $-2$
- 2
- $-8$
- $-6$
? expand((x**2-4*x+1)*(x**2+2*x-3)).coeff(x,3)
> $x^2\cdot2x$ and $-4x\cdot x^2$ give $2-4=-2$.
Q medium: Which expression is equivalent to $(x+2)^3$?
+ $x^3+6x^2+12x+8$
- $x^3+8$
- $x^3+2x^2+4x+8$
- $x^3+6x^2+6x+8$
? eq((x+2)**3,x**3+6*x**2+12*x+8)
> $a^3+3a^2b+3ab^2+b^3$ with $a=x$ and $b=2$.
Q medium: Which expression is equivalent to $(3x-2)^2-5(x^2-1)$?
+ $4x^2-12x+9$
- $4x^2-12x-1$
- $4x^2+9$
- $4x^2-6x+9$
? eq((3*x-2)**2-5*(x**2-1),4*x**2-12*x+9)
> $9x^2-12x+4-5x^2+5$.
Q hard: In the expansion of $(x^2+ax+3)(x^2-2x+b)$, the coefficient of $x^3$ is 1, and the constant term is 12. What is the coefficient of $x^2$?
+ 1
- 7
- 13
- $-6$
? expand((x**2+3*x+3)*(x**2-2*x+4)).coeff(x,2)
> $a-2=1$ gives $a=3$, and $3b=12$ gives $b=4$. Then $b-2a+3=4-6+3=1$.
Q hard: What is the sum of all coefficients, with the constant term, in the expansion of $(3x-1)^3$?
+ 8
- 26
- 27
- 2
? expand((3*x-1)**3).subs(x,1)
> The sum of the coefficients is the value at $x=1$: $2^3=8$.
Q hard: If $x+\dfrac1x=5$, what is the value of $x^2+\dfrac{1}{x^2}$?
+ 23
- 25
- 27
- 10
? simplify(((5+sqrt(21))/2)**2+1/((5+sqrt(21))/2)**2)
> $\left(x+\frac1x\right)^2=x^2+2+\frac1{x^2}=25$.
Q hard: The equation $3x^2+10x+5=a(x+1)^2+b(x+1)+c$ is true for every $x$, where $a$, $b$ and $c$ are constants. What is the value of $b$?
+ 4
- 10
- $-2$
- 3
? expand(3*(x-1)**2+10*(x-1)+5).coeff(x,1)
> $a=3$. At $x=-1$: $c=3-10+5=-2$. At $x=0$: $5=3+b-2$, so $b=4$.
Q hard: Squares of side $x$ inches are cut from the four corners of a 20-inch by 12-inch sheet. The sides are folded up to make an open box. Which expression gives its volume, in cubic inches?
+ $4x^3-64x^2+240x$
- $x^3-32x^2+240x$
- $4x^2-64x+240$
- $4x^3+64x^2+240x$
? eq(x*(20-2*x)*(12-2*x),4*x**3-64*x**2+240*x)
> The base is $(20-2x)(12-2x)$, and the height is $x$.
Q hard: The integers $n$ and $n+2$ are both odd. Which expression is equal to the difference of their squares, $(n+2)^2-n^2$?
+ $4(n+1)$
- $4n$
- 4
- $2(n+2)$
? eq((x+2)**2-x**2,4*(x+1))
> $n^2+4n+4-n^2=4n+4$. Because $n+1$ is even, it is even divisible by 8.
Q medium num: The expression $(x-4)(x^2+4x+16)$ is equal to $x^3-c$ for every $x$, where $c$ is a constant. What is the value of $c$?
+ 64
? -expand((x-4)*(x**2+4*x+16)).subs(x,0)
> This is the pattern for a difference of cubes: $x^3-4^3$.
Q hard num: If $a+b=7$ and $a^2+b^2=29$, what is the value of $ab$?
+ 10
? Rational(49-29,2)
> $49=a^2+2ab+b^2=29+2ab$.
=== 11.4 Operations with rational expressions
minutes: 45
obj: Simplify fractions with several levels
obj: Split a fraction into quotient and remainder or into two simple fractions
obj: Use sums and products to find values
## Two directions

You can join fractions, and you can split them. Hard questions ask for the direction that is less usual: $\frac{3x+7}{x+4}$ as $3-\frac{5}{x+4}$, or one fraction as a sum of two.

**Before you start:** score at least 80% in lesson 7.4.

:::definition Quick review
- Factor, common denominator, cancel factors only.
- Complex fraction: multiply top and bottom by the small common denominator.
- Remainder when dividing by $x-a$: the value at $a$.
- **New: split off the quotient.** $\frac{3x+7}{x+4}=\frac{3(x+4)-5}{x+4}=3-\frac5{x+4}$.
- **New: several levels.** Work from the lowest fraction upward.
- **New: no remainder.** $\frac{p(x)}{x-a}$ is a polynomial only if $p(a)=0$.
:::

:::key Two constants at the top
For $\frac{A}{x-3}+\frac{B}{x+2}$ compare the tops: $A(x+2)+B(x-3)$. Put in $x=3$ and then $x=-2$.
:::

## Worked examples

:::example Two letters
$\dfrac{\frac1a-\frac1b}{\frac{b}{a}-\frac{a}{b}}$. Multiply by $ab$: $\dfrac{b-a}{b^2-a^2}=\dfrac{1}{a+b}$.
:::

:::example Levels
For $x>0$: $1+\dfrac{1}{1+\frac1x}=1+\dfrac{x}{x+1}=\dfrac{2x+1}{x+1}$.
:::

:::example Sum and product
$\frac1a+\frac1b=\frac13$ and $ab=36$. The left side is $\frac{a+b}{ab}$, so $a+b=12$.
:::

## Guided practice

1. Write $\dfrac{5x-2}{x-1}$ as quotient and remainder.
2. Simplify $\dfrac{3}{x^2+x}-\dfrac{3}{x}$ for $x>0$.

:::answer Check your work
1: $5+\frac{3}{x-1}$. 2: $\frac{3-3(x+1)}{x(x+1)}=\frac{-3x}{x(x+1)}=-\frac{3}{x+1}$.
:::

## Independent practice

1. Find $A$ and $B$: $\dfrac{A}{x}+\dfrac{B}{x-4}=\dfrac{5x-8}{x(x-4)}$.
2. For which $k$ is $\dfrac{x^2-7x+k}{x-2}$ a polynomial?

:::answer Check your work
1: at 0: $-4A=-8$, $A=2$; at 4: $4B=12$, $B=3$. 2: $4-14+k=0$, so 10.
:::

## SAT strategy

If you do not see a way, choose a number such as $x=10$. Then $\frac{3x+7}{x+4}=\frac{37}{14}$, and each choice gives a number to compare. This is not a trick. It is a safe method.

:::tip Calculator technique
Type the original as `f(x)` and the choice as `g(x)`. A table of both functions shows at once if they agree for all $x$.
:::

:::warning Common mistakes
- Dividing $3x+7$ by $x+4$ term by term.
- Losing the minus in front of a bracket.
- $\frac1a+\frac1b=\frac{1}{a+b}$ is false.
:::

:::challenge Take it further
Simplify $\dfrac{1}{1\cdot2}+\dfrac1{2\cdot3}+\dfrac1{3\cdot4}+\ldots+\dfrac1{9\cdot10}$.
:::
:::answer Solution
$\frac{1}{n(n+1)}=\frac1n-\frac1{n+1}$. Everything in the middle cancels: $1-\frac1{10}=\frac9{10}$.
:::

## Summary

- Join and split fractions.
- Lowest level first.
- Use good values of $x$ for the constants.

## Practice assignment

(a) $\frac{4x+1}{2x-1}$ as quotient and remainder; (b) $\frac{x}{x^2-1}-\frac{1}{x-1}$; (c) $\dfrac{x-\frac4x}{1+\frac2x}$; (d) $\frac1a+\frac1b=\frac25$ and $a+b=8$: find $ab$; (e) the constants in $\frac{9}{(x-1)(x+2)}=\frac{A}{x-1}+\frac{B}{x+2}$.
--- quiz
Q easy: For $x\ne 0$, which expression is equivalent to $\dfrac{6x^3}{9x}$?
+ $\dfrac{2x^2}{3}$
- $\dfrac{2x^4}{3}$
- $\dfrac{3}{2x^2}$
- $-3x^2$
? eq(6*x**3/(9*x),2*x**2/3)
> $\frac69=\frac23$ and $x^{3-1}=x^2$.
Q medium: For $x>2$, which expression is equivalent to $\dfrac{1}{x-2}-\dfrac{1}{x+2}$?
+ $\dfrac{4}{x^2-4}$
- 0
- $\dfrac{2x}{x^2-4}$
- $-\dfrac{1}{4}$
? eq(1/(x-2)-1/(x+2),4/(x**2-4))
> The top is $(x+2)-(x-2)=4$.
Q medium: For $x>2$, what is the value of $\dfrac{x^2+5x+6}{x^2-4}\div\dfrac{x+3}{x-2}$?
+ 1
- $x+2$
- $\dfrac{x+3}{x-2}$
- $\dfrac{(x+3)^2}{(x-2)^2}$
? eq((x**2+5*x+6)/(x**2-4)*(x-2)/(x+3),1)
> $\frac{(x+2)(x+3)}{(x-2)(x+2)}\cdot\frac{x-2}{x+3}$. Everything cancels.
Q medium: For $x>0$, which expression is equivalent to $\dfrac{x^2+7x+3}{x+2}$?
+ $x+5-\dfrac{7}{x+2}$
- $x+5+\dfrac{7}{x+2}$
- $x+7+\dfrac{3}{x+2}$
- $x+9+\dfrac{21}{x+2}$
? eq((x**2+7*x+3)/(x+2),x+5-7/(x+2))
> The remainder is the value at $x=-2$: $4-14+3=-7$.
Q hard: For $x>y>0$, which expression is equivalent to $\dfrac{\frac xy-\frac yx}{\frac1y-\frac1x}$?
+ $x+y$
- $x-y$
- $\dfrac{x+y}{xy}$
- 1
? eq((x/y-y/x)/(1/y-1/x),x+y)
> Multiply top and bottom by $xy$: $\frac{x^2-y^2}{x-y}=x+y$.
Q hard: For $x>0$, which expression is equivalent to $\dfrac{1}{1+\dfrac{1}{1+\frac1x}}$?
+ $\dfrac{x+1}{2x+1}$
- $\dfrac{2x+1}{x+1}$
- $\dfrac{x}{2x+1}$
- $\dfrac{x}{x+2}$
? eq(1/(1+1/(1+1/x)),(x+1)/(2*x+1))
> $1+\frac1x=\frac{x+1}x$. Then $1+\frac{x}{x+1}=\frac{2x+1}{x+1}$. Turn it over.
Q hard: For $x>1$, which expression is equivalent to $\dfrac{2}{x^2-x}+\dfrac1x$?
+ $\dfrac{x+1}{x(x-1)}$
- $\dfrac{3}{x^2}$
- $\dfrac{x+2}{x(x-1)}$
- $\dfrac{1}{x-1}$
? eq(2/(x**2-x)+1/x,(x+1)/(x*(x-1)))
> $x^2-x=x(x-1)$, so the top is $2+(x-1)=x+1$.
Q hard: For $x>3$, $\dfrac{A}{x-3}+\dfrac{B}{x+2}=\dfrac{7x-1}{(x-3)(x+2)}$, where $A$ and $B$ are constants. What is the value of $AB$?
+ 12
- 7
- $-1$
- 6
? prod(solve([x+y-7,2*x-3*y+1],[x,y]).values())
> $A(x+2)+B(x-3)=7x-1$. At $x=3$: $5A=20$. At $x=-2$: $-5B=-15$. So $A=4$ and $B=3$.
Q hard: If $\dfrac1a+\dfrac1b=\dfrac14$ and $a+b=18$, what is the value of $ab$?
+ 72
- 4.5
- 22
- 14
? 18*4
> $\frac{a+b}{ab}=\frac14$, so $ab=4\cdot18$.
Q hard: For which value of $k$ is $\dfrac{x^2+kx-15}{x-3}$ equal to a polynomial for all $x\ne3$?
+ 2
- $-2$
- 5
- 8
? solve(9+3*x-15,x)[0]
> The top must be 0 at $x=3$: $9+3k-15=0$. Then it is $(x-3)(x+5)$.
Q medium num: What is the remainder when $4x^2-5x+6$ is divided by $x-2$?
+ 12
? (4*x**2-5*x+6).subs(x,2)
> Put in $x=2$: $16-10+6=12$.
Q hard num: For $x>0$, $\dfrac{3x+k}{x+4}=3-\dfrac{5}{x+4}$, where $k$ is a constant. What is the value of $k$?
+ 7
? 3*4-5
> $3-\frac{5}{x+4}=\frac{3x+12-5}{x+4}$.
=== 11.5 Nonlinear functions
minutes: 45
obj: Find f(x) from a rule for f(x + 2) and work with f(f(x))
obj: Use function notation with letters as inputs
obj: Find domains with roots and denominators
## The input is a place

In $f(x+2)=x^2+7x$, the rule does not tell you $f(x)$ directly. But to find $f(5)$ you only need the $x$ with $x+2=5$. Treat the brackets as a place, and ask what stands in it.

**Before you start:** score at least 80% in lesson 7.5.

:::definition Quick review
- Composite: inside first. $f(x)=c$: horizontal line.
- Each given value is one equation for the constants.
- **New: shifted rule.** From $f(x+2)$ to $f(x)$: replace $x$ by $x-2$.
- **New: domain.** Under a square root: at least 0. In a denominator: not 0. Both conditions count.
- **New: properties.** For $f(x)=2^x$: $f(a)\cdot f(b)=f(a+b)$.
:::

:::key Difference of two values
$f(a+1)-f(a)$ with $f(x)=x^2+1$: write both completely, $(a+1)^2+1-(a^2+1)=2a+1$. The squares cancel.
:::

![A parabola with vertex (2, -3) that passes through (0, 1), (1, -2) and (4, 1)](/course-img/digital-sat-math/11-5-function.svg)

## Worked examples

:::example Twice
In the figure $f(0)=1$ and $f(1)=-2$. So $f(f(0))=f(1)=-2$.
:::

:::example Shifted rule
$f(x-1)=x^2+3$. For $f(4)$ you need $x-1=4$, so $x=5$ and $f(4)=28$. In general, $f(x)=(x+1)^2+3$.
:::

:::example Domain
$g(x)=\dfrac{\sqrt{x+2}}{x-1}$. The root needs $x\ge-2$, and the denominator $x\ne1$.
:::

## Guided practice

1. $f(x)=2x+k$ and $f(f(3))=24$. Find $k$.
2. $f(x)=x^2+x$. Find $f(3a)$.

:::answer Check your work
1: $2(6+k)+k=12+3k=24$, so 4. 2: $9a^2+3a$.
:::

## Independent practice

1. $f(x)=ax^2+bx$, $f(2)=2$ and $f(-2)=14$. Find $a$ and $b$.
2. $f(2x)=6x+1$. Find $f(x)$.

:::answer Check your work
1: $4a+2b=2$ and $4a-2b=14$: $a=2$, $b=-3$. 2: $3x+1$.
:::

## SAT strategy

With $f(1)$ and $f(-1)$ given, add and subtract the two equations. The sum contains only the even powers, and the difference only the odd ones.

:::tip Calculator technique
Define `f(x)=x^2-4x+1` and type `f(f(4))`. For a domain, graph the function and see where the curve begins and where it has a gap.
:::

:::warning Common mistakes
- Putting 5 for $x$ in the rule for $f(x+2)$.
- Writing $f(2a)=2f(a)$.
- Giving only one of the two conditions of a domain.
:::

:::challenge Take it further
$f(x)+2f(-x)=x+6$ for every $x$. Find $f(x)$.
:::
:::answer Solution
With $-x$: $f(-x)+2f(x)=-x+6$. Two times the second minus the first: $3f(x)=-3x+6$, so $f(x)=2-x$.
:::

## Summary

- Ask what stands in the place of the input.
- Two values, two equations.
- Domain: root and denominator.

## Practice assignment

(a) $f(x+3)=x^2$: find $f(1)$ and $f(x)$. (b) $f(x)=\frac{1}{x}$: simplify $f(x)-f(x+1)$. (c) Find the domain of $\sqrt{10-2x}$. (d) $f(x)=x^2-k$ and $f(f(2))=-2$: find both possible values of $k$. (e) Find a function with $f(a+b)=f(a)+f(b)$.
--- quiz
Q easy: The graph of $y=f(x)$ is shown.

![A parabola with vertex (2, -3) that passes through (0, 1), (1, -2) and (4, 1)](/course-img/digital-sat-math/11-5-function.svg)

What is the value of $f(0)$?
+ 1
- 0
- 2
- $-3$
? (0-2)**2-3
> The graph meets the $y$-axis at the height 1.
Q medium: The graph of $y=f(x)$ is shown.

![A parabola with vertex (2, -3) that passes through (0, 1), (1, -2) and (4, 1)](/course-img/digital-sat-math/11-5-function.svg)

What is the value of $f(f(4))$?
+ $-2$
- 1
- $-3$
- 4
? (((4-2)**2-3)-2)**2-3
> $f(4)=1$, and $f(1)=-2$.
Q medium: The graph of $y=f(x)$ is shown. It opens upward without end.

![A parabola with vertex (2, -3) that passes through (0, 1), (1, -2) and (4, 1)](/course-img/digital-sat-math/11-5-function.svg)

For which value of $c$ does $f(x)=c$ have no real solution?
+ $-4$
- $-3$
- 0
- 1
? -4<-3
> The lowest point has the height $-3$, so a line at the height $-4$ misses the graph.
Q medium: The function $f$ is defined by $f(x)=x^2-3x$. Which expression is equal to $f(2a)$?
+ $4a^2-6a$
- $2a^2-6a$
- $4a^2-3a$
- $2a^2-3a$
? eq((2*x)**2-3*(2*x),4*x**2-6*x)
> $(2a)^2-3\cdot2a$.
Q hard: For every $x$, $f(x+2)=x^2+7x$. What is the value of $f(5)$?
+ 30
- 60
- 32
- 98
? 9+21
> $x+2=5$ needs $x=3$, and $9+21=30$.
Q hard: The function $f$ is defined by $f(x)=ax^2+bx+4$, where $a$ and $b$ are constants. If $f(1)=9$ and $f(-1)=3$, what is the value of $f(2)$?
+ 18
- 14
- 16
- 22
? 2*4+3*2+4
> $a+b=5$ and $a-b=-1$ give $a=2$ and $b=3$.
Q hard: The function $f$ is defined by $f(x)=3x+k$, where $k$ is a constant. If $f(f(1))=21$, what is the value of $k$?
+ 3
- 18
- 6
- 4.5
? solve(3*(3+x)+x-21,x)[0]
> $f(1)=3+k$ and $f(3+k)=9+4k=21$.
Q hard: The function $f$ is defined by $f(x)=x^2+1$. If $f(a+1)-f(a)=15$, what is the value of $a$?
+ 7
- 8
- 14
- $\sqrt{14}$
? solve((x+1)**2-x**2-15,x)[0]
> The difference is $2a+1=15$.
Q hard: What is the domain of the function $g(x)=\dfrac{\sqrt{x-3}}{x-7}$ over the real numbers?
+ $x\ge3$ and $x\ne7$
- $x>3$
- $x\ne7$
- $x\ge3$
? 3-3==0
> The root needs $x-3\ge0$, and the denominator must not be 0.
Q hard: The function $f$ is defined by $f(x)=2^x$. Which expression is equal to $f(a)\cdot f(b)$ for all $a$ and $b$?
+ $f(a+b)$
- $f(ab)$
- $f(a)+f(b)$
- $2f(a+b)$
? all(2**a*2**b==2**(a+b) for a in range(5) for b in range(5))
> $2^a\cdot2^b=2^{a+b}$.
Q medium num: The function $g$ is defined by $g(x)=\dfrac{x-1}{2x-5}$. What is the value of $g(3)$?
+ 2
? Rational(3-1,6-5)
> $\frac{3-1}{6-5}=2$.
Q hard num: The function $f$ is defined by $f(x)=x^2-cx$, where $c$ is a constant. If $f(c+2)=20$, what is the value of $c$?
+ 8
? solve((x+2)**2-x*(x+2)-20,x)[0]
> $x^2-cx=x(x-c)$, so $f(c+2)=(c+2)\cdot2=20$.
=== 11.6 Isolating quantities
minutes: 40
obj: Rearrange formulas in which the variable is in two denominators
obj: Solve for x² or for a ratio
obj: Predict how a formula changes when its letters change
## What changes, and by how much?

Two kinds of hard questions use formulas. The first asks for a letter that is hidden in a denominator. The second asks what happens to the result if one letter is doubled. For the second you need no numbers.

**Before you start:** score at least 80% in lesson 7.6.

:::definition Quick review
- Cross-multiply: $\frac ab=\frac cd$ means $ad=bc$.
- Collect, factor out, divide.
- Square to remove a root; take a root to remove a square.
- **New: solve for $x^2$.** Treat $x^2$ as one letter. Only the last step is a root, if it is needed.
- **New: change of a letter.** In $\frac{kab}{d^2}$, doubling $a$ gives the factor 2, and halving $d$ gives the factor 4.
:::

:::key One minus a fraction
$S=\frac{a}{1-r}$ gives $1-r=\frac aS$ and $r=1-\frac aS$. Isolate the whole bracket first.
:::

## Worked examples

:::example Two denominators
Solve $\dfrac{a}{x}=\dfrac{b}{x+c}$. $a(x+c)=bx$, so $ac=x(b-a)$ and $x=\dfrac{ac}{b-a}$.
:::

:::example Ratio
$\dfrac{2a+3b}{a-b}=7$. $2a+3b=7a-7b$, so $10b=5a$ and $\frac ab=2$.
:::

:::example Change
The volume of a cone is $\frac13\pi r^2h$. If $r$ is tripled and $h$ is halved, the factor is $9\cdot\frac12=4.5$.
:::

## Guided practice

1. Solve $y=\dfrac{x^2}{x^2+1}$ for $x^2$.
2. Solve $\sqrt{\dfrac{a}{x}}=b$ for $x$.

:::answer Check your work
1: $yx^2+y=x^2$, so $x^2=\frac{y}{1-y}$. 2: $\frac ax=b^2$, so $x=\frac{a}{b^2}$.
:::

## Independent practice

1. Solve $\dfrac1p=\dfrac1q-\dfrac1r$ for $q$.
2. $E=\frac12mv^2$. What happens to $E$ if $m$ is halved and $v$ is doubled?

:::answer Check your work
1: $\frac1q=\frac1p+\frac1r=\frac{p+r}{pr}$, so $q=\frac{pr}{p+r}$. 2: $\frac12\cdot4=2$: it doubles.
:::

## SAT strategy

Two answers can look different and still be equal: $1-\frac aS$ and $\frac{S-a}{S}$. If yours is not among the choices, write it as one fraction before you start again.

:::tip Calculator technique
Give easy numbers to the letters and calculate the result. Then test the choices with the same numbers. Use numbers that are not 0, 1 or equal.
:::

:::warning Common mistakes
- $\sqrt{y^2-9}$ is not $y-3$.
- Forgetting to square the change of a squared letter.
- Dividing only one term by the factor.
:::

:::challenge Take it further
Solve $x=\dfrac{1}{1+\frac{1}{y}}$ for $y$.
:::
:::answer Solution
$x=\frac{y}{y+1}$, so $xy+x=y$ and $y=\frac{x}{1-x}$.
:::

## Summary

- Cross-multiply, collect, factor.
- $x^2$ is one letter until the end.
- Changes: factor for each letter, with its power.

## Practice assignment

(a) Solve $\frac{m}{n-x}=p$ for $x$. (b) Solve $A=\pi(R^2-r^2)$ for $r>0$. (c) $\frac{a+4b}{3a}=2$: find $\frac ab$. (d) The period $T=2\pi\sqrt{\frac Lg}$ should double: how must $L$ change? (e) Solve $\frac1x+\frac1a=b$ for $x$.
--- quiz
Q easy: The formula $V=lwh$ gives the volume of a box. Which equation expresses $h$ in terms of $V$, $l$ and $w$?
+ $h=\dfrac{V}{lw}$
- $h=Vlw$
- $h=V-lw$
- $h=\dfrac{lw}{V}$
? Rational(2*3*7,2*3)==7
> Divide both sides by $lw$.
Q medium: The formula $F=\frac95C+32$ is given. Which equation expresses $C$ in terms of $F$?
+ $C=\frac59(F-32)$
- $C=\frac59F-32$
- $C=\frac95(F-32)$
- $C=\frac59(F+32)$
? eq(Rational(9,5)*(Rational(5,9)*(x-32))+32,x)
> Subtract 32 first, then multiply the whole side by $\frac59$.
Q medium: If $\dfrac{1}{x+2}=\dfrac3y$, which equation expresses $x$ in terms of $y$?
+ $x=\dfrac{y}{3}-2$
- $x=3y-2$
- $x=\dfrac{y-2}{3}$
- $x=\dfrac{3}{y}-2$
? eq(solve(y-3*(x+2),x)[0],y/3-2)
> $y=3(x+2)$, so $x+2=\frac y3$.
Q medium: The formula $E=\frac12mv^2$ is given, where all letters are positive. Which equation expresses $v$ in terms of $E$ and $m$?
+ $v=\sqrt{\dfrac{2E}{m}}$
- $v=\dfrac{2E}{m}$
- $v=\dfrac{\sqrt{2E}}{m}$
- $v=\sqrt{\dfrac{E}{2m}}$
? sqrt(Rational(2*27,6))==3 and Rational(1,2)*6*9==27
> $v^2=\frac{2E}{m}$. Then take the root.
Q hard: If $\dfrac{a}{b-x}=\dfrac cx$ and all letters are positive, which equation expresses $x$ in terms of $a$, $b$ and $c$?
+ $x=\dfrac{bc}{a+c}$
- $x=\dfrac{bc}{a-c}$
- $x=\dfrac{b}{a+c}$
- $x=\dfrac{ab}{a+c}$
? eq(solve(2*x-3*(10-x),x)[0],Rational(10*3,2+3))
> $ax=bc-cx$, so $x(a+c)=bc$.
Q hard: If $y=\sqrt{x^2+9}$ and $x>0$, which equation expresses $x$ in terms of $y$?
+ $x=\sqrt{y^2-9}$
- $x=y-3$
- $x=\sqrt{y-9}$
- $x=y^2-9$
? sqrt(5**2-9)==4 and sqrt(4**2+9)==5
> $y^2=x^2+9$, so $x^2=y^2-9$. The root of a difference cannot be split.
Q hard: If $S=\dfrac{a}{1-r}$, which equation expresses $r$ in terms of $S$ and $a$?
+ $r=1-\dfrac aS$
- $r=\dfrac aS-1$
- $r=1-\dfrac Sa$
- $r=S-a$
? eq(4/(1-(1-4/x)),x)
> $1-r=\frac aS$, so $r=1-\frac aS$.
Q hard: If $y=\dfrac{x^2+1}{x^2-3}$, which equation expresses $x^2$ in terms of $y$?
+ $x^2=\dfrac{3y+1}{y-1}$
- $x^2=\dfrac{3y-1}{y-1}$
- $x^2=\dfrac{y+1}{y-3}$
- $x^2=\dfrac{3y+1}{y+1}$
? eq(solve(y*(x-3)-x-1,x)[0],(3*y+1)/(y-1))
> $yx^2-3y=x^2+1$, so $x^2(y-1)=3y+1$.
Q hard: If $\dfrac{3a-2b}{a+b}=\dfrac23$, what is the value of $\dfrac ab$?
+ $\frac{8}{7}$
- $\frac{7}{8}$
- $\frac{4}{7}$
- $\frac{2}{3}$
? solve(3*(3*x-2)-2*(x+1),x)[0]
> $9a-6b=2a+2b$ gives $7a=8b$.
Q hard: The formula $F=\dfrac{kab}{d^2}$ gives a force, where $k$ is a constant. The value of $a$ is doubled, and $d$ is halved. What happens to $F$?
+ It is multiplied by 8.
- It is multiplied by 4.
- It does not change.
- It is multiplied by 2.
? 2/Rational(1,2)**2==8
> Doubling $a$ gives the factor 2. Halving $d$ divides by $\frac14$, which is the factor 4.
Q medium num: The formula $\dfrac1f=\dfrac1a+\dfrac1b$ is used for lenses. What is the value of $f$ when $a=6$ and $b=12$?
+ 4
? 1/(Rational(1,6)+Rational(1,12))
> $\frac16+\frac1{12}=\frac{3}{12}=\frac14$, so $f=4$.
Q hard num: The equation $x=\dfrac{y+3}{y-2}$ relates $x$ and $y$. For which value of $y$ is $x=2$?
+ 7
? solve(x+3-2*(x-2),x)[0]
> $y+3=2(y-2)=2y-4$, so $y=7$.
=== 11.7 Solving quadratic equations
minutes: 50
obj: Use the discriminant for a range of constants
obj: Use sum and product to find expressions in the solutions
obj: Solve equations that become quadratic after a substitution
## Talk about solutions without finding them

"The solutions differ by 6." "One solution is ten times the other." You can turn such sentences into equations with the sum $-\frac ba$ and the product $\frac ca$, without solving anything.

**Before you start:** score at least 80% in lesson 7.7.

:::definition Quick review
- $D=b^2-4ac$. Two, one, none: positive, zero, negative.
- Sum $-\frac ba$, product $\frac ca$.
- From the solutions $r$ and $s$: $a(x-r)(x-s)=0$.
- **New: squares of the solutions.** $r^2+s^2=(r+s)^2-2rs$.
- **New: middle and distance.** The solutions are $m\pm d$ with $m$ the mean. Their product is $m^2-d^2$.
- **New: root as a letter.** In $x-5\sqrt x+6=0$ use $u=\sqrt x$, then $x=u^2$.
:::

:::key Equal squares
$(2x-3)^2=(x+1)^2$ means $2x-3=x+1$ or $2x-3=-(x+1)$. Do not expand.
:::

## Worked examples

:::example A range for k
For which $k$ has $x^2+kx+25=0$ no real solution? $k^2<100$, so $-10<k<10$.
:::

:::example Middle and distance
The solutions of $x^2-12x+c=0$ differ by 8. The mean is 6, so they are 2 and 10, and $c=20$.
:::

:::example Fractions as solutions
The solutions are $\frac12$ and $-\frac43$. The factors are $(2x-1)$ and $(3x+4)$: $6x^2+5x-4=0$.
:::

## Guided practice

1. The solutions of $x^2-7x+5=0$ are $r$ and $s$. Find $r^2+s^2$.
2. Solve $x-\sqrt x-12=0$.

:::answer Check your work
1: $49-10=39$. 2: $u=4$ or $u=-3$. Only $\sqrt x=4$ is possible, so 16.
:::

## Independent practice

1. One solution of $x^2-bx+27=0$ is three times the other, and $b>0$. Find $b$.
2. Solve $(x-5)^2=(3x+1)^2$.

:::answer Check your work
1: $3r^2=27$, $r=3$: the solutions 3 and 9, so 12. 2: $x-5=3x+1$ gives $-3$; $x-5=-3x-1$ gives 1.
:::

## SAT strategy

Write down what the question wants: a solution, a constant, a number of solutions, or an expression such as $r^2+s^2$. Solve the equation only in the first case.

:::tip Calculator technique
Type the left side with a slider for the constant and watch the zeros. For a substitution, graph the original equation. The calculator does not need the substitution.
:::

:::warning Common mistakes
- Dividing by $x$ and losing the solution 0.
- Taking $r^2+s^2$ as $(r+s)^2$.
- Keeping a negative value for $\sqrt x$.
:::

:::challenge Take it further
For which $k$ do $x^2+kx+6=0$ and $x^2+6x+k=0$ have a common solution, if $k\ne6$?
:::
:::answer Solution
Subtract: $(k-6)x+(6-k)=0$, so $x=1$. Then $1+k+6=0$ and $k=-7$.
:::

## Summary

- Sum and product instead of solving.
- Mean plus and minus the distance.
- Substitute $u$, and check which $u$ are possible.

## Practice assignment

(a) For how many integers $k$ has $2x^2+kx+8=0$ no real solution? (b) $r$ and $s$ solve $2x^2-10x+3=0$: find $\frac1r+\frac1s$. (c) Solve $x^4-2x^2-8=0$. (d) Write a quadratic equation with the solutions $3\pm\sqrt2$. (e) The product of two consecutive odd numbers is 195: find them.
--- quiz
Q easy: What are all solutions to $x^2=7x$?
+ 0 and 7
- 7 only
- 0 and $-7$
- $\sqrt7$ and $-\sqrt7$
? sorted(solve(x**2-7*x,x))==[0,7]
> $x(x-7)=0$. Dividing by $x$ would lose the solution 0.
Q medium: What are the solutions to $3x^2-5x-1=0$?
+ $\dfrac{5\pm\sqrt{37}}{6}$
- $\dfrac{-5\pm\sqrt{37}}{6}$
- $\dfrac{5\pm\sqrt{13}}{6}$
- $\dfrac{5\pm\sqrt{37}}{3}$
? sorted(solve(3*x**2-5*x-1,x))==[(5-sqrt(37))/6,(5+sqrt(37))/6]
> The discriminant is $25+12=37$.
Q medium: Which equation is equivalent to $2x^2-12x+7=0$?
+ $(x-3)^2=\dfrac{11}{2}$
- $(x-3)^2=\dfrac{25}{2}$
- $(x-3)^2=11$
- $(x-6)^2=\dfrac{65}{2}$
? eq(2*((x-3)**2-Rational(11,2)),2*x**2-12*x+7)
> Divide by 2: $x^2-6x=-\frac72$. Add 9: $(x-3)^2=\frac{11}2$.
Q medium: What are all solutions to $(2x-3)^2=(x+1)^2$?
+ 4 and $\frac{2}{3}$
- 4 only
- 4 and $-\frac{2}{3}$
- $\frac{3}{2}$ and $-1$
? sorted(solve((2*x-3)**2-(x+1)**2,x))==[Rational(2,3),4]
> $2x-3=x+1$ gives 4, and $2x-3=-x-1$ gives $\frac23$.
Q hard: For how many integers $k$ does $x^2+kx+9=0$ have **no** real solution?
+ 11
- 5
- 13
- 12
? len([k for k in range(-50,51) if k*k<36])
> $k^2<36$ gives the integers from $-5$ to 5.
Q hard: The two solutions to $x^2-10x+c=0$ differ by 6, where $c$ is a constant. What is the value of $c$?
+ 16
- 24
- 25
- 9
? 2*8
> Their mean is 5, so the solutions are 2 and 8, and $c$ is their product.
Q hard: The solutions to $x^2-6x+4=0$ are $r$ and $s$. What is the value of $r^2+s^2$?
+ 28
- 36
- 44
- 20
? simplify(sum(s**2 for s in solve(x**2-6*x+4,x)))
> $(r+s)^2-2rs=36-8=28$.
Q hard: What are the solutions to $x^2-2ax+a^2-9=0$ in terms of the constant $a$?
+ $a+3$ and $a-3$
- $a+9$ and $a-9$
- $3a$ and $-3a$
- $-a+3$ and $-a-3$
? eq((x-(y+3))*(x-(y-3)),x**2-2*y*x+y**2-9)
> $(x-a)^2=9$, so $x-a=\pm3$.
Q hard: Which equation has the solutions $\frac23$ and $-\frac12$?
+ $6x^2-x-2=0$
- $6x^2+x-2=0$
- $6x^2-x+2=0$
- $3x^2-x-2=0$
? sorted(solve(6*x**2-x-2,x))==[Rational(-1,2),Rational(2,3)]
> $(3x-2)(2x+1)=6x^2-x-2$.
Q hard: What is the sum of all solutions to $x-5\sqrt x+6=0$?
+ 13
- 5
- 36
- 97
? sum(solve(x-5*sqrt(x)+6,x))
> With $u=\sqrt x$: $u=2$ or $u=3$. So $x=4$ or $x=9$.
Q medium num: The equation $5x^2-20x+k=0$ has exactly one real solution, where $k$ is a constant. What is the value of $k$?
+ 20
? solve(400-20*x,x)[0]
> The discriminant must be 0: $400-20k=0$.
Q hard num: One solution to $x^2-bx+40=0$ is 10 times the other, and $b$ is a positive constant. What is the value of $b$?
+ 22
? 2+20
> $r\cdot10r=40$ gives $r=2$. The solutions are 2 and 20, and $b$ is their sum.
