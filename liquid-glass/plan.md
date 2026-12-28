# The 21 lessons

**Goal:** understand, and rebuild in SwiftUI + Metal, the menu that springs out of the “⋯” button of Safari on iOS 26. That means: name every visual layer, explain its maths with numbers, say why it is there and how to tune it, and run it smoothly on the iPhone 16 Pro.

- A lesson's page is `lessons/NN-<short-name>.html`. The first lesson below without a page is the next one.
- How to teach is in [AGENTS.md](AGENTS.md). `C`, `B` and `E` are the types of a lesson: one idea, a build, an engineering practice.
- [state/safari-menu.md](state/safari-menu.md) has the words used here, everything measured on the recording, the layers and the passes, and the open questions. [state/lessons.md](state/lessons.md) has what the finished lessons leave for later ones.
- The values below are reference values for the author. Trace each one back to a measurement, a choice or a calculation before you teach it.
- **State in place** lists the facts that a lesson says itself, beside the step that needs them.

## Lessons 1–3 · The outline of the menu and its light

Draw the resting menu with the only light it shows: a thin line on its outline.

1. **Which way is out: the outward direction at a pixel.** `C` P = (126.06, 660.28) pt is 5.6 pt inside the resting menu's top-left corner. Between its neighbours 0.5 pt to each side, sd falls by about 0.6 for each 1 pt to the right and about 0.8 for each 1 pt toward the bottom. These two changes estimate the outward direction near P. The arrow (−0.6, −0.8) points left and toward the top. The shader divides the arrow by its length so the result represents direction alone. If the samples give an arrow of length zero, the shader returns (0, 0). *Layers: highlight and edges; refraction.*
   - State in place: sd is minus inside, 0 on the outline, plus outside. In a rounded corner, sd = the distance from the corner circle's middle − the corner radius. The length of an arrow: √(x part² + y part²).
2. **The rim line: a thin band on the outline, lit from both sides.** `C` The band: 1 on the outline, 0 from 1.2 pt inside (smoothstep of sd). On the outline the rim's surface stands straight up, so N lies flat: N = (outward's two parts, 0). With L = (−0.48, −0.60, 0.64), toward the top left: where outward = (−0.6, −0.8), dot(N, L) = 0.288 + 0.48 + 0 = 0.768; at the opposite corner, −0.768; where outward = (0.6, −0.8), 0.192. Safari's line is bright at both opposite corners, so the line uses the size of dot(N, L) without its sign: light = 0.40 + 0.60 × 0.768 = 0.8608 at those two corners, against 0.40 + 0.60 × 0.192 = 0.5152 at the top-right corner. Line color = white × strength × band × light, added to the pixel's color. *Layer: highlight and edges.*
   - State in place: within the glass, smoothstep makes the rim line fade in from its inner edge to full weight at the outline. A separate check skips the rim line outside the glass. dot(N, L) adds three products, one for each pair of arrow parts. N and L are 1 long. The rim uses the size of the alignment score to match the two bright corners in the recording. Multiply that size by the lamp’s share and add the light from all around. The usual direct-light model for a solid surface sets negative dot products to zero. A color channel holds at most 1, so a sum above 1 shows as 1.
3. **Build: the resting menu's outline, rim line and shadow.** `B` One Metal function in pt: the menu's rounded rectangle (middle (238.8, 742.6), half size 130.5 × 94, corner radius 36), its edge 1 px soft, a flat tint, the rim line, and a shadow: the outline's soft mask, 12 pt wide, read 4 pt lower. Joins Lessons 1 and 2. *Layers: shape, highlight and edges, shadow.*
   - State in place: the soft edge is the pixel's share inside the outline, from sd over 1 px. The shadow is the same mask, wider and read at a shifted point.

**Checkpoint:** Point at any place on the menu's outline and say how bright the line is there, with its two products.

## Lessons 4–7 · The lens: how the glass bends the picture

Bend the picture under the glass the way the menu's rim bends it, at rest and in flight.

4. **The glass picture, and the shader that reads it.** `E` The page under the menu, blurred, the tint over it and the menu's rows on top are one layer: the glass picture. `layerEffect` gives that layer to the Metal function, which may read it up to `maxSampleOffset` away from its pixel: 24 pt, the largest push. Check: a function that reads 10 pt to the right shows the whole picture 10 pt to the left. *Layers: blur, tint, refraction, content reveal.*
   - State in place: a view cannot read what is drawn behind it, so the app draws the page a second time. The shader's position is in pt. The color it returns is premultiplied. A UIKit view may not draw into this layer.
5. **The push: largest on the outline, 0 on the flat top.** `C` The rim is a quarter circle 14 pt wide. At P, 5.6 pt inside: leg = 14 − 5.6 = 8.4, height h = √(14² − 8.4²) = 11.2 pt. push = 6 × (1 − 11.2 ÷ 14) = 6 × 0.2 = 1.2 pt. The rule and its 6 are chosen to match the recording; they are not the physics of glass. The pixel shows the picture 1.2 pt further in: read point = P − outward × 1.2 = (126.78, 661.24). In flight the rim is 28 pt wide and the push on the outline 24 pt: 5.6 pt inside, the push is 24 × (1 − 16.8 ÷ 28) = 9.6 pt. *Layer: refraction.*
   - State in place: the rim's height from the distance inside (the quarter circle and its right triangle). read point = pixel − direction × length.
6. **Near the outline the picture is shown upside down.** `C` The in-flight rim (28 pt wide, push 24 pt on the outline), under the menu's straight top edge: the pixels 0, 5.6 and 11.2 pt inside show the picture 24, 15.2 and 16 pt inside. From the outline to 6.74 pt inside, a pixel further in shows a point further out, so this band shows the picture upside down. What lies 15.12 to 24 pt inside is shown twice. This is “New Tab” folded over the top edge at 0.213 s. At rest (14 pt, 6 pt) the band is 1.13 pt wide, and the rows lie further in than the rim reaches. *Layer: refraction.*
   - State in place: nothing beyond the formula of Lesson 5. The fold's place is stated with its numbers: 28 − 28² ÷ √(28² + 24²) = 6.74 pt.
7. **Build: the lens on the menu.** `B` The Metal functions for the rim's height, the push and the read through `layer.sample`, on the resting menu, over its own glass picture and over numbered stripes; a switch between the resting rim (14, 6) and the in-flight rim (28, 24). Joins Lessons 1 and 4–6. *Layer: refraction.*

**Checkpoint:** Pick a pixel in the rim and say which point of the picture it shows, and whether that part is upside down.

## Lessons 8–9 · From the button’s circle to the menu’s sheet

Compute the outline of the glass at any moment between the button and the menu.

8. **Joining two shapes softly.** `C` a is the sd of the moving glass, b the sd of a circle left on the button. min(a, b) joins them with a sharp crease. Where a and b differ by less than k = 12 pt, the smaller one is lowered by (k − |a − b|)² ÷ (4 × k). At a pixel with a = 1.5 and b = 2.5, outside both shapes: (12 − 1)² ÷ 48 = 2.5208, and 1.5 − 2.5208 = −1.0208: inside the joined glass. Where a = b the smaller one drops by k ÷ 4 = 3. This is the bulge toward the button at 0.135 s. *Layer: morph.*
   - State in place: min keeps the sd of the nearer shape.
9. **Build: the outline between button and menu.** `B` One number f from 0 to 1 moves the glass from the button (middle (342.3, 809.6), half size 25 × 25) to the menu (middle (238.8, 742.6), half size 130.5 × 94): mix for the middle and for the half size. The corner radius is the shorter half side near the button and eases to the menu's 36 pt; it is never more than the shorter half side. A circle left on the button is joined softly and has shrunk to nothing at f = 0.22. The function computes the outline from these numbers at every pixel, so no finished picture is ever stretched. Joins Lesson 8. *Layers: shape, morph.*
   - State in place: mix(a, b, f) = a + (b − a) × f. A corner circle cannot be wider than the shorter side.

**Checkpoint:** Drag f from 0 to 1 and give, at any f, the middle, the half size and the corner radius.

## Lessons 10–14 · The spring motion

Move f, and everything that depends on being in motion, the way the recording moves.

10. **A spring in seconds.** `C` Every 1/960 s: pull = stiffness × (target − value); brake = damping × velocity; velocity grows by (pull − brake) × 1/960; value grows by velocity × 1/960. With stiffness 441 and damping 35.7 the value goes from 0 toward 1 and is 0.756 after 0.113 s, on any screen: a frame at 120 Hz takes 8 steps, a frame at 60 Hz takes 16. With one step per frame, the value after 0.1 s is 0.721 or 0.753 in place of 0.688, and the stiff closing spring (2304, 144) breaks at 1/60 s. *Layer: spring motion.*
    - State in place: velocity is the change per second. A frame at 120 Hz lasts 1/120 s.
11. **Stiffness and damping: how fast, how much overshoot.** `C` Two numbers tell what the pair (441, 35.7) does. The time scale: 1 ÷ √441 = 0.048 s; the value stays within 2% of its target from 0.20 s on. The ratio: 35.7 ÷ (2 × √441) = 0.85. At 1 or more the value never passes its target; at 0.85 it passes it by 0.6%, at 0.70 by 4.6%, at 0.50 by 16%. Shown with a slider and stated with numbers; no proof. *Layer: spring motion (how to tune it).*
    - State in place: “passes its target” is the overshoot. The square root of the stiffness sets the pace.
12. **A quick spring ahead of a slow one.** `C` A second spring with the same start and target, but stiffer (600, 34.3), runs ahead of the first (441, 35.7). gap = |quick − slow| is 0 at rest and largest in mid-flight: 0.175, 0.101 s after the start. amount = min(1, gap ÷ 0.18). The glass rises 36 pt × amount above the straight line from button to menu: 34.3 pt, 0.113 s after the start. Safari's glass is 20 to 24 pt above its final height at 0.252 s. The same amount makes the glass rounder and its rim stronger (Lesson 17). *Layers: spring motion, morph, refraction.*
    - State in place: min(a, b) is the smaller of two numbers. mix(a, b, f) = a + (b − a) × f.
13. **A tap in mid-flight: nothing jumps.** `C` The tap changes each spring's target (1 → 0) and its two numbers (opening 441 and 35.7; closing 144 and 16.8). Value and velocity stay, so the glass carries on from where it is. A dial with one value for opening and another for closing (the 0.18 of Lesson 12 becomes 0.40) is not set: every 1/960 s it moves 1/14.4 of the distance that is left. *Layer: a tap while the animation runs.*
    - State in place: the four lines of Lesson 10, written out again.
14. **Build: the menu's motion.** `B` A Swift type that gives, for any moment, the middle of the glass, its half size, its corner radius and the in-flight amount: opening from a press, closing, and a tap in mid-flight. Check against Safari: 0.213 s after the finger touches, the middle is (264.0, 724.6); the recording has (260.2, 720.0). Joins Lessons 10–13. *Layers: spring motion, morph, a tap while the animation runs.*

**Checkpoint:** Change one spring number and say, before you run it, what the glass will do differently.

## Lessons 15–21 · The whole menu, layer by layer

Put every layer on the real menu, one build at a time, and check the result against Safari.

15. **One frame at 120 Hz.** `E` A frame has 8.33 ms. Once per opening: the page under the flight box (312 × 266 pt) is recorded at 1 px per pt and blurred: 82,992 px in place of 746,928. In every frame: 8 steps per spring, about 25 new shader arguments, and one pass of the glass function over at most 746,928 px. The key `CADisableMinimumFrameDurationOnPhone` allows 120 Hz, and the shader is compiled before the first tap. *Layer: all of them (the menu runs smoothly).*
    - State in place: a frame at 120 Hz lasts 1000 ms ÷ 120 ≈ 8.33 ms. The screen has 3 × 3 = 9 px in each square pt, so a blur at 1 px per pt works on 1/9 of the pixels.
16. **Build: the press.** `B` Finger down: the button's radius follows a spring from 25 pt toward 29 pt and back; a light at the button's middle whitens the fill within 0.10 s (81, 137, 250 of 255 at 0.017, 0.056, 0.096 s in Safari); the three dots fade. Joins Lessons 9 and 10. *Layer: press response.*
17. **Build: the opening.** `B` The motion of Lesson 14 drives the outline of Lesson 9: the rise, the rounder size, the corner radius. The rim has its in-flight numbers (28, 24) while the in-flight amount is 0.5 or more, from 0.145 s to 0.279 s, and eases back to (14, 6). The rim line and the shadow follow the outline. Joins Lessons 3, 7, 9 and 14. *Layers: morph, spring motion, refraction, highlight and edges, shadow.*
18. **Build: the rows appear.** `B` The rows keep their final size and ride with the glass. They are part of the glass picture, so the rim bends them in flight. Their blur goes from 7 pt to 0 and their opacity from 0 to 1 as the slow spring passes chosen marks. The page shows through at about a third of its contrast. The toolbar's other controls fade (0.80, 0.52, 0.25 of their brightness at 0.135, 0.174, 0.213 s in Safari). Joins Lessons 4 and 17. *Layers: content reveal, blur, tint.*
19. **Build: closing, and a tap in mid-flight.** `B` A tap outside sends both springs back to 0 with the closing numbers (144 and 16.8; 2304 and 144): the glass first rises, then shrinks onto the button. The rows blur and fade first, and the rim stays weak until the glass is small. A tap at any moment gives the springs new targets (Lesson 13). Joins Lessons 13, 17 and 18. *Layers: every layer while closing; a tap while the animation runs.*
20. **Measure on the iPhone 16 Pro.** `E` Record an opening and a closing in Instruments at 120 Hz: every frame under 8.33 ms, and the GPU time of the glass pass. If a frame is late, cut first the size of the blurred picture, then the number of sd values per pixel. *Layer: all of them (the menu runs smoothly).*
21. **The menu against Safari, layer by layer.** `E` The lab build beside the recording at 1/10 speed, moment by moment; one switch per layer in the lab; and the one-page record: each layer's name, its formula with numbers, why it is there, and its dials. *Layer: every layer (the final explanation).*

**Final standard:** With the lab build paused at any moment, name every layer on the screen, give its numbers at one pixel, and change one dial after saying what it will do.
