# Review the notes

SOH-CAH-TOA works only in right triangles. These two laws work in **every** triangle. Read these notes first, practise with the interactive sheet, then take the topic quiz. You need a calculator set to **degrees**.

## 1. Name the sides

Side $a$ is opposite $\angle A$, side $b$ is opposite $\angle B$, and side $c$ is opposite $\angle C$.

![Triangle ABC with sides a, b, and c opposite the angles](/course-img/geometry/law-triangle.svg)

## 2. Law of Sines

:::key Law of Sines
$$\frac{\sin A}{a} = \frac{\sin B}{b} = \frac{\sin C}{c}$$
:::

Use it when you know a side **and** the angle opposite it.

:::example Find a side
**Given:** $m\angle A = 48^\circ$, $a = 16$, and $m\angle B = 71^\circ$

**Objective:** Find $b$ to the nearest tenth.

**Strategy:** You know $a$ and $\angle A$, so use the Law of Sines.

**Calculation:**

$$\frac{\sin 48^\circ}{16} = \frac{\sin 71^\circ}{b}$$
$$b = \frac{16 \sin 71^\circ}{\sin 48^\circ} \approx 20.4$$

**Final answer:** $b \approx 20.4$
:::

If you need the third angle, subtract from $180^\circ$ first.

## 3. Law of Cosines

:::key Law of Cosines
$$c^2 = a^2 + b^2 - 2ab \cos C$$
:::

$\angle C$ is **between** sides $a$ and $b$, and $c$ is opposite it. If $\angle C = 90^\circ$, then $\cos C = 0$ and you get the Pythagorean Theorem.

:::example Find an angle from three sides
**Given:** $a = 8$, $b = 11$, and $c = 14$

**Objective:** Find $m\angle C$ to the nearest tenth of a degree.

**Strategy:** Three sides are known, so use the Law of Cosines.

**Calculation:**

$$14^2 = 8^2 + 11^2 - 2(8)(11) \cos C$$
$$196 = 185 - 176 \cos C$$
$$\cos C = -0.0625$$

**Final answer:** $m\angle C = \cos^{-1}(-0.0625) \approx 93.6^\circ$
:::

:::warning Order of operations
Multiply $2ab \cos C$ first. Then subtract. $185 - 176 \cos C$ is **not** $9 \cos C$.
:::

## 4. Which law?

| You know | Use |
|---|---|
| Two angles and any side | Law of Sines |
| Two sides and an angle opposite one of them | Law of Sines |
| Two sides and the angle between them | Law of Cosines |
| Three sides | Law of Cosines |

When you know two sides and an angle that is **not** between them, two different triangles are sometimes possible. A figure tells you which one is meant.

## Quick review

Answer each question in your head, then open the answer.

**1.** You know $a$, $b$, and $\angle C$. Which law do you use?

:::answer
The Law of Cosines, because $\angle C$ is between $a$ and $b$.
:::

**2.** $\angle A = 90^\circ$ and $\angle B = 30^\circ$. What is $\frac{b}{a}$?

:::answer
$\frac{\sin 30^\circ}{\sin 90^\circ} = \frac{1}{2}$
:::

**3.** $\cos C$ is negative. Is $\angle C$ acute or obtuse?

:::answer
Obtuse.
:::

# Practise with the interactive sheet

Change a triangle and watch the ratios stay equal, then choose the right law. A wrong try gives a hint, and you can repeat any part as often as you like. When you are ready, take the topic quiz below. **80% or more finishes this lesson.**

[Interactive practice sheet: Laws of sines and cosines](/worksheets/geometry/laws-sines-cosines)
