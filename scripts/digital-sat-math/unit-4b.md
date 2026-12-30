=== 4.4 Circle theorems
minutes: 55
obj: Find arc lengths and sector areas as fractions of a circle
obj: Use central angles, inscribed angles and the angle in a half circle
obj: Use the right angle between a radius and a tangent
## Pieces of a circle

An angle at the center cuts out a slice. Its share of the whole circle is the same for the angle, the arc and the area. This one idea covers most circle questions.

**Before you start:** finish lessons 4.1 and 4.3.

## The idea

:::key One fraction for everything
$$\frac{\text{central angle}}{360^\circ}=\frac{\text{arc length}}{2\pi r}=\frac{\text{sector area}}{\pi r^2}$$
:::

![A circle with a central angle of 100 degrees and an inscribed angle of 50 degrees over the same arc](/course-img/digital-sat-math/4-4-inscribed.svg)

:::definition Theorems
- **Inscribed angle:** half of the central angle over the same arc.
- **Half circle:** an inscribed angle over a diameter is $90^\circ$.
- **Tangent:** a line that touches the circle at one point. It is perpendicular to the radius at that point.
- **Radians:** $180^\circ=\pi$ radians. With $\theta$ in radians, the arc length is simply $s=r\theta$.
:::

## Worked examples

:::example Arc and sector
A circle has a radius of 9, and a central angle is $80^\circ$.

1. Fraction: $\frac{80}{360}=\frac29$.
2. Arc: $\frac29\cdot 2\pi\cdot 9=4\pi$.
3. Sector: $\frac29\cdot\pi\cdot 81=18\pi$.
:::

:::example Tangent
![A circle with center O and radius 5, and a tangent from P that touches it at T, with PT = 12](/course-img/digital-sat-math/4-4-tangent.svg)

$PT$ is tangent to the circle with radius 5, and $PT=12$. The angle at $T$ is $90^\circ$, so $OP=\sqrt{5^2+12^2}=13$.
:::

:::example Radians
Convert $135^\circ$ to radians: $135\cdot\frac{\pi}{180}=\frac{3\pi}{4}$. In a circle with radius 8, this angle cuts off an arc of $8\cdot\frac{3\pi}{4}=6\pi$.
:::

## Guided practice

1. An inscribed angle is $35^\circ$. How large is the central angle over the same arc?
2. A sector is $\frac16$ of a circle. How large is its central angle?
3. Convert $\frac{\pi}{5}$ radians to degrees.

:::answer Check your work
1: $70^\circ$. 2: $60^\circ$. 3: $\frac{180}{5}=36$ degrees.
:::

## Independent practice

1. An arc of $6\pi$ belongs to a circle with radius 12. Find the central angle.
2. A sector has a central angle of $90^\circ$ and an area of $16\pi$. Find the radius.
3. $AB$ is a diameter, $C$ lies on the circle, and angle $A$ is $27^\circ$. Find angle $B$ in triangle $ABC$.

:::answer Check your work
1: $\frac{6\pi}{24\pi}=\frac14$, so $90^\circ$. 2: $\frac14\pi r^2=16\pi$, so $r=8$. 3: the angle at $C$ is $90^\circ$, so $B=63^\circ$.
:::

## SAT strategy

Always start with the fraction of the circle. If the angle is given, the fraction is angle ÷ 360. If the arc is given, it is arc ÷ circumference. After that it does not matter what the question wants, because the fraction is the same.

:::tip Calculator technique
Type the fraction first and multiply afterwards: `80/360 * 2*9` gives 4, and you add $\pi$ yourself: $4\pi$. This way your result has the same form as the choices.
:::

:::warning Common mistakes
- Using the area formula for an arc, or the other way around.
- Doubling the inscribed angle when you should halve the central one.
- Using $s=r\theta$ with degrees. It works only with radians.
:::

:::challenge Take it further
Two tangents from a point $P$ touch a circle with center $O$ at $S$ and $T$. The angle $SPT$ is $50^\circ$. Find the angle $SOT$.
:::
:::answer Solution
The four-sided figure $OSPT$ has the angle sum $360^\circ$ and right angles at $S$ and $T$. So the angle $SOT$ is $360-90-90-50=130$ degrees.
:::

## Summary

- Angle ÷ 360 is the fraction for arc and area.
- Inscribed angle: half of the central angle.
- Tangent and radius: $90^\circ$.

## Practice assignment

(a) Radius 15, central angle $48^\circ$: find the arc length and the sector area. (b) Convert $210^\circ$ to radians and $\frac{5\pi}{12}$ to degrees. (c) A pizza with a diameter of 16 inches is cut into 8 equal slices: find the area of one. (d) A point is 17 away from the center of a circle with radius 8: how long is the tangent from this point?
--- quiz
Q easy: A central angle of 90° is drawn in a circle. What fraction of the area of the circle does its sector have?
+ $\frac{1}{4}$
- $\frac{1}{2}$
- $\frac{1}{3}$
- $\frac{1}{9}$
? Rational(90,360)
> $\frac{90}{360}=\frac14$.
Q easy: How many degrees are $\frac{\pi}{3}$ radians?
+ 60°
- 30°
- 120°
- 90°
? 180/3==60
> $\pi$ radians are 180°, and $180\div 3=60$.
Q easy: A central angle measures 84°. What is the measure of an inscribed angle over the same arc?
+ 42°
- 84°
- 168°
- 96°
? 84/2==42
> An inscribed angle is half of the central angle.
Q easy: $AB$ is a diameter of a circle, and $C$ is another point on the circle. What is the measure of angle $ACB$?
+ 90°
- 45°
- 60°
- 180°
> The angle over a diameter is always a right angle.
Q medium: In a circle with radius 10, a central angle measures 72°. What is the length of the arc that it cuts off?
+ $4\pi$
- $20\pi$
- $2\pi$
- $72\pi$
? Rational(72,360)*20==4
> $\frac{72}{360}=\frac15$, and $\frac15\cdot 20\pi=4\pi$. The value $20\pi$ is both the circumference and the sector area.
Q medium: In a circle with radius 6, a sector has a central angle of 150°. What is the area of the sector?
+ $15\pi$
- $5\pi$
- $36\pi$
- $30\pi$
? Rational(150,360)*36==15
> $\frac{150}{360}\cdot 36\pi=15\pi$. The value $5\pi$ is the arc length.
Q medium: The line $PT$ is tangent to the circle at $T$.

![A circle with center O and radius 5, and a tangent from P that touches it at T, with PT = 12](/course-img/digital-sat-math/4-4-tangent.svg)

What is the area of triangle $OTP$?
+ 30
- 60
- 32.5
- 65
? Rational(5*12,2)
> The angle at $T$ is 90°, so the legs 5 and 12 are base and height: $\frac12\cdot 5\cdot 12=30$.
Q medium: What is 240° in radians?
+ $\frac{4\pi}{3}$
- $\frac{3\pi}{4}$
- $\frac{2\pi}{3}$
- $\frac{5\pi}{3}$
? Rational(240,180)==Rational(4,3)
> $240\cdot\frac{\pi}{180}=\frac{4\pi}{3}$.
Q hard: An arc of a circle has a length of $10\pi$, and its central angle measures 120°. What is the area of the circle?
+ $225\pi$
- $30\pi$
- $75\pi$
- $900\pi$
? (Rational(10*3,2))**2==225
> The arc is $\frac13$ of the circle, so the circumference is $30\pi$ and $r=15$. The area is $225\pi$.
Q hard: Points $A$, $B$ and $C$ lie on a circle with center $O$. The angle $AOB$ measures 110°, and $C$ lies on the longer arc $AB$. In triangle $ABC$, the angle at $A$ measures 48°. What is the measure of the angle at $B$?
+ 77°
- 55°
- 22°
- 62°
? 180-55-48==77
> The inscribed angle at $C$ is $\frac{110}{2}=55$. So the angle at $B$ is $180-55-48=77$.
Q easy num: A central angle measures 50°. The circle is divided into the sector of this angle and the rest. What is the central angle, in degrees, of the rest?
+ 310
? 360-50
> A full circle has 360°: $360-50=310$.
Q hard num: A central angle of 1.5 radians cuts off an arc of length 18. What is the radius of the circle?
+ 12
? 18/Rational(3,2)
> $s=r\theta$ gives $18=1.5r$, so $r=12$.
=== 4.5 Unit circle trigonometry
minutes: 55
obj: Read sine and cosine as coordinates on the unit circle
obj: Find exact values for the common angles in every quadrant
obj: Use the signs of the quadrants and equal positions on the circle
## Angles beyond 90 degrees

In a right triangle, no angle can be larger than $90^\circ$. The unit circle removes this limit: sine and cosine become coordinates, and every angle has values.

**Before you start:** finish lessons 4.3 and 4.4.

## The idea

![The unit circle with points at 30, 45 and 60 degrees and the signs of cosine and sine in the four quadrants](/course-img/digital-sat-math/4-5-unit.svg)

The unit circle has the center $(0,0)$ and the radius 1. Start at $(1,0)$ and turn counterclockwise by the angle $\theta$. You arrive at the point

$$(\cos\theta,\ \sin\theta)\qquad\text{and}\qquad\tan\theta=\frac{\sin\theta}{\cos\theta}$$

:::definition Values to know
| $\theta$ | $0^\circ$ | $30^\circ=\frac{\pi}{6}$ | $45^\circ=\frac{\pi}{4}$ | $60^\circ=\frac{\pi}{3}$ | $90^\circ=\frac{\pi}{2}$ |
|---|---|---|---|---|---|
| $\cos\theta$ | $1$ | $\frac{\sqrt3}{2}$ | $\frac{\sqrt2}{2}$ | $\frac12$ | $0$ |
| $\sin\theta$ | $0$ | $\frac12$ | $\frac{\sqrt2}{2}$ | $\frac{\sqrt3}{2}$ | $1$ |

Always true: $\sin^2\theta+\cos^2\theta=1$.
:::

:::key Any quadrant in two steps
1. **Reference angle:** the acute angle to the $x$-axis. It gives the size of the value.
2. **Quadrant:** gives the sign. Cosine is $x$ and sine is $y$.
:::

## Worked examples

:::example Second quadrant
Find $\cos 150^\circ$.

The reference angle is $180-150=30$ degrees, and $\cos 30^\circ=\frac{\sqrt3}{2}$. In quadrant II, $x$ is negative. So $\cos 150^\circ=-\frac{\sqrt3}{2}$.
:::

:::example Radians
Find $\sin\frac{5\pi}{4}$.

$\frac{5\pi}{4}=225^\circ$ lies in quadrant III, with the reference angle $45^\circ$. There $y$ is negative: $\sin\frac{5\pi}{4}=-\frac{\sqrt2}{2}$.
:::

:::example From one value to the other
$\sin\theta=\frac35$ and $\theta$ lies in quadrant II. Then $\cos^2\theta=1-\frac{9}{25}=\frac{16}{25}$. In quadrant II cosine is negative, so $\cos\theta=-\frac45$.
:::

## Guided practice

1. In which quadrant does $300^\circ$ lie? What is its reference angle?
2. What is $\cos 180^\circ$?
3. Which angle between $0^\circ$ and $360^\circ$ ends at the same point as $400^\circ$?

:::answer Check your work
1: quadrant IV, $360-300=60$ degrees. 2: the point is $(-1,0)$, so $-1$. 3: $400-360=40$ degrees.
:::

## Independent practice

1. Find $\sin 120^\circ$.
2. Find $\tan\frac{3\pi}{4}$.
3. $\cos\theta=\frac{5}{13}$ and $\theta$ lies in quadrant IV. Find $\sin\theta$.

:::answer Check your work
1: $\frac{\sqrt3}{2}$. 2: $135^\circ$: sine and cosine have the same size and opposite signs, so $-1$. 3: $-\frac{12}{13}$.
:::

## SAT strategy

The SAT gives only a few of these questions, and most need just one of three things: a value from the table, the sign in a quadrant, or a full turn of $360^\circ=2\pi$. For large angles, first subtract full turns: $\frac{13\pi}{6}-2\pi=\frac{\pi}{6}$.

:::tip Calculator technique
Set radians or degrees to match the question. Type `cos(5pi/6)` to get $-0.866$, and compare it with the decimal values of the choices: $\frac{\sqrt3}{2}\approx 0.866$ and $\frac{\sqrt2}{2}\approx 0.707$.
:::

:::warning Common mistakes
- Swapping the coordinates. Cosine comes first, like $x$.
- Measuring the reference angle to the $y$-axis. It always goes to the $x$-axis.
- Using degrees mode for an angle with $\pi$.
:::

:::challenge Take it further
For which angles between $0^\circ$ and $360^\circ$ is $\sin\theta=\cos\theta$?
:::
:::answer Solution
Then $x=y$ on the unit circle. This happens in quadrants I and III: $45^\circ$ and $225^\circ$.
:::

## Summary

- Point on the unit circle: $(\cos\theta,\sin\theta)$.
- Reference angle for the size, quadrant for the sign.
- Add or subtract $360^\circ$ or $2\pi$: the same point.

## Practice assignment

(a) Draw a unit circle and mark $30^\circ$, $120^\circ$, $225^\circ$ and $330^\circ$ with their coordinates. (b) Find $\cos\frac{2\pi}{3}$, $\sin\frac{7\pi}{6}$ and $\tan\frac{\pi}{4}$. (c) $\sin\theta=-\frac{8}{17}$ in quadrant III: find $\cos\theta$. (d) Explain with the circle why $\sin\theta$ can never be 2.
--- quiz
Q easy: What are the coordinates of the point on the unit circle that belongs to the angle $\theta$?
+ $(\cos\theta,\sin\theta)$
- $(\sin\theta,\cos\theta)$
- $(\tan\theta,1)$
- $(\theta,1)$
> Cosine is the $x$-coordinate and sine is the $y$-coordinate.
Q easy: What is the value of $\sin 90^\circ$?
+ 1
- 0
- $-1$
- $\frac{1}{2}$
? sin(pi/2)
> The point for 90° is $(0,1)$, and sine is the $y$-coordinate.
Q easy: What is the value of $\cos 60^\circ$?
+ $\frac{1}{2}$
- $\frac{\sqrt{3}}{2}$
- $\frac{\sqrt{2}}{2}$
- 0
? cos(pi/3)
> In the 30-60-90 triangle with hypotenuse 1, the side next to 60° is $\frac12$.
Q easy: In which quadrant does the angle 200° lie?
+ Quadrant III
- Quadrant I
- Quadrant II
- Quadrant IV
? 180<200<270
> Quadrant III goes from 180° to 270°.
Q medium: What is the value of $\sin 330^\circ$?
+ $-\frac{1}{2}$
- $\frac{1}{2}$
- $-\frac{\sqrt{3}}{2}$
- $\frac{\sqrt{3}}{2}$
? sin(330*pi/180)
> The reference angle is 30°, and in quadrant IV sine is negative.
Q medium: What is the value of $\cos\frac{3\pi}{4}$?
+ $-\frac{\sqrt{2}}{2}$
- $\frac{\sqrt{2}}{2}$
- $-\frac{\sqrt{3}}{2}$
- $-\frac{1}{2}$
? eq(cos(3*pi/4),-sqrt(2)/2)
> $\frac{3\pi}{4}=135^\circ$ lies in quadrant II with the reference angle 45°. There cosine is negative.
Q medium: In which quadrant are both $\sin\theta<0$ and $\cos\theta>0$?
+ Quadrant IV
- Quadrant I
- Quadrant II
- Quadrant III
? sin(-pi/4)<0 and cos(-pi/4)>0
> Sine is $y$ and cosine is $x$. Below the $x$-axis and right of the $y$-axis is quadrant IV.
Q medium: Which angle has the same sine and the same cosine as $\frac{\pi}{5}$?
+ $\frac{11\pi}{5}$
- $\frac{6\pi}{5}$
- $\frac{4\pi}{5}$
- $-\frac{\pi}{5}$
? Rational(11,5)-Rational(1,5)==2
> $\frac{11\pi}{5}-\frac{\pi}{5}=2\pi$, which is one full turn.
Q hard: If $\cos\theta=-\frac{8}{17}$ and $\theta$ lies in quadrant II, what is the value of $\tan\theta$?
+ $-\frac{15}{8}$
- $\frac{15}{8}$
- $-\frac{8}{15}$
- $-\frac{15}{17}$
? sqrt(1-Rational(64,289))/Rational(-8,17)
> $\sin\theta=\frac{15}{17}$ is positive in quadrant II. $\tan\theta=\frac{15}{17}\div\left(-\frac{8}{17}\right)=-\frac{15}{8}$.
Q hard: The angle $\theta$ is measured in radians, and $\sin\theta=0.3$. What is the value of $\sin(\pi-\theta)$?
+ 0.3
- $-0.3$
- 0.7
- $-0.7$
? eq(sin(pi-x),sin(x))
> The points for $\theta$ and $\pi-\theta$ are mirror images in the $y$-axis. They have the same height.
Q medium num: What is the value of $\tan 225^\circ$?
+ 1
? tan(225*pi/180)
> The reference angle is 45°. In quadrant III sine and cosine are equal, so their quotient is 1.
Q hard num: If $\sin\theta=\frac{3}{5}$, what is the value of $\cos^2\theta$?
+ 16/25
? 1-Rational(9,25)
> $\cos^2\theta=1-\sin^2\theta=1-\frac{9}{25}=\frac{16}{25}$. This is true in every quadrant.
=== 4.6 Circle equations
minutes: 50
obj: Read the center and the radius from the equation of a circle
obj: Write the equation from a center and a radius, a point or a diameter
obj: Complete the square to find center and radius
## The distance formula in disguise

Every point of a circle has the same distance from the center. Write this with the Pythagorean theorem, and you have the equation of a circle.

**Before you start:** finish lessons 3.3 and 4.3.

## The idea

![A circle in the coordinate plane with center (2, 1) and radius 3](/course-img/digital-sat-math/4-6-circle.svg)

:::definition Standard form
$$(x-h)^2+(y-k)^2=r^2$$

The center is $(h,k)$ and the radius is $r$. The circle in the picture is $(x-2)^2+(y-1)^2=9$.

**Distance** between two points: $d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$
**Midpoint:** $\left(\dfrac{x_1+x_2}{2},\dfrac{y_1+y_2}{2}\right)$
:::

:::key Two traps in one equation
1. The signs are reversed: $(x+4)^2$ means $h=-4$.
2. The right side is $r^2$, not $r$.
:::

## Worked examples

:::example Read an equation
$(x+4)^2+(y-3)^2=49$ has the center $(-4,3)$ and the radius $\sqrt{49}=7$.
:::

:::example Complete the square
$x^2+y^2-6x+8y=11$

1. Group: $(x^2-6x)+(y^2+8y)=11$.
2. Half of $-6$ is $-3$, squared 9. Half of 8 is 4, squared 16. Add both to **both** sides.
3. $(x-3)^2+(y+4)^2=11+9+16=36$
4. The center is $(3,-4)$ and the radius is 6.
:::

:::example From a diameter
A diameter has the endpoints $(1,2)$ and $(7,10)$.

1. The center is the midpoint $(4,6)$.
2. The radius is the distance from $(4,6)$ to $(7,10)$: $\sqrt{9+16}=5$.
3. $(x-4)^2+(y-6)^2=25$
:::

## Guided practice

1. What are the center and the radius of $x^2+(y+5)^2=20$?
2. Write the equation of the circle with center $(-1,2)$ and radius 4.
3. Does $(5,0)$ lie on $x^2+y^2=25$?

:::answer Check your work
1: $(0,-5)$ and $\sqrt{20}=2\sqrt5$. 2: $(x+1)^2+(y-2)^2=16$. 3: $25+0=25$, so yes.
:::

## Independent practice

1. A circle has the center $(3,3)$ and passes through $(6,7)$. Write its equation.
2. Find the center and the radius of $x^2+y^2+10x-2y+1=0$.

:::answer Check your work
1: $r^2=9+16=25$, so $(x-3)^2+(y-3)^2=25$. 2: $(x+5)^2+(y-1)^2=-1+25+1=25$: center $(-5,1)$ and radius 5.
:::

## SAT strategy

You often need only the center **or** only the radius. The center comes from the numbers with $x$ and $y$: halve them and change the sign. In $x^2+y^2-6x+8y=11$ the center is $(3,-4)$, and you can write it down without any further work.

:::tip Calculator technique
Type the equation as it is, even in the long form. The calculator draws the circle. Click the highest and the lowest point: the center lies halfway between them, and the radius is half their distance.
:::

:::warning Common mistakes
- Giving $r^2$ as the radius.
- Taking the signs of the center directly from the equation.
- Adding the squares only on the left side when you complete the square.
:::

:::challenge Take it further
The circle $(x-2)^2+(y-5)^2=r^2$ touches the $x$-axis. What is $r$?
:::
:::answer Solution
The center is 5 units above the $x$-axis. The circle touches the axis when the radius is exactly 5.
:::

## Summary

- $(x-h)^2+(y-k)^2=r^2$: center $(h,k)$, radius $r$.
- Complete both squares and add the same numbers on the right.
- Diameter: the midpoint is the center.

## Practice assignment

(a) Draw the circle $(x-1)^2+(y+2)^2=4$ and mark four points on it. (b) Write the equation of the circle with the diameter from $(-3,1)$ to $(5,1)$. (c) Find the center and the radius of $x^2+y^2-4x-12y+31=0$. (d) Is the point $(4,4)$ inside, on or outside the circle $x^2+y^2=30$? Explain.
--- quiz
Q easy: What is the center of the circle with the equation $(x-6)^2+(y+2)^2=25$?
+ $(6,-2)$
- $(-6,2)$
- $(6,2)$
- $(-6,-2)$
? (6-6)**2+(-2+2)**2==0
> The signs are reversed: $x-6$ gives 6, and $y+2$ gives $-2$.
Q easy: What is the radius of the circle with the equation $x^2+y^2=81$?
+ 9
- 81
- 40.5
- 18
? sqrt(81)
> The right side is $r^2=81$, so $r=9$.
Q easy: A circle has the center $(0,4)$ and a radius of 3. Which equation is it?
+ $x^2+(y-4)^2=9$
- $x^2+(y+4)^2=9$
- $x^2+(y-4)^2=3$
- $(x-4)^2+y^2=9$
? 0**2+(7-4)**2==9
> $h=0$, $k=4$ and $r^2=9$.
Q easy: The graph of a circle is shown.

![A circle with center (-1, 2) and radius 2](/course-img/digital-sat-math/4-6-q-circle.svg)

Which equation is it?
+ $(x+1)^2+(y-2)^2=4$
- $(x-1)^2+(y+2)^2=4$
- $(x+1)^2+(y-2)^2=2$
- $(x+1)^2+(y-2)^2=16$
? (1+1)**2+(2-2)**2==4 and (-1+1)**2+(4-2)**2==4
> The center is $(-1,2)$, and the radius is 2, so $r^2=4$.
Q medium: A circle has the center $(2,-1)$ and passes through the point $(5,3)$. What is its radius?
+ 5
- 25
- 7
- $\sqrt{7}$
? sqrt(9+16)
> The radius is the distance: $\sqrt{(5-2)^2+(3+1)^2}=\sqrt{9+16}=5$.
Q medium: What is the center of the circle with the equation $x^2+y^2+8x-14y=0$?
+ $(-4,7)$
- $(4,-7)$
- $(8,-14)$
- $(-8,14)$
? eq((x+4)**2+(y-7)**2-65,x**2+y**2+8*x-14*y)
> Halve the numbers and change the signs: $8\to-4$ and $-14\to7$.
Q medium: A diameter of a circle has the endpoints $(-2,3)$ and $(6,3)$. Which equation is the circle?
+ $(x-2)^2+(y-3)^2=16$
- $(x-2)^2+(y-3)^2=64$
- $(x+2)^2+(y-3)^2=16$
- $(x-4)^2+(y-3)^2=16$
? (-2-2)**2==16 and (6-2)**2==16
> The center is the midpoint $(2,3)$. The diameter is 8, so $r=4$ and $r^2=16$.
Q medium: Which point lies on the circle $(x-1)^2+(y-1)^2=13$?
+ $(3,4)$
- $(1,1)$
- $(13,1)$
- $(4,4)$
? (3-1)**2+(4-1)**2==13 and (4-1)**2+(4-1)**2!=13
> $(3-1)^2+(4-1)^2=4+9=13$.
Q hard: What is the radius of the circle with the equation $x^2+y^2-2x+12y+12=0$?
+ 5
- 25
- 7
- $\sqrt{12}$
? sqrt(-12+1+36)
> $(x-1)^2+(y+6)^2=-12+1+36=25$, so $r=5$.
Q hard: The circle $(x+3)^2+(y-1)^2=20$ is moved 5 units to the right and 4 units down. Which equation is the new circle?
+ $(x-2)^2+(y+3)^2=20$
- $(x+8)^2+(y-5)^2=20$
- $(x-2)^2+(y-5)^2=20$
- $(x+8)^2+(y+3)^2=20$
? (-3+5,1-4)==(2,-3)
> The center moves from $(-3,1)$ to $(2,-3)$. The radius stays the same.
Q easy num: The equation of a circle is $(x-3)^2+(y-8)^2=36$. What is the diameter of the circle?
+ 12
? 2*sqrt(36)
> $r=6$, so the diameter is 12.
Q hard num: The circle with center $(4,1)$ passes through the point $(10,9)$. The point $(4,k)$ also lies on the circle, with $k>0$. What is the value of $k$?
+ 11
? 1+sqrt(36+64)
> $r=\sqrt{36+64}=10$. The point $(4,k)$ lies straight above the center: $k=1+10=11$.
