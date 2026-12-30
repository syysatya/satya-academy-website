=== 8.4 Circle theorems
minutes: 45
obj: Work backward from an arc length or a sector area
obj: Use tangents, chords and inscribed quadrilaterals
obj: Use the short radian formulas for arc and sector
## A part of the whole

Arc, sector and central angle are the same fraction of the circle. If you know the fraction from one of them, you know it for all three.

**Before you start:** score at least 80% in lesson 4.4.

:::definition Quick review
- $\dfrac{\text{angle}}{360°}=\dfrac{\text{arc length}}{2\pi r}=\dfrac{\text{sector area}}{\pi r^2}$
- In radians: arc $s=r\theta$ and sector $=\frac12r^2\theta=\frac12rs$.
- Inscribed angle = half the central angle over the same arc.
- A radius and a tangent meet at 90°.
- **New:** the perpendicular from the center to a chord cuts the chord in half.
- **New:** if all corners of a quadrilateral lie on a circle, opposite angles add up to 180°.
:::

:::key Draw the radius
To a point of tangency or to the end of a chord. The radius makes the right triangle that you need.
:::

![Two tangents from P touch the circle at T and S, with an angle of 50 degrees at P](/course-img/digital-sat-math/8-4-tangents.svg)

## Worked examples

:::example Two tangents
In the figure, $OTPS$ is a quadrilateral with right angles at $T$ and $S$. The angle at $P$ is 50°, so the angle at $O$ is $360-90-90-50=130$ degrees. The two tangent segments $PT$ and $PS$ have the same length.
:::

:::example Chord
A chord lies 5 away from the center of a circle with radius 13. Half of the chord is $\sqrt{13^2-5^2}=12$, so the chord is 24 long.
:::

:::example Backward
A sector has the area $6\pi$ and the radius 4. The fraction is $\frac{6\pi}{16\pi}=\frac38$, so the angle is $\frac38\cdot360=135$ degrees.
:::

## Guided practice

1. An arc of $5\pi$ belongs to a central angle of 60°. Find the radius.
2. An inscribed angle measures 40°. What fraction of the circle is its arc?

:::answer Check your work
1: the whole circle is $30\pi$, so $r=15$. 2: the central angle is 80°, so $\frac{80}{360}=\frac29$.
:::

## Independent practice

1. A sector has the radius 10 and an angle of 0.8 radians. Find its arc and its area.
2. A circle with radius 8 has a chord of length 8. What central angle belongs to it?

:::answer Check your work
1: arc $10\cdot0.8=8$, area $\frac12\cdot100\cdot0.8=40$. 2: the triangle is equilateral: 60°.
:::

## SAT strategy

If the question gives a circumference or an area as a number without $\pi$, do not look for the radius. Work with the fraction: $\frac{25}{90}$ of the circle is $\frac{25}{90}\cdot360$ degrees.

:::tip Calculator technique
Type the fraction equation with $x$: `x/360=6pi/(16pi)`. The calculator solves it. No mode is needed, because there is no sine or cosine.
:::

:::warning Common mistakes
- Using $s=r\theta$ with degrees.
- Doubling the wrong angle: the **central** angle is the larger one.
- Giving half of the chord as the chord.
:::

:::challenge Take it further
From a point 10 away from the center of a circle with radius 5, two tangents are drawn. What is the angle between them?
:::
:::answer Solution
Half of the angle has the sine $\frac{5}{10}=\frac12$, so it is 30°. The angle between the tangents is 60°.
:::

## Summary

- Angle, arc and sector: the same fraction.
- Draw radii to find right triangles.
- Radians: $s=r\theta$ and area $\frac12rs$.

## Practice assignment

(a) A pizza with a radius of 9 inches is cut into 6 slices: find the area and the perimeter of one slice. (b) Find the distance from the center to a chord of 30 in a circle with radius 17. (c) Change 100° into radians. (d) A quadrilateral inscribed in a circle has angles of 85° and 102° next to each other: find the other two.
--- quiz
Q easy: The line $PT$ is tangent to a circle with center $O$ at the point $T$. Angle $TOP$ measures 58°. What is the measure of angle $TPO$?
+ 32°
- 58°
- 122°
- 42°
? 180-90-58==32
> The radius $OT$ and the tangent meet at 90°. So the angles at $O$ and $P$ add up to 90°.
Q easy: A central angle measures 40°. What fraction of the circumference is its arc?
+ $\frac{1}{9}$
- $\frac{1}{4}$
- $\frac{1}{40}$
- $\frac{2}{9}$
? Rational(40,360)
> $\frac{40}{360}=\frac19$.
Q medium: $PT$ and $PS$ are tangent to the circle with center $O$.

![Two tangents from P touch the circle at T and S, with an angle of 50 degrees at P](/course-img/digital-sat-math/8-4-tangents.svg)

What is the measure of the central angle $TOS$ in the quadrilateral $OTPS$?
+ 130°
- 100°
- 50°
- 310°
? 360-180-50==130
> The angles at $T$ and $S$ are 90°. The four angles add up to 360°, so $360-180-50=130$.
Q medium: An arc of a circle with a radius of 9 has a length of $6\pi$. What is the measure of its central angle?
+ 120°
- 60°
- 240°
- 40°
? Rational(6,18)*360==120
> The circumference is $18\pi$. The arc is $\frac{6}{18}=\frac13$ of it, and $\frac13\cdot360=120$.
Q medium: A sector of a circle with a radius of 10 has an area of $20\pi$. What is the measure of its central angle?
+ 72°
- 36°
- 144°
- 20°
? Rational(20,100)*360==72
> The circle has the area $100\pi$. The sector is $\frac15$ of it, and $\frac15\cdot360=72$.
Q medium: In a circle with a radius of 8, a central angle measures $\frac34$ radian. What is the length of its arc?
+ 6
- $6\pi$
- 24
- 12
? 8*Rational(3,4)
> In radians, $s=r\theta=8\cdot\frac34=6$.
Q medium: An inscribed angle of 35° stands over an arc of a circle with a radius of 18. What is the length of the arc?
+ $7\pi$
- $3.5\pi$
- $14\pi$
- $63\pi$
? Rational(70,360)*36==7
> The central angle is 70°. The arc is $\frac{70}{360}\cdot36\pi=7\pi$.
Q hard: A chord of a circle with a radius of 10 is 16 long. How far is the chord from the center?
+ 6
- 8
- 12
- $\sqrt{156}$
? sqrt(100-64)
> The perpendicular from the center cuts the chord into two parts of 8. Then $\sqrt{10^2-8^2}=6$.
Q hard: A sector of a circle has a radius of 6 and a central angle of 60°. What is the perimeter of the sector?
+ $12+2\pi$
- $2\pi$
- $6+2\pi$
- $12+6\pi$
? Rational(60,360)*12==2
> The border is made of two radii and the arc: $6+6+\frac16\cdot12\pi=12+2\pi$.
Q hard: A sector of a circle has a radius of 5 and an arc of length 12. What is the area of the sector?
+ 30
- 60
- $30\pi$
- 25
? Rational(1,2)*5*12
> The angle is $\frac{12}{5}$ radians. The area is $\frac12\cdot25\cdot\frac{12}{5}=30$, which is $\frac12rs$.
Q medium num: All corners of the quadrilateral $ABCD$ lie on a circle. Angle $A$ measures 74°. What is the measure, in degrees, of the opposite angle $C$?
+ 106
? 180-74
> Opposite angles of an inscribed quadrilateral add up to 180°.
Q hard num: The circumference of a circle is 90 inches. An arc of this circle is 25 inches long. What is the measure, in degrees, of its central angle?
+ 100
? Rational(25*360,90)
> $\frac{25}{90}\cdot360=100$. The radius is not needed.
=== 8.5 Unit circle trigonometry
minutes: 45
obj: Find sine, cosine and tangent for special angles in all quadrants
obj: Use symmetry for angles such as π − θ and θ + π
obj: Find points on circles of any radius
## Reference angle plus sign

Every special angle on the circle is a copy of 30°, 45° or 60° in another quadrant. Find the reference angle for the size, and the quadrant for the sign.

**Before you start:** score at least 80% in lesson 4.5.

:::definition Quick review
- On the unit circle: $\cos\theta$ is the $x$-coordinate, $\sin\theta$ the $y$-coordinate, $\tan\theta=\frac{\sin\theta}{\cos\theta}$.
- Reference angle: the acute angle to the $x$-axis.
- $\sin^2\theta+\cos^2\theta=1$. A full turn is $360°=2\pi$.
- **New: symmetry.** $\sin(\pi-\theta)=\sin\theta$, $\cos(\pi-\theta)=-\cos\theta$. Half a turn, $\theta+\pi$, changes both signs.
- **New: radius $r$.** The point is $(r\cos\theta,\ r\sin\theta)$.
:::

:::key Two steps
1. Size: value of the reference angle.
2. Sign: quadrant. I: both plus. II: sine plus. III: tangent plus. IV: cosine plus.
:::

![A unit circle with the point P(-0.6, 0.8)](/course-img/digital-sat-math/8-5-point.svg)

## Worked examples

:::example From a point
In the figure, $P$ belongs to the angle $\theta$. So $\cos\theta=-0.6$, $\sin\theta=0.8$ and $\tan\theta=\frac{0.8}{-0.6}=-\frac43$.
:::

:::example Special angle
$\cos\frac{5\pi}{6}$: this is 150°, quadrant II, with the reference angle 30°. The size is $\frac{\sqrt3}{2}$ and the sign is minus: $-\frac{\sqrt3}{2}$.
:::

:::example One value and the quadrant
$\cos\theta=\frac{12}{13}$ in quadrant IV. Then $\sin\theta=-\frac{5}{13}$ and $\tan\theta=-\frac{5}{12}$.
:::

## Guided practice

1. Find $\sin240°$.
2. $\sin\theta=0.45$. Find $\sin(\theta+\pi)$.

:::answer Check your work
1: quadrant III, reference angle 60°: $-\frac{\sqrt3}{2}$. 2: half a turn changes the sign: $-0.45$.
:::

## Independent practice

1. Find $\tan\frac{5\pi}{3}$.
2. Which two angles between 0° and 360° have the cosine $-\frac12$?

:::answer Check your work
1: 300°, reference angle 60°, quadrant IV: $-\sqrt3$. 2: 120° and 240°.
:::

## SAT strategy

Decide the sign first. It usually removes two of the four choices. Then only the size, $\frac12$, $\frac{\sqrt2}{2}$ or $\frac{\sqrt3}{2}$, is left to find.

:::tip Calculator technique
Check the mode: radians for $\frac{7\pi}{6}$, degrees for 210°. Type `sin(7pi/6)` and compare with the choices as decimals.
:::

:::warning Common mistakes
- Exchanging sine and cosine: cosine is $x$.
- Measuring the reference angle to the $y$-axis.
- Forgetting the sign after using $\sin^2\theta+\cos^2\theta=1$.
:::

:::challenge Take it further
$\sin\theta+\cos\theta=\frac75$. What is $\sin\theta\cdot\cos\theta$?
:::
:::answer Solution
Square: $1+2\sin\theta\cos\theta=\frac{49}{25}$. So $\sin\theta\cos\theta=\frac{12}{25}$.
:::

## Summary

- Reference angle: size. Quadrant: sign.
- Mirror at the $y$-axis: $\pi-\theta$. Half a turn: $\theta+\pi$.
- On a circle with radius $r$, multiply both coordinates by $r$.

## Practice assignment

(a) Find sine, cosine and tangent of 135°, 210° and 300°. (b) $\sin\theta=-\frac{8}{17}$ in quadrant IV: find $\cos\theta$ and $\tan\theta$. (c) Which angle between 0 and $2\pi$ has the same position as $\frac{17\pi}{4}$? (d) A wheel with a radius of 10 turns by 135° from the point $(10,0)$: where is the point now? (e) Draw the circle and show $\sin(\pi-\theta)=\sin\theta$.
--- quiz
Q easy: What is the value of $\sin 45^\circ$?
+ $\frac{\sqrt{2}}{2}$
- $\frac{1}{2}$
- $\frac{\sqrt{3}}{2}$
- 1
? eq(sin(pi/4),sqrt(2)/2)
> At 45° both coordinates are $\frac{\sqrt2}{2}$.
Q easy: What is the value of $\cos 180^\circ$?
+ $-1$
- 0
- 1
- $-180$
? cos(pi)
> The point is $(-1,0)$, and cosine is the $x$-coordinate.
Q medium: The point $P$ on the unit circle belongs to the angle $\theta$.

![A unit circle with the point P(-0.6, 0.8)](/course-img/digital-sat-math/8-5-point.svg)

What is the value of $\tan\theta$?
+ $-\frac{4}{3}$
- $-\frac{3}{4}$
- $\frac{4}{3}$
- 0.8
? Rational(8,-6)
> $\tan\theta=\frac{\sin\theta}{\cos\theta}=\frac{0.8}{-0.6}=-\frac43$.
Q medium: What is the value of $\sin\frac{7\pi}{6}$?
+ $-\frac{1}{2}$
- $\frac{1}{2}$
- $-\frac{\sqrt{3}}{2}$
- $\frac{\sqrt{3}}{2}$
? sin(7*pi/6)
> $\frac{7\pi}{6}$ is 210°, in quadrant III with the reference angle 30°. Sine is negative there.
Q medium: What is the value of $\cos 300^\circ$?
+ $\frac{1}{2}$
- $-\frac{1}{2}$
- $\frac{\sqrt{3}}{2}$
- $-\frac{\sqrt{3}}{2}$
? cos(5*pi/3)
> 300° lies in quadrant IV with the reference angle 60°. Cosine is positive there.
Q medium: For which values of $\theta$ with $0\le\theta<2\pi$ is $\sin\theta=\cos\theta$?
+ $\frac{\pi}{4}$ and $\frac{5\pi}{4}$
- $\frac{\pi}{4}$ only
- $\frac{\pi}{4}$ and $\frac{3\pi}{4}$
- $\frac{3\pi}{4}$ and $\frac{7\pi}{4}$
? [k for k in range(24) if eq(sin(k*pi/12),cos(k*pi/12))]==[3,15]
> $x$ and $y$ are equal on the line $y=x$. It meets the circle in quadrants I and III.
Q medium: Which of these has the same value as $\sin 40^\circ$?
+ $\sin 140^\circ$
- $\sin 220^\circ$
- $\sin 320^\circ$
- $\sin 50^\circ$
? abs(N(sin(7*pi/9)-sin(2*pi/9)))<Rational(1,10**9)
> $\sin(180°-\theta)=\sin\theta$. Both points have the same height on the circle.
Q hard: If $\sin\theta=-\frac{5}{13}$ and $\theta$ lies in quadrant III, what is the value of $\tan\theta$?
+ $\frac{5}{12}$
- $-\frac{5}{12}$
- $\frac{12}{5}$
- $-\frac{12}{13}$
? Rational(-5,13)/(-sqrt(1-Rational(25,169)))
> In quadrant III, $\cos\theta=-\frac{12}{13}$. Minus divided by minus is plus: $\frac{5}{12}$.
Q hard: The angle $\theta$ is measured in radians, and $\cos\theta=0.7$. What is the value of $\cos(\theta+\pi)$?
+ $-0.7$
- 0.7
- 0.3
- $-0.3$
? simplify(cos(x+pi)+cos(x))==0
> Half a turn leads to the opposite point of the circle, so both coordinates change their signs.
Q hard: A circle in the $xy$-plane has its center at $(0,0)$ and a radius of 6. Which point on it belongs to the angle 120°, measured from the positive $x$-axis?
+ $(-3,3\sqrt{3})$
- $(3\sqrt{3},-3)$
- $(-3\sqrt{3},3)$
- $\left(-\frac{1}{2},\frac{\sqrt{3}}{2}\right)$
? eq(6*cos(2*pi/3),-3) and eq(6*sin(2*pi/3),3*sqrt(3))
> $6\cos120°=-3$ and $6\sin120°=3\sqrt3$. The last choice lies on the unit circle.
Q medium num: What is the value of $4(\sin 60^\circ)^2$?
+ 3
? 4*sin(pi/3)**2
> $\left(\frac{\sqrt3}{2}\right)^2=\frac34$, and $4\cdot\frac34=3$.
Q hard num: An angle of 1000° has the same position on the unit circle as an angle of $d$ degrees, where $0<d<360$. What is the value of $d$?
+ 280
? 1000-2*360
> Take away full turns: $1000-720=280$.
=== 8.6 Circle equations
minutes: 40
obj: Complete the square twice to find center and radius
obj: Decide whether a point lies inside, on or outside a circle
obj: Use tangents and intersections with the axes
## From general to standard

$x^2+y^2-6x+10y-2=0$ is a circle in disguise. Complete the square for $x$ and for $y$, and its center and radius appear. This is the most frequent circle question of the medium and hard levels.

**Before you start:** score at least 80% in lesson 4.6.

:::definition Quick review
- $(x-h)^2+(y-k)^2=r^2$: center $(h,k)$, radius $r$.
- Complete the square: add $\left(\frac b2\right)^2$ on **both** sides.
- Diameter: the center is the midpoint of its ends.
- **New: position of a point.** Put it into the left side. Smaller than $r^2$: inside. Equal: on the circle. Greater: outside.
- **New: tangent.** It is perpendicular to the radius, so its slope is the negative reciprocal.
:::

:::key Touching an axis
A circle that is tangent to the $x$-axis has the radius $\lvert k\rvert$, the distance of its center from the axis. For the $y$-axis it is $\lvert h\rvert$.
:::

![A circle with center (1, -2) that passes through (5, -2)](/course-img/digital-sat-math/8-6-circle.svg)

## Worked examples

:::example Complete the square twice
$x^2+y^2-4x+6y-12=0$

1. $(x^2-4x+4)+(y^2+6y+9)=12+4+9$
2. $(x-2)^2+(y+3)^2=25$

Center $(2,-3)$, radius 5.
:::

:::example Read the graph
In the figure, the center is $(1,-2)$ and the point $(5,-2)$ lies on the circle. The radius is 4, so $(x-1)^2+(y+2)^2=16$.
:::

:::example Meeting the axis
Where does $(x-2)^2+(y-3)^2=13$ meet the $x$-axis? Put in $y=0$: $(x-2)^2=4$, so $x=4$ or $x=0$.
:::

## Guided practice

1. Find the center and radius of $x^2+y^2+2x-8y=8$.
2. Does $(4,1)$ lie inside $(x-1)^2+(y+1)^2=16$?

:::answer Check your work
1: $(x+1)^2+(y-4)^2=25$: center $(-1,4)$, radius 5. 2: $9+4=13<16$: yes.
:::

## Independent practice

1. A circle has the center $(5,-3)$ and is tangent to the $y$-axis. Write its equation.
2. What is the slope of the tangent to $x^2+y^2=10$ at $(1,3)$?

:::answer Check your work
1: the radius is 5: $(x-5)^2+(y+3)^2=25$. 2: the radius has the slope 3, so the tangent has $-\frac13$.
:::

## SAT strategy

If the question asks only for the center, you need no completed square: halve the numbers in front of $x$ and $y$ and change their signs. For the radius you need the full calculation.

:::tip Calculator technique
Type the equation exactly as it is given. Desmos draws the circle. Click the highest, lowest, left and right points to read the center and the radius.
:::

:::warning Common mistakes
- Giving $r^2$ as the radius.
- Adding the squares on one side only.
- Completing the square before dividing by a number in front of $x^2$ and $y^2$.
:::

:::challenge Take it further
For which values of $c$ is $x^2+y^2-2x+4y+c=0$ a circle?
:::
:::answer Solution
$(x-1)^2+(y+2)^2=5-c$. The right side must be positive, so $c<5$.
:::

## Summary

- Complete both squares, the same on both sides.
- Point test: compare with $r^2$.
- Tangent and radius are perpendicular.

## Practice assignment

(a) Find the center and radius of $x^2+y^2-10x+2y+10=0$. (b) Write the circle with the diameter from $(-3,0)$ to $(5,6)$. (c) Where does $(x+1)^2+(y-2)^2=20$ meet the $x$-axis? (d) Find the tangent to $x^2+y^2=25$ at $(4,-3)$. (e) Give a point inside, on and outside $(x-2)^2+y^2=9$.
--- quiz
Q easy: A circle has the center $(-3,5)$ and a radius of 4. Which equation is it?
+ $(x+3)^2+(y-5)^2=16$
- $(x-3)^2+(y+5)^2=16$
- $(x+3)^2+(y-5)^2=4$
- $(x+3)^2+(y-5)^2=8$
? 4**2==16
> $x-(-3)=x+3$, and the right side is $4^2=16$.
Q easy: What is the radius of the circle with the equation $(x-1)^2+(y+6)^2=20$?
+ $2\sqrt{5}$
- 20
- 10
- $4\sqrt{5}$
? eq(sqrt(20),2*sqrt(5))
> $r^2=20$, so $r=\sqrt{20}=2\sqrt5$.
Q medium: The graph of a circle in the $xy$-plane is shown. The marked points are the center and a point on the circle.

![A circle with center (1, -2) that passes through (5, -2)](/course-img/digital-sat-math/8-6-circle.svg)

Which equation is it?
+ $(x-1)^2+(y+2)^2=16$
- $(x+1)^2+(y-2)^2=16$
- $(x-1)^2+(y+2)^2=4$
- $(x-5)^2+(y+2)^2=16$
? (5-1)**2+(-2+2)**2==16
> The center is $(1,-2)$, and the radius is $5-1=4$.
Q medium: What is the radius of the circle with the equation $x^2+y^2-6x+10y-2=0$?
+ 6
- 36
- $\sqrt{2}$
- $\sqrt{34}$
? sqrt(2+9+25)
> $(x-3)^2+(y+5)^2=2+9+25=36$, so $r=6$.
Q medium: A diameter of a circle has the endpoints $(1,2)$ and $(7,10)$. Which equation is the circle?
+ $(x-4)^2+(y-6)^2=25$
- $(x-4)^2+(y-6)^2=100$
- $(x-3)^2+(y-4)^2=25$
- $(x+4)^2+(y+6)^2=25$
? (1-4)**2+(2-6)**2==25 and (7-4)**2+(10-6)**2==25
> The center is the midpoint $(4,6)$. The distance to $(1,2)$ is $\sqrt{9+16}=5$.
Q medium: Which point lies **inside** the circle $(x-2)^2+(y-3)^2=25$?
+ $(5,6)$
- $(6,6)$
- $(8,3)$
- $(2,8)$
? [(a,b) for a,b in ((5,6),(6,6),(8,3),(2,8)) if (a-2)**2+(b-3)**2<25]==[(5,6)]
> For $(5,6)$: $9+9=18<25$. The points $(6,6)$ and $(2,8)$ lie on the circle, and $(8,3)$ lies outside.
Q medium: A circle has the center $(-4,7)$ and is tangent to the $x$-axis. Which equation is it?
+ $(x+4)^2+(y-7)^2=49$
- $(x+4)^2+(y-7)^2=16$
- $(x-4)^2+(y+7)^2=49$
- $(x+4)^2+(y-7)^2=7$
? 7**2==49
> The distance from the center to the $x$-axis is 7, so $r=7$ and $r^2=49$.
Q hard: At which values of $y$ does the circle $(x-3)^2+(y-1)^2=25$ meet the $y$-axis?
+ 5 and $-3$
- 4 and $-4$
- 6 and $-4$
- 8 and $-2$
? sorted(solve(9+(x-1)**2-25,x))==[-3,5]
> Put in $x=0$: $9+(y-1)^2=25$, so $(y-1)^2=16$ and $y=1\pm4$.
Q hard: What is the radius of the circle with the equation $2x^2+2y^2-12x+4y=12$?
+ 4
- 16
- $\sqrt{22}$
- $\sqrt{52}$
? sqrt(6+9+1)
> Divide by 2: $x^2+y^2-6x+2y=6$. Then $(x-3)^2+(y+1)^2=16$.
Q hard: A line is tangent to the circle $x^2+y^2=25$ at the point $(3,4)$. What is the slope of the line?
+ $-\frac{3}{4}$
- $\frac{4}{3}$
- $-\frac{4}{3}$
- $\frac{3}{4}$
? -1/Rational(4,3)
> The radius to $(3,4)$ has the slope $\frac43$. The tangent is perpendicular to it.
Q medium num: What is the greatest $y$-coordinate of a point on the circle $(x-5)^2+(y-3)^2=64$?
+ 11
? 3+8
> The highest point lies one radius over the center: $3+8=11$.
Q hard num: The circle $x^2+y^2+4x-8y+c=0$ has a radius of 3, where $c$ is a constant. What is the value of $c$?
+ 11
? 4+16-9
> $(x+2)^2+(y-4)^2=20-c$. So $20-c=9$ and $c=11$.
