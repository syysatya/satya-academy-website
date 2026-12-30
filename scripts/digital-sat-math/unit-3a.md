=== 3.1 Factoring quadratic and polynomial expressions
minutes: 55
obj: Take out a common factor
obj: Factor trinomials and differences of squares
obj: Factor completely, and check by expanding
## Multiplication in reverse

About a third of the SAT Math section is Advanced Math, and factoring is its most useful tool. A factored expression shows its zeros at once, and it often cancels in a fraction.

**Before you start:** you should be able to expand $(x+2)(x-5)$.

## The idea

:::definition Patterns
| Name | Pattern |
|---|---|
| Common factor | $ab+ac=a(b+c)$ |
| Trinomial | $x^2+(p+q)x+pq=(x+p)(x+q)$ |
| Difference of squares | $a^2-b^2=(a-b)(a+b)$ |
| Perfect square | $a^2\pm 2ab+b^2=(a\pm b)^2$ |

A **sum** of squares, such as $x^2+9$, does not factor over the real numbers.
:::

:::key The order that always works
1. Take out the greatest common factor.
2. Two terms? Look for a difference of squares.
3. Three terms? Find two numbers with the right product and sum.
4. Look again: can a factor be factored further?
:::

## Worked examples

:::example A trinomial
Factor $x^2-2x-15$.

Two numbers with product $-15$ and sum $-2$: they are $-5$ and $3$. So $x^2-2x-15=(x-5)(x+3)$.

Check: $x^2+3x-5x-15=x^2-2x-15$. ✓
:::

:::example A number in front of $x^2$
Factor $2x^2+7x+3$.

1. Multiply first and last: $2\cdot 3=6$. Two numbers with product 6 and sum 7: $6$ and $1$.
2. Split the middle: $2x^2+6x+x+3$.
3. Group: $2x(x+3)+1(x+3)=(2x+1)(x+3)$.
:::

:::example Factor completely
$3x^3-12x=3x(x^2-4)=3x(x-2)(x+2)$. Stopping at $3x(x^2-4)$ would not be complete.
:::

## Guided practice

1. What is the greatest common factor of $6x^2$ and $15x$?
2. Factor $x^2+9x+20$.
3. Factor $25x^2-1$.

:::answer Check your work
1: $3x$. 2: $4\cdot 5=20$ and $4+5=9$, so $(x+4)(x+5)$. 3: $(5x-1)(5x+1)$.
:::

## Independent practice

1. Factor $x^2-11x+24$.
2. Factor $5x^2-45$.
3. Factor $3x^2-10x-8$.

:::answer Check your work
1: $(x-3)(x-8)$. 2: $5(x-3)(x+3)$. 3: two numbers with product $-24$ and sum $-10$ are $-12$ and $2$: $3x(x-4)+2(x-4)=(3x+2)(x-4)$.
:::

## SAT strategy

For "Which expression is equivalent to…", you can test the choices. Put a simple number such as $x=2$ into the original and into each choice. Only the right one gives the same value. If two agree, try another number.

:::tip Calculator technique
Graph the original expression and your answer. If the two graphs lie exactly on top of each other, the expressions are equivalent. The $x$-intercepts also show the factors: a zero at 5 means the factor $(x-5)$.
:::

:::warning Common mistakes
- Mixing up the signs: $(x-5)(x+3)$ has the zeros $5$ and $-3$.
- Forgetting the common factor at the end.
- Writing $x^2+9=(x+3)^2$. But $(x+3)^2=x^2+6x+9$.
:::

:::challenge Take it further
Factor $x^4-16$ completely.
:::
:::answer Solution
$x^4-16=(x^2-4)(x^2+4)=(x-2)(x+2)(x^2+4)$. The last factor is a sum of squares and stays.
:::

## Summary

- Common factor first.
- Trinomial: the right product and the right sum.
- Factor until nothing can be factored any more, then check by expanding.

## Practice assignment

Factor completely and check by expanding: (a) $x^2+2x-35$; (b) $4x^2-20x$; (c) $49-x^2$; (d) $2x^2-9x+4$; (e) $x^3+6x^2+9x$.
--- quiz
Q easy: Which expression is equivalent to $8x^2+12x$?
+ $4x(2x+3)$
- $4x(2x+12)$
- $8x(x+12)$
- $20x^3$
? eq(4*x*(2*x+3),8*x**2+12*x)
> The greatest common factor is $4x$: $4x\cdot 2x+4x\cdot 3$.
Q easy: Which expression is equivalent to $x^2+8x+15$?
+ $(x+3)(x+5)$
- $(x+1)(x+15)$
- $(x-3)(x-5)$
- $(x+8)(x+15)$
? eq((x+3)*(x+5),x**2+8*x+15)
> $3\cdot 5=15$ and $3+5=8$.
Q easy: Which expression is equivalent to $x^2-64$?
+ $(x-8)(x+8)$
- $(x-8)^2$
- $(x-32)(x+32)$
- $(x-4)(x+16)$
? eq((x-8)*(x+8),x**2-64)
> This is a difference of squares: $x^2-8^2=(x-8)(x+8)$.
Q easy: Which of these is a factor of $x^2-3x-10$?
+ $x-5$
- $x+5$
- $x-2$
- $x-10$
? eq((x-5)*(x+2),x**2-3*x-10)
> $x^2-3x-10=(x-5)(x+2)$.
Q medium: Which expression is equivalent to $2x^2-5x-12$?
+ $(2x+3)(x-4)$
- $(2x-3)(x+4)$
- $(2x+4)(x-3)$
- $(2x-6)(x+2)$
? eq((2*x+3)*(x-4),2*x**2-5*x-12)
> Expand to check: $2x^2-8x+3x-12=2x^2-5x-12$.
Q medium: Which expression is the complete factorization of $6x^2-54$?
+ $6(x-3)(x+3)$
- $6(x^2-9)$
- $6(x-3)^2$
- $(6x-9)(x+6)$
? eq(6*(x-3)*(x+3),6*x**2-54)
> Take out 6, then use the difference of squares: $6(x^2-9)=6(x-3)(x+3)$. Stopping at $6(x^2-9)$ is not complete.
Q medium: Which expression is equivalent to $9x^2-30x+25$?
+ $(3x-5)^2$
- $(3x+5)^2$
- $(3x-5)(3x+5)$
- $(9x-5)(x-5)$
? eq((3*x-5)**2,9*x**2-30*x+25)
> $(3x)^2-2\cdot 3x\cdot 5+5^2=(3x-5)^2$.
Q medium: The expression $x^2+kx-18$ has the factor $x+9$, where $k$ is a constant. What is the value of $k$?
+ 7
- $-7$
- 11
- $-2$
? solve(81-9*x-18,x)[0]
> The other factor must be $x-2$, because $9\cdot(-2)=-18$. Then $k=9-2=7$.
Q hard: Which expression is equivalent to $x^3-4x^2-9x+36$?
+ $(x-4)(x-3)(x+3)$
- $(x+4)(x-3)(x+3)$
- $(x-4)(x^2+9)$
- $(x-4)(x-3)^2$
? eq((x-4)*(x-3)*(x+3),x**3-4*x**2-9*x+36)
> Group: $x^2(x-4)-9(x-4)=(x-4)(x^2-9)=(x-4)(x-3)(x+3)$.
Q hard: The expression $4x^4-25y^2$ can be written as $(ax^2-by)(ax^2+by)$, where $a$ and $b$ are positive constants. What is the value of $a+b$?
+ 7
- 29
- 3
- 10
? 2+5
> $4x^4=(2x^2)^2$ and $25y^2=(5y)^2$, so $a=2$, $b=5$ and $a+b=7$.
Q medium num: The expression $x^2-14x+c$ is equal to $(x-7)^2$ for every $x$. What is the value of the constant $c$?
+ 49
? 7**2
> $(x-7)^2=x^2-14x+49$.
Q hard num: The expression $3x^2+14x-5$ can be written as $(3x-r)(x+s)$, where $r$ and $s$ are positive constants. What is the value of $r+s$?
+ 6
? 1+5
> $3x^2+15x-x-5=3x(x+5)-1(x+5)=(3x-1)(x+5)$. So $r=1$ and $s=5$.
=== 3.2 Radicals and rational exponents
minutes: 50
obj: Use the rules for powers
obj: Change between roots and fraction exponents
obj: Simplify square roots
## Roots are powers too

$\sqrt{x}$ and $x^{\frac12}$ mean the same thing. When you write roots as powers, a few simple rules solve every question of this type.

**Before you start:** you should know that $x^3=x\cdot x\cdot x$ and be able to add fractions.

## The idea

:::definition Rules for powers
| Rule | Example |
|---|---|
| $x^a\cdot x^b=x^{a+b}$ | $x^2\cdot x^5=x^7$ |
| $\dfrac{x^a}{x^b}=x^{a-b}$ | $\dfrac{x^9}{x^4}=x^5$ |
| $(x^a)^b=x^{ab}$ | $(x^3)^4=x^{12}$ |
| $(xy)^a=x^ay^a$ | $(2x)^3=8x^3$ |
| $x^{-a}=\dfrac{1}{x^a}$ and $x^0=1$ | $5^{-2}=\dfrac{1}{25}$ |
| $x^{\frac{m}{n}}=\sqrt[n]{x^m}$ | $x^{\frac23}=\sqrt[3]{x^2}$ |
:::

:::key Power over root
In $x^{\frac mn}$, the top is the **power** and the bottom is the **root**. Take the root first when you calculate: $8^{\frac23}=(\sqrt[3]{8})^2=2^2=4$.
:::

## Worked examples

:::example Simplify a square root
$\sqrt{72}=\sqrt{36\cdot 2}=6\sqrt2$. Look for the largest square number inside.
:::

:::example Combine roots
For $x>0$: $\sqrt{x}\cdot\sqrt[3]{x}=x^{\frac12}\cdot x^{\frac13}=x^{\frac36+\frac26}=x^{\frac56}=\sqrt[6]{x^5}$.
:::

:::example Negative exponents
$\dfrac{6x^2}{2x^5}=3x^{-3}=\dfrac{3}{x^3}$.
:::

## Guided practice

1. Write $\sqrt[5]{x^3}$ with a fraction exponent.
2. Calculate $16^{\frac34}$.
3. Simplify $\sqrt{50}$.

:::answer Check your work
1: $x^{\frac35}$. 2: $\sqrt[4]{16}=2$ and $2^3=8$. 3: $\sqrt{25\cdot 2}=5\sqrt2$.
:::

## Independent practice

1. Simplify $(3x^4)^2$.
2. Calculate $27^{-\frac13}$.
3. Simplify $\sqrt{12}+\sqrt{27}$.

:::answer Check your work
1: $9x^8$. 2: $\frac{1}{\sqrt[3]{27}}=\frac13$. 3: $2\sqrt3+3\sqrt3=5\sqrt3$.
:::

## SAT strategy

As soon as you see a root in an "equivalent expression" question, write every root as a power. Then only fractions are left to add or subtract. Change back to a root at the very end, if the choices use roots.

:::tip Calculator technique
Test choices with a number. For $x>0$, calculate the original at $x=3$ and then each choice. Type fraction exponents in brackets: `3^(5/6)`. Without the brackets, the calculator may divide by 6 at the end.
:::

:::warning Common mistakes
- Multiplying exponents when you should add them: $x^2\cdot x^3=x^5$, not $x^6$.
- Squaring only the letter: $(3x)^2=9x^2$, not $3x^2$.
- Splitting a sum: $\sqrt{9+16}=5$, not $3+4$.
:::

:::challenge Take it further
If $2^{x+3}=4^{x}$, what is $x$?
:::
:::answer Solution
$4^x=(2^2)^x=2^{2x}$. The bases are equal, so $x+3=2x$ and $x=3$. Check: $2^6=64=4^3$. ✓
:::

## Summary

- Multiply powers: add exponents. Power of a power: multiply them.
- $\frac mn$: power over root.
- Take the largest square out of a square root.

## Practice assignment

Simplify: (a) $x^{-2}\cdot x^7$; (b) $(2x^3y)^4$; (c) $\sqrt{98}$; (d) $\sqrt[4]{x^3}\cdot\sqrt[4]{x^5}$ for $x>0$; (e) $64^{\frac23}$. Write the rule you used next to each step.
--- quiz
Q easy: Which expression is equivalent to $x^4\cdot x^3$?
+ $x^7$
- $x^{12}$
- $2x^7$
- $x$
? eq(x**4*x**3,x**7)
> Add the exponents when you multiply: $4+3=7$.
Q easy: What is the value of $25^{\frac12}$?
+ 5
- 12.5
- 50
- 625
? sqrt(25)
> The exponent $\frac12$ is the square root: $\sqrt{25}=5$.
Q easy: Which expression is equivalent to $(2x^3)^2$?
+ $4x^6$
- $2x^6$
- $4x^5$
- $2x^5$
? eq((2*x**3)**2,4*x**6)
> Square both factors: $2^2=4$ and $(x^3)^2=x^6$.
Q easy: Which expression is equivalent to $\sqrt{48}$?
+ $4\sqrt{3}$
- $3\sqrt{4}$
- $16\sqrt{3}$
- $24$
? eq(sqrt(48),4*sqrt(3))
> $48=16\cdot 3$, so $\sqrt{48}=4\sqrt3$.
Q medium: For $x>0$, which expression is equivalent to $\sqrt[4]{x^3}$?
+ $x^{\frac34}$
- $x^{\frac43}$
- $x^{12}$
- $x^{-1}$
> The power 3 goes on top and the root 4 at the bottom.
Q medium: What is the value of $8^{\frac43}$?
+ 16
- 6
- 32
- 10.67
? Integer(8)**Rational(4,3)
> $\sqrt[3]{8}=2$, and $2^4=16$.
Q medium: For $x\ne 0$, which expression is equivalent to $\dfrac{10x^3}{5x^8}$?
+ $\dfrac{2}{x^5}$
- $2x^5$
- $\dfrac{5}{x^5}$
- $\dfrac{2}{x^{11}}$
? eq(10*x**3/(5*x**8),2/x**5)
> $\frac{10}{5}=2$ and $x^{3-8}=x^{-5}=\frac{1}{x^5}$.
Q medium: Which expression is equivalent to $\sqrt{75}-\sqrt{12}$?
+ $3\sqrt{3}$
- $\sqrt{63}$
- $7\sqrt{3}$
- $3$
? eq(sqrt(75)-sqrt(12),3*sqrt(3))
> $5\sqrt3-2\sqrt3=3\sqrt3$. Roots can be subtracted only after they have the same number inside.
Q hard: For $x>0$, which expression is equivalent to $\dfrac{\sqrt{x^3}}{\sqrt[4]{x}}$?
+ $x^{\frac54}$
- $x^{\frac74}$
- $x^{6}$
- $x^{\frac38}$
? Rational(3,2)-Rational(1,4)==Rational(5,4)
> $x^{\frac32}\div x^{\frac14}=x^{\frac64-\frac14}=x^{\frac54}$.
Q hard: If $9^{x}=27^{4}$, what is the value of $x$?
+ 6
- 12
- 4
- $\frac{4}{3}$
? Rational(12,2)
> $3^{2x}=3^{12}$, so $2x=12$ and $x=6$.
Q easy num: What is the value of $64^{\frac13}$?
+ 4
? cbrt(64)
> $4^3=64$, so the cube root of 64 is 4.
Q hard num: For $x>0$, the expression $\sqrt{x}\cdot\sqrt[3]{x^2}$ is equal to $x^k$. What is the value of $k$?
+ 7/6
? Rational(1,2)+Rational(2,3)
> $\frac12+\frac23=\frac36+\frac46=\frac76$.
=== 3.3 Operations with polynomials
minutes: 45
obj: Add and subtract polynomials
obj: Multiply polynomials and use the square patterns
obj: Match coefficients to find an unknown constant
## Tidy work, easy marks

These questions need no new ideas, only care. Most mistakes come from one lost minus sign.

**Before you start:** you should be able to collect like terms, such as $3x+5x=8x$.

## The idea

:::definition Words to know
- **Term:** a part such as $-5x^2$. **Coefficient:** its number, $-5$.
- **Like terms:** the same letters with the same powers. Only these can be added.
- **Degree:** the highest power.
- $(a+b)^2=a^2+2ab+b^2$
- $(a-b)^2=a^2-2ab+b^2$
- $(a-b)(a+b)=a^2-b^2$
:::

:::key Two rules
1. **Subtracting:** change **every** sign in the second bracket.
2. **Multiplying:** every term of the first times every term of the second.
:::

## Worked examples

:::example Subtract
$(5x^2-2x+7)-(3x^2+4x-1)$

$=5x^2-2x+7-3x^2-4x+1=2x^2-6x+8$
:::

:::example Multiply
$(x+4)(x^2-3x+2)$

1. $x\cdot(x^2-3x+2)=x^3-3x^2+2x$
2. $4\cdot(x^2-3x+2)=4x^2-12x+8$
3. Together: $x^3+x^2-10x+8$
:::

:::example Match coefficients
$(x+3)(x+k)=x^2+8x+15$ for every $x$. Expand: $x^2+(3+k)x+3k$. The $x$ terms give $3+k=8$, so $k=5$. The numbers agree: $3\cdot 5=15$. ✓
:::

## Guided practice

1. $(4x^2+x)-(x^2-6x)$
2. $(3x-2)^2$
3. What is the coefficient of $x$ in $(x-5)(2x+3)$?

:::answer Check your work
1: $3x^2+7x$. 2: $9x^2-12x+4$. 3: $3x-10x=-7x$, so $-7$.
:::

## Independent practice

1. $2(x^2-3x)+5(x+1)$
2. $(x-1)(x^2+x+1)$
3. $(2x+5)(2x-5)$

:::answer Check your work
1: $2x^2-x+5$. 2: $x^3+x^2+x-x^2-x-1=x^3-1$. 3: $4x^2-25$.
:::

## SAT strategy

You often need only **one** coefficient. If the choices differ in the $x$ term, calculate only that term and drop the rest. This saves half of the work.

:::tip Calculator technique
Type the original expression and a choice as two functions. If the graphs are the same, the choice is right. Or compare values: put $x=1$ into both. For $x=1$ you only add the coefficients.
:::

:::warning Common mistakes
- $(x+5)^2=x^2+25$ forgets the middle term $10x$.
- Changing only the first sign when you subtract.
- Adding unlike terms: $x^2+x$ is not $x^3$.
:::

:::challenge Take it further
If $x+\dfrac1x=5$, what is the value of $x^2+\dfrac{1}{x^2}$?
:::
:::answer Solution
Square both sides: $x^2+2+\frac{1}{x^2}=25$. So $x^2+\frac{1}{x^2}=23$.
:::

## Summary

- Add only like terms.
- A minus in front of a bracket changes every sign.
- Squares of sums have three terms.

## Practice assignment

(a) $(7x^2-x+4)-(2x^2-5x+9)$; (b) $(x+6)(3x-1)$; (c) $(4x-3)^2$; (d) $(x-2)(x^2+5x-1)$; (e) find $a$ if $(2x+a)(x-4)=2x^2-5x-12$ for every $x$. Check (b) to (d) with $x=1$.
--- quiz
Q easy: Which expression is equivalent to $(3x^2+5x)+(2x^2-8x)$?
+ $5x^2-3x$
- $5x^2+13x$
- $5x^4-3x^2$
- $2x^3$
? eq(3*x**2+5*x+2*x**2-8*x,5*x**2-3*x)
> $3x^2+2x^2=5x^2$ and $5x-8x=-3x$.
Q easy: Which expression is equivalent to $(x+6)(x-2)$?
+ $x^2+4x-12$
- $x^2-12$
- $x^2-4x-12$
- $x^2+8x-12$
? eq((x+6)*(x-2),x**2+4*x-12)
> $x^2-2x+6x-12=x^2+4x-12$.
Q easy: Which expression is equivalent to $(x+7)^2$?
+ $x^2+14x+49$
- $x^2+49$
- $x^2+7x+49$
- $x^2+14x+14$
? eq((x+7)**2,x**2+14*x+49)
> $a^2+2ab+b^2$ with $a=x$ and $b=7$: the middle term is $14x$.
Q easy: Which expression is equivalent to $3x(2x^2-5)$?
+ $6x^3-15x$
- $6x^3-5$
- $6x^2-15x$
- $5x^3-8x$
? eq(3*x*(2*x**2-5),6*x**3-15*x)
> Multiply both terms by $3x$.
Q medium: Which expression is equivalent to $(2x^2-7x+3)-(5x^2-4x-6)$?
+ $-3x^2-3x+9$
- $-3x^2-11x-3$
- $-3x^2-3x-3$
- $3x^2-3x+9$
? eq((2*x**2-7*x+3)-(5*x**2-4*x-6),-3*x**2-3*x+9)
> Change every sign: $2x^2-7x+3-5x^2+4x+6=-3x^2-3x+9$.
Q medium: What is the coefficient of $x$ in the expansion of $(3x-4)(2x+7)$?
+ 13
- 21
- $-8$
- 29
? expand((3*x-4)*(2*x+7)).coeff(x,1)
> Only two products give $x$: $3x\cdot 7=21x$ and $-4\cdot 2x=-8x$. Together $13x$.
Q medium: Which expression is equivalent to $(x-2)(x^2+3x-5)$?
+ $x^3+x^2-11x+10$
- $x^3+5x^2-11x+10$
- $x^3+x^2+x-10$
- $x^3-6x+10$
? eq((x-2)*(x**2+3*x-5),x**3+x**2-11*x+10)
> $x^3+3x^2-5x-2x^2-6x+10=x^3+x^2-11x+10$.
Q medium: The equation $(x+5)(x-k)=x^2+2x-15$ is true for every $x$, where $k$ is a constant. What is the value of $k$?
+ 3
- $-3$
- 2
- 10
? solve(5*x-15,x)[0]
> The constant terms give $-5k=-15$, so $k=3$. The $x$ terms agree: $5-3=2$.
Q hard: Which expression is equivalent to $(2x+3)^2-(x-1)^2$?
+ $3x^2+14x+8$
- $3x^2+10x+8$
- $3x^2+14x+10$
- $3x^2+8$
? eq((2*x+3)**2-(x-1)**2,3*x**2+14*x+8)
> $4x^2+12x+9-(x^2-2x+1)=3x^2+14x+8$.
Q hard: If $a^2+b^2=34$ and $ab=15$, what is the value of $(a+b)^2$?
+ 64
- 49
- 4
- 1,156
? 34+2*15
> $(a+b)^2=a^2+2ab+b^2=34+30=64$.
Q medium num: The expression $(x+4)(x+9)$ is equal to $x^2+bx+36$ for every $x$. What is the value of $b$?
+ 13
? 4+9
> $x^2+9x+4x+36$, so $b=13$.
Q hard num: The equation $(ax+3)(5x-2)=20x^2+bx-6$ is true for every $x$, where $a$ and $b$ are constants. What is the value of $b$?
+ 7
? 15-2*4
> $5a=20$ gives $a=4$. The $x$ terms are $-2a+15=-8+15=7$.
=== 3.4 Operations with rational expressions
minutes: 50
obj: Simplify a fraction by cancelling common factors
obj: Multiply and divide rational expressions
obj: Add and subtract them with a common denominator
## Fractions with letters

A rational expression is a fraction with polynomials. Every rule you know from number fractions still works. The new skill is to factor first.

**Before you start:** finish lesson 3.1.

## The idea

:::definition Rules
- **Simplify:** factor top and bottom, then cancel common **factors**.
- **Multiply:** top × top, bottom × bottom.
- **Divide:** multiply by the reciprocal.
- **Add or subtract:** use a common denominator, then combine the tops.
- The denominator may never be 0.
:::

:::key Factors cancel, terms do not
$\dfrac{x(x+3)}{x(x-1)}=\dfrac{x+3}{x-1}$ is right, because $x$ is a factor. In $\dfrac{x+3}{x-1}$ you may **not** cancel the $x$, because there it is only a term.
:::

## Worked examples

:::example Simplify
$\dfrac{x^2+5x+6}{x^2-4}=\dfrac{(x+2)(x+3)}{(x-2)(x+2)}=\dfrac{x+3}{x-2}$ for $x\ne\pm2$.
:::

:::example Add
$\dfrac{3}{x}+\dfrac{2}{x+1}$

1. The common denominator is $x(x+1)$.
2. $\dfrac{3(x+1)+2x}{x(x+1)}=\dfrac{5x+3}{x(x+1)}$
:::

:::example Divide
$\dfrac{x^2-9}{4x}\div\dfrac{x-3}{8}=\dfrac{(x-3)(x+3)}{4x}\cdot\dfrac{8}{x-3}=\dfrac{2(x+3)}{x}$
:::

## Guided practice

1. Simplify $\dfrac{4x+12}{x+3}$.
2. What is the common denominator of $\dfrac{1}{x-2}$ and $\dfrac{5}{x}$?
3. For which $x$ is $\dfrac{7}{x-6}$ undefined?

:::answer Check your work
1: $\frac{4(x+3)}{x+3}=4$. 2: $x(x-2)$. 3: $x=6$.
:::

## Independent practice

1. Simplify $\dfrac{x^2-x}{x^2-1}$.
2. $\dfrac{5}{x}-\dfrac{1}{2x}$
3. $\dfrac{x}{3}\cdot\dfrac{9}{x^2}$

:::answer Check your work
1: $\frac{x(x-1)}{(x-1)(x+1)}=\frac{x}{x+1}$. 2: $\frac{10}{2x}-\frac{1}{2x}=\frac{9}{2x}$. 3: $\frac{9x}{3x^2}=\frac3x$.
:::

## SAT strategy

Choose a number and compare. Take $x=2$ (or another value that makes no denominator 0), calculate the original and test the choices. With small numbers this is often faster than the algebra, and it is a safe check.

:::tip Calculator technique
Type fractions with the fraction key or with brackets: `(x^2-9)/(x-3)`. Without brackets, only the last term is divided. If the graph of a choice lies on the graph of the original, it is equivalent.
:::

:::warning Common mistakes
- Cancelling terms instead of factors.
- Adding the denominators: $\frac1x+\frac1y$ is not $\frac{2}{x+y}$.
- Forgetting the bracket after a minus sign: $-\frac{x-4}{5}$ gives $-x+4$ on top.
:::

:::challenge Take it further
$\dfrac{8x+5}{2x-1}$ can be written as $4+\dfrac{k}{2x-1}$. Find $k$.
:::
:::answer Solution
$4(2x-1)+k=8x+5$, so $-4+k=5$ and $k=9$.
:::

## Summary

- Factor first, then cancel factors.
- Divide: multiply by the reciprocal.
- Add: common denominator, then combine the tops.

## Practice assignment

(a) Simplify $\dfrac{x^2-25}{x^2+5x}$. (b) $\dfrac{2}{x+3}+\dfrac{4}{x}$. (c) $\dfrac{x+1}{6}\div\dfrac{x^2-1}{3}$. (d) $\dfrac{x}{x-2}-\dfrac{2}{x-2}$. (e) Test each answer with $x=1$ or $x=3$.
--- quiz
Q easy: For $x\ne -4$, which expression is equivalent to $\dfrac{5x+20}{x+4}$?
+ 5
- 20
- $5x$
- $\dfrac{5}{x+4}$
? simplify((5*x+20)/(x+4))
> $5x+20=5(x+4)$, and the factor $x+4$ cancels.
Q easy: For $x\ne 0$, which expression is equivalent to $\dfrac{3}{x}+\dfrac{4}{x}$?
+ $\dfrac{7}{x}$
- $\dfrac{7}{2x}$
- $\dfrac{12}{x}$
- $\dfrac{7}{x^2}$
? eq(3/x+4/x,7/x)
> The denominators are equal, so add the tops and keep the bottom.
Q easy: For $x\ne 0$, which expression is equivalent to $\dfrac{x}{2}\cdot\dfrac{6}{x^2}$?
+ $\dfrac{3}{x}$
- $\dfrac{3}{x^2}$
- $3x$
- $\dfrac{6}{x}$
? eq(x/2*6/x**2,3/x)
> $\frac{6x}{2x^2}=\frac3x$.
Q easy: For which value of $x$ is $\dfrac{x+5}{2x-8}$ undefined?
+ 4
- $-5$
- 8
- $-4$
? solve(2*x-8,x)[0]
> The denominator is 0 when $2x=8$, so $x=4$.
Q medium: For $x>5$, which expression is equivalent to $\dfrac{x^2-25}{x^2-3x-10}$?
+ $\dfrac{x+5}{x+2}$
- $\dfrac{x-5}{x+2}$
- $\dfrac{x+5}{x-2}$
- $\dfrac{25}{3x+10}$
? eq((x**2-25)/(x**2-3*x-10),(x+5)/(x+2))
> $\frac{(x-5)(x+5)}{(x-5)(x+2)}=\frac{x+5}{x+2}$.
Q medium: For $x>0$, which expression is equivalent to $\dfrac{1}{x}+\dfrac{3}{x+2}$?
+ $\dfrac{4x+2}{x(x+2)}$
- $\dfrac{4}{2x+2}$
- $\dfrac{4}{x(x+2)}$
- $\dfrac{4x+3}{x(x+2)}$
? eq(1/x+3/(x+2),(4*x+2)/(x*(x+2)))
> $\frac{(x+2)+3x}{x(x+2)}=\frac{4x+2}{x(x+2)}$.
Q medium: For $x>1$, which expression is equivalent to $\dfrac{x^2-1}{6}\div\dfrac{x-1}{2}$?
+ $\dfrac{x+1}{3}$
- $\dfrac{x-1}{3}$
- $\dfrac{(x+1)(x-1)^2}{12}$
- $\dfrac{x+1}{12}$
? eq((x**2-1)/6/((x-1)/2),(x+1)/3)
> $\frac{(x-1)(x+1)}{6}\cdot\frac{2}{x-1}=\frac{2(x+1)}{6}=\frac{x+1}{3}$.
Q medium: For $x>3$, which expression is equivalent to $\dfrac{x}{x-3}-\dfrac{3}{x-3}$?
+ 1
- $x-3$
- $\dfrac{x+3}{x-3}$
- 0
? simplify(x/(x-3)-3/(x-3))
> $\frac{x-3}{x-3}=1$.
Q hard: For $x>4$, which expression is equivalent to $\dfrac{5}{x-4}-\dfrac{2}{x+1}$?
+ $\dfrac{3x+13}{(x-4)(x+1)}$
- $\dfrac{3x-3}{(x-4)(x+1)}$
- $\dfrac{3}{(x-4)(x+1)}$
- $\dfrac{3x+1}{(x-4)(x+1)}$
? eq(5/(x-4)-2/(x+1),(3*x+13)/((x-4)*(x+1)))
> The top is $5(x+1)-2(x-4)=5x+5-2x+8=3x+13$. Watch the sign: $-2\cdot(-4)=+8$.
Q hard: Which expression is equivalent to $\dfrac{6x+7}{2x+1}$?
+ $3+\dfrac{4}{2x+1}$
- $3+\dfrac{7}{2x+1}$
- $3+\dfrac{6}{2x+1}$
- $10$
? eq((6*x+7)/(2*x+1),3+4/(2*x+1))
> $3(2x+1)=6x+3$, and 4 is left over to reach $6x+7$.
Q medium num: For $x\ne 2$, the expression $\dfrac{9x-18}{3x-6}$ always has the same value. What is this value?
+ 3
? simplify((9*x-18)/(3*x-6))
> $\frac{9(x-2)}{3(x-2)}=3$.
Q hard num: For $x>0$, $\dfrac{2}{3x}+\dfrac{1}{4x}=\dfrac{k}{12x}$, where $k$ is a constant. What is the value of $k$?
+ 11
? simplify((2/(3*x)+1/(4*x))*12*x)
> $\frac{8}{12x}+\frac{3}{12x}=\frac{11}{12x}$.
=== 3.5 Nonlinear functions
minutes: 50
obj: Read and use function notation
obj: Evaluate a function from a formula, a table or a graph
obj: Say what a value of a function means in a real situation
## A rule with a name

$f(x)$ is a short way to say "the output of rule $f$ for the input $x$". Once this notation feels normal, many questions become simple substitutions.

**Before you start:** you should be able to calculate $2x^2-3$ for $x=-4$.

## The idea

:::definition Words to know
- **Input:** the number in the brackets. **Output:** the value, $f(x)$.
- On a graph, $f(a)=b$ means that the point $(a,b)$ lies on the graph.
- **Zero of $f$:** an input with $f(x)=0$, which is an $x$-intercept.
- $f(0)$ is the $y$-intercept.
- **Nonlinear:** the graph is not a straight line.
:::

![The graph of a parabola through (-1, 0), (0, -3), (1, -4) and (3, 0)](/course-img/digital-sat-math/3-5-function.svg)

In this graph, $f(0)=-3$, $f(1)=-4$, and the zeros are $-1$ and $3$.

:::key Input or output?
- "Find $f(3)$": 3 is the **input**. Put it in.
- "Find $x$ if $f(x)=3$": 3 is the **output**. Solve an equation.
:::

## Worked examples

:::example Use brackets
$f(x)=x^2-4x$. Find $f(-3)$.

$f(-3)=(-3)^2-4(-3)=9+12=21$. The brackets keep the signs right.
:::

:::example An expression as input
$g(x)=2x^2+1$. Find $g(a+1)$.

$g(a+1)=2(a+1)^2+1=2a^2+4a+3$.
:::

:::example In a real situation
$h(t)=-5t^2+20t$ gives the height of a ball, in meters, after $t$ seconds. $h(3)=-45+60=15$. This means that the ball is 15 meters high after 3 seconds.
:::

## Guided practice

Use the graph.

1. What is $f(3)$?
2. For which two $x$-values is $f(x)=-3$?

:::answer Check your work
1: 0. 2: draw a line at height $-3$. It meets the graph at $x=0$ and $x=2$.
:::

## Independent practice

1. $p(x)=x^3-2x$. Find $p(-2)$.
2. $q(x)=\sqrt{x+5}$. For which $x$ is $q(x)=4$?
3. $f(x)=3x-1$ and $g(x)=x^2$. Find $g(f(2))$.

:::answer Check your work
1: $-8+4=-4$. 2: $x+5=16$, so $x=11$. 3: $f(2)=5$ and $g(5)=25$.
:::

## SAT strategy

Under the question, write "in" or "out" next to each number. A question such as "$f(2)=7$. What does this mean?" is then easy: input 2, output 7, each with its unit from the text.

:::tip Calculator technique
Type `f(x)=x^2-4x` in one line and `f(-3)` in the next. The calculator gives the value and handles the brackets. To solve $f(x)=12$, also graph `y=12` and click the crossing points.
:::

:::warning Common mistakes
- Reading $f(3)$ as $f$ times 3.
- Writing $-3^2$ for $(-3)^2$. The first is $-9$, the second $9$.
- Finding $f(5)$ when the question says $f(x)=5$.
:::

:::challenge Take it further
$f(x)=x^2+c$, and $f(3)=2\cdot f(1)$. Find $c$.
:::
:::answer Solution
$9+c=2(1+c)=2+2c$, so $c=7$. Check: $f(3)=16$ and $f(1)=8$. ✓
:::

## Summary

- Brackets hold the input; $f(x)$ is the output.
- On a graph: input on the $x$-axis, output on the $y$-axis.
- Put negative inputs in brackets.

## Practice assignment

$f(x)=x^2-6x+5$. (a) Find $f(0)$, $f(-1)$ and $f(4)$. (b) Find the zeros of $f$. (c) Solve $f(x)=12$. (d) Find $f(a+2)$ and simplify. (e) The area of a square garden is $A(s)=s^2$: explain $A(7)=49$ in a sentence with units.
--- quiz
Q easy: The function $f$ is defined by $f(x)=x^2+3x$. What is the value of $f(4)$?
+ 28
- 16
- 19
- 24
? 16+12
> $4^2+3\cdot 4=16+12=28$.
Q easy: The function $g$ is defined by $g(x)=10-x^2$. What is the value of $g(-2)$?
+ 6
- 14
- 8
- $-6$
? 10-(-2)**2
> $(-2)^2=4$ and $10-4=6$.
Q easy: The graph of $y=f(x)$ passes through the point $(5,-2)$. Which statement must be true?
+ $f(5)=-2$
- $f(-2)=5$
- $f(5)=2$
- $f(x)=-2x+5$
> The first coordinate is the input and the second is the output.
Q easy: The function $P(t)$ gives the number of people in a museum $t$ hours after it opens. What does $P(3)=240$ mean?
+ 3 hours after opening, 240 people are in the museum.
- 240 hours after opening, 3 people are in the museum.
- In every hour, 240 people come.
- The number of people is 3 times as large as at the start.
> The input 3 is a time in hours, and the output 240 is a number of people.
Q medium: The table shows values of the function $f$.

| $x$ | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| $f(x)$ | 3 | 4 | 1 | 2 |

What is the value of $f(f(2))$?
+ 2
- 4
- 1
- 8
? {1:3,2:4,3:1,4:2}[{1:3,2:4,3:1,4:2}[2]]
> $f(2)=4$, and then $f(4)=2$.
Q medium: The graph of $y=f(x)$ is shown.

![The graph of a parabola through (-1, 0), (0, -3), (1, -4) and (3, 0)](/course-img/digital-sat-math/3-5-function.svg)

How many solutions does the equation $f(x)=-4$ have?
+ 1
- 0
- 2
- 3
? len(solve(x**2-2*x-3+4,x))
> $-4$ is the lowest point of the graph. A horizontal line at this height touches it once, at $x=1$.
Q medium: The function $h$ is defined by $h(x)=\sqrt{3x+1}$. For which value of $x$ is $h(x)=7$?
+ 16
- $\sqrt{22}$
- 48
- 2
? solve(3*x+1-49,x)[0]
> 7 is the output: $3x+1=49$, so $x=16$. The value $\sqrt{22}$ is $h(7)$.
Q medium: The function $f$ is defined by $f(x)=x^2-5$. Which expression is equal to $f(x+2)$?
+ $x^2+4x-1$
- $x^2-3$
- $x^2-1$
- $x^2+4x-5$
? eq((x+2)**2-5,x**2+4*x-1)
> $(x+2)^2-5=x^2+4x+4-5=x^2+4x-1$.
Q hard: The function $f$ is defined by $f(x)=ax^2+3$, where $a$ is a constant. If $f(2)=23$, what is the value of $f(-1)$?
+ 8
- $-2$
- 5
- 13
? Rational(23-3,4)+3
> $4a+3=23$ gives $a=5$. Then $f(-1)=5\cdot 1+3=8$.
Q hard: The functions $f$ and $g$ are defined by $f(x)=2x-3$ and $g(x)=x^2+1$. For which positive value of $x$ is $g(f(x))=50$?
+ 5
- 7
- 2
- 11
? max(solve((2*x-3)**2+1-50,x))
> $(2x-3)^2+1=50$ gives $2x-3=7$ or $2x-3=-7$. So $x=5$ or $x=-2$.
Q easy num: The function $k$ is defined by $k(x)=2x^3$. What is the value of $k(3)$?
+ 54
? 2*27
> $2\cdot 3^3=2\cdot 27=54$. The power comes before the multiplication.
Q hard num: The function $f$ is defined by $f(x)=x^2+bx+4$, where $b$ is a constant. If $f(3)=f(5)$, what is the value of $b$?
+ -8
? solve(9+3*x-25-5*x,x)[0]
> $9+3b+4=25+5b+4$ gives $-16=2b$, so $b=-8$.
=== 3.6 Isolating quantities
minutes: 40
obj: Rearrange a formula for any of its letters
obj: Handle fractions, squares and roots in a formula
obj: Isolate a letter that appears twice by factoring
## Solving with letters

"Which equation expresses $r$ in terms of $A$?" You solve exactly as you do with numbers. The other letters are only numbers whose value you do not know.

**Before you start:** finish lesson 1.1.

## The idea

:::definition Undo in reverse order
| What was done to the letter | How to undo it |
|---|---|
| $+\,b$ | subtract $b$ |
| $\times\,a$ | divide by $a$ |
| $\div\,a$ | multiply by $a$ |
| squared | take the square root |
| square root | square |
:::

:::key The letter appears twice?
1. Bring all terms with the letter to one side.
2. **Factor** the letter out.
3. Divide by the bracket.
:::

## Worked examples

:::example Two steps
Solve $P=2l+2w$ for $w$.

$P-2l=2w$, so $w=\dfrac{P-2l}{2}$. The same answer can be written as $\dfrac P2-l$.
:::

:::example A square
$V=\frac13\pi r^2h$ with $r>0$. Solve for $r$.

1. Multiply by 3: $3V=\pi r^2h$.
2. Divide by $\pi h$: $r^2=\dfrac{3V}{\pi h}$.
3. $r=\sqrt{\dfrac{3V}{\pi h}}$
:::

:::example The letter appears twice
Solve $ax=bx+c$ for $x$.

$ax-bx=c$, so $x(a-b)=c$ and $x=\dfrac{c}{a-b}$.
:::

## Guided practice

1. Solve $d=rt$ for $t$.
2. Solve $y=mx+b$ for $m$.
3. Solve $F=\frac95C+32$ for $C$.

:::answer Check your work
1: $t=\frac dr$. 2: $m=\frac{y-b}{x}$. 3: $C=\frac59(F-32)$.
:::

## Independent practice

1. Solve $E=\frac12mv^2$ for $m$.
2. Solve $T=2\sqrt{L}$ for $L$.
3. Solve $S=\frac{a}{1-r}$ for $r$.

:::answer Check your work
1: $m=\frac{2E}{v^2}$. 2: $\frac T2=\sqrt L$, so $L=\frac{T^2}{4}$. 3: $1-r=\frac aS$, so $r=1-\frac aS$.
:::

## SAT strategy

Not sure? Use easy numbers. For $P=2l+2w$ take $l=3$ and $w=5$, so $P=16$. Put $P=16$ and $l=3$ into the choices. Only the right one gives 5.

:::tip Calculator technique
Here, too, numbers are the best use of the calculator. Save your test values as `P=16` and `l=3`, then type the choices one below the other and see which gives $w$.
:::

:::warning Common mistakes
- Dividing only one term: from $2w=P-2l$ you get $\frac P2-l$, not $\frac P2-2l$.
- Taking the square root before the square stands alone.
- Leaving the letter on both sides, as in $x=\frac{bx+c}{a}$.
:::

:::challenge Take it further
Solve $\dfrac1f=\dfrac1a+\dfrac1b$ for $b$.
:::
:::answer Solution
$\dfrac1b=\dfrac1f-\dfrac1a=\dfrac{a-f}{af}$, so $b=\dfrac{af}{a-f}$.
:::

## Summary

- Treat the other letters like numbers.
- Undo in reverse order.
- A letter that appears twice: collect, factor, divide.

## Practice assignment

Solve for the letter in brackets: (a) $A=\frac12bh$ $(h)$; (b) $v=u+at$ $(a)$; (c) $A=\pi r^2$ $(r>0)$; (d) $3x+ky=12$ $(y)$; (e) $pq=p+q$ $(p)$. Test (a) and (d) with numbers of your choice.
--- quiz
Q easy: The formula $A=lw$ gives the area of a rectangle. Which equation expresses $w$ in terms of $A$ and $l$?
+ $w=\dfrac{A}{l}$
- $w=Al$
- $w=\dfrac{l}{A}$
- $w=A-l$
> Divide both sides by $l$.
Q easy: If $y=x-7$, which equation expresses $x$ in terms of $y$?
+ $x=y+7$
- $x=y-7$
- $x=7-y$
- $x=-7y$
? solve(y-x+7,x)[0]==y+7
> Add 7 to both sides.
Q easy: The formula $C=5n+12$ gives the cost of an order of $n$ items. Which equation expresses $n$ in terms of $C$?
+ $n=\dfrac{C-12}{5}$
- $n=\dfrac{C}{5}-12$
- $n=\dfrac{C+12}{5}$
- $n=5(C-12)$
? eq(solve(y-5*x-12,x)[0],(y-12)/5)
> Subtract 12 first, then divide everything by 5.
Q easy: If $\dfrac{x}{a}=b$ and $a\ne 0$, which equation expresses $x$ in terms of $a$ and $b$?
+ $x=ab$
- $x=\dfrac{b}{a}$
- $x=\dfrac{a}{b}$
- $x=a+b$
> Multiply both sides by $a$.
Q medium: The formula $s=\frac12at^2$ is given, where all letters are positive. Which equation expresses $t$ in terms of $s$ and $a$?
+ $t=\sqrt{\dfrac{2s}{a}}$
- $t=\dfrac{\sqrt{2s}}{a}$
- $t=\sqrt{\dfrac{s}{2a}}$
- $t=\dfrac{2s}{a}$
? 18==Rational(1,2)*4*sqrt(Rational(2*18,4))**2
> $2s=at^2$, so $t^2=\frac{2s}{a}$. Then take the square root of the whole fraction.
Q medium: If $4x+3y=24$, which equation expresses $y$ in terms of $x$?
+ $y=8-\dfrac{4}{3}x$
- $y=24-4x$
- $y=8-4x$
- $y=8+\dfrac{4}{3}x$
? eq(solve(4*x+3*y-24,y)[0],8-4*x/3)
> $3y=24-4x$. Divide **both** terms by 3.
Q medium: If $\sqrt{x-3}=k$, where $k>0$, which equation expresses $x$ in terms of $k$?
+ $x=k^2+3$
- $x=(k+3)^2$
- $x=k^2-3$
- $x=\sqrt{k}+3$
? solve(x-3-25,x)[0]==5**2+3
> Square both sides: $x-3=k^2$. Then add 3.
Q medium: The formula $I=\dfrac{V}{R}$ relates current, voltage and resistance. Which equation expresses $R$ in terms of $V$ and $I$?
+ $R=\dfrac{V}{I}$
- $R=VI$
- $R=\dfrac{I}{V}$
- $R=V-I$
? Rational(12,4)==3 and Rational(12,3)==4
> Multiply by $R$: $IR=V$. Then divide by $I$.
Q hard: If $mx+5=nx-3$ and $m\ne n$, which equation expresses $x$ in terms of $m$ and $n$?
+ $x=\dfrac{8}{n-m}$
- $x=\dfrac{8}{m-n}$
- $x=\dfrac{2}{n-m}$
- $x=\dfrac{nx-8}{m}$
? solve(2*x+5-(6*x-3),x)[0]==Rational(8,6-2)
> $8=nx-mx=x(n-m)$, so $x=\frac{8}{n-m}$.
Q hard: If $y=\dfrac{3x}{x+2}$, which equation expresses $x$ in terms of $y$?
+ $x=\dfrac{2y}{3-y}$
- $x=\dfrac{2y}{y-3}$
- $x=\dfrac{y+2}{3y}$
- $x=\dfrac{2}{3-y}$
? eq(solve(y*(x+2)-3*x,x)[0],2*y/(3-y))
> $xy+2y=3x$, so $2y=3x-xy=x(3-y)$. Divide by $3-y$.
Q medium num: The formula $F=\frac95C+32$ converts degrees Celsius to degrees Fahrenheit. What is $C$ when $F=77$?
+ 25
? Rational(5,9)*(77-32)
> $C=\frac59(77-32)=\frac59\cdot 45=25$.
Q hard num: If $\dfrac{a-b}{b}=\dfrac{3}{4}$, what is the value of $\dfrac{a}{b}$?
+ 7/4
? Rational(3,4)+1
> $\frac{a-b}{b}=\frac ab-1$. So $\frac ab=1+\frac34=\frac74$.
=== 3.7 Solving quadratic equations
minutes: 60
obj: Solve by factoring, by square roots and with the quadratic formula
obj: Use the discriminant to count the solutions
obj: Find the sum and product of the solutions without solving
## Up to two answers

A quadratic equation has an $x^2$ in it. It can have two, one or no real solutions. The SAT asks for the solutions, for their number or for their sum, and each has a quick way.

**Before you start:** finish lessons 3.1 and 3.2.

## The idea

First bring everything to one side: $ax^2+bx+c=0$.

:::definition Three methods
| Method | Best when | Example |
|---|---|---|
| Factoring | easy numbers | $(x-2)(x+5)=0$ |
| Square roots | no $x$ term | $x^2=40$ |
| Formula | always works | below |

$$x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$$
:::

:::key The discriminant $D=b^2-4ac$
- $D>0$: two real solutions
- $D=0$: exactly one
- $D<0$: no real solution

**Sum** of the solutions: $-\dfrac ba$. **Product:** $\dfrac ca$.
:::

## Worked examples

:::example Factoring
$x^2=3x+10$

1. $x^2-3x-10=0$
2. $(x-5)(x+2)=0$
3. $x=5$ or $x=-2$, because a product is 0 only when one factor is 0.
:::

:::example Square roots
$2(x-3)^2=50$. Then $(x-3)^2=25$, so $x-3=\pm5$. The solutions are $8$ and $-2$. Do not forget the $\pm$.
:::

:::example The formula
$2x^2-6x+1=0$: $a=2$, $b=-6$, $c=1$.

$x=\dfrac{6\pm\sqrt{36-8}}{4}=\dfrac{6\pm\sqrt{28}}{4}=\dfrac{3\pm\sqrt7}{2}$
:::

## Guided practice

1. Solve $x^2+7x+12=0$.
2. How many real solutions does $x^2+2x+5=0$ have?
3. What is the sum of the solutions of $x^2-9x+4=0$?

:::answer Check your work
1: $(x+3)(x+4)=0$, so $-3$ and $-4$. 2: $D=4-20=-16<0$, so none. 3: $-\frac{-9}{1}=9$.
:::

## Independent practice

1. Solve $3x^2=75$.
2. Solve $x^2-6x=0$.
3. For which $c$ does $x^2+10x+c=0$ have exactly one solution?

:::answer Check your work
1: $x=\pm5$. 2: $x(x-6)=0$, so $0$ and $6$. Dividing by $x$ would lose the solution 0. 3: $100-4c=0$, so $c=25$.
:::

## SAT strategy

Read what is asked. "How many solutions?" needs only the discriminant. "The sum of the solutions" needs only $-\frac ba$. Solving the equation in full costs a minute that you can save.

:::tip Calculator technique
Bring everything to one side and graph it: the $x$-intercepts are the solutions. Two intercepts mean two solutions, touching the axis means one, and missing it means none. For an unknown constant, make a slider and move it until the graph just touches the axis.
:::

:::warning Common mistakes
- Factoring before one side is 0: $(x-2)(x+1)=4$ does **not** give $x-2=4$.
- Forgetting the negative square root.
- Taking $b$ without its sign in the formula.
:::

:::challenge Take it further
The solutions of $x^2-8x+k=0$ differ by 2. Find $k$.
:::
:::answer Solution
The sum is 8 and the difference is 2, so the solutions are 5 and 3. Then $k=5\cdot 3=15$.
:::

## Summary

- One side must be 0 before you factor.
- Discriminant: positive two, zero one, negative none.
- Sum $-\frac ba$, product $\frac ca$.

## Practice assignment

Solve and check by substituting: (a) $x^2-x-20=0$; (b) $4x^2-9=0$; (c) $x^2+4x-3=0$ with the formula; (d) $2x^2+5x-3=0$. (e) Find all $k$ for which $x^2+kx+9=0$ has exactly one real solution.
--- quiz
Q easy: What are the solutions to $(x-4)(x+9)=0$?
+ 4 and $-9$
- $-4$ and 9
- 4 and 9
- $-4$ and $-9$
? sorted(solve((x-4)*(x+9),x))==[-9,4]
> A product is 0 when one factor is 0: $x-4=0$ or $x+9=0$.
Q easy: What is the positive solution to $x^2-4x-21=0$?
+ 7
- 3
- 21
- 4
? max(solve(x**2-4*x-21,x))
> $(x-7)(x+3)=0$, so $x=7$ or $x=-3$.
Q easy: What are all solutions to $5x^2=80$?
+ 4 and $-4$
- 4 only
- 16 and $-16$
- 8 and $-8$
? sorted(solve(5*x**2-80,x))==[-4,4]
> $x^2=16$, so $x=\pm4$.
Q easy: What are the solutions to $x^2+5x=0$?
+ 0 and $-5$
- $-5$ only
- 0 and 5
- 5 only
? sorted(solve(x**2+5*x,x))==[-5,0]
> $x(x+5)=0$. Dividing by $x$ would lose the solution 0.
Q medium: How many real solutions does $3x^2-4x+2=0$ have?
+ Zero
- Exactly one
- Exactly two
- Infinitely many
? 16-24<0
> The discriminant is $(-4)^2-4\cdot 3\cdot 2=16-24=-8$, which is negative.
Q medium: What are the solutions to $x^2-6x+7=0$?
+ $3\pm\sqrt{2}$
- $-3\pm\sqrt{2}$
- $6\pm\sqrt{8}$
- $3\pm\sqrt{7}$
? sorted(solve(x**2-6*x+7,x))==sorted([3-sqrt(2),3+sqrt(2)])
> $x=\frac{6\pm\sqrt{36-28}}{2}=\frac{6\pm2\sqrt2}{2}=3\pm\sqrt2$.
Q medium: What is the product of the solutions to $4x^2-12x+5=0$?
+ $\frac{5}{4}$
- 3
- 5
- $-\frac{5}{4}$
? prod(solve(4*x**2-12*x+5,x))
> The product is $\frac ca=\frac54$. The sum would be 3.
Q medium: What is the negative solution to $(x+1)^2=36$?
+ $-7$
- $-5$
- $-6$
- $-37$
? min(solve((x+1)**2-36,x))
> $x+1=\pm6$, so $x=5$ or $x=-7$.
Q hard: The equation $x^2+kx+16=0$ has two different real solutions, where $k$ is a positive integer. What is the least possible value of $k$?
+ 9
- 8
- 4
- 17
? min(k for k in range(1,60) if k*k-64>0)
> $k^2-64>0$ means $k>8$. For $k=8$ there is exactly one solution, so the least integer is 9.
Q hard: One solution to $2x^2+bx-20=0$ is 4, where $b$ is a constant. What is the other solution?
+ $-\frac{5}{2}$
- $-5$
- $\frac{5}{2}$
- $-3$
? Rational(-20,2)/4
> The product of the solutions is $\frac{-20}{2}=-10$. So the other one is $-10\div 4=-\frac52$.
Q medium num: What is the sum of the solutions to $5x^2-35x+11=0$?
+ 7
? Rational(35,5)
> The sum is $-\frac ba=\frac{35}{5}=7$.
Q hard num: The solutions to $x^2-10x+c=0$ are $5+\sqrt{3}$ and $5-\sqrt{3}$, where $c$ is a constant. What is the value of $c$?
+ 22
? expand((5+sqrt(3))*(5-sqrt(3)))
> $c$ is the product: $(5+\sqrt3)(5-\sqrt3)=25-3=22$.
