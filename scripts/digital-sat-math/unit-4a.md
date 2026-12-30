=== 4.1 Area and volume
minutes: 55
obj: Choose and use the right formula for area, surface and volume
obj: Break a composite figure into simple parts
obj: Say how area and volume change when lengths are scaled
## The formulas are given, the thinking is not

The SAT shows a reference sheet with the most important formulas. So these questions do not test your memory. They test whether you choose the right formula and put in the right lengths.

**Before you start:** you should be able to solve $3x^2=48$ and finish lesson 3.6.

## The idea

:::definition The formulas you need
| Figure | Formula |
|---|---|
| Rectangle | $A=lw$ |
| Triangle | $A=\frac12bh$ |
| Circle | $A=\pi r^2$, $C=2\pi r$ |
| Trapezoid | $A=\frac12(a+b)h$ |
| Box | $V=lwh$ |
| Cylinder | $V=\pi r^2h$ |
| Cone | $V=\frac13\pi r^2h$ |
| Pyramid | $V=\frac13lwh$ |
| Sphere | $V=\frac43\pi r^3$ |

The height is always **perpendicular** to the base.
:::

:::key Scaling
When every length is multiplied by $k$:
- lengths and perimeters are multiplied by $k$;
- areas are multiplied by $k^2$;
- volumes are multiplied by $k^3$.
:::

## Worked examples

:::example A composite figure
![A rectangle 10 wide and 6 high with a half circle on its right side](/course-img/digital-sat-math/4-1-composite.svg)

A rectangle is 10 meters by 6 meters, with a half circle on one short side.

1. Rectangle: $10\cdot 6=60$.
2. The half circle has the diameter 6, so $r=3$: $\frac12\pi\cdot 9=4.5\pi$.
3. Together: $60+4.5\pi\approx 74.1$ square meters.
:::

:::example Work backward
A cylinder has a volume of $200\pi$ and a height of 8. Find the radius.

$\pi r^2\cdot 8=200\pi$, so $r^2=25$ and $r=5$.
:::

:::example Surface area
A box is 3 by 4 by 5. It has three pairs of equal faces: $2(3\cdot 4+3\cdot 5+4\cdot 5)=2(12+15+20)=94$.
:::

## Guided practice

1. A circle has a circumference of $14\pi$. What is its area?
2. A triangle has an area of 30 and a base of 12. What is its height?
3. The sides of a square are tripled. By what factor does the area grow?

:::answer Check your work
1: $2\pi r=14\pi$, so $r=7$ and $A=49\pi$. 2: $\frac12\cdot 12h=30$, so $h=5$. 3: $3^2=9$.
:::

## Independent practice

1. Find the volume of a cone with radius 6 and height 10.
2. A cube has a surface area of 150. What is its volume?
3. A circular pond with radius 4 has a path 1 meter wide around it. Find the area of the path.

:::answer Check your work
1: $\frac13\pi\cdot 36\cdot 10=120\pi$. 2: $6s^2=150$, so $s=5$ and $V=125$. 3: $25\pi-16\pi=9\pi$.
:::

## SAT strategy

Before you calculate, write down whether the text gives a **radius or a diameter**. One of the wrong choices is nearly always the result with the wrong one. And look at the choices: if they contain $\pi$, do not multiply it out.

:::tip Calculator technique
To work backward, type the equation with $x$ for the unknown, such as `pi*x^2*8 = 200*pi`, and read the positive solution. The calculator knows `pi`.
:::

:::warning Common mistakes
- Using the diameter as the radius.
- Forgetting $\frac13$ for a cone or a pyramid.
- Doubling the area when the lengths are doubled. It becomes 4 times as large.
:::

:::challenge Take it further
A ball with radius 3 is put into a cylinder with radius 3 and height 6. What fraction of the cylinder does it fill?
:::
:::answer Solution
Ball: $\frac43\pi\cdot 27=36\pi$. Cylinder: $\pi\cdot 9\cdot 6=54\pi$. The fraction is $\frac{36}{54}=\frac23$.
:::

## Summary

- Radius or diameter? Decide first.
- Split a composite figure into parts, then add or subtract.
- Scaling by $k$: area $k^2$, volume $k^3$.

## Practice assignment

(a) Find the area of a trapezoid with parallel sides 7 and 11 and height 6. (b) A sphere has a volume of $288\pi$: find its radius. (c) A window is a square of side 80 centimeters with a half circle on top: find its area. (d) Two similar boxes have heights 4 and 10: what is the ratio of their volumes? Draw a sketch for each one.
--- quiz
Q easy: A triangle has a base of 14 centimeters and a height of 9 centimeters. What is its area, in square centimeters?
+ 63
- 126
- 23
- 31.5
? Rational(14*9,2)
> $\frac12\cdot 14\cdot 9=63$. The value 126 forgets the $\frac12$.
Q easy: A circle has a diameter of 10 inches. What is its area, in square inches?
+ $25\pi$
- $100\pi$
- $10\pi$
- $50\pi$
? 5**2==25
> The radius is 5, so $A=\pi\cdot 5^2=25\pi$.
Q easy: A box is 6 centimeters long, 5 centimeters wide and 4 centimeters high. What is its volume, in cubic centimeters?
+ 120
- 15
- 148
- 60
? 6*5*4
> $6\cdot 5\cdot 4=120$. The value 148 is the surface area.
Q easy: What is the circumference of a circle with a radius of 9?
+ $18\pi$
- $9\pi$
- $81\pi$
- $36\pi$
? 2*9==18
> $C=2\pi r=2\pi\cdot 9=18\pi$.
Q medium: A cylinder has a volume of $108\pi$ cubic inches and a height of 12 inches. What is its radius, in inches?
+ 3
- 9
- 4.5
- 6
? sqrt(Rational(108,12))
> $\pi r^2\cdot 12=108\pi$ gives $r^2=9$, so $r=3$.
Q medium: The figure is made of a rectangle and a half circle.

![A rectangle 10 wide and 6 high with a half circle on its right side](/course-img/digital-sat-math/4-1-composite.svg)

What is the perimeter of the figure?
+ $26+3\pi$
- $32+3\pi$
- $26+6\pi$
- $60+4.5\pi$
? 10+10+6==26
> Only three sides of the rectangle are on the edge: $10+6+10=26$. The half circle adds $\frac12\cdot 2\pi\cdot 3=3\pi$.
Q medium: A cone has a radius of 6 and a height of 7. What is its volume?
+ $84\pi$
- $252\pi$
- $42\pi$
- $14\pi$
? Rational(1,3)*36*7==84
> $\frac13\pi\cdot 36\cdot 7=84\pi$. The value $252\pi$ is the cylinder.
Q medium: The side lengths of a rectangle are each multiplied by 4. The area of the original rectangle is 15. What is the area of the new one?
+ 240
- 60
- 120
- 960
? 15*16
> The area grows by $4^2=16$: $15\cdot 16=240$.
Q hard: A cube has a volume of 64 cubic centimeters. What is its surface area, in square centimeters?
+ 96
- 16
- 64
- 384
? 6*cbrt(64)**2
> $s^3=64$ gives $s=4$. The six faces have the area $6\cdot 16=96$.
Q hard: Two similar cylinders have heights of 6 and 9. The smaller one has a volume of $48\pi$. What is the volume of the larger one?
+ $162\pi$
- $72\pi$
- $108\pi$
- $144\pi$
? 48*Rational(9,6)**3==162
> The scale factor is $\frac96=1.5$, so the volume grows by $1.5^3=3.375$: $48\pi\cdot 3.375=162\pi$.
Q easy num: A trapezoid has parallel sides of 8 and 13 and a height of 6. What is its area?
+ 63
? Rational(8+13,2)*6
> $\frac12(8+13)\cdot 6=63$.
Q hard num: A rectangular tank is 50 centimeters long and 30 centimeters wide. When a stone is put under water, the water level rises by 1.2 centimeters. What is the volume of the stone, in cubic centimeters?
+ 1800
? 50*30*Rational(12,10)
> The stone pushes up a flat box of water: $50\cdot 30\cdot 1.2=1800$.
=== 4.2 Congruence, similarity, and angle relationships
minutes: 60
obj: Find angles with parallel lines, triangles and polygons
obj: Tell congruent from similar triangles
obj: Use the scale factor of similar triangles to find lengths
## Same shape, same angles

Angle questions are little puzzles: one given angle leads to the next until you reach the one you want. Similar triangles add lengths to the puzzle.

**Before you start:** finish lesson 2.1.

## The idea

![Two parallel lines cut by a third line, with angles of 115 and 65 degrees](/course-img/digital-sat-math/4-2-parallel.svg)

:::definition Angle facts
- Angles on a straight line add to $180^\circ$. Opposite (vertical) angles are equal.
- **Parallel lines:** corresponding angles are equal, and so are alternate interior angles. There are only two sizes, and they add to $180^\circ$.
- **Triangle:** the angles add to $180^\circ$. An **exterior** angle equals the sum of the two interior angles that do not touch it.
- **Isosceles triangle:** the angles opposite the equal sides are equal.
- **Polygon with $n$ sides:** the angles add to $(n-2)\cdot 180^\circ$.
:::

:::key Congruent or similar?
| | Congruent | Similar |
|---|---|---|
| Angles | equal | equal |
| Sides | equal | in the same ratio |
| Tests | SSS, SAS, ASA, AAS | AA, or sides in proportion |

For **similar** triangles, two equal angles are enough.
:::

## Worked examples

:::example A chain of angles
A triangle has the angles $x$, $2x$ and $x+20$, in degrees.

$x+2x+x+20=180$, so $4x=160$ and $x=40$. The angles are $40^\circ$, $80^\circ$ and $60^\circ$.
:::

:::example A line parallel to a side
![Triangle ABC with DE parallel to BC, AD = 4, DB = 6 and DE = 6](/course-img/digital-sat-math/4-2-similar.svg)

$DE$ is parallel to $BC$, so the triangles $ADE$ and $ABC$ have equal angles and are similar.

1. $AB=4+6=10$. The scale factor is $\dfrac{AB}{AD}=\dfrac{10}{4}=2.5$.
2. $BC=2.5\cdot 6=15$.

The trap is to use $\frac64$: the side of the large triangle is all of $AB$, not only $DB$.
:::

## Guided practice

1. Two angles on a straight line are $3x$ and $x+40$ degrees. Find $x$.
2. An isosceles triangle has an angle of $40^\circ$ between its equal sides. How large are the other angles?

:::answer Check your work
1: $4x+40=180$, so $x=35$. 2: $\frac{180-40}{2}=70$, so $70^\circ$ each.
:::

## Independent practice

1. What is the sum of the angles of a hexagon?
2. A tree casts a shadow of 18 feet. At the same time a 6-foot man casts a shadow of 4 feet. How tall is the tree?
3. An exterior angle of a triangle is $130^\circ$. One of the interior angles far from it is $75^\circ$. What is the other one?

:::answer Check your work
1: $4\cdot 180=720$ degrees. 2: $\frac{h}{18}=\frac64$, so 27 feet. 3: $130-75=55$ degrees.
:::

## SAT strategy

Write every angle you find into the figure, even if nobody asks for it. For similar triangles, first write the letters in matching order, $\triangle ADE\sim\triangle ABC$. Then the pairs of sides can be read from the letters: $AD$ with $AB$, $DE$ with $BC$.

:::tip Calculator technique
Use the calculator only for the proportion: `x/18 = 6/4`. Never measure on the screen. Figures on the SAT may be marked "not drawn to scale".
:::

:::warning Common mistakes
- Using only a part of a side in the ratio.
- Matching the wrong sides. Go by the angles, not by the position in the picture.
- Using parallel-line rules when the text does not say that the lines are parallel.
:::

:::challenge Take it further
In a regular polygon every interior angle is $156^\circ$. How many sides does it have?
:::
:::answer Solution
Each exterior angle is $180-156=24$ degrees, and the exterior angles add to $360^\circ$. So $360\div 24=15$ sides.
:::

## Summary

- Parallel lines: two sizes of angles that add to $180^\circ$.
- Two equal angles make triangles similar.
- Scale factor: large side ÷ matching small side, using whole sides.

## Practice assignment

(a) Find the angles of a triangle in the ratio $2:3:4$. (b) One angle of a regular octagon. (c) Triangles $PQR$ and $STU$ are similar, $PQ=9$, $QR=12$, $ST=15$: find $TU$. (d) Measure the height of a tree or a building with its shadow and your own shadow, and describe how you did it.
--- quiz
Q easy: Two angles lie on a straight line. One measures 72°. What is the measure of the other angle?
+ 108°
- 18°
- 72°
- 288°
? 180-72==108
> Angles on a straight line add to 180°: $180-72=108$.
Q easy: A triangle has angles of 90° and 28°. What is the measure of the third angle?
+ 62°
- 72°
- 118°
- 152°
? 180-90-28==62
> The angles of a triangle add to 180°: $180-90-28=62$.
Q easy: Two parallel lines are cut by a third line.

![Two parallel lines cut by a third line, with angles of 115 and 65 degrees](/course-img/digital-sat-math/4-2-parallel.svg)

Which two sizes of angles appear at both crossing points?
+ 115° and 65°
- 115° and 75°
- 90° and 65°
- Only 115°
? 115+65==180
> With parallel lines there are only two sizes, and they add to 180°.
Q easy: Triangles $ABC$ and $DEF$ are congruent, and $A$, $B$, $C$ correspond to $D$, $E$, $F$. $AB=7$ and $BC=11$. What is the length of $EF$?
+ 11
- 7
- 4
- 18
> $EF$ matches $BC$: the second and third letters. Congruent triangles have equal matching sides.
Q medium: In a triangle, the angles measure $x$, $x+15$ and $x+30$ degrees. What is the value of $x$?
+ 45
- 60
- 75
- 90
? solve(3*x+45-180,x)[0]
> $3x+45=180$, so $x=45$.
Q medium: In the figure, $DE$ is parallel to $BC$.

![Triangle ABC with DE parallel to BC, AD = 4, DB = 6 and DE = 6](/course-img/digital-sat-math/4-2-similar.svg)

If $AC=20$, what is the length of $AE$?
+ 8
- 13.3
- 12
- 10
? 20*Rational(4,10)
> $\frac{AE}{AC}=\frac{AD}{AB}=\frac{4}{10}$, so $AE=0.4\cdot 20=8$.
Q medium: An isosceles triangle has two angles of the same size at its base, 52° each. What is the measure of the third angle?
+ 76°
- 52°
- 128°
- 64°
? 180-2*52==76
> The three angles add to 180°: $180-2\cdot 52=76$.
Q medium: A pole 3 meters high casts a shadow of 4.5 meters. At the same time a building casts a shadow of 36 meters. How high is the building, in meters?
+ 24
- 54
- 34.5
- 27
? 3*36/Rational(9,2)
> The triangles are similar: $\frac{h}{36}=\frac{3}{4.5}$, so $h=24$.
Q hard: Two parallel lines are cut by a third line. Two angles on the same side between the parallel lines measure $4x+10$ and $6x-30$ degrees. What is the value of $x$?
+ 20
- 90
- 16
- 10
? solve(4*x+10+6*x-30-180,x)[0]
> These two angles add to 180°: $10x-20=180$, so $x=20$.
Q hard: Triangle $ABC$ is similar to triangle $DEF$. The sides of triangle $DEF$ are 3 times as long as the matching sides of triangle $ABC$. Angle $A$ measures 40°, and the area of triangle $ABC$ is 5. Which statement is true?
+ Angle $D$ measures 40°, and the area of triangle $DEF$ is 45.
- Angle $D$ measures 120°, and the area of triangle $DEF$ is 45.
- Angle $D$ measures 40°, and the area of triangle $DEF$ is 15.
- Angle $D$ measures 120°, and the area of triangle $DEF$ is 15.
? 5*3**2==45
> Angles stay the same in similar figures. The area grows by $3^2=9$.
Q easy num: What is the sum, in degrees, of the interior angles of a polygon with 5 sides?
+ 540
? 3*180
> The sum is $(n-2)\cdot 180$ degrees: $(5-2)\cdot 180=540$.
Q hard num: An exterior angle of a triangle measures $5x$ degrees. The two interior angles that do not touch it measure $2x+18$ and $x+30$ degrees. What is the value of $x$?
+ 24
? solve(5*x-3*x-48,x)[0]
> The exterior angle equals the sum of the two: $5x=3x+48$, so $x=24$.
=== 4.3 Right triangle trigonometry
minutes: 60
obj: Use the Pythagorean theorem and the two special right triangles
obj: Write sine, cosine and tangent as ratios of sides
obj: Use the link between the sine and cosine of the two acute angles
## Three sides, three ratios

A right triangle is fixed by very little: two sides, or one side and one angle. The Pythagorean theorem and three ratios give you everything else.

**Before you start:** finish lessons 3.2 and 4.2.

## The idea

![A right triangle with angle A, the opposite side 3, the adjacent side 4 and the hypotenuse 5](/course-img/digital-sat-math/4-3-right.svg)

:::definition The tools
- **Pythagorean theorem:** $a^2+b^2=c^2$, where $c$ is the hypotenuse, the side opposite the right angle.
- $\sin A=\dfrac{\text{opposite}}{\text{hypotenuse}}$
- $\cos A=\dfrac{\text{adjacent}}{\text{hypotenuse}}$
- $\tan A=\dfrac{\text{opposite}}{\text{adjacent}}$

In the picture: $\sin A=\frac35$, $\cos A=\frac45$, $\tan A=\frac34$.
:::

![Special right triangles: 45-45-90 with sides s, s, s root 2, and 30-60-90 with sides s, s root 3, 2s](/course-img/digital-sat-math/4-3-special.svg)

:::key Two facts that save time
1. **Special triangles:** $45$-$45$-$90$ has sides $s,\ s,\ s\sqrt2$. $30$-$60$-$90$ has sides $s,\ s\sqrt3,\ 2s$.
2. **Complementary angles:** if $A+B=90^\circ$, then $\sin A=\cos B$.
:::

## Worked examples

:::example A missing side
A ladder 13 feet long stands 5 feet from a wall. How high does it reach?

$5^2+h^2=13^2$, so $h^2=169-25=144$ and $h=12$ feet.
:::

:::example From one ratio to another
$\tan A=\dfrac{8}{15}$ in a right triangle. Find $\sin A$.

1. Draw the triangle: opposite 8, adjacent 15.
2. Hypotenuse: $\sqrt{64+225}=17$.
3. $\sin A=\dfrac{8}{17}$.
:::

:::example Special triangle
In a $30$-$60$-$90$ triangle the hypotenuse is 14. The side opposite $30^\circ$ is half of it, 7. The side opposite $60^\circ$ is $7\sqrt3$.
:::

## Guided practice

1. Are 6, 8 and 10 the sides of a right triangle?
2. $\sin 25^\circ=\cos x$, where $x$ is an acute angle. Find $x$.
3. A square has sides of 5. How long is its diagonal?

:::answer Check your work
1: $36+64=100$, so yes. 2: $90-25=65$ degrees. 3: $5\sqrt2$.
:::

## Independent practice

1. The legs of a right triangle are 7 and 24. Find the hypotenuse.
2. $\cos B=\frac{12}{13}$. Find $\tan B$.
3. A ramp rises at $30^\circ$ and is 20 feet long. How high is its top?

:::answer Check your work
1: $\sqrt{49+576}=25$. 2: the opposite side is $\sqrt{169-144}=5$, so $\frac{5}{12}$. 3: half of 20: 10 feet.
:::

## SAT strategy

Know the common whole-number triangles: 3-4-5, 5-12-13, 8-15-17 and 7-24-25, and their multiples such as 6-8-10. If you see two of the numbers, you have the third at once. But check that the largest number is really the hypotenuse.

:::tip Calculator technique
Set the calculator to **degrees** (the wrench symbol). In radians, `sin(30)` gives $-0.988$ and not $0.5$. Test it with `sin(30)` at the start of the test.
:::

:::warning Common mistakes
- Adding the squares when the hypotenuse is given. Then you must subtract.
- Mixing up opposite and adjacent. They depend on the angle you look from.
- Giving the side opposite $60^\circ$ as $2s$. The longest side, $2s$, is the hypotenuse.
:::

:::challenge Take it further
An equilateral triangle has sides of 12. Find its area.
:::
:::answer Solution
The height splits it into two $30$-$60$-$90$ triangles with the sides 6, $6\sqrt3$ and 12. The area is $\frac12\cdot 12\cdot 6\sqrt3=36\sqrt3$.
:::

## Summary

- $a^2+b^2=c^2$, with $c$ opposite the right angle.
- Sine opposite over hypotenuse, cosine adjacent over hypotenuse, tangent opposite over adjacent.
- $\sin A=\cos(90^\circ-A)$.

## Practice assignment

(a) Find the third side for the legs 10 and 24. (b) $\sin A=\frac{9}{15}$: find $\cos A$ and $\tan A$. (c) Find the height of an isosceles triangle with sides 13, 13 and 10. (d) $\cos(2x)^\circ=\sin(x+30)^\circ$ for acute angles: find $x$. Draw every triangle and label the angle you use.
--- quiz
Q easy: The legs of a right triangle are 5 and 12. What is the length of the hypotenuse?
+ 13
- 17
- 7
- $\sqrt{119}$
? sqrt(25+144)
> $\sqrt{25+144}=\sqrt{169}=13$.
Q easy: The right triangle in the figure is given.

![A right triangle with angle A, the opposite side 3, the adjacent side 4 and the hypotenuse 5](/course-img/digital-sat-math/4-3-right.svg)

What is the value of $\cos A$?
+ $\frac{4}{5}$
- $\frac{3}{5}$
- $\frac{3}{4}$
- $\frac{5}{4}$
? Rational(4,5)
> Cosine is adjacent over hypotenuse: $\frac45$.
Q easy: The hypotenuse of a right triangle is 10, and one leg is 6. What is the length of the other leg?
+ 8
- 4
- 16
- $\sqrt{136}$
? sqrt(100-36)
> $100-36=64$, so the leg is 8.
Q easy: Each leg of a 45-45-90 triangle is 9. What is the length of the hypotenuse?
+ $9\sqrt{2}$
- $9\sqrt{3}$
- 18
- 9
? eq(sqrt(81+81),9*sqrt(2))
> The hypotenuse is $\sqrt2$ times a leg.
Q medium: In a right triangle, $\sin A=\frac{7}{25}$. What is the value of $\cos A$?
+ $\frac{24}{25}$
- $\frac{18}{25}$
- $\frac{7}{24}$
- $\frac{25}{7}$
? sqrt(1-Rational(49,625))
> Opposite 7 and hypotenuse 25 give the adjacent side $\sqrt{625-49}=24$.
Q medium: If $\sin 38^\circ=\cos x^\circ$ and $0<x<90$, what is the value of $x$?
+ 52
- 38
- 142
- 62
? 90-38
> The two angles must add to 90°: $90-38=52$.
Q medium: In a 30-60-90 triangle, the side opposite the 30° angle is 4. What is the length of the side opposite the 60° angle?
+ $4\sqrt{3}$
- 8
- $4\sqrt{2}$
- $2\sqrt{3}$
? eq(4*tan(pi/3),4*sqrt(3))
> The sides are $s,\ s\sqrt3,\ 2s$ with $s=4$.
Q medium: From a point 40 feet away from a tree on level ground, the top of the tree is seen at an angle $\theta$ with $\tan\theta=\frac{3}{5}$. How tall is the tree, in feet?
+ 24
- 66.7
- 32
- 8
? 40*Rational(3,5)
> $\tan\theta=\frac{h}{40}=\frac35$, so $h=24$.
Q hard: A rectangle has a diagonal of 26 and a width of 10. What is its area?
+ 240
- 260
- 130
- 120
? 10*sqrt(676-100)
> The length is $\sqrt{676-100}=24$, so the area is $10\cdot 24=240$.
Q hard: Triangle $ABC$ has a right angle at $C$ and is similar to triangle $DEF$, where $A$, $B$, $C$ correspond to $D$, $E$, $F$. $\tan A=\frac{5}{12}$, and the hypotenuse of triangle $DEF$ is 39. What is the length of $EF$?
+ 15
- 5
- 36
- 13
? 39*Rational(5,13)
> With $\tan A=\frac{5}{12}$ the hypotenuse is 13, so $\sin D=\sin A=\frac{5}{13}$. $EF$ is opposite $D$: $39\cdot\frac{5}{13}=15$.
Q easy num: A right triangle has legs of 8 and 15. What is the length of the hypotenuse?
+ 17
? sqrt(64+225)
> $\sqrt{64+225}=\sqrt{289}=17$.
Q hard num: For two acute angles, $\sin(3x+10)^\circ=\cos(x+20)^\circ$. What is the value of $x$?
+ 15
? solve(3*x+10+x+20-90,x)[0]
> The angles add to 90°: $4x+30=90$, so $x=15$.
