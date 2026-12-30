=== 7.1 Factoring quadratic and polynomial expressions
minutes: 45
obj: Factor trinomials with a leading coefficient, by grouping if necessary
obj: Factor expressions that are quadratic in x² or in a bracket
obj: Use a known factor to find an unknown constant
## Spot the pattern

At this level the SAT dresses up the patterns you know. $x^4-5x^2-36$ is a trinomial, and $(x+2)^2-25$ is a difference of squares. If you see the shape, the rest is quick.

**Before you start:** score at least 80% in lesson 3.1.

:::definition Quick review
- Common factor first, then difference of squares or trinomial, then look again.
- $a^2-b^2=(a-b)(a+b)$ and $a^2\pm2ab+b^2=(a\pm b)^2$.
- For $ax^2+bx+c$: find two numbers with the product $ac$ and the sum $b$, split the middle term and group.
- **New:** treat $x^2$ or a whole bracket as one letter, $u$.
:::

:::key A factor gives a zero
If $x-r$ is a factor, the expression is 0 at $x=r$. Put $r$ in, and you have an equation for an unknown constant.
:::

## Worked examples

:::example Quadratic in $x^2$
Factor $x^4-10x^2+9$ completely.

1. With $u=x^2$: $u^2-10u+9=(u-1)(u-9)$.
2. Back: $(x^2-1)(x^2-9)$.
3. Again: $(x-1)(x+1)(x-3)(x+3)$.
:::

:::example Split the middle
Factor $6x^2-x-12$.

$ac=-72$. Two numbers with the sum $-1$: $-9$ and $8$. Then $6x^2-9x+8x-12=3x(2x-3)+4(2x-3)=(2x-3)(3x+4)$.
:::

:::example Unknown constant
$x-2$ is a factor of $3x^2+kx-10$. At $x=2$: $12+2k-10=0$, so $k=-1$.
:::

## Guided practice

1. Factor $(x-1)^2-16$.
2. Factor $4x^2-4x-15$.

:::answer Check your work
1: $(x-1-4)(x-1+4)=(x-5)(x+3)$. 2: $ac=-60$, numbers $-10$ and $6$: $(2x-5)(2x+3)$.
:::

## Independent practice

1. Factor $2x^3+x^2-18x-9$ by grouping.
2. $x^2-y^2=45$ and $x-y=5$. Find $x+y$.

:::answer Check your work
1: $x^2(2x+1)-9(2x+1)=(2x+1)(x-3)(x+3)$. 2: $(x-y)(x+y)=45$, so $x+y=9$.
:::

## SAT strategy

If the question gives you $x+y$ and $x-y$, or $x^2-y^2$, think of the difference of squares before you solve for $x$ and $y$. The SAT uses this pattern again and again.

:::tip Calculator technique
Graph the expression and read the $x$-intercepts. An intercept at $\frac32$ belongs to the factor $(2x-3)$, and one at $-\frac43$ to $(3x+4)$. Then check the leading coefficient.
:::

:::warning Common mistakes
- Stopping at $(x^2-1)(x^2-9)$ when the question asks for the complete factorization.
- Turning the zero $\frac32$ into the factor $(x-3)$ or $(3x-2)$.
- Trying to factor a sum of squares such as $x^2+4$.
:::

:::challenge Take it further
Factor $x^4+4x^2+16$. Tip: add and subtract $4x^2$.
:::
:::answer Solution
$x^4+8x^2+16-4x^2=(x^2+4)^2-(2x)^2=(x^2-2x+4)(x^2+2x+4)$.
:::

## Summary

- Look for the pattern in $x^2$ or in a bracket.
- Product $ac$, sum $b$, then group.
- A factor $x-r$ means: put in $r$ and get 0.

## Practice assignment

Factor completely: (a) $x^4-81$; (b) $10x^2+11x-6$; (c) $(2x+1)^2-49$; (d) $x^3-2x^2-9x+18$. (e) Find $k$ if $x+4$ is a factor of $2x^2+kx-12$. Check each one with a graph.
--- quiz
Q easy: Which expression is equivalent to $6x^2y+15xy^2$?
+ $3xy(2x+5y)$
- $3xy(2x+15y)$
- $21x^3y^3$
- $3x^2y(2+5y)$
? eq(3*x*y*(2*x+5*y),6*x**2*y+15*x*y**2)
> The greatest common factor is $3xy$: $3xy\cdot 2x+3xy\cdot 5y$.
Q easy: Which of these is a factor of $x^2+x-42$?
+ $x+7$
- $x-7$
- $x+6$
- $x-21$
? eq((x+7)*(x-6),x**2+x-42)
> $7\cdot(-6)=-42$ and $7-6=1$, so the factors are $(x+7)(x-6)$.
Q medium: Which expression is equivalent to $3x^2+11x-4$?
+ $(3x-1)(x+4)$
- $(3x+1)(x-4)$
- $(3x-4)(x+1)$
- $(3x-2)(x+2)$
? eq((3*x-1)*(x+4),3*x**2+11*x-4)
> $3x^2+12x-x-4=3x(x+4)-1(x+4)$.
Q medium: Which expression is the complete factorization of $x^4-5x^2-36$ over the real numbers?
+ $(x-3)(x+3)(x^2+4)$
- $(x^2-9)(x^2+4)$
- $(x-3)(x+3)(x-2)(x+2)$
- $(x-6)(x+6)(x^2+1)$
? eq((x-3)*(x+3)*(x**2+4),x**4-5*x**2-36)
> With $u=x^2$: $(u-9)(u+4)$. Then $x^2-9$ factors again, and $x^2+4$ does not.
Q medium: Which expression is equivalent to $5x^3-5x^2-60x$?
+ $5x(x-4)(x+3)$
- $5x(x+4)(x-3)$
- $5(x-4)(x+3)$
- $5x(x-12)(x+1)$
? eq(5*x*(x-4)*(x+3),5*x**3-5*x**2-60*x)
> Take out $5x$: $5x(x^2-x-12)$. Then factor the trinomial.
Q medium: The expression $4x^2+kx+25$ is the square of a binomial, where $k$ is a positive constant. What is the value of $k$?
+ 20
- 10
- 7
- 100
? 2*2*5
> $(2x+5)^2=4x^2+20x+25$.
Q medium: If $x^2-y^2=40$ and $x+y=10$, what is the value of $x-y$?
+ 4
- 30
- 7
- 50
? Rational(40,10)
> $(x-y)(x+y)=40$, so $x-y=\frac{40}{10}=4$.
Q hard: The expression $2x^2+bx-9$ has the factor $2x+3$, where $b$ is a constant. What is the value of $b$?
+ $-3$
- 3
- $-9$
- 6
? expand((2*x+3)*(x-3)).coeff(x,1)
> The other factor must be $x-3$, because $3\cdot(-3)=-9$. Then $b=-6+3=-3$.
Q hard: Which expression is equivalent to $(x+2)^2-25$?
+ $(x+7)(x-3)$
- $(x-7)(x+3)$
- $(x+27)(x-23)$
- $(x+2)(x-23)$
? eq((x+7)*(x-3),(x+2)**2-25)
> A difference of squares: $(x+2-5)(x+2+5)=(x-3)(x+7)$.
Q hard: Which of these is **not** a factor of $x^3+3x^2-4x-12$?
+ $x-3$
- $x+3$
- $x-2$
- $x+2$
? (x**3+3*x**2-4*x-12).subs(x,3)!=0 and eq((x+3)*(x-2)*(x+2),x**3+3*x**2-4*x-12)
> Group: $x^2(x+3)-4(x+3)=(x+3)(x-2)(x+2)$.
Q medium num: The expression $6x^2+7x-20$ can be written as $(2x+a)(3x-b)$, where $a$ and $b$ are positive integers. What is the value of $a+b$?
+ 9
? [a+b for a in range(1,21) for b in range(1,21) if a*b==20 and 3*a-2*b==7][0]
> $ab=20$ and $3a-2b=7$ give $a=5$ and $b=4$: $(2x+5)(3x-4)$.
Q hard num: If $x^2+2xy+y^2=81$, $x+y>0$ and $x^2-y^2=27$, what is the value of $x$?
+ 6
? solve([x+y-9,x-y-3],[x,y])[x]
> $(x+y)^2=81$ gives $x+y=9$. Then $x-y=\frac{27}{9}=3$. Adding: $2x=12$.
=== 7.2 Radicals and rational exponents
minutes: 45
obj: Simplify products and quotients of roots with rational exponents
obj: Solve equations with equal bases
obj: Rationalize a denominator
## One language for roots and powers

When an expression mixes $\sqrt{\ }$, $\sqrt[3]{\ }$ and powers, translate everything into exponents. Then only adding and subtracting fractions is left.

**Before you start:** score at least 80% in lesson 3.2.

:::definition Quick review
- $x^{\frac mn}=\sqrt[n]{x^m}$, $x^{-a}=\frac1{x^a}$.
- Multiply: add exponents. Divide: subtract. Power of a power: multiply.
- $\sqrt{ab}=\sqrt a\cdot\sqrt b$ for $a,b\ge0$, but $\sqrt{a+b}\ne\sqrt a+\sqrt b$.
- **New: rationalize.** $\dfrac{6}{\sqrt3}=\dfrac{6\sqrt3}{3}=2\sqrt3$.
:::

:::key Equal bases
If $b^m=b^n$ with $b>0$ and $b\ne1$, then $m=n$. So write both sides with the same base: $8=2^3$, $27=3^3$, $25=5^2$.
:::

## Worked examples

:::example Mixed roots
For $x>0$: $\dfrac{\sqrt[3]{x^4}\cdot\sqrt x}{x}=x^{\frac43+\frac12-1}=x^{\frac{8+3-6}{6}}=x^{\frac56}$.
:::

:::example Equal bases
$25^{x}=125^{x-2}$. Write $5^{2x}=5^{3x-6}$, so $2x=3x-6$ and $x=6$.
:::

:::example Power of a product
For $a,b>0$: $(27a^6b^3)^{\frac23}=27^{\frac23}\cdot a^4\cdot b^2=9a^4b^2$. The number gets the exponent, too.
:::

## Guided practice

1. Write $\dfrac{x^2}{\sqrt x}$ as a power of $x$.
2. Solve $4^{x}=2^{x+5}$.

:::answer Check your work
1: $x^{2-\frac12}=x^{\frac32}$. 2: $2x=x+5$, so $x=5$.
:::

## Independent practice

1. Simplify $\sqrt{32}+\sqrt{50}-\sqrt{8}$.
2. Rationalize $\dfrac{4}{3-\sqrt5}$.

:::answer Check your work
1: $4\sqrt2+5\sqrt2-2\sqrt2=7\sqrt2$. 2: multiply top and bottom by $3+\sqrt5$: $\frac{4(3+\sqrt5)}{9-5}=3+\sqrt5$.
:::

## SAT strategy

The choices tell you which language to use. If they show powers such as $x^{\frac56}$, change all roots at once. If they show roots, work with powers anyway and change back at the end.

:::tip Calculator technique
Test with $x=2$: calculate the original and each choice as decimals. Roots of higher order are typed as powers in brackets: `2^(4/3)`.
:::

:::warning Common mistakes
- Forgetting the number: $(16x^8)^{\frac12}=4x^4$, not $16x^4$.
- Dividing exponents when you should subtract them.
- Reading $x^{-\frac12}$ as a negative number. It is $\frac{1}{\sqrt x}$.
:::

:::challenge Take it further
If $x^{\frac12}+x^{-\frac12}=3$, what is $x+\dfrac1x$?
:::
:::answer Solution
Square both sides: $x+2+\frac1x=9$, so $x+\frac1x=7$.
:::

## Summary

- Everything into exponents.
- Same base: compare the exponents.
- Rationalize by multiplying top and bottom.

## Practice assignment

(a) Simplify $\sqrt[4]{x^3}\cdot\sqrt x$ for $x>0$. (b) Solve $9^{x-1}=27^{x-2}$. (c) Simplify $(8x^9)^{\frac13}$. (d) Rationalize $\frac{10}{\sqrt5}$ and $\frac{2}{\sqrt7+\sqrt5}$. (e) Explain with numbers why $\sqrt{a^2+b^2}$ is not $a+b$.
--- quiz
Q easy: For $x>0$, which expression is equivalent to $x^{\frac25}$?
+ $\sqrt[5]{x^2}$
- $\sqrt{x^5}$
- $\frac{2}{5}x$
- $\frac{x^2}{x^5}$
? Rational(32)**Rational(2,5)==4
> The top of the exponent is the power, and the bottom is the root.
Q easy: Which expression is equivalent to $(16x^8)^{\frac12}$?
+ $4x^4$
- $8x^4$
- $4x^{16}$
- $16x^4$
? eq(sqrt(16*x**8),4*x**4)
> $\sqrt{16}=4$ and $(x^8)^{\frac12}=x^4$.
Q medium: What is the value of $\sqrt{18}\cdot\sqrt{8}$?
+ 12
- $\sqrt{26}$
- 72
- $5\sqrt{2}$
? sqrt(18)*sqrt(8)
> $\sqrt{18\cdot 8}=\sqrt{144}=12$.
Q medium: For $a>0$ and $b>0$, which expression is equivalent to $(8a^6b^3)^{\frac23}$?
+ $4a^4b^2$
- $8a^4b^2$
- $4a^9b^{\frac92}$
- $\frac{16}{3}a^4b^2$
? Rational(8)**Rational(2,3)==4 and 6*Rational(2,3)==4 and 3*Rational(2,3)==2
> $8^{\frac23}=4$, $(a^6)^{\frac23}=a^4$ and $(b^3)^{\frac23}=b^2$.
Q medium: For $x>0$, which expression is equivalent to $x^{-\frac12}\cdot x^3$?
+ $\sqrt{x^5}$
- $\frac{1}{\sqrt{x^3}}$
- $\sqrt{x^7}$
- $\sqrt[5]{x^2}$
? 3-Rational(1,2)==Rational(5,2)
> $-\frac12+3=\frac52$, and $x^{\frac52}=\sqrt{x^5}$.
Q medium: Which expression is equivalent to $\sqrt{45}+\sqrt{20}-\sqrt{5}$?
+ $4\sqrt{5}$
- $\sqrt{60}$
- $5\sqrt{5}$
- $6\sqrt{5}$
? eq(sqrt(45)+sqrt(20)-sqrt(5),4*sqrt(5))
> $3\sqrt5+2\sqrt5-\sqrt5=4\sqrt5$.
Q medium: Which expression is equivalent to $\dfrac{6}{\sqrt{3}}$?
+ $2\sqrt{3}$
- $3\sqrt{2}$
- $\sqrt{2}$
- $6\sqrt{3}$
? eq(6/sqrt(3),2*sqrt(3))
> Multiply top and bottom by $\sqrt3$: $\frac{6\sqrt3}{3}=2\sqrt3$.
Q hard: If $8^{x-1}=4^{x+2}$, what is the value of $x$?
+ 7
- 3
- 5
- $\frac{7}{5}$
? solve(3*(x-1)-2*(x+2),x)[0]
> $2^{3x-3}=2^{2x+4}$, so $3x-3=2x+4$ and $x=7$.
Q hard: For $x>0$, which expression is equivalent to $\dfrac{\sqrt[3]{x^2}\cdot\sqrt{x}}{\sqrt[6]{x}}$?
+ $x$
- $x^{\frac76}$
- $x^2$
- $x^{\frac13}$
? Rational(2,3)+Rational(1,2)-Rational(1,6)==1
> $\frac23+\frac12-\frac16=\frac{4+3-1}{6}=1$.
Q hard: Which expression is equivalent to $\dfrac{1}{\sqrt{5}-2}$?
+ $\sqrt{5}+2$
- $\sqrt{5}-2$
- $\frac{\sqrt{5}+2}{9}$
- $\frac{1}{\sqrt{3}}$
? eq(1/(sqrt(5)-2),sqrt(5)+2)
> Multiply top and bottom by $\sqrt5+2$. The bottom becomes $5-4=1$.
Q medium num: What is the value of $81^{\frac34}$?
+ 27
? Rational(81)**Rational(3,4)
> $\sqrt[4]{81}=3$ and $3^3=27$.
Q hard num: For $x>1$, $\dfrac{x^k}{\sqrt[4]{x}}=\sqrt{x^3}$, where $k$ is a constant. What is the value of $k$?
+ 7/4
? Rational(3,2)+Rational(1,4)
> $k-\frac14=\frac32$, so $k=\frac64+\frac14=\frac74$.
=== 7.3 Operations with polynomials
minutes: 40
obj: Find one coefficient of a product without expanding everything
obj: Use identities to find unknown constants
obj: Write areas and sums as polynomials
## Only what you need

Expanding is easy, but slow. Medium questions often want a single coefficient or a single constant. Find the products that make it and ignore the rest.

**Before you start:** score at least 80% in lesson 3.3.

:::definition Quick review
- $(a\pm b)^2=a^2\pm2ab+b^2$ and $(a-b)(a+b)=a^2-b^2$.
- A minus in front of a bracket changes every sign in it.
- **Identity:** two polynomials that are equal for **every** $x$ have the same coefficients.
- **New:** $a^2+b^2=(a+b)^2-2ab=(a-b)^2+2ab$.
:::

:::key One coefficient
For the $x^2$ term of $(x^2+3x-2)(2x+5)$, pair the terms whose powers add to 2: $x^2\cdot5$ and $3x\cdot2x$. That gives $5+6=11$.
:::

## Worked examples

:::example Compare coefficients
$(x+a)(x+3)=x^2+10x+b$ for every $x$.

The $x$ terms: $a+3=10$, so $a=7$. The constants: $b=3a=21$.
:::

:::example A clever number
$a(x-2)+b(x+1)=5x-4$ for every $x$. Put in $x=2$: $3b=6$, so $b=2$. Put in $x=-1$: $-3a=-9$, so $a=3$.
:::

:::example An area
A square of side $x$ is cut from a rectangle of $(x+6)$ by $(x+4)$. What is left?

$(x+6)(x+4)-x^2=x^2+10x+24-x^2=10x+24$.
:::

## Guided practice

1. What is the coefficient of $x$ in $(3x-1)(x^2-2x+4)$?
2. $a+b=8$ and $ab=11$. Find $a^2+b^2$.

:::answer Check your work
1: $3x\cdot4=12x$ and $-1\cdot(-2x)=2x$: 14. 2: $64-22=42$.
:::

## Independent practice

1. Simplify $(x+5)^2-(x-5)^2$.
2. For which $k$ does $(x+k)(x^2-3x+1)$ have no $x^2$ term?

:::answer Check your work
1: $20x$. 2: the $x^2$ terms are $-3x^2+kx^2$, so $k=3$.
:::

## SAT strategy

For identities, put in easy values of $x$. $x=0$ gives the constant at once, and $x=1$ gives the sum of all coefficients. Two values are usually enough for two unknown constants.

:::tip Calculator technique
Type both sides as functions with sliders for the constants. When the graphs lie on top of each other, you have the right values. Then check them by comparing one coefficient by hand.
:::

:::warning Common mistakes
- $(3x-4)^2=9x^2-16$ forgets the middle term.
- Missing one of the pairs for a coefficient.
- $(x-2)^2$ after a minus sign: write the bracket first, then change all signs.
:::

:::challenge Take it further
Find the coefficient of $x^3$ in $(x^2+2x+3)^2$.
:::
:::answer Solution
Pairs with powers that add to 3: $x^2\cdot 2x$ and $2x\cdot x^2$. That gives $2+2=4$.
:::

## Summary

- One coefficient: pair the right powers.
- Identities: compare coefficients or put in clever values.
- $a^2+b^2$ comes from $(a+b)^2$ or $(a-b)^2$.

## Practice assignment

(a) Find the $x$ coefficient of $(2x+3)(x^2+x-7)$. (b) Simplify $(3x+1)^2-(2x-1)^2$. (c) Find $a$ and $b$ with $(ax+1)(x-b)=2x^2-5x-3$ for every $x$. (d) $x-y=3$ and $x^2+y^2=29$: find $xy$. (e) Show with a drawing that $(a+b)^2=a^2+2ab+b^2$.
--- quiz
Q easy: Which expression is equivalent to $(5x^2-2x)-(3x^2+6x-1)$?
+ $2x^2-8x+1$
- $2x^2+4x-1$
- $2x^2-8x-1$
- $2x^2+4x+1$
? eq(5*x**2-2*x-(3*x**2+6*x-1),2*x**2-8*x+1)
> Change all three signs: $5x^2-2x-3x^2-6x+1$.
Q easy: Which expression is equivalent to $(4x-5)^2$?
+ $16x^2-40x+25$
- $16x^2-25$
- $16x^2-20x+25$
- $16x^2+25$
? eq((4*x-5)**2,16*x**2-40*x+25)
> The middle term is $-2\cdot4x\cdot5=-40x$.
Q medium: What is the coefficient of $x^2$ in the expansion of $(x^2+3x-2)(2x+5)$?
+ 11
- 5
- 6
- 1
? expand((x**2+3*x-2)*(2*x+5)).coeff(x,2)
> $x^2\cdot5$ and $3x\cdot2x$ give $5+6=11$.
Q medium: Which expression is equivalent to $3(x^2-4)-2x(x-5)$?
+ $x^2+10x-12$
- $x^2-10x-12$
- $x^2+10x-4$
- $x^2-5x-12$
? eq(3*(x**2-4)-2*x*(x-5),x**2+10*x-12)
> $3x^2-12-2x^2+10x=x^2+10x-12$.
Q medium: The equation $(x+a)(x+4)=x^2+11x+b$ is true for every $x$, where $a$ and $b$ are constants. What is the value of $b$?
+ 28
- 7
- 44
- 15
? 4*(11-4)
> $a+4=11$ gives $a=7$, and $b=4a=28$.
Q medium: Which expression is equivalent to $(x+3)(x-3)-(x-2)^2$?
+ $4x-13$
- $-4x-5$
- $4x-5$
- $-13$
? eq((x+3)*(x-3)-(x-2)**2,4*x-13)
> $x^2-9-(x^2-4x+4)=4x-13$.
Q medium: A rectangle has the side lengths $2x+3$ and $x+5$. A square with side length $x$ is cut out of it. Which expression gives the remaining area?
+ $x^2+13x+15$
- $2x^2+13x+15$
- $x^2+8x+15$
- $3x^2+13x+15$
? eq((2*x+3)*(x+5)-x**2,x**2+13*x+15)
> The rectangle has the area $2x^2+13x+15$. Subtract $x^2$.
Q hard: The equation $(ax+b)^2=9x^2-24x+c$ is true for every $x$, where $a$, $b$ and $c$ are constants and $a>0$. What is the value of $c$?
+ 16
- $-4$
- 64
- 4
? expand((3*x-4)**2).subs(x,0)
> $a=3$. The $x$ term is $2ab=6b=-24$, so $b=-4$ and $c=b^2=16$.
Q hard: If $a-b=5$ and $ab=6$, what is the value of $a^2+b^2$?
+ 37
- 13
- 25
- 31
? 25+2*6
> $(a-b)^2=a^2-2ab+b^2=25$, so $a^2+b^2=25+12=37$.
Q hard: In the expansion of $(x^2+kx+1)(x-2)$, the coefficient of $x$ is 0, where $k$ is a constant. What is the value of $k$?
+ $\frac{1}{2}$
- 2
- $-\frac{1}{2}$
- $-2$
? solve(1-2*x,x)[0]
> The $x$ terms are $kx\cdot(-2)+1\cdot x=(1-2k)x$. So $1-2k=0$.
Q medium num: The expression $(2x+7)(x-1)$ is equal to $2x^2+bx-7$ for every $x$. What is the value of $b$?
+ 5
? expand((2*x+7)*(x-1)).coeff(x,1)
> The $x$ terms are $2x\cdot(-1)+7\cdot x=5x$, so $b=5$.
Q hard num: The equation $a(x+1)+b(x-1)=7x+1$ is true for every $x$, where $a$ and $b$ are constants. What is the value of $ab$?
+ 12
? prod(solve([x+y-7,x-y-1],[x,y]).values())
> $a+b=7$ and $a-b=1$ give $a=4$ and $b=3$.
=== 7.4 Operations with rational expressions
minutes: 45
obj: Combine fractions with different polynomial denominators
obj: Simplify a fraction inside a fraction
obj: Write a rational expression as quotient plus remainder
## Fractions, one step further

Two things are new: fractions inside fractions, and dividing a longer polynomial by a shorter one. Both rest on what you already do: factor, find the common denominator and cancel factors.

**Before you start:** score at least 80% in lesson 3.4.

:::definition Quick review
- Factor first. Only **factors** cancel.
- Add or subtract: common denominator, brackets around the tops.
- Divide: multiply by the reciprocal.
- **New: remainder form.** $\dfrac{p(x)}{x-a}=q(x)+\dfrac{r}{x-a}$, and the remainder is $r=p(a)$.
:::

:::key Fraction inside a fraction
Multiply top and bottom by the common denominator of all the **small** fractions. They disappear in one step.
:::

## Worked examples

:::example Complex fraction
$\dfrac{\frac1x+\frac12}{\frac1x-\frac12}$ for $x>2$. Multiply top and bottom by $2x$:

$\dfrac{2+x}{2-x}$
:::

:::example Factor the denominators first
$\dfrac{1}{x-3}-\dfrac{4}{x^2-2x-3}$

1. $x^2-2x-3=(x-3)(x+1)$
2. $\dfrac{(x+1)-4}{(x-3)(x+1)}=\dfrac{x-3}{(x-3)(x+1)}=\dfrac{1}{x+1}$
:::

:::example Remainder form
$\dfrac{2x^2+x-5}{x-1}$: the remainder is $2+1-5=-2$. And $2x^2+x-5=(x-1)(2x+3)-2$, so the result is $2x+3-\dfrac{2}{x-1}$.
:::

## Guided practice

1. Simplify $\dfrac{x^2-5x+6}{x^2-4}$.
2. What is the remainder when $x^2+3x+1$ is divided by $x-2$?

:::answer Check your work
1: $\frac{(x-2)(x-3)}{(x-2)(x+2)}=\frac{x-3}{x+2}$. 2: $4+6+1=11$.
:::

## Independent practice

1. $\dfrac{3}{x+2}+\dfrac{2}{x-2}$
2. Simplify $\dfrac{1+\frac3x}{1-\frac9{x^2}}$.

:::answer Check your work
1: $\frac{3(x-2)+2(x+2)}{x^2-4}=\frac{5x-2}{x^2-4}$. 2: multiply by $x^2$: $\frac{x^2+3x}{x^2-9}=\frac{x(x+3)}{(x-3)(x+3)}=\frac{x}{x-3}$.
:::

## SAT strategy

These questions are made for testing numbers. Choose an $x$ that makes no denominator 0, such as $x=5$, and compare decimals. If you are not sure of your algebra, this check takes 20 seconds.

:::tip Calculator technique
Save the original as `f(x)=...` and a choice as `g(x)=...`. Type `f(5)-g(5)`. If the result is 0, test one more value to be safe.
:::

:::warning Common mistakes
- Cancelling the $x$ in $\frac{x-3}{x+2}$.
- Forgetting the bracket after a minus: $-(x-2)=-x+2$.
- Multiplying only the top of a complex fraction.
:::

:::challenge Take it further
Find $A$ and $B$ so that $\dfrac{A}{x-2}+\dfrac{B}{x+3}=\dfrac{7x+1}{(x-2)(x+3)}$.
:::
:::answer Solution
$A(x+3)+B(x-2)=7x+1$. $x=2$: $5A=15$, $A=3$. $x=-3$: $-5B=-20$, $B=4$.
:::

## Summary

- Factor the denominators before you add.
- Clear small fractions with one multiplication.
- Remainder for $x-a$: put in $a$.

## Practice assignment

(a) $\frac{x^2+2x-8}{x^2-16}$; (b) $\frac{5}{x}-\frac{3}{x-1}$; (c) $\frac{\frac1a-\frac1b}{a-b}$; (d) write $\frac{x^2+4x+9}{x+1}$ in remainder form. (e) Test (a) and (b) with $x=2$.
--- quiz
Q easy: For $x\ne 0$, which expression is equivalent to $\dfrac{x^2+6x}{x}$?
+ $x+6$
- $6x$
- $x^2+6$
- $7x$
? eq((x**2+6*x)/x,x+6)
> $x(x+6)$ divided by $x$.
Q easy: For $x\ne 0$, which expression is equivalent to $\dfrac{5}{2x}-\dfrac{1}{2x}$?
+ $\dfrac{2}{x}$
- $\dfrac{4}{x}$
- $2x$
- $\dfrac{1}{2x}$
? eq(5/(2*x)-1/(2*x),2/x)
> $\frac{4}{2x}=\frac2x$.
Q medium: For $x>0$, which expression is equivalent to $\dfrac{2x^2-8}{x^2+2x}$?
+ $\dfrac{2(x-2)}{x}$
- $\dfrac{2(x+2)}{x}$
- $\dfrac{x-4}{x}$
- $2-\dfrac{4}{x+2}$
? eq((2*x**2-8)/(x**2+2*x),2*(x-2)/x) and not eq(2*(x-2)/x,2-4/(x+2))
> $\frac{2(x-2)(x+2)}{x(x+2)}=\frac{2(x-2)}{x}$.
Q medium: For $x>3$, which expression is equivalent to $\dfrac{4}{x+1}+\dfrac{2}{x-3}$?
+ $\dfrac{6x-10}{(x+1)(x-3)}$
- $\dfrac{6}{2x-2}$
- $\dfrac{6x-14}{(x+1)(x-3)}$
- $\dfrac{6x-2}{(x+1)(x-3)}$
? eq(4/(x+1)+2/(x-3),(6*x-10)/((x+1)*(x-3)))
> The top is $4(x-3)+2(x+1)=6x-10$.
Q medium: For $x>3$, which expression is equivalent to $\dfrac{x^2-x-6}{x^2-9}$?
+ $\dfrac{x+2}{x+3}$
- $\dfrac{x-2}{x-3}$
- $\dfrac{x+2}{x-3}$
- $\dfrac{x+6}{9}$
? eq((x**2-x-6)/(x**2-9),(x+2)/(x+3))
> $\frac{(x-3)(x+2)}{(x-3)(x+3)}=\frac{x+2}{x+3}$.
Q medium: If $x+y=12$ and $xy=20$, what is the value of $\dfrac1x+\dfrac1y$?
+ $\frac{3}{5}$
- $\frac{5}{3}$
- $\frac{1}{12}$
- $\frac{1}{6}$
? Rational(12,20)
> $\frac1x+\frac1y=\frac{x+y}{xy}=\frac{12}{20}=\frac35$.
Q medium: For $x>0$, which expression is equivalent to $\dfrac{x}{4}\div\dfrac{x^2}{12}$?
+ $\dfrac{3}{x}$
- $\dfrac{x^3}{48}$
- $3x$
- $\dfrac{x}{3}$
? eq(x/4/(x**2/12),3/x)
> $\frac x4\cdot\frac{12}{x^2}=\frac{12x}{4x^2}=\frac3x$.
Q hard: For $x>1$, which expression is equivalent to $\dfrac{1-\frac1x}{1-\frac{1}{x^2}}$?
+ $\dfrac{x}{x+1}$
- $\dfrac{x}{x-1}$
- $x$
- $\dfrac{x+1}{x}$
? eq((1-1/x)/(1-1/x**2),x/(x+1))
> Multiply top and bottom by $x^2$: $\frac{x^2-x}{x^2-1}=\frac{x(x-1)}{(x-1)(x+1)}$.
Q hard: For $x>2$, $\dfrac{3x^2-2x+4}{x-2}=3x+4+\dfrac{k}{x-2}$, where $k$ is a constant. What is the value of $k$?
+ 12
- 4
- $-4$
- 8
? (3*x**2-2*x+4).subs(x,2)
> $k$ is the remainder, the value of the top at $x=2$: $12-4+4=12$.
Q hard: For $x>1$, which expression is equivalent to $\dfrac{2}{x-1}-\dfrac{3}{x^2-1}$?
+ $\dfrac{2x-1}{x^2-1}$
- $\dfrac{-1}{x^2-1}$
- $\dfrac{2x-3}{x^2-1}$
- $\dfrac{2x+5}{x^2-1}$
? eq(2/(x-1)-3/(x**2-1),(2*x-1)/(x**2-1))
> The common denominator is $(x-1)(x+1)$. The top is $2(x+1)-3=2x-1$.
Q medium num: For which value of $x$ is $\dfrac{x^2-16}{x-4}=11$?
+ 7
? solve(x+4-11,x)[0]
> For $x\ne4$ the left side is $x+4$. So $x+4=11$.
Q hard num: For $x>1$, $\dfrac{A}{x-1}+\dfrac{B}{x+1}=\dfrac{5x+1}{x^2-1}$, where $A$ and $B$ are constants. What is the value of $A$?
+ 3
? solve([x+y-5,x-y-1],[x,y])[x]
> $A(x+1)+B(x-1)=5x+1$. With $x=1$: $2A=6$, so $A=3$.
=== 7.5 Nonlinear functions
minutes: 45
obj: Work with composite functions and with expressions as inputs
obj: Find unknown constants from given function values
obj: Solve f(x) = c from a graph or a table
## Functions inside functions

$f(g(2))$ looks difficult, but it is only two small steps. Work from the inside to the outside, and write down the value in between.

**Before you start:** score at least 80% in lesson 3.5.

:::definition Quick review
- Number in the brackets: input. $f(x)$: output.
- $f(x)=c$ on a graph: draw a horizontal line at height $c$ and read the $x$-values.
- $f(x+3)$: replace **every** $x$ by $(x+3)$.
- **New: composite.** $g(f(x))$: first $f$, then $g$.
:::

:::key One value, one equation
$f(2)=16$ means: put 2 for $x$ and set the result equal to 16. Two values give two equations for two unknown constants.
:::

![The graph of a function: a parabola that opens down with vertex (3, 4) and zeros 1 and 5](/course-img/digital-sat-math/7-5-function.svg)

## Worked examples

:::example Read both ways
In the graph, $f(3)=4$. The equation $f(x)=3$ has two solutions: the line at height 3 meets the graph at $x=2$ and $x=4$.
:::

:::example Two unknown constants
$f(x)=ax^2+b$, $f(1)=5$ and $f(3)=29$. Then $a+b=5$ and $9a+b=29$. Subtract: $8a=24$, so $a=3$ and $b=2$.
:::

:::example Composite
$f(x)=x^2-1$ and $g(x)=2x+3$. $g(f(4))$: $f(4)=15$, then $g(15)=33$. The other order gives $f(g(4))=f(11)=120$.
:::

## Guided practice

1. $f(x)=x^2+2x$. Find $f(x-1)$.
2. $f(x)=\dfrac{k}{x+1}$ and $f(2)=5$. Find $f(4)$.

:::answer Check your work
1: $(x-1)^2+2(x-1)=x^2-1$. 2: $k=15$, so $f(4)=3$.
:::

## Independent practice

1. For the graph above, how many solutions does $f(x)=4$ have? And $f(x)=5$?
2. $f(x)=x^2-3$. Find all $x$ with $f(f(x))=-2$.

:::answer Check your work
1: one, at the vertex; and none. 2: $f(x)^2-3=-2$, so $f(x)=\pm1$. Then $x^2=4$ or $x^2=2$: $x=\pm2$ or $x=\pm\sqrt2$.
:::

## SAT strategy

In questions with constants, first use the value with the easiest input. $f(0)$ gives the constant term at once, and $f(1)$ the sum of the coefficients. Then only one unknown is left.

:::tip Calculator technique
Define both functions, `f(x)=x^2-1` and `g(x)=2x+3`, and type `g(f(4))`. For $f(x)=c$, graph $y=f(x)$ and $y=c$ and click the crossing points.
:::

:::warning Common mistakes
- Working from the outside to the inside.
- $f(x+3)=f(x)+3$. This is false for nearly every function.
- Giving $a$ when the question asks for $f(3)$.
:::

:::challenge Take it further
$f(x)=\dfrac{x}{x-1}$ for $x\ne1$. Find $f(f(x))$.
:::
:::answer Solution
$\dfrac{\frac{x}{x-1}}{\frac{x}{x-1}-1}=\dfrac{\frac{x}{x-1}}{\frac{1}{x-1}}=x$. The function undoes itself.
:::

## Summary

- Composite: inside first.
- Every given value is an equation.
- $f(x)=c$: horizontal line.

## Practice assignment

(a) $f(x)=3x-x^2$: find $f(-2)$, $f(a+1)$ and all $x$ with $f(x)=2$. (b) $g(x)=ax+b$ with $g(1)=4$ and $g(g(1))=19$: find $a$ and $b$. (c) Draw a graph with exactly three solutions of $f(x)=2$. (d) Find two functions with $f(g(x))\ne g(f(x))$ and show it with one number.
--- quiz
Q easy: The function $f$ is defined by $f(x)=2x^2-3x+1$. What is the value of $f(-2)$?
+ 15
- 3
- $-1$
- 11
? (2*x**2-3*x+1).subs(x,-2)
> $f(-2)=2\cdot4+6+1=15$.
Q easy: The graph of $y=f(x)$ is shown.

![The graph of a function: a parabola that opens down with vertex (3, 4) and zeros 1 and 5](/course-img/digital-sat-math/7-5-function.svg)

What is the value of $f(3)$?
+ 4
- 3
- 0
- 5
? (-(x-1)*(x-5)).subs(x,3)
> At $x=3$ the graph has the height 4.
Q medium: The graph of $y=f(x)$ is shown.

![The graph of a function: a parabola that opens down with vertex (3, 4) and zeros 1 and 5](/course-img/digital-sat-math/7-5-function.svg)

What are all values of $x$ for which $f(x)=3$?
+ 2 and 4
- 3 only
- 4 only
- 1 and 5
? sorted(solve(-(x-1)*(x-5)-3,x))==[2,4]
> 3 is the output. The line at height 3 meets the graph at $x=2$ and $x=4$.
Q medium: The functions $f$ and $g$ are defined by $f(x)=x^2+1$ and $g(x)=3x-2$. What is the value of $f(g(2))$?
+ 17
- 13
- 20
- 5
? (3*2-2)**2+1
> $g(2)=4$, and $f(4)=17$. The value 13 is $g(f(2))$.
Q medium: The function $f$ is defined by $f(x)=\sqrt{x+a}$, where $a$ is a constant. If $f(7)=4$, what is the value of $f(16)$?
+ 5
- 25
- 9
- $\sqrt{23}$
? sqrt(16+9)
> $7+a=16$ gives $a=9$. Then $f(16)=\sqrt{25}=5$.
Q medium: The function $f$ is defined by $f(x)=x^2-4x$. Which expression is equal to $f(x+3)$?
+ $x^2+2x-3$
- $x^2-4x+3$
- $x^2-4x+9$
- $x^2+2x+21$
? eq((x+3)**2-4*(x+3),x**2+2*x-3)
> $x^2+6x+9-4x-12=x^2+2x-3$.
Q medium: The table shows values of the function $f$.

| $x$ | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| $f(x)$ | 5 | 4 | 2 | 7 |

For which value of $x$ in the table is $f(x)=2x$?
+ 2
- 1
- 3
- 4
? [k for k,v in {1:5,2:4,3:2,4:7}.items() if v==2*k][0]
> $f(2)=4=2\cdot2$. For the others, 5 is not 2, 2 is not 6, and 7 is not 8.
Q hard: The function $f$ is defined by $f(x)=ax^2+bx$, where $a$ and $b$ are constants. If $f(1)=5$ and $f(2)=16$, what is the value of $f(3)$?
+ 33
- 27
- 21
- 30
? 9*3+3*2
> $a+b=5$ and $4a+2b=16$ give $a=3$ and $b=2$. $f(3)=27+6=33$.
Q hard: The function $f$ is defined by $f(x)=x^2+k$, where $k$ is a positive constant. If $f(f(0))=12$, what is the value of $k$?
+ 3
- 12
- 4
- $\sqrt{12}$
? max(solve(x**2+x-12,x))
> $f(0)=k$ and $f(k)=k^2+k=12$. So $(k-3)(k+4)=0$, and $k=3$.
Q hard: The function $f$ is defined by $f(x)=(x-2)(x+6)$. If $f(a)=f(4)$ and $a\ne4$, what is the value of $a$?
+ $-8$
- $-4$
- $-6$
- 0
? min(solve((x-2)*(x+6)-20,x))
> $f(4)=20$. $x^2+4x-12=20$ gives $x=4$ or $x=-8$. Both are 6 away from the axis at $x=-2$.
Q medium num: The function $h$ is defined by $h(x)=x^3-2x^2$. What is the value of $h(3)$?
+ 9
? 27-18
> $h(3)=27-2\cdot9=9$.
Q hard num: The function $f$ is defined by $f(x)=2x^2+6x+c$, where $c$ is a constant. If $f(2)=25$, what is the value of $f(-1)$?
+ 1
? 2-6+(25-8-12)
> $8+12+c=25$ gives $c=5$. Then $f(-1)=2-6+5=1$.
=== 7.6 Isolating quantities
minutes: 40
obj: Rearrange formulas with squares, roots and fractions
obj: Isolate a variable that appears more than once
obj: Find a ratio such as a/b from an equation
## Formulas from science

The SAT likes formulas from physics and finance. You do not need to know them. Treat every other letter as a number and undo the operations one after the other.

**Before you start:** score at least 80% in lesson 3.6.

:::definition Quick review
- Undo in reverse order, the same on both sides.
- To undo a square: square root. To undo a root: square.
- Variable twice: collect, factor out, divide.
- **New: variable in a denominator.** Multiply by the denominator first, or turn both sides over when each side is **one** fraction.
:::

:::key Turn over with care
From $\frac1R=\frac1a+\frac1b$ you may **not** write $R=a+b$. First make one fraction on the right: $\frac{a+b}{ab}$. Then turn over: $R=\frac{ab}{a+b}$.
:::

## Worked examples

:::example A formula from physics
Solve $v^2=u^2+2as$ for $a$.

$v^2-u^2=2as$, so $a=\dfrac{v^2-u^2}{2s}$.
:::

:::example Root
Solve $T=2\pi\sqrt{\dfrac Lg}$ for $g$.

1. $\dfrac{T}{2\pi}=\sqrt{\dfrac Lg}$
2. Square: $\dfrac{T^2}{4\pi^2}=\dfrac Lg$
3. $g=\dfrac{4\pi^2L}{T^2}$
:::

:::example Twice
Solve $y=\dfrac{x+4}{x-1}$ for $x$.

$xy-y=x+4$, so $xy-x=y+4$ and $x=\dfrac{y+4}{y-1}$.
:::

## Guided practice

1. Solve $E=mc^2$ for $c>0$.
2. Solve $\dfrac{a}{b}=\dfrac{c}{d}$ for $d$.

:::answer Check your work
1: $c=\sqrt{\frac Em}$. 2: $ad=bc$, so $d=\frac{bc}{a}$.
:::

## Independent practice

1. Solve $P=\dfrac{A}{1+rt}$ for $t$.
2. $\dfrac{3x-y}{y}=5$. Find $\dfrac xy$.

:::answer Check your work
1: $1+rt=\frac AP$, so $t=\frac{A-P}{Pr}$. 2: $\frac{3x}{y}-1=5$, so $\frac xy=2$.
:::

## SAT strategy

Look at the choices before you start. They show whether the result is one fraction or two terms, and whether a root is needed. If your answer looks different, it may still be equal: test both with easy numbers.

:::tip Calculator technique
Give numbers to all letters except one, such as $u=3$, $a=2$, $s=4$, and calculate $v$. Then put $v$, $u$ and $s$ into the choices and see which gives $a=2$.
:::

:::warning Common mistakes
- Turning a sum of fractions over term by term.
- Squaring only a part: $(2\pi\sqrt x)^2=4\pi^2x$, not $2\pi x$.
- Leaving the variable on both sides.
:::

:::challenge Take it further
Solve $x^2y-4x^2=y+1$ for $y$ in terms of $x$, where $x^2\ne1$.
:::
:::answer Solution
$x^2y-y=4x^2+1$, so $y(x^2-1)=4x^2+1$ and $y=\dfrac{4x^2+1}{x^2-1}$.
:::

## Summary

- Other letters are just numbers.
- One fraction per side before you turn over.
- Collect, factor, divide.

## Practice assignment

Solve for the letter in brackets: (a) $V=\frac43\pi r^3$ $(r)$; (b) $F=\frac{kab}{d^2}$ $(d>0)$; (c) $\frac1f=\frac1a-\frac1b$ $(f)$; (d) $y=\frac{2x}{x+5}$ $(x)$; (e) $\sqrt{a^2+b^2}=c$ $(a>0)$. Test two of them with numbers.
--- quiz
Q easy: The formula $P=I^2R$ gives electric power. Which equation expresses $R$ in terms of $P$ and $I$?
+ $R=\dfrac{P}{I^2}$
- $R=PI^2$
- $R=\sqrt{\dfrac{P}{I}}$
- $R=P-I^2$
? Rational(3**2*5,3**2)==5
> Divide both sides by $I^2$.
Q easy: If $2x-5y=10$, which equation expresses $x$ in terms of $y$?
+ $x=\dfrac{10+5y}{2}$
- $x=\dfrac{10-5y}{2}$
- $x=5+5y$
- $x=8+5y$
? eq(solve(2*x-5*y-10,x)[0],(10+5*y)/2)
> $2x=10+5y$. Then divide the whole right side by 2.
Q medium: The formula $A=P(1+rt)$ gives the value of an investment. Which equation expresses $r$ in terms of $A$, $P$ and $t$?
+ $r=\dfrac{A-P}{Pt}$
- $r=\dfrac{A}{P}-t$
- $r=\dfrac{A-1}{Pt}$
- $r=\dfrac{A-P}{t}$
? Rational(150-100,100*5)==Rational(1,10) and 100*(1+Rational(1,10)*5)==150
> $A=P+Prt$, so $A-P=Prt$ and $r=\frac{A-P}{Pt}$.
Q medium: If $v^2=u^2+2as$, which equation expresses $s$ in terms of $v$, $u$ and $a$?
+ $s=\dfrac{v^2-u^2}{2a}$
- $s=\dfrac{v-u}{2a}$
- $s=2a(v^2-u^2)$
- $s=\dfrac{v^2}{2a}-u^2$
? Rational(5**2-3**2,2*2)==4
> Subtract $u^2$, then divide everything by $2a$.
Q medium: The formula $T=2\pi\sqrt{\dfrac{L}{g}}$ gives the period of a pendulum. Which equation expresses $L$ in terms of $T$ and $g$?
+ $L=\dfrac{gT^2}{4\pi^2}$
- $L=\dfrac{gT^2}{2\pi}$
- $L=\dfrac{T^2}{4\pi^2g}$
- $L=\dfrac{gT}{2\pi}$
? eq(2*pi*sqrt((10*7**2/(4*pi**2))/10),7)
> $\frac{T}{2\pi}=\sqrt{\frac Lg}$. Square: $\frac{T^2}{4\pi^2}=\frac Lg$. Multiply by $g$.
Q medium: If $y=\dfrac{5}{x-2}$, which equation expresses $x$ in terms of $y$?
+ $x=\dfrac{5}{y}+2$
- $x=\dfrac{5}{y+2}$
- $x=5y+2$
- $x=\dfrac{7}{y}$
? eq(solve(y*(x-2)-5,x)[0],5/y+2)
> $x-2=\frac5y$. Then add 2.
Q medium: The formula $S=2\pi r^2+2\pi rh$ gives the surface area of a cylinder. Which equation expresses $h$ in terms of $S$ and $r$?
+ $h=\dfrac{S-2\pi r^2}{2\pi r}$
- $h=\dfrac{S}{2\pi r}-r^2$
- $h=S-2\pi r^2-2\pi r$
- $h=\dfrac{S}{4\pi r^3}$
? eq((2*pi*9+2*pi*3*5-2*pi*9)/(2*pi*3),5)
> Subtract $2\pi r^2$, then divide by $2\pi r$. This is also $\frac{S}{2\pi r}-r$.
Q hard: If $\dfrac1R=\dfrac1a+\dfrac1b$ and all letters are positive, which equation expresses $R$ in terms of $a$ and $b$?
+ $R=\dfrac{ab}{a+b}$
- $R=a+b$
- $R=\dfrac{a+b}{ab}$
- $R=\dfrac{1}{a+b}$
? 1/(Rational(1,3)+Rational(1,6))==Rational(18,9)
> The right side is $\frac{a+b}{ab}$. Now turn both sides over.
Q hard: If $y=\dfrac{2x+1}{x-3}$, which equation expresses $x$ in terms of $y$?
+ $x=\dfrac{3y+1}{y-2}$
- $x=\dfrac{3y-1}{y-2}$
- $x=\dfrac{y+1}{3y-2}$
- $x=\dfrac{3y+1}{y+2}$
? eq(solve(y*(x-3)-2*x-1,x)[0],(3*y+1)/(y-2))
> $xy-3y=2x+1$, so $x(y-2)=3y+1$.
Q hard: If $ax+b=c(x-d)$ and $a\ne c$, which equation expresses $x$ in terms of $a$, $b$, $c$ and $d$?
+ $x=\dfrac{b+cd}{c-a}$
- $x=\dfrac{b-cd}{c-a}$
- $x=\dfrac{b+cd}{a-c}$
- $x=\dfrac{b+d}{c-a}$
? solve(2*x+3-5*(x-6),x)[0]==Rational(3+5*6,5-2)
> $b+cd=cx-ax=x(c-a)$.
Q medium num: The formula $d=\frac12at^2$ gives the distance an object travels. What is the positive value of $t$ when $d=90$ and $a=5$?
+ 6
? sqrt(Rational(2*90,5))
> $t^2=\frac{2d}{a}=\frac{180}{5}=36$, so $t=6$.
Q hard num: If $\dfrac{2a+b}{a-b}=5$, what is the value of $\dfrac ab$?
+ 2
? solve(2*x+1-5*(x-1),x)[0]
> $2a+b=5a-5b$ gives $6b=3a$, so $\frac ab=2$.
=== 7.7 Solving quadratic equations
minutes: 50
obj: Solve quadratics that must first be rearranged
obj: Use the discriminant with unknown constants
obj: Complete the square, and use sum and product of the solutions
## Constants in the equation

"For which $k$ does the equation have no real solution?" Such questions are the heart of the medium level. They are not about solving. They are about the discriminant.

**Before you start:** score at least 80% in lesson 3.7.

:::definition Quick review
- One side must be 0. Then factor, take roots or use $x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$.
- $D=b^2-4ac$: positive two, zero one, negative no real solutions.
- Sum $-\frac ba$, product $\frac ca$.
- **New: complete the square.** $x^2+bx$ needs $\left(\frac b2\right)^2$: $x^2+10x+25=(x+5)^2$.
:::

:::key Read the question as a sign
"Exactly one": $D=0$. "Two different": $D>0$. "No real": $D<0$. Write this line first, then solve for the constant.
:::

## Worked examples

:::example No real solution
For which $c$ does $x^2-8x+c=0$ have no real solution?

$64-4c<0$, so $c>16$.
:::

:::example Complete the square
$x^2-6x-1=0$

1. $x^2-6x=1$
2. $x^2-6x+9=10$
3. $(x-3)^2=10$, so $x=3\pm\sqrt{10}$.
:::

:::example Quadratic in $x^2$
$x^4-5x^2+4=0$. With $u=x^2$: $(u-1)(u-4)=0$. So $x^2=1$ or $x^2=4$, and the solutions are $\pm1$ and $\pm2$.
:::

## Guided practice

1. Solve $x(x+2)=24$.
2. For which $k$ does $kx^2+6x+3=0$ have exactly one real solution ($k\ne0$)?

:::answer Check your work
1: $x^2+2x-24=0$, so $x=4$ or $x=-6$. 2: $36-12k=0$, so $k=3$.
:::

## Independent practice

1. Solve $2x^2-x-15=0$.
2. The sum of the solutions of $4x^2+kx-7=0$ is 3. Find $k$.

:::answer Check your work
1: $(2x+5)(x-3)=0$, so $3$ and $-\frac52$. 2: $-\frac k4=3$, so $k=-12$.
:::

## SAT strategy

Before you solve, ask: does the question need the solutions at all? For their number use $D$. For their sum or product use $-\frac ba$ and $\frac ca$. Only if it asks for a solution itself should you solve.

:::tip Calculator technique
Type `x^2-8x+c` with a slider for $c$ and move it. When the parabola just touches the $x$-axis, $D=0$. Above that value it floats over the axis: no real solution.
:::

:::warning Common mistakes
- Factoring $x(x+2)=24$ as $x=24$ or $x+2=24$.
- Using $b$ from an equation that is not yet in the form $ax^2+bx+c=0$.
- Forgetting $\pm$ after taking a root.
:::

:::challenge Take it further
The equation $x^2+bx+12=0$ has two integer solutions, and $b>0$. What are the possible values of $b$?
:::
:::answer Solution
Both solutions are negative with the product 12: $-1,-12$; $-2,-6$; $-3,-4$. So $b$ is 13, 8 or 7.
:::

## Summary

- Bring everything to one side first.
- Number of solutions: sign of the discriminant.
- Sum and product need no solving.

## Practice assignment

(a) $3x(x-2)=x+6$; (b) $x^2+4x-9=0$ by completing the square; (c) all $k$ for which $x^2+kx+25=0$ has no real solution; (d) $x^4-13x^2+36=0$; (e) the solutions of $x^2-20x+c=0$ differ by 4: find $c$.
--- quiz
Q easy: What is the positive solution to $x^2-2x-48=0$?
+ 8
- 6
- 12
- 24
? max(solve(x**2-2*x-48,x))
> $(x-8)(x+6)=0$ gives 8 and $-6$.
Q easy: What are all solutions to $3(x-1)^2=27$?
+ 4 and $-2$
- 4 only
- 10 and $-8$
- 2 and $-4$
? sorted(solve(3*(x-1)**2-27,x))==[-2,4]
> $(x-1)^2=9$, so $x-1=3$ or $x-1=-3$.
Q medium: What are the solutions to $2x^2+3x-14=0$?
+ 2 and $-\frac{7}{2}$
- $-2$ and $\frac{7}{2}$
- 2 and $-7$
- $\frac{7}{2}$ and $-1$
? sorted(solve(2*x**2+3*x-14,x))==[Rational(-7,2),2]
> It factors as $(x-2)(2x+7)=0$.
Q medium: What are the solutions to $x^2+8x+3=0$?
+ $-4\pm\sqrt{13}$
- $4\pm\sqrt{13}$
- $-4\pm\sqrt{19}$
- $-8\pm\sqrt{13}$
? sorted(solve(x**2+8*x+3,x))==[-4-sqrt(13),-4+sqrt(13)]
> $x^2+8x+16=13$, so $(x+4)^2=13$.
Q medium: The equation $x^2-6x+c=0$ has no real solution, where $c$ is a constant. Which could be the value of $c$?
+ 10
- 9
- 8
- $-10$
? [c for c in (10,9,8,-10) if 36-4*c<0]==[10]
> $36-4c<0$ gives $c>9$. For $c=9$ there is exactly one solution.
Q medium: Which equation is equivalent to $x^2+10x+7=0$?
+ $(x+5)^2=18$
- $(x+5)^2=-7$
- $(x+5)^2=32$
- $(x+10)^2=93$
? eq((x+5)**2-18,x**2+10*x+7)
> $x^2+10x+25=-7+25$, so $(x+5)^2=18$.
Q medium: What is the greater solution to $x(x-3)=2(x+7)$?
+ 7
- 5
- 14
- 2
? max(solve(x*(x-3)-2*(x+7),x))
> $x^2-5x-14=0$ gives $(x-7)(x+2)=0$.
Q hard: The equation $kx^2-12x+9=0$ has exactly one real solution, where $k$ is a nonzero constant. What is the value of $k$?
+ 4
- 16
- $\frac{4}{3}$
- 36
? solve(144-36*x,x)[0]
> $D=144-36k=0$, so $k=4$.
Q hard: The sum of the solutions to $3x^2+kx-5=0$ is 4, where $k$ is a constant. What is the value of $k$?
+ $-12$
- 12
- $-4$
- $\frac{4}{3}$
? solve(-x/3-4,x)[0]
> $-\frac k3=4$, so $k=-12$.
Q hard: How many different real solutions does $x^4-7x^2-18=0$ have?
+ 2
- 4
- 1
- 0
? len([s for s in solve(x**4-7*x**2-18,x) if s.is_real])
> With $u=x^2$: $(u-9)(u+2)=0$. $x^2=9$ gives $3$ and $-3$. $x^2=-2$ has no real solution.
Q medium num: What is the product of the solutions to $2x^2-9x-18=0$?
+ -9
? Rational(-18,2)
> The product is $\frac ca=\frac{-18}{2}=-9$.
Q hard num: What is the positive difference between the two solutions to $x^2-14x+40=0$?
+ 6
? max(solve(x**2-14*x+40,x))-min(solve(x**2-14*x+40,x))
> $(x-4)(x-10)=0$, and $10-4=6$.
