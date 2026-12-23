# Review the notes

Two triangles are **congruent** when they have exactly the same shape and size. Read these notes first, practise with the interactive sheet, then take the topic quiz.

## 1. Corresponding parts

![Matching marks show the corresponding parts of triangles ABC and DEF](/course-img/geometry/cong-corresponding.svg)

$\triangle ABC \cong \triangle DEF$ means six things at once:

| Angles | Sides |
|---|---|
| $\angle A \cong \angle D$ | $\overline{AB} \cong \overline{DE}$ |
| $\angle B \cong \angle E$ | $\overline{BC} \cong \overline{EF}$ |
| $\angle C \cong \angle F$ | $\overline{AC} \cong \overline{DF}$ |

:::warning The order of the letters matters
In a congruence statement, matching vertices must be in matching positions. $\triangle ABC \cong \triangle DEF$ and $\triangle BCA \cong \triangle EFD$ say the same thing, but $\triangle ABC \cong \triangle EFD$ does not.
:::

## 2. Two shortcuts: SSS and SAS

You do not need all six facts. Three well-chosen ones are enough.

![SSS uses three sides, and SAS uses two sides and the angle between them](/course-img/geometry/cong-sss-sas.svg)

:::key SSS Congruence Postulate
If three sides of one triangle are congruent to three sides of another, then the triangles are congruent.
:::

:::key SAS Congruence Postulate
If two sides and the **included angle** of one triangle are congruent to two sides and the included angle of another, then the triangles are congruent.
:::

The **included angle** is the angle between the two sides. For $\overline{AB}$ and $\overline{AC}$, it is $\angle A$.

## 3. Writing a proof

Look for parts that are congruent without being given:

- a **shared side**, by the Reflexive Property
- **vertical angles**, where two lines cross

:::example A shared side
**Given:** $\overline{PQ} \cong \overline{PS}$, and $\overrightarrow{PR}$ bisects $\angle QPS$.

**Prove:** $\triangle PQR \cong \triangle PSR$

| Statements | Reasons |
|---|---|
| 1. $\overline{PQ} \cong \overline{PS}$, and $\overrightarrow{PR}$ bisects $\angle QPS$ | 1. Given |
| 2. $\angle QPR \cong \angle SPR$ | 2. Definition of angle bisector |
| 3. $\overline{PR} \cong \overline{PR}$ | 3. Reflexive Property |
| 4. $\triangle PQR \cong \triangle PSR$ | 4. SAS Congruence Postulate |
:::

## 4. On the coordinate plane

Count squares to find the lengths of horizontal and vertical sides. Horizontal and vertical lines meet at right angles, so SAS often works.

:::example Compare two right triangles
**Given:** $\triangle ABC$ has vertices $A(0, 0)$, $B(5, 0)$, $C(0, 2)$. $\triangle DEF$ has vertices $D(8, 1)$, $E(8, 6)$, $F(6, 1)$.

**Objective:** Decide if the triangles are congruent.

**Strategy:** Compare the two sides at each right angle.

**Final answer:** $AB = DE = 5$, $AC = DF = 2$, and $\angle A$ and $\angle D$ are right angles. So $\triangle ABC \cong \triangle DEF$ by SAS.
:::

## Quick review

Answer each question in your head, then open the answer.

**1.** $\triangle RST \cong \triangle XYZ$. Which side matches $\overline{RT}$?

:::answer
$\overline{XZ}$, the first and third letters.
:::

**2.** Which angle is included between $\overline{DE}$ and $\overline{EF}$?

:::answer
$\angle E$.
:::

**3.** Two triangles have two pairs of congruent sides and a pair of congruent angles that are **not** between them. Can you use SAS?

:::answer
No. The angle must be between the two sides.
:::

# Practise with the interactive sheet

Match parts, drag a point to build a congruent triangle, and complete proofs. A wrong try gives a hint, and you can repeat any part as often as you like. When you are ready, take the topic quiz below. **80% or more finishes this lesson.**

[Interactive practice sheet: SSS and SAS congruence](/worksheets/geometry/sss-sas)
