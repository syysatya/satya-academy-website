# Review the notes

Rigid motions give a clear test for congruence. Read these notes first, practise with the interactive sheet, then take the topic quiz.

## 1. The meaning of congruent

:::key Congruent figures
Two figures are **congruent** if a sequence of **rigid motions** maps one exactly onto the other.
:::

Reflections, translations, and rotations are rigid motions. Enlarging, shrinking, and stretching are **not** rigid motions, because they change lengths.

![Triangle ABC turns 90 degrees, then slides onto triangle RST](/course-img/geometry/move-congruence.svg)

In the figure, $\triangle ABC$ is rotated $90^\circ$ counterclockwise about the origin (dashed), then translated along $(-1, -6)$. It lands on $\triangle RST$, so $\triangle ABC \cong \triangle RST$.

## 2. Congruence statements

The order of the letters shows which points match. $\triangle ABC \cong \triangle RST$ means

$$A \to R \qquad B \to S \qquad C \to T$$

- $\triangle BCA \cong \triangle STR$ is also correct. Both names changed in the same way.
- $\triangle ABC \cong \triangle SRT$ is **not** correct, because $A$ does not match $S$.

Matching sides and angles are congruent: $\overline{AB} \cong \overline{RS}$ and $\angle C \cong \angle T$.

## 3. Find a sequence

1. **Compare the orientation.** If the order of the letters is reversed, use a reflection.
2. **Compare the direction.** If the figure faces another way, use a rotation.
3. **Slide.** Use one pair of matching points to find the translation vector.
4. **Check** the other points.

:::example Show that two segments are congruent
**Given:** $A(1, 2)$, $B(4, 3)$, $C(-1, 7)$, and $D(-4, 8)$

**Objective:** Find a sequence that maps $\overline{AB}$ onto $\overline{CD}$.

**Strategy:** $\overline{AB}$ goes 3 right and 1 up. $\overline{CD}$ goes 3 left and 1 up. Reflect across the y-axis first.

**Calculation:**

$$A(1, 2) \to A'(-1, 2) \qquad B(4, 3) \to B'(-4, 3)$$

From $A'(-1, 2)$ to $C(-1, 7)$ is the vector $(0, 5)$. Check: $B'(-4, 3) \to (-4, 8)$, which is $D$.

**Final answer:** Reflect across the y-axis, then translate along $(0, 5)$. So $\overline{AB} \cong \overline{CD}$.
:::

:::warning More than one answer
Different sequences can map the same figures. You only need **one** sequence of rigid motions to prove congruence.
:::

## Quick review

Answer each question in your head, then open the answer.

**1.** Does the rule $(x, y) \to (x, 4y)$ give a congruent image?

:::answer
No. It stretches the figure up and down.
:::

**2.** $\triangle DEF \cong \triangle KLM$. Which side matches $\overline{EF}$?

:::answer
$\overline{LM}$
:::

**3.** Two figures have opposite orientation. Which motion must be in the sequence?

:::answer
A reflection. (A glide reflection also contains one.)
:::

# Practise with the interactive sheet

Step through a sequence of motions, match corners, and find the moves that map one figure onto another. A wrong try gives a hint, and you can repeat any part as often as you like. When you are ready, take the topic quiz below. **80% or more finishes this lesson.**

[Interactive practice sheet: Congruence through transformations](/worksheets/geometry/congruence-transformations)
