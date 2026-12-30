=== 8.1 Area and volume
minutes: 45
obj: Find areas and volumes of figures made of several parts
obj: Predict how a change of the measurements changes area and volume
obj: Work backward from a volume or a density
## More than one step

The SAT reference sheet gives you the formulas. The medium questions ask for something around them: a hole in a rectangle, a doubled radius, a mass. Decide which formula you need, then what to do with its result.

**Before you start:** score at least 80% in lesson 4.1.

:::definition Quick review
- Cylinder $\pi r^2h$, cone $\frac13\pi r^2h$, sphere $\frac43\pi r^3$, pyramid $\frac13\cdot$ base area $\cdot h$.
- Surface area: add up all the faces. A cylinder has $2\pi r^2+2\pi rh$.
- **Scaling:** all lengths times $k$ means area times $k^2$ and volume times $k^3$.
- **New: density** $=\dfrac{\text{mass}}{\text{volume}}$.
:::

:::key Changing only some lengths
Put the new values into the formula. If $r$ becomes $3r$ and $h$ stays, then $\pi(3r)^2h=9\pi r^2h$: the volume is 9 times as large.
:::

![A rectangle, 12 by 8, with a round hole of radius 3](/course-img/digital-sat-math/8-1-hole.svg)

## Worked examples

:::example Subtract a part
The rectangle in the figure has the sides 12 and 8, and the hole has the radius 3. The area that is left is $12\cdot8-\pi\cdot3^2=96-9\pi$.
:::

:::example Similar solids
Two similar boxes have the heights 4 and 10. The small one has a surface area of 24. The length factor is $\frac{10}{4}=\frac52$, so the large one has $24\cdot\left(\frac52\right)^2=150$.
:::

:::example Density
A steel ball has a volume of 50 cubic centimeters and a density of 7.8 grams per cubic centimeter. Its mass is $50\cdot7.8=390$ grams.
:::

## Guided practice

1. A cone has the radius 3 and the volume $24\pi$. Find its height.
2. The radius of a sphere is doubled. What happens to its volume?

:::answer Check your work
1: $\frac13\pi\cdot9h=3\pi h=24\pi$, so $h=8$. 2: it is multiplied by $2^3=8$.
:::

## Independent practice

1. A square of side 10 contains the largest possible circle. What area is outside the circle?
2. An open box (no lid) is 6 long, 4 wide and 5 high. Find its surface area.

:::answer Check your work
1: the radius is 5: $100-25\pi$. 2: $24+2\cdot30+2\cdot20=124$.
:::

## SAT strategy

Keep $\pi$ as a letter until the end. Most choices contain $\pi$, and it often cancels when you compare two volumes.

:::tip Calculator technique
The reference sheet opens inside the test. For "times as large" questions, choose easy numbers such as $r=1$ and $h=1$, and type both volumes.
:::

:::warning Common mistakes
- Using the diameter as the radius.
- Forgetting the $\frac13$ of a cone or a pyramid.
- Multiplying an area by $k$ instead of $k^2$.
:::

:::challenge Take it further
A ball just fits into a cylinder: it touches the side, the top and the bottom. What fraction of the cylinder does the ball fill?
:::
:::answer Solution
The cylinder has the height $2r$ and the volume $2\pi r^3$. The fraction is $\frac{\frac43\pi r^3}{2\pi r^3}=\frac23$.
:::

## Summary

- Split the figure, then add or subtract.
- Lengths $k$, areas $k^2$, volumes $k^3$.
- Mass = density × volume.

## Practice assignment

(a) A ring lies between circles of radius 7 and 5: find its area. (b) A cylinder has the volume $200\pi$ and the radius 5: find its height and surface area. (c) A model car is built at the scale 1 to 20: how do the paint areas compare? (d) A gold bar of 2 by 3 by 10 centimeters has a density of 19.3 grams per cubic centimeter: find its mass.
--- quiz
Q easy: What is the volume of a sphere with a radius of 3?
+ $36\pi$
- $27\pi$
- $12\pi$
- $108\pi$
? Rational(4,3)*27==36
> $\frac43\pi\cdot3^3=\frac43\cdot27\pi=36\pi$.
Q easy: A parallelogram has a base of 11 inches and a height of 6 inches. What is its area, in square inches?
+ 66
- 33
- 34
- 17
? 11*6
> The area is base times height: $11\cdot6=66$. There is no factor $\frac12$.
Q medium: The figure shows a rectangular metal plate with a round hole of radius 3.

![A rectangle, 12 by 8, with a round hole of radius 3](/course-img/digital-sat-math/8-1-hole.svg)

What is the area of the metal plate without the hole?
+ $96-9\pi$
- $96-6\pi$
- $96-36\pi$
- $40-9\pi$
? eq(12*8-pi*3**2,96-9*pi)
> Rectangle minus circle: $12\cdot8-\pi\cdot3^2$.
Q medium: The radius of a cylinder is doubled, and its height is halved. What happens to its volume?
+ It is multiplied by 2.
- It stays the same.
- It is multiplied by 4.
- It is multiplied by 8.
? 2**2*Rational(1,2)==2
> $\pi(2r)^2\cdot\frac h2=2\pi r^2h$. The radius counts twice.
Q medium: Two similar solids have matching edges of 3 centimeters and 5 centimeters. The surface area of the smaller solid is 45 square centimeters. What is the surface area of the larger one, in square centimeters?
+ 125
- 75
- 27
- 47
? 45*Rational(5,3)**2
> Areas grow with the square of the length factor: $45\cdot\frac{25}{9}=125$.
Q medium: A cone and a cylinder have the same radius and the same height. The volume of the cylinder is 87 cubic inches. What is the volume of the cone, in cubic inches?
+ 29
- 43.5
- 261
- 58
? Rational(87,3)
> The cone has one third of the volume of the cylinder.
Q medium: A metal block is 5 centimeters long, 4 centimeters wide and 10 centimeters high. Its mass is 540 grams. What is its density, in grams per cubic centimeter?
+ 2.7
- 0.37
- 28.4
- 10.8
? Rational(540,200)
> The volume is 200 cubic centimeters, and $\frac{540}{200}=2.7$.
Q hard: A closed cylinder has a radius of 4 and a height of 10. What is its total surface area?
+ $112\pi$
- $96\pi$
- $80\pi$
- $160\pi$
? 2*16+2*4*10==112
> Two circles and the side: $2\pi\cdot16+2\pi\cdot4\cdot10=32\pi+80\pi$.
Q hard: All four corners of a square lie on a circle with a radius of 5. What is the area of the square?
+ 50
- 100
- 25
- $25\pi$
? Rational(10**2,2)
> The diagonal of the square is the diameter, 10. So $s^2+s^2=100$ and $s^2=50$.
Q hard: A box has a square base with side length $x$ and a height of $2x$. Its volume is 128 cubic inches. What is its total surface area, in square inches?
+ 160
- 128
- 96
- 144
? 2*4**2+4*4*8
> $2x^3=128$ gives $x=4$. The faces are $2\cdot16+4\cdot(4\cdot8)=160$.
Q medium num: A pyramid has a square base with a side length of 6 and a height of 10. What is its volume?
+ 120
? Rational(6*6*10,3)
> $\frac13\cdot36\cdot10=120$.
Q hard num: A cylinder with a radius of 6 centimeters is filled with water to a height of 8 centimeters. All the water is poured into an empty cylinder with a radius of 4 centimeters. How high, in centimeters, does the water stand there?
+ 18
? Rational(36*8,16)
> The volume stays $\pi\cdot36\cdot8=288\pi$. Then $16\pi h=288\pi$ gives $h=18$.
=== 8.2 Congruence, similarity, and angle relationships
minutes: 45
obj: Find similar triangles in crossing lines and in a right triangle with its altitude
obj: Decide whether given facts are enough for congruence
obj: Combine parallel lines, isosceles triangles and exterior angles
## Find the hidden pair

A medium figure usually hides two similar triangles. Look for equal angles: a shared angle, vertical angles, or angles between parallel lines. Two equal pairs are enough.

**Before you start:** score at least 80% in lesson 4.2.

:::definition Quick review
- Similar: equal angles, sides in one ratio. Two equal angles prove it.
- Congruent: SSS, SAS, ASA, AAS. **Not** enough: AAA, SSA.
- Exterior angle of a triangle = sum of the two far interior angles.
- Interior angles of an $n$-gon add up to $(n-2)\cdot180°$.
- **New: triangle inequality.** Each side is shorter than the other two together, and longer than their difference.
:::

:::key Altitude of a right triangle
The altitude to the hypotenuse makes three similar triangles. If it cuts the hypotenuse into $p$ and $q$, then $h^2=pq$.
:::

![A right triangle with the altitude CD to the hypotenuse AB, AD = 4 and DB = 9](/course-img/digital-sat-math/8-2-altitude.svg)

## Worked examples

:::example With the altitude
In the figure, triangles $ADC$ and $CDB$ are similar. So $\frac{CD}{4}=\frac{9}{CD}$ and $CD^2=36$. The altitude is 6.
:::

:::example The whole side
$D$ lies on $AB$ and $E$ on $AC$, with $DE$ parallel to $BC$. $AD=2$, $DB=4$ and $DE=5$. The large triangle has the side $AB=6$, not 4. So $\frac{BC}{5}=\frac62$ and $BC=15$.
:::

:::example Isosceles
In triangle $ABC$, $AB=AC$ and angle $A$ is 40°. The other two angles are equal: $\frac{180-40}{2}=70$ degrees each. The exterior angle at $B$ is 110°.
:::

## Guided practice

1. What is each interior angle of a regular hexagon?
2. Two similar triangles have areas of 9 and 25. The small one has a side of 6. Find the matching side.

:::answer Check your work
1: $\frac{4\cdot180}{6}=120$ degrees. 2: the length factor is $\sqrt{\frac{25}{9}}=\frac53$, so 10.
:::

## Independent practice

1. The altitude to the hypotenuse cuts it into 2 and 32. How long is it?
2. Can a triangle have the sides 5, 8 and 14?

:::answer Check your work
1: $h^2=64$, so 8. 2: no, because $5+8<14$.
:::

## SAT strategy

Draw the two similar triangles again, side by side and in the same position. Then write the matching sides under each other. Nearly all errors come from a wrong pairing.

:::tip Calculator technique
Type a proportion with $x$, such as `x/15=4/10`, and read the vertical line. For angle equations, type the sum: `(3x+5)+(5x-25)=180`.
:::

:::warning Common mistakes
- Comparing $AD$ with $DB$ instead of with $AB$.
- Taking SSA as a proof of congruence.
- Setting angles equal that add up to 180°.
:::

:::challenge Take it further
A right triangle has the legs 15 and 20. How long is the altitude to the hypotenuse?
:::
:::answer Solution
The hypotenuse is 25. The area is $\frac{15\cdot20}{2}=150=\frac{25h}{2}$, so $h=12$.
:::

## Summary

- Two equal angles: similar triangles.
- Use whole sides in the ratio.
- Altitude in a right triangle: $h^2=pq$.

## Practice assignment

(a) A person 1.8 meters high stands 3 meters from the end of her shadow and 12 meters from a lamp post: how high is the lamp? (b) Find the angles of a triangle with $AB=AC$ and an exterior angle of 100° at $B$. (c) For which whole numbers $x$ is there a triangle with the sides 4, 9 and $x$? (d) Draw two different triangles that agree in two sides and one angle.
--- quiz
Q easy: Two interior angles of a triangle measure 47° and 65°. What is the measure of the exterior angle at the third corner?
+ 112°
- 68°
- 248°
- 18°
? 47+65==112
> The exterior angle equals the sum of the two far interior angles.
Q easy: A triangle has the sides 6, 8 and 10. A similar triangle has a shortest side of 9. How long is its longest side?
+ 15
- 13
- 12
- 20
? Rational(9*10,6)
> The factor is $\frac96=1.5$, and $10\cdot1.5=15$.
Q medium: In the figure, $AB$ is parallel to $CD$, and the lines $AD$ and $BC$ cross at $E$. $AB=6$, $AE=4$ and $ED=10$.

![Two triangles that meet at E, with AB = 6, AE = 4 and ED = 10](/course-img/digital-sat-math/8-2-cross.svg)

What is the length of $CD$?
+ 15
- 12
- 2.4
- 21
? Rational(6*10,4)
> Triangles $ABE$ and $DCE$ are similar. The factor is $\frac{10}{4}=2.5$, and $6\cdot2.5=15$.
Q medium: What is the measure of each interior angle of a regular polygon with 8 sides?
+ 135°
- 45°
- 120°
- 180°
? Rational(6*180,8)==135
> The sum is $6\cdot180=1080$ degrees, and $\frac{1080}{8}=135$.
Q medium: In triangles $ABC$ and $DEF$, $AB=DE$ and $BC=EF$. Which additional fact is enough to prove that the triangles are congruent?
+ Angle $B$ equals angle $E$.
- Angle $A$ equals angle $D$.
- Angle $C$ equals angle $F$.
- Both triangles have the same sum of angles.
> $B$ and $E$ lie between the two equal sides, so this is SAS. An angle that is not between them (SSA) is not enough.
Q medium: Two parallel lines are cut by a third line. Two alternate interior angles measure $3x+5$ and $5x-25$ degrees. What is the value of $x$?
+ 15
- 25
- 50
- 20
? solve(3*x+5-(5*x-25),x)[0]
> Alternate interior angles are equal: $3x+5=5x-25$, so $2x=30$.
Q medium: The sides of two similar triangles are in the ratio 2 to 3. The area of the smaller triangle is 20. What is the area of the larger one?
+ 45
- 30
- 40
- 67.5
? 20*Rational(9,4)
> The area factor is $\left(\frac32\right)^2=\frac94$, and $20\cdot\frac94=45$.
Q hard: Triangle $ABC$ has a right angle at $C$. The altitude $CD$ meets the hypotenuse at $D$.

![A right triangle with the altitude CD to the hypotenuse AB, AD = 4 and DB = 9](/course-img/digital-sat-math/8-2-altitude.svg)

What is the length of $CD$?
+ 6
- 6.5
- 13
- 36
? sqrt(4*9)
> Triangles $ADC$ and $CDB$ are similar, so $\frac{CD}{4}=\frac{9}{CD}$ and $CD^2=36$.
Q hard: In triangle $ABC$, $D$ lies on $AB$ and $E$ lies on $AC$. $DE$ is parallel to $BC$, $AD=6$, $DB=4$ and $DE=9$. What is the length of $BC$?
+ 15
- 6
- 13.5
- 13
? Rational(9*10,6)
> $AB=6+4=10$. The factor is $\frac{10}{6}$, so $BC=9\cdot\frac{10}{6}=15$. The value 13.5 compares $AD$ with $DB$.
Q hard: In triangle $ABC$, $AB=AC$. The exterior angle at $C$ measures 118°. What is the measure of angle $A$?
+ 56°
- 62°
- 59°
- 118°
? 180-2*(180-118)==56
> Angle $C$ is $180-118=62$ degrees, and angle $B$ is the same. So angle $A$ is $180-124=56$ degrees.
Q medium num: The angles of a triangle are in the ratio $2:3:4$. What is the measure, in degrees, of the largest angle?
+ 80
? Rational(180*4,9)
> 9 parts are 180°, so one part is 20°, and $4\cdot20=80$.
Q hard num: Two sides of a triangle are 7 and 12 long. The length of the third side is a whole number. How many different lengths are possible?
+ 13
? len([k for k in range(1,40) if k<19 and k>5])
> The third side lies between $12-7=5$ and $12+7=19$. The whole numbers 6 to 18 are 13 numbers.
=== 8.3 Right triangle trigonometry
minutes: 45
obj: Draw the missing right triangle in a figure or a word problem
obj: Use exact values for 30°, 45° and 60°
obj: Move from one trigonometric ratio to another
## Make a right triangle

Many figures do not show a right triangle, but one line creates it: the height of an isosceles triangle, the diagonal of a rectangle, the vertical wall behind a ladder. Draw it, and the rest is Pythagoras or trigonometry.

**Before you start:** score at least 80% in lesson 4.3.

:::definition Quick review
- $\sin=\frac{\text{opposite}}{\text{hypotenuse}}$, $\cos=\frac{\text{adjacent}}{\text{hypotenuse}}$, $\tan=\frac{\text{opposite}}{\text{adjacent}}$.
- 45-45-90: $s,\ s,\ s\sqrt2$. 30-60-90: $s,\ s\sqrt3,\ 2s$.
- $\sin x°=\cos(90-x)°$. In a right triangle with $C=90°$: $\sin A=\cos B$.
- **New:** similar right triangles have the same sine, cosine and tangent.
:::

:::key One ratio gives all three
If $\tan A=\frac{8}{15}$, draw a triangle with the legs 8 and 15. The hypotenuse is 17. Now you can read off everything.
:::

![An equilateral triangle with side 12 and its height h](/course-img/digital-sat-math/8-3-equilateral.svg)

## Worked examples

:::example Equilateral triangle
The height cuts the triangle in the figure into two 30-60-90 triangles with the sides 6, $6\sqrt3$ and 12. So $h=6\sqrt3$, and the area is $\frac12\cdot12\cdot6\sqrt3=36\sqrt3$.
:::

:::example Isosceles triangle
The sides are 17, 17 and 16. The height meets the base in its middle: $h=\sqrt{17^2-8^2}=\sqrt{225}=15$.
:::

:::example A ramp
A ramp rises 2 feet at an angle of 30°. Its length is the hypotenuse: $\sin30°=\frac2L=\frac12$, so $L=4$ feet.
:::

## Guided practice

1. $\sin A=\frac{5}{13}$ in a right triangle. Find $\tan A$.
2. A square has a side of 7. How long is its diagonal?

:::answer Check your work
1: the adjacent leg is 12, so $\frac{5}{12}$. 2: $7\sqrt2$.
:::

## Independent practice

1. A right triangle has the legs $x$ and $x+1$ and the hypotenuse 29. Find $x$.
2. A kite string is 60 meters long and makes an angle of 60° with the ground. How high is the kite?

:::answer Check your work
1: $x^2+(x+1)^2=841$ gives $x^2+x-420=0$, so $x=20$. 2: $60\cdot\frac{\sqrt3}{2}=30\sqrt3$ meters.
:::

## SAT strategy

Learn these triples and their multiples: 3-4-5, 5-12-13, 8-15-17, 7-24-25. If two sides of a right triangle fit, you have the third without any calculation. But check which one is the hypotenuse.

:::tip Calculator technique
Switch the calculator to degrees for degree questions. Turn choices such as $5\sqrt3$ into decimals and compare them with `10sin(60)`.
:::

:::warning Common mistakes
- Using the long leg for the side opposite the 30° angle.
- Adding legs and hypotenuse in $a^2+b^2=c^2$ when the hypotenuse is given. Then you must subtract.
- Calculating in radians by accident.
:::

:::challenge Take it further
A regular hexagon has a side of 4. What is its area?
:::
:::answer Solution
It consists of 6 equilateral triangles with side 4. Each has the height $2\sqrt3$ and the area $4\sqrt3$. The total is $24\sqrt3$.
:::

## Summary

- Draw the height or the diagonal.
- One ratio and Pythagoras give all ratios.
- Know the special triangles and the triples.

## Practice assignment

(a) Find the height and area of a triangle with the sides 25, 25 and 14. (b) $\cos A=\frac{7}{25}$: find $\sin A$ and $\tan A$. (c) A ladder of 5 meters reaches 4 meters high: how far is its foot from the wall? (d) An equilateral triangle has a height of 9: find its side. (e) Show with a drawing why $\sin A=\cos B$.
--- quiz
Q easy: In a right triangle, the leg opposite angle $A$ is 9, and the leg next to angle $A$ is 12. What is the value of $\sin A$?
+ $\frac{3}{5}$
- $\frac{3}{4}$
- $\frac{4}{5}$
- $\frac{4}{3}$
? 9/sqrt(81+144)
> The hypotenuse is 15, so $\sin A=\frac{9}{15}=\frac35$.
Q easy: Triangle $ABC$ has a right angle at $C$, and $\sin A=0.28$. What is the value of $\cos B$?
+ 0.28
- 0.72
- 0.96
- 0.62
? Rational(28,100)
> $A$ and $B$ add up to 90°, so $\sin A=\cos B$.
Q medium: The figure shows an equilateral triangle with a side length of 12.

![An equilateral triangle with side 12 and its height h](/course-img/digital-sat-math/8-3-equilateral.svg)

What is its height $h$?
+ $6\sqrt{3}$
- $6\sqrt{2}$
- 6
- $12\sqrt{3}$
? eq(sqrt(144-36),6*sqrt(3))
> The height makes a 30-60-90 triangle with the sides 6, $6\sqrt3$ and 12.
Q medium: A ladder 10 meters long leans against a wall. It makes an angle of 60° with the level ground. How high on the wall does it reach, in meters?
+ $5\sqrt{3}$
- 5
- $5\sqrt{2}$
- $10\sqrt{3}$
? eq(10*sin(pi/3),5*sqrt(3))
> $\sin60°=\frac{h}{10}$, so $h=10\cdot\frac{\sqrt3}{2}=5\sqrt3$. The value 5 is the distance from the wall.
Q medium: In a right triangle, $\tan A=2$, and the leg next to angle $A$ is 5. What is the length of the hypotenuse?
+ $5\sqrt{5}$
- 15
- $5\sqrt{3}$
- 10
? eq(sqrt(25+100),5*sqrt(5))
> The opposite leg is $2\cdot5=10$. The hypotenuse is $\sqrt{25+100}=\sqrt{125}=5\sqrt5$.
Q medium: The diagonal of a square is 14 inches long. What is the area of the square, in square inches?
+ 98
- 196
- 49
- $14\sqrt{2}$
? Rational(14**2,2)
> $s^2+s^2=14^2=196$, so $s^2=98$.
Q medium: In a right triangle, $\cos\theta=\frac{15}{17}$, and the hypotenuse is 34. What is the length of the leg opposite $\theta$?
+ 16
- 30
- 8
- 32
? sqrt(34**2-30**2)
> The adjacent leg is $34\cdot\frac{15}{17}=30$. The other leg is $\sqrt{34^2-30^2}=16$.
Q hard: The sides of an isosceles triangle are 13, 13 and 10. What is its area?
+ 60
- 65
- 120
- 30
? Rational(10,2)*sqrt(169-25)
> The height meets the base in its middle: $\sqrt{13^2-5^2}=12$. The area is $\frac12\cdot10\cdot12=60$.
Q hard: Triangle $ABC$ has a right angle at $C$, and $\tan A=\frac{8}{15}$. What is the value of $\sin B$?
+ $\frac{15}{17}$
- $\frac{8}{17}$
- $\frac{15}{8}$
- $\frac{8}{15}$
? 15/sqrt(64+225)
> The legs are 8 (opposite $A$) and 15 (opposite $B$), and the hypotenuse is 17. So $\sin B=\frac{15}{17}$.
Q hard: A 30-60-90 triangle has a hypotenuse of 8. What is its area?
+ $8\sqrt{3}$
- 16
- $16\sqrt{3}$
- $32\sqrt{3}$
? eq(Rational(1,2)*4*4*sqrt(3),8*sqrt(3))
> The legs are 4 and $4\sqrt3$. The area is $\frac12\cdot4\cdot4\sqrt3=8\sqrt3$.
Q medium num: The legs of a right triangle are in the ratio $3:4$, and the hypotenuse is 35. What is the perimeter of the triangle?
+ 84
? 21+28+35
> 3-4-5 times 7 gives the sides 21, 28 and 35.
Q hard num: Two vertical towers stand 24 meters apart on level ground. One is 17 meters high, and the other is 27 meters high. What is the distance, in meters, between their tops?
+ 26
? sqrt(24**2+10**2)
> The legs are 24 and $27-17=10$. The distance is $\sqrt{576+100}=26$.
