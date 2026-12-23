# Review the notes

A **coordinate proof** uses formulas to prove facts about a figure. Read these notes first, practise with the interactive sheet, then take the topic quiz.

## 1. Plan the proof

1. Plot and label the points.
2. Choose the formula you need.
3. Calculate.
4. Write a final sentence: say **what** you proved and **why**.

| To prove | Use |
|---|---|
| Two sides are congruent | Distance formula |
| Two sides are perpendicular | Slope formula |
| A point is a midpoint | Midpoint formula |
| A right triangle | Slopes, or distances with $a^2 + b^2 = c^2$ |

## 2. Isosceles or scalene

:::example Prove that a triangle is isosceles
**Given:** $D(-1, 5)$, $E(-4, -1)$, and $F(5, 2)$

**Objective:** Prove that $\triangle DEF$ is isosceles.

**Strategy:** Find the three lengths.

**Calculation:**

$$DE = \sqrt{(-3)^2 + (-6)^2} = \sqrt{45}$$
$$DF = \sqrt{6^2 + (-3)^2} = \sqrt{45}$$
$$EF = \sqrt{9^2 + 3^2} = \sqrt{90}$$

**Final answer:** $DE = DF$, so $\triangle DEF$ is isosceles, because it has two congruent sides.
:::

If all three lengths are different, the triangle is **scalene**.

## 3. Right triangles

![PQ has slope 2, and PR has slope −1/2](/course-img/geometry/proof-right-triangle.svg)

**With slopes:** $2 \cdot \left(-\frac{1}{2}\right) = -1$, so $\overline{PQ} \perp \overline{PR}$. Then $\angle P$ is a right angle, and $\triangle PQR$ is a right triangle.

**With distances:** $PQ^2 = 3^2 + 6^2 = 45$, $PR^2 = 4^2 + 2^2 = 20$, and $QR^2 = 7^2 + 4^2 = 65$. Since $45 + 20 = 65$, the triangle is right.

:::warning Finish the proof
Numbers alone are not a proof. End with a sentence such as "The slopes are negative reciprocals, so the sides are perpendicular."
:::

## 4. Midsegments

:::key Triangle Midsegment Theorem
The segment that joins the midpoints of two sides of a triangle is **parallel** to the third side and **half** as long.
:::

To prove a fact for **every** triangle, use letters. Put one corner at $(0, 0)$ and one side on the x-axis. Coordinates such as $2a$ and $2b$ keep the midpoints free of fractions.

## Quick review

Answer each question in your head, then open the answer.

**1.** Which formula shows that two sides are congruent?

:::answer
The distance formula.
:::

**2.** Two sides of a triangle have slopes $\frac{3}{5}$ and $-\frac{5}{3}$. What kind of triangle is it?

:::answer
A right triangle, because the slopes are negative reciprocals.
:::

**3.** The third side of a triangle is 14. How long is the midsegment parallel to it?

:::answer
$7$
:::

# Practise with the interactive sheet

Drag the corners of a triangle, prove a right angle two ways, and write a coordinate proof. A wrong try gives a hint, and you can repeat any part as often as you like. When you are ready, take the topic quiz below. **80% or more finishes this lesson.**

[Interactive practice sheet: Coordinate triangle proofs](/worksheets/geometry/triangle-proofs)
