"""Unit 1, lessons 1.1 to 1.5. Run: python3 scripts/math-8/worksheets/u1_a.py <work folder>, then the worksheet tool's graphs and build steps."""
import sys
from kit import *
import numpy as np
w = Work(sys.argv[1]); P, C, G = w.pick, w.check, w.grid
TURN = ["turned 90° clockwise", "turned 90° counterclockwise", "turned 180°"]
SL = ["slid right", "slid left", "slid up", "slid down"]
def one(right, pool, k=3): return P(right, *[x for x in pool if x != right][:k])

# ================= 1.1 =================
a1 = tr(L, 1, 4); a2 = tr(a1, 4, 0); a3 = rot(a2, (6, 5), -90); a4 = tr(a3, 0, -2)
f = w.panels([a1, a2, a3, a4], [f"Frame {i}" for i in range(1, 5)])
b1 = tr(L, 3, 4); b2 = rot(b1, (4, 5), 90); b3 = tr(b2, 0, -3); b4 = rot(b3, (4, 3), 180)
g = w.panels([b1, b2, b3, b4], [f"Frame {i}" for i in range(1, 5)])
w.sheet("1.1", "Moving in the Plane", "notes", f"""
:::objectives
- Describe how a figure moves using the words slide and turn.
- Tell which way, and how far, a figure turned.
:::

## Two ways to move a figure

We can change where a figure is without changing its size or shape.

- **Slide:** the figure shifts to a new place. It keeps facing the [[show: same]] way.
- **Turn:** the figure swings around a [[show: point]]. It ends up facing a new way.

Turns are measured in degrees. **Clockwise** is the way the hands of a clock go. **Counterclockwise** is the other way.

:::wedo 1
Fill in the size of each turn.

**a.** A full turn is {A(360)} degrees.

**b.** A half turn is {A(180)} degrees.

**c.** A quarter turn is {A(90)} degrees.
:::

:::wedo 2
The four frames show a shape doing a "dance". Describe each move.

{f}

**a.** Frame 1 to Frame 2: the shape {one("slid right", SL)}.

**b.** Frame 2 to Frame 3: the shape {P(TURN[0], *TURN[1:], "slid down")}.

**c.** Frame 3 to Frame 4: the shape {one("slid down", SL[::-1])}.
:::

:::answer
Compare the short arm of the L. In Frame 2 it points right; in Frame 3 it points down. Right to down is a quarter turn clockwise.
:::

:::yourturn 3
Here is another dance.

{g}

**a.** Frame 1 to Frame 2: the shape {P(TURN[1], TURN[0], TURN[2], "slid left")}.

**b.** Frame 2 to Frame 3: the shape {P("slid down", "slid up", TURN[2], "slid left")}.

**c.** Frame 3 to Frame 4: the shape {P(TURN[2], TURN[0], TURN[1], "slid right")}.
:::

## Running a dance backwards

:::wedo 4
Run the dance in question 2 backwards, from Frame 4 to Frame 1.

**a.** The first backward move is: {P("slide up", "slide down", "turn 90° clockwise", "slide left")}.

**b.** The turn becomes: {P("90° counterclockwise", "90° clockwise", "180°")}.

**c.** The last backward move is: {P("slide left", "slide right", "slide up", "turn 90° clockwise")}.
:::

:::challenge 5
Why does a 180° turn look the same clockwise and counterclockwise? {P("Both are half of a full turn, so they end in the same place", "The shape does not move at all", "Clockwise and counterclockwise mean the same thing", "The shape is flipped over")}
:::
""")
c1 = tr(L, 5, 1); c2 = tr(c1, -4, 0); c3 = rot(c2, (2, 3), 180); c4 = tr(c3, 3, 2); c5 = rot(c4, (6, 5), -90)
f = w.panels([c1, c2, c3, c4, c5], [f"Frame {i}" for i in range(1, 6)])
s0 = tr(L, 2, 4)
opts = {"A": rot(tr(s0, 0, -3), (3, 2), 90), "B": refx(rot(tr(s0, 0, -3), (3, 2), -90), 4), "C": tr(rot(tr(s0, 0, -3), (3, 2), -90), 3, 0), "D": rot(tr(s0, 0, -3), (4, 3), 180)}
opts["A"] = tr(opts["A"], 3, 0)
g = w.panels([s0, *opts.values()], ["Start", *opts])
p, q = tr(L, 1, 1), tr(L, 7, 5)
h = G(0, 10, 0, 9, lambda ax: (w.poly(ax, p, NAVY, ""), w.poly(ax, q, ORANGE, ""), ax.text(1.5, 2.5, "A", color=NAVY, ha="center", fontsize=13, weight="bold"), ax.text(7.5, 6.5, "B", color=ORANGE, ha="center", fontsize=13, weight="bold")), w=4.5)
w.sheet("1.1", "Moving in the Plane", "practice", f"""
:::yourturn 1
Describe each move in this dance.

{f}

**a.** Frame 1 to Frame 2: the shape {P("slid left", "slid right", "slid down", TURN[2])}.

**b.** Frame 2 to Frame 3: the shape {P(TURN[2], TURN[0], TURN[1], "slid up")}.

**c.** Frame 3 to Frame 4: the shape {P("slid up and to the right", "slid up and to the left", "slid down and to the right", TURN[0])}.

**d.** Frame 4 to Frame 5: the shape {P(TURN[0], TURN[1], TURN[2], "slid down")}.
:::

:::yourturn 2
Every small square is 1 unit. Figure A slides to Figure B.

{h}

It moves {A(q[0][0]-p[0][0])} units right and {A(q[0][1]-p[0][1])} units up.
:::

:::yourturn 3
Maya starts with the first shape. She slides it down, turns it 90° clockwise, then slides it to the right. Which picture shows where it ends?

{g}

Picture {P("C", "A", "B", "D")}
:::

:::answer
At the start the short arm points right. After a clockwise quarter turn it points down, and the long arm points left. A was turned the other way, B is a mirror image, D was turned 180°.
:::

:::yourturn 4
Complete each sentence.

**a.** Turning 270° clockwise ends in the same place as turning {A(90)} degrees counterclockwise.

**b.** Turning 60° clockwise ends in the same place as turning {A(300)} degrees counterclockwise.
:::

:::yourturn 5
Which things stay the same when a figure slides or turns? Choose all that apply. {C(["its side lengths", "its angles", "its area"], ["its position"])}
:::

:::challenge 6
A figure is turned 90° clockwise three times, then 90° counterclockwise once, always around the same point. One single turn does the same job. How many degrees is it? {A(180)}
:::
""")

# ================= 1.2 =================
base = tr(L, 5, 1)
def fig12(ax):
    for Q, c, n in [(base, NAVY, "A"), (tr(base, -5, 5), GREEN, "B"), (refx(base, 8), ORANGE, "D"), (rot(base, (3, 5), 90), PURPLE, "C")]:
        w.poly(ax, Q, c); i = np.array(Q[0]); mid = (np.array(Q[0]) + np.array(Q[1]) + np.array(Q[4]) * 0 + (np.array(Q[5]) - np.array(Q[0])) * 0) / 2; m = mid + (np.array(Q[5]) - np.array(Q[0])) / 2.0
        ax.text(*m, n, color=c, ha="center", va="center", fontsize=13, weight="bold")
    ax.plot([8, 8], [0, 10], "--", color="#c0392b", lw=2)
f = G(0, 12, 0, 10, fig12, w=5.4)
T = [(1, 1), (4, 1), (1, 3)]; U = tr(T, 5, 2)
g = G(0, 11, 0, 7, lambda ax: (w.poly(ax, T, NAVY, "", "ABC"), w.poly(ax, U, ORANGE, "", "DEF")), w=5)
d1 = tr(L, 1, 4); d2 = refx(d1, 4); d3 = tr(d2, 0, -3); d4 = rot(d3, (5, 3), 90); d5 = refy(d4, 4)
h = w.panels([d1, d2, d3, d4, d5], [f"Frame {i}" for i in range(1, 6)])
def turn(deg):
    fl = [(0, 0), (0, 3), (1.3, 2.5), (0, 2)]
    def d(ax):
        w.poly(ax, tr(fl, 4, 1), NAVY); w.poly(ax, tr(rot(fl, (0, 0), -deg), 4, 1), ORANGE); ax.plot(4, 1, "o", color="#333"); ax.text(4, .5, "P", ha="center", fontsize=12, weight="bold")
        ax.text(3.6, 3, "1", color=NAVY, fontsize=12, weight="bold"); e = rot([(0.45, 3.3)], (0, 0), -deg)[0]; ax.text(4 + e[0], 1 + e[1], "2", color=ORANGE, fontsize=12, weight="bold")
    return d
t60 = G(0, 8, 0, 5, turn(60), w=4.5)
w.sheet("1.2", "Naming the Moves", "notes", f"""
:::objectives
- Use the names translation, rotation and reflection.
- Match the corresponding points of a figure and its image.
:::

## Three moves

- A **translation** slides a figure. Every point goes the same [[show: distance]] in the same [[show: direction]].
- A **rotation** turns a figure around a point called the [[show: center]] of the rotation. Every point turns through the same angle.
- A **reflection** flips a figure over a line. The result is a [[show: mirror image]], like a backwards copy.

The new figure is called the **image**.

:::wedo 1
Figures B, C and D are images of Figure A. The dashed line is a mirror line.

{f}

**a.** Figure B is a {P("translation", "rotation", "reflection")} of Figure A.

**b.** Figure C is a {P("rotation", "translation", "reflection")} of Figure A.

**c.** Figure D is a {P("reflection", "translation", "rotation")} of Figure A.
:::

## Corresponding points

If a move takes point A to point D, then A and D are **corresponding points**.

:::wedo 2
Triangle $DEF$ is the image of triangle $ABC$ after a translation.

{g}

**a.** Point $B$ corresponds to point {P("E", "D", "F")}.

**b.** Side $AC$ corresponds to side {P("DF", "DE", "EF")}.

**c.** Every point moves {A(5)} units right and {A(2)} units up.
:::

:::yourturn 3
Name each move in this dance.

{h}

**a.** Frame 1 to Frame 2: {P("reflection", "rotation", "translation")}

**b.** Frame 2 to Frame 3: {P("translation", "reflection", "rotation")}

**c.** Frame 3 to Frame 4: {P("rotation", "translation", "reflection")}

**d.** Frame 4 to Frame 5: {P("reflection", "translation", "rotation")}
:::

:::answer
Trace the L from the end of the long arm to the end of the short arm. If you bend the other way than before, the figure was reflected.
:::

:::yourturn 4
Flag 1 is rotated around point $P$ to Flag 2.

{t60}

**a.** The direction is {P("clockwise", "counterclockwise")}.

**b.** The best estimate of the angle is {P("60°", "20°", "120°", "180°")}.
:::

:::challenge 5
How can you tell a reflection from a rotation when you only see the figure and its image? {P("The reflected image is backwards, and no turning on the page can match it to the figure", "The reflected image is always smaller", "A rotated image is always upside down", "The reflected image is always below the figure")}
:::
""")
k1 = tr(L, 3, 2); cards = [k1, rot(k1, (4, 4), 90), refx(k1, 4), [(2, 2), (3, 2), (3, 4), (6, 4), (6, 5), (2, 5)]]
f = w.panels(cards, [f"Card {i}" for i in range(1, 5)])
R = [(-2, -.75), (2, -.75), (2, .75), (-2, .75)]
def rects(ax):
    w.poly(ax, tr(R, 3, 3), NAVY); w.poly(ax, tr(rot(R, (0, 0), -50), 9, 3), ORANGE)
    for x, t in ((3, "Frame 1"), (9, "Frame 2")): ax.text(x, 5.4, t, ha="center", fontsize=12)
    ax.plot([7.2, 10.8], [3, 3], ":", color="#555"); ax.text(10.35, 2.35, "50°", fontsize=12)
g = G(0, 12, 0, 6, rects, w=5.6)
w.sheet("1.2", "Naming the Moves", "practice", f"""
:::yourturn 1
Each card shows a shape.

{f}

**a.** Card 2 shows the shape on Card 1 after a {P("rotation", "translation", "reflection")}.

**b.** Card 3 shows the shape on Card 1 after a {P("reflection", "rotation", "translation")}.

**c.** Can Card 4 be an image of Card 1 under these moves? {P("No, one arm is longer", "Yes, a rotation", "Yes, a reflection", "Yes, a translation")}
:::

:::yourturn 2
Which statements are true for every translation? Choose all that apply. {C(["Every point moves the same distance", "Every point moves in the same direction"], ["The figure turns around a point", "The image is a backwards copy"])}
:::

:::yourturn 3
The rectangle in Frame 1 is rotated to the position in Frame 2.

{g}

Which rotations could do this? Choose all that apply. {C(["50° clockwise", "130° counterclockwise"], ["50° counterclockwise", "90° clockwise", "130° clockwise"])}
:::

:::answer
The rectangle looks the same after a half turn, so 50° clockwise and $180° - 50° = 130°$ counterclockwise look alike.
:::

:::yourturn 4
The minute hand of a clock moves for 20 minutes.

**a.** It turns through {A(120)} degrees.

**b.** Its direction is {P("clockwise", "counterclockwise")}.
:::

:::yourturn 5
Name the move.

**a.** Sliding a book along a shelf: {P("translation", "rotation", "reflection")}

**b.** Opening a door on its hinges, seen from above: {P("rotation", "reflection", "translation")}

**c.** Seeing your left hand in a mirror: {P("reflection", "translation", "rotation")}
:::

:::challenge 6
A figure is reflected over a line, and the image is reflected over the same line again. Where is the final figure? {P("Exactly on the first figure", "On the other side of the line", "Turned 180°", "Twice as far from the line")}
:::
""")

# ================= 1.3 =================
Q = [(1, 5), (4, 5), (5, 7), (2, 8)]; Q2 = tr(Q, 5, -4)
f = G(0, 12, 0, 9, lambda ax: (w.poly(ax, Q, NAVY, "", "ABCD"), w.dot(ax, Q2[0], "A′", ORANGE)), w=5.2)
O = (5, 5); X, Y = (9, 6), (7, 8); X2, Y2 = rot([X], O, 90)[0], rot([Y], O, -90)[0]
assert (X2, Y2) == ((4, 9), (8, 3))
def ray(ax, q, n, c=NAVY): ax.plot([O[0], q[0]], [O[1], q[1]], color=c, lw=2); w.dot(ax, q, n, c, O)
g = G(0, 10, 0, 10, lambda ax: (ray(ax, X, "P"), w.dot(ax, O, "O", "#333", (6, 6))), w=4.3)
g2 = G(0, 10, 0, 10, lambda ax: (ray(ax, Y, "Q"), w.dot(ax, O, "O", "#333", (6, 6))), w=4.3)
M = [(1, 1), (4, 2), (3, 6)]
h = G(0, 11, 0, 7, lambda ax: (w.poly(ax, M, NAVY, "", "ABC"), ax.plot([5, 5], [0, 7], "--", color="#c0392b", lw=2), ax.text(5.2, 6.4, "ℓ", color="#c0392b", fontsize=14)), w=5)
def iso(shapes, center, n=4, w_=4.6):
    s3 = math.sqrt(3) / 2; at = lambda a, b: (a + b / 2, b * s3)
    fig, ax = plt.subplots(figsize=(w_, w_))
    for i in range(-2 * n, 2 * n + 1):
        for d1_, d2_ in (((1, 0), (0, 1)), ((0, 1), (1, 0)), ((1, -1), (1, 0))):
            pts = [at(i * d2_[0] + t * d1_[0], i * d2_[1] + t * d1_[1]) for t in (-20, 20)]; ax.plot(*zip(*pts), color=GRID, lw=.8, zorder=0)
    for S, c, name in shapes:
        S = [at(*p) for p in S]; w.poly(ax, S, c, name)
    ax.plot(*at(*center), "o", color="#333"); ax.text(at(*center)[0] + .12, at(*center)[1] - .42, "K", fontsize=13, weight="bold")
    ax.set(xlim=(-n, n), ylim=(-n * s3, n * s3), aspect="equal"); ax.axis("off"); return w.save(fig)
def r60(S, k):  # k steps of 60 degrees counterclockwise about (0,0) in triangle-grid steps
    for _ in range(k % 6): S = [(-b, a + b) for a, b in S]
    return S
S0 = [(1, 0), (3, 0), (1, 2)]
i1 = iso([(S0, NAVY, "1"), (r60(S0, 2), ORANGE, "2")], (0, 0))
w.sheet("1.3", "Grid Moves", "notes", f"""
:::objectives
- Translate, rotate and reflect figures on a grid.
- Use the triangle grid for 60° turns.
:::

## Translating on a grid

On a grid we can say exactly how far a point moves: so many units right or left, and so many units up or down. Every other point makes the [[show: same]] move.

:::wedo 1
Translate quadrilateral $ABCD$ so that $A$ goes to $A'$. Each small square is 1 unit. Use **Rough space** to draw the image.

{f}

**a.** From $A$ to $A'$ is {A(5)} units right and {A(4)} units down.

**b.** So $C'$ is {A(5)} units right of $C$ and {A(4)} units {P("below", "above")} $C$.

**c.** Side $AB$ is 3 units long. Side $A'B'$ is {A(3)} units long.
:::

## Rotating on a grid

For a 90° turn, look at the path from the center to the point. "Along" and "up" change places.

:::wedo 2
Rotate point $P$ 90° **counterclockwise** with center $O$.

{g}

**a.** $P$ is {A(4)} units right of $O$ and {A(1)} unit above $O$.

**b.** After the turn, $P'$ is {A(1)} unit {P("left", "right")} of $O$ and {A(4)} units {P("above", "below")} $O$.
:::

:::yourturn 3
Rotate point $Q$ 90° **clockwise** with center $O$.

{g2}

**a.** $Q$ is {A(2)} units right of $O$ and {A(3)} units above $O$.

**b.** After the turn, $Q'$ is {A(3)} units {P("right", "left")} of $O$ and {A(2)} units {P("below", "above")} $O$.
:::

## Reflecting on a grid

A point and its image are the [[show: same]] distance from the mirror line, on opposite sides.

:::yourturn 4
Reflect triangle $ABC$ over line $\\ell$. Draw it in **Rough space**, then answer.

{h}

**a.** $A$ is 4 units left of $\\ell$. $A'$ is {A(4)} units {P("right", "left")} of $\\ell$.

**b.** $B'$ is {A(1)} unit from $\\ell$.

**c.** $C$ and $C'$ are {A(4)} units apart.
:::

:::answer
$C$ is 2 units from the line, so $C'$ is 2 units on the other side: $2 + 2 = 4$.
:::

## The triangle grid

An **isometric grid** is made of equilateral triangles. Each angle of each small triangle is {A(60)} degrees, so it is easy to turn by 60°, 120° or 180°.

:::yourturn 5
Triangle 1 is rotated counterclockwise around $K$ to Triangle 2.

{i1}

The angle of rotation is {A(120)} degrees.
:::
""")
V = [(8, 2), (11, 2), (11, 6)]; V2 = tr(V, -7, 1)
f = G(0, 12, 0, 8, lambda ax: (w.poly(ax, V, NAVY, "", "ABC"), w.dot(ax, V2[2], "C′", ORANGE)), w=5.2)
Kt = [(5, 5), (8, 5), (5, 7)]; K2 = rot(Kt, (5, 5), -90); assert K2 == [(5, 5), (5, 2), (7, 5)]
g = G(0, 10, 0, 10, lambda ax: w.poly(ax, Kt, NAVY, "", "ABC"), w=4.3)
N = [(2, 5), (6, 6), (8, 8)]
h = G(0, 10, 0, 9, lambda ax: (w.poly(ax, N, NAVY, "", "ABC"), ax.plot([0, 10], [4, 4], "--", color="#c0392b", lw=2), ax.text(9.4, 4.25, "ℓ", color="#c0392b", fontsize=14)), w=4.6)
i2 = iso([(S0, NAVY, "1"), (r60(S0, 5), ORANGE, "2"), (r60(S0, 3), GREEN, "3")], (0, 0))
w.sheet("1.3", "Grid Moves", "practice", f"""
Each small square is 1 unit. Use **Rough space** for your drawings.

:::yourturn 1
Triangle $ABC$ is translated so that $C$ goes to $C'$.

{f}

**a.** The translation is {A(7)} units {P("left", "right")} and {A(1)} unit {P("up", "down")}.

**b.** Side $BC$ is 4 units long. Side $B'C'$ is {A(4)} units long.
:::

:::yourturn 2
Triangle $ABC$ is rotated 90° **clockwise** with center $A$.

{g}

**a.** Which point does not move? {P("A", "B", "C")}

**b.** $B'$ is {A(3)} units {P("below", "above", "right of", "left of")} $A$.

**c.** $C'$ is {A(2)} units {P("right of", "left of", "above", "below")} $A$.
:::

:::yourturn 3
Triangle $ABC$ is reflected over line $\\ell$.

{h}

**a.** $A'$ is {A(1)} unit below $\\ell$.

**b.** $B'$ is {A(2)} units below $\\ell$.

**c.** $C$ and $C'$ are {A(8)} units apart.
:::

:::yourturn 4
Triangle 1 is rotated around $K$ on a triangle grid.

{i2}

**a.** Triangle 1 goes to Triangle 2 with a **clockwise** turn of {A(60)} degrees.

**b.** Triangle 1 goes to Triangle 3 with a turn of {A(180)} degrees.
:::

:::yourturn 5
A point lies exactly on the mirror line. Where is its image? {P("In the same place", "On the other side of the line", "At the center of the figure", "It has no image")}
:::

:::challenge 6
How many 60° turns in the same direction bring a figure on a triangle grid back to where it started? {A(6)}
:::
""")

# ================= 1.4 =================
a = tr(L, 1, 6); b = refx(a, 5); c = tr(b, 1, -5)
def lab(ax, Q, c, n): w.poly(ax, Q, c); m = [(Q[0][k] + Q[2][k]) / 2 for k in (0, 1)]; ax.text(m[0], m[1], n, color=c, ha="center", va="center", fontsize=13, weight="bold")
f = G(0, 12, 0, 10, lambda ax: (lab(ax, a, NAVY, "A"), lab(ax, b, ORANGE, "B"), lab(ax, c, GREEN, "C"), ax.plot([5, 5], [0, 10], "--", color="#c0392b", lw=2), ax.text(5.15, .3, "ℓ", color="#c0392b", fontsize=14)), w=5)
a_ = tr(L, 4, 5); b_ = rot(a_, (4, 5), -90); c_ = tr(b_, 4, -2)
g = G(0, 12, 0, 9, lambda ax: (lab(ax, a_, NAVY, "A"), lab(ax, b_, ORANGE, "B"), lab(ax, c_, GREEN, "C"), w.dot(ax, (4, 5), "P", "#333", (5, 5))), w=5.2)
w.sheet("1.4", "Making the Moves", "notes", f"""
:::objectives
- Give every detail needed to describe a move.
- Follow and write a sequence of moves.
:::

## Say it exactly

A move, or several moves together, is called a **transformation**. The image of $A$ is named $A'$, read "A prime".

:::wedo 1
What must you say so that someone else can make the same move? Choose all that apply.

**a.** For a **translation**: {C(["how far", "which direction"], ["a mirror line", "an angle", "a center"])}

**b.** For a **rotation**: {C(["a center", "an angle", "clockwise or counterclockwise"], ["a mirror line"])}

**c.** For a **reflection**: {C(["a mirror line"], ["an angle", "a center", "how far"])}
:::

:::wedo 2
A translation takes $A$ to $A'$. Is that enough to find the images of all the other points? {P("Yes, every point moves the same way as A", "No, we also need B'", "No, we also need an angle")}
:::

## Sequences

Two or more moves, one after the other, make a **sequence of transformations**.

:::wedo 3
Figure A goes to Figure B, and then to Figure C.

{f}

**a.** From A to B: {P("reflect over line ℓ", "translate 6 units right", "rotate 180°")}.

**b.** From B to C: translate {A(1)} unit right and {A(5)} units down.
:::

:::yourturn 4
Figure A goes to Figure B, and then to Figure C.

{g}

**a.** From A to B: rotate {A(90)} degrees {P("clockwise", "counterclockwise")} around point $P$.

**b.** From B to C: translate {A(4)} units {P("right", "left")} and {A(2)} units {P("down", "up")}.
:::

:::answer
Follow one corner. Corner $P$ stays still from A to B. From B to C it moves from $P$ to the matching corner of C.
:::

:::challenge 5
To go back from Figure C to Figure A in question 4, what do you do first? {P("Translate 4 left and 2 up", "Rotate 90° counterclockwise around P", "Translate 4 right and 2 down", "Rotate 90° clockwise around P")}
:::
""")
p = tr(L, 1, 1); q = tr(refy(p, 5), 5, 0)
f = G(0, 10, 0, 10, lambda ax: (lab(ax, p, NAVY, "P"), lab(ax, q, ORANGE, "Q"), ax.plot([0, 10], [5, 5], "--", color="#c0392b", lw=2), ax.text(.2, 5.2, "ℓ", color="#c0392b", fontsize=14)), w=4.5)
r1 = tr(L, 1, 1); r2 = refx(r1, 4); r3 = refx(r2, 8); assert r3 == tr(r1, 8, 0)
g = G(0, 13, 0, 6, lambda ax: (lab(ax, r1, NAVY, "A"), lab(ax, r2, ORANGE, "B"), lab(ax, r3, GREEN, "C"), [ax.plot([x, x], [0, 6], "--", color="#c0392b", lw=2) for x in (4, 8)], ax.text(4.15, 5.2, "m", color="#c0392b", fontsize=13), ax.text(8.15, 5.2, "n", color="#c0392b", fontsize=13)), w=6)
z1 = tr(L, 6, 5); z2 = rot(z1, (6, 5), 180)
h = G(0, 10, 0, 10, lambda ax: (lab(ax, z1, NAVY, "P"), lab(ax, z2, ORANGE, "Q"), w.dot(ax, (6, 5), "K", "#333", (5, 6))), w=4.5)
w.sheet("1.4", "Making the Moves", "practice", f"""
:::yourturn 1
Is anything missing from each description?

**a.** "Rotate the triangle 90° clockwise." {P("The center is missing", "The angle is missing", "The direction is missing", "Nothing is missing")}

**b.** "Reflect the square." {P("The mirror line is missing", "The center is missing", "The angle is missing", "Nothing is missing")}

**c.** "Translate the pentagon 3 units right and 2 units up." {P("Nothing is missing", "The distance is missing", "The direction is missing", "The center is missing")}

**d.** "Rotate the kite clockwise around point T." {P("The angle is missing", "The center is missing", "The direction is missing", "Nothing is missing")}
:::

:::yourturn 2
Describe a sequence that takes Figure P to Figure Q.

{f}

**a.** First, {P("reflect over line ℓ", "rotate 180° around a corner", "translate up")}.

**b.** Then translate {A(5)} units {P("right", "left", "up", "down")}.
:::

:::yourturn 3
One rotation takes Figure P to Figure Q.

{h}

**a.** The center is point {P("K", "a point inside P", "a point inside Q")}.

**b.** The angle is {A(180)} degrees.

**c.** Does it matter whether you turn clockwise or counterclockwise? {P("No, a half turn ends in the same place both ways", "Yes, the image would be backwards", "Yes, the image would be above P")}
:::

:::yourturn 4
Triangle $ABC$ is reflected, and then the image is translated. Which statements are true about the final image? Choose all that apply. {C(["Its sides are as long as the sides of ABC", "It is a mirror image of ABC"], ["Its area is larger", "Its angles are different"])}
:::

:::challenge 5
Figure A is reflected over line $m$ to Figure B. Then B is reflected over line $n$ to Figure C. Lines $m$ and $n$ are parallel and 4 units apart.

{g}

**a.** One single move takes A straight to C. It is a {P("translation", "reflection", "rotation")}.

**b.** It moves every point {A(8)} units to the right.
:::

:::answer
Two reflections over parallel lines make a translation, twice as long as the distance between the lines.
:::
""")

# ================= 1.5 =================
def axes(draw, m=6, w_=4.8): return G(-m, m, -m, m, draw, axes=True, w=w_)
A3 = [(-4, 1), (-1, 1), (-3, 4)]; dx, dy = 5, -3; B3 = tr(A3, dx, dy)
f = axes(lambda ax: w.poly(ax, A3, NAVY, "", "ABC"))
pR = [(2, 3), (4, -1), (-3, 2)]; rx = refy(pR, 0); ry = refx(pR, 0)
g = axes(lambda ax: [w.dot(ax, q_, n_, NAVY) for q_, n_ in zip(pR, "PQR")])
r = (4, 1); rc = rot([r], (0, 0), 90)[0]; r2_ = (3, 5); rd = rot([r2_], (0, 0), -90)[0]; assert rc == (-1, 4) and rd == (5, -3)
h = axes(lambda ax: (ax.plot([0, 4], [0, 1], color=NAVY, lw=2), w.dot(ax, r, "T", NAVY), ax.plot([0, 3], [0, 5], color=ORANGE, lw=2), w.dot(ax, r2_, "S", ORANGE)))
sg = [(1, 1), (4, 2)]; s1 = rot(sg, sg[0], 90)[1]; s2 = rot(sg, sg[1], 90)[0]; assert s1 == (0, 4) and s2 == (5, -1)
k = axes(lambda ax: (ax.plot(*zip(*sg), color=NAVY, lw=2.5), w.dot(ax, sg[0], "A", NAVY, (3, 2)), w.dot(ax, sg[1], "B", NAVY, (1, 1))))
w.sheet("1.5", "Coordinate Moves", "notes", f"""
:::objectives
- Find coordinates after a translation or reflection.
- Rotate points 90° around the origin.
:::

## Translations: add to the coordinates

Moving right adds to the [[show: x-coordinate]]. Moving up adds to the [[show: y-coordinate]]. Moving left or down subtracts.

:::wedo 1
Translate triangle $ABC$ 5 units right and 3 units down.

{f}

**a.** {w.pt("A'", B3[0])}

**b.** {w.pt("B'", B3[1])}

**c.** {w.pt("C'", B3[2])}
:::

## Reflections over an axis

:::wedo 2
Reflect points $P$, $Q$ and $R$ over the **x-axis**.

{g}

**a.** {w.pt("P'", rx[0])}

**b.** {w.pt("Q'", rx[1])}

**c.** {w.pt("R'", rx[2])}

**d.** What happens to the coordinates? {P("x stays the same, y changes sign", "x changes sign, y stays the same", "both change sign", "x and y swap")}
:::

:::yourturn 3
Now reflect points over the **y-axis**. Use the same picture for $P$ and $Q$.

**a.** {w.pt("P'", ry[0])}

**b.** {w.pt("Q'", ry[1])}

**c.** The point $(15, 240)$ is too far to plot. Its image over the y-axis is ( {A(-15)} , {A(240)} ).
:::

## Quarter turns around the origin

:::wedo 4
Rotate $T$ 90° **counterclockwise** around the origin, and $S$ 90° **clockwise** around the origin.

{h}

**a.** {w.pt("T'", rc)}

**b.** {w.pt("S'", rd)}

**c.** In a 90° turn around the origin, the two numbers {P("swap places, and one changes sign", "stay the same", "both change sign", "are doubled")}.
:::

:::answer
$T$ is 4 right and 1 up. After a counterclockwise quarter turn it is 1 left and 4 up: $(-1, 4)$. $S$ is 3 right and 5 up. After a clockwise quarter turn it is 5 right and 3 down: $(5, -3)$.
:::

:::yourturn 5
Look at segment $AB$. The center matters!

{k}

**a.** Rotate $AB$ 90° counterclockwise around **A**. The image of $B$ is $C$. {w.pt("C", s1)}

**b.** Rotate $AB$ 90° counterclockwise around **B**. The image of $A$ is $D$. {w.pt("D", s2)}

**c.** What is the same about the two images? Choose all that apply. {C(["They have the same length", "They are parallel"], ["They have the same endpoints", "They lie on AB"])}
:::
""")
a4 = [(-5, 2), (-2, 4), (-1, -1)]; b4_ = tr(a4, 4, 1); d4_ = [(1, 4), (3, 2), (5, -3)]; e4 = refx(d4_, 0); g4 = [(2, 1), (5, 2), (-3, 4)]; h4 = rot(g4, (0, 0), -90)
f1 = axes(lambda ax: [w.dot(ax, q_, n_, NAVY) for q_, n_ in zip(a4, "ABC")], w_=4.3)
f2 = axes(lambda ax: [w.dot(ax, q_, n_, NAVY) for q_, n_ in zip(d4_, "DEF")], w_=4.3)
f3 = axes(lambda ax: [w.dot(ax, q_, n_, NAVY) for q_, n_ in zip(g4, "GHI")], w_=4.3)
Tt = [(-5, -4), (-2, -4), (-5, -2)]; mv = (5, 3); Ut = tr(Tt, *mv)
f4 = axes(lambda ax: (w.poly(ax, Tt, NAVY, "T"), w.poly(ax, Ut, ORANGE, "U")), w_=4.5)
opt = [((-3, 0), (2, 3), 1), ((1, -2), (6, 1), 1), ((-4, 2), (1, -1), 0), ((0, 1), (3, 6), 0), ((-2, -1), (3, 2), 1)]
for s_, e_, ok in opt: assert ((e_[0] - s_[0], e_[1] - s_[1]) == mv) == bool(ok)
say = lambda o: f"({o[0][0]}, {o[0][1]}) goes to ({o[1][0]}, {o[1][1]})"
w.sheet("1.5", "Coordinate Moves", "practice", f"""
:::yourturn 1
Translate the points 4 units right and 1 unit up.

{f1}

**a.** {w.pt("A'", b4_[0])}

**b.** {w.pt("B'", b4_[1])}

**c.** {w.pt("C'", b4_[2])}
:::

:::yourturn 2
Reflect the points over the **y-axis**.

{f2}

**a.** {w.pt("D'", e4[0])}

**b.** {w.pt("E'", e4[1])}

**c.** {w.pt("F'", e4[2])}
:::

:::yourturn 3
Rotate the points 90° **clockwise** around the origin.

{f3}

**a.** {w.pt("G'", h4[0])}

**b.** {w.pt("H'", h4[1])}

**c.** {w.pt("I'", h4[2])}
:::

:::yourturn 4
A translation takes Triangle T to Triangle U.

{f4}

Which descriptions fit this translation? Choose all that apply. {C([say(o) for o in opt if o[2]], [say(o) for o in opt if not o[2]])}
:::

:::answer
T moves 5 units right and 3 units up. Check that each pair changes by $+5$ and $+3$.
:::

:::yourturn 5
Ravi reflects $(6, -2)$ over the x-axis and writes $(-6, -2)$.

**a.** What did he do wrong? {P("He reflected over the y-axis", "He rotated the point", "He swapped the coordinates", "Nothing, it is correct")}

**b.** The correct image is ( {A(6)} , {A(2)} ).
:::

:::yourturn 6
The image of a point after moving 7 units left and 2 units up is $(-3, 5)$. The point was ( {A(4)} , {A(3)} ) before the move.
:::

:::challenge 7
Reflect $(3, 5)$ over the x-axis, then reflect the image over the y-axis.

**a.** The final point is ( {A(-3)} , {A(-5)} ).

**b.** Which single move around the origin gives the same result? {P("a 180° rotation", "a 90° clockwise rotation", "a 90° counterclockwise rotation", "a translation")}
:::
""")
w.finish()
