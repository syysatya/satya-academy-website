# Review the notes

A triangle has several kinds of special lines. Each kind meets at one point, called a **point of concurrency**. Read these notes first, practise with the interactive sheet, then take the topic quiz.

## 1. Perpendicular bisectors and the circumcenter

:::key Perpendicular Bisector Theorem
A point on the perpendicular bisector of a segment is the same distance from both endpoints. The converse is also true.
:::

The three perpendicular bisectors of a triangle meet at the **circumcenter**. It is the same distance from all three **vertices**, so it is the center of the circle through them.

![R is the circumcenter: RA = RB = RC](/course-img/geometry/center-circum.svg)

The circumcenter is inside an acute triangle, on the hypotenuse of a right triangle, and outside an obtuse triangle.

## 2. Angle bisectors and the incenter

The three angle bisectors meet at the **incenter**. It is the same distance from all three **sides**, and it is always inside the triangle.

![P is the incenter: the circle touches all three sides](/course-img/geometry/center-in.svg)

:::example Use the incenter
**Given:** $P$ is the incenter of a triangle. Its distances to two sides are $4x - 1$ and $2x + 13$.

**Objective:** Find its distance to the third side.

**Strategy:** The incenter is the same distance from every side.

**Calculation:**

$$4x - 1 = 2x + 13$$
$$x = 7$$

**Final answer:** The distance is $4(7) - 1 = 27$. Check: $2(7) + 13 = 27$.
:::

## 3. Medians and the centroid

A **median** joins a vertex to the midpoint of the opposite side. The three medians meet at the **centroid**, the point where a flat triangle balances.

![G is the centroid. D, E, and F are midpoints](/course-img/geometry/center-centroid.svg)

:::key Centroid Theorem
The centroid is two-thirds of the way from each vertex to the midpoint of the opposite side:

$$AG = \frac{2}{3} AE$$

So the part near the vertex is **twice** as long as the part near the side: $AG = 2 \cdot GE$.
:::

:::example Use the centroid
**Given:** $G$ is the centroid and $AE = 36$.

**Objective:** Find $AG$ and $GE$.

**Strategy:** Use the Centroid Theorem.

**Calculation:** $AG = \frac{2}{3}(36) = 24$ and $GE = 36 - 24 = 12$.

**Final answer:** $AG = 24$ and $GE = 12$. Check: $24 = 2 \times 12$.
:::

## 4. Altitudes and the orthocenter

An **altitude** goes from a vertex to the line containing the opposite side and meets it at a right angle. The lines containing the altitudes meet at the **orthocenter**.

![H is the orthocenter](/course-img/geometry/center-ortho.svg)

The orthocenter can be inside the triangle, outside it, or at the vertex of a right angle.

## 5. All four together

| Lines | Meet at the... | Special fact |
|---|---|---|
| Perpendicular bisectors | Circumcenter | Same distance from the vertices |
| Angle bisectors | Incenter | Same distance from the sides |
| Medians | Centroid | Two-thirds of the way along each median |
| Altitudes | Orthocenter | No distance rule |

:::warning Median, altitude, or perpendicular bisector?
- A **median** goes through a vertex and a midpoint.
- An **altitude** goes through a vertex and forms a right angle.
- A **perpendicular bisector** goes through a midpoint and forms a right angle. It does not have to go through a vertex.
:::

## Quick review

Answer each question in your head, then open the answer.

**1.** Which two centers are always inside the triangle?

:::answer
The incenter and the centroid.
:::

**2.** $G$ is the centroid and $GE = 5$. What is $AG$?

:::answer
$10$, because $AG = 2 \cdot GE$.
:::

**3.** Which center would you use to place a well the same distance from three houses?

:::answer
The circumcenter. The houses are the vertices.
:::

# Practise with the interactive sheet

Drag a triangle to see how each center moves, then find missing lengths. A wrong try gives a hint, and you can repeat any part as often as you like. When you are ready, take the topic quiz below. **80% or more finishes this lesson.**

[Interactive practice sheet: Triangle bisectors and centers](/worksheets/geometry/centers)
