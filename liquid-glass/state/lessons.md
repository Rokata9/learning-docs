# What the part-two lessons share, and what each leaves for later ones

Everything else is in the page itself. Positions are in pt on the screen unless a line says otherwise.

## The glass

- Units: pt on the 402 × 874 pt screen of the iPhone 16 Pro, from its top-left corner, x to the right, y toward the bottom. iOS 17 or later.
- The resting menu: a rounded rectangle 261 × 188 pt, center (238.8, 742.6), corner radius 36 (left 108.3, right 369.3, top 648.6, bottom 836.6). The “⋯” button: a circle of radius 25 around (342.3, 809.6). Both measured on the screen recording, good to about ±4 pt; not Apple's numbers.
- The rim, the rounded edge of the glass: a quarter circle seen from the side, 14 pt wide and 14 pt high at rest (chosen). Height d pt inside the outline: √(14² − (14 − d)²) up to d = 14, then 14. In flight: 28 pt wide, push 24 pt on the outline (chosen, fitted to the recording).
- The lamp of the rim line: L = (−0.48, −0.60, 0.64), toward the top left and up out of the screen (chosen: it fits one frame).
- The recording: `part-two/safari-recording/`, ten frames of the opening, named by the seconds after the touch. 643 × 394 px show 402 × 246 pt of the screen, from y = 624 pt.

## The lab

- `/Users/rosen/Code/LiquidGlassLab-iOS`, on the learner's Mac only. It holds part two only; the code of part one is in its git history, last at `417040b`. A chapter has its screen and files in `LiquidGlassLab/chapterNN/`, and its line in the list `chapters` of `LabHost.swift`. `shader/` has `ShaderRect` and the check that marks differences from an answer key red. Xcode picks up new files under `LiquidGlassLab/` by itself: never edit `project.pbxproj` for them. `./check-lab.sh 12` builds the lab and takes pictures of a chapter in light and dark.
- The learner's finished shader functions are together in `LiquidGlassLab/MenuGlass.h`. The builds up to 12.2 are finished.
- `LiquidGlassLab/shortcut/` is a finished model of the whole menu, chapter 100 in the chapter picker. `SafariMenuMotion.swift` and `SafariMenuGlass.metal` are the answer keys for the builds 13.5 and 14.2–14.5.

## 10.46 — Which way is out? (`C`)

- Gives `float2 outwardAt(float2 P, float4 box, float cornerRadius)`: the direction straight out near a pixel, from four samples 0.50 pt away. At the middle of the menu it returns (0, 0).
- Corner example: P = (126.06, 660.28), 5.60 pt inside, outward ≈ (−0.60, −0.80). 11.2 and 11.4 use the same P.

## 10.47 — The rim line (`C`)

- Gives `half3 addRimLine(half3 color, float sd, float2 outward)`. Fade 1.20 pt, strength 0.125, light 0.40 from all around and up to 0.60 from the lamp. The size of the score counts, so opposite corners are equally bright.
- P = (122.916, 656.088), 0.36 pt inside: band weight 0.784, light ≈ 0.8608, gray 0.10 → ≈ 0.1844.

## 10.48 — Build: the resting menu’s outline, rim line and shadow (`B`)

- Gives `restingMenuColor` and the geometry functions in the lab’s `MenuGlass.h`, which measure positions from the middle of the menu.
- Starting gray 0.10, page gray 0.16. Shadow: 12 pt wide, shifted 4 pt down, strength 0.24. Coverage is worked out at 3 device px for each pt.
- The page uses a rim fade of 2.00 and strength 0.25, the lab 1.20 and 0.125. The learner chose to leave the page as it is.

## 11.1 — The glass picture, and the shader that reads it (`E`)

- The glass picture is a second drawing of the page: blur 18 pt, dark tint at 0.55, sharp rows on top. SwiftUI hands it to Metal through `layerEffect`. The color that `layer.sample` returns is premultiplied. The largest read is 24 pt on each axis.

## 11.2 — The push: largest on the outline, 0 on the flat top (`C`)

- A pixel reads at `position − outward × push`. Rim and maximum push: 14 and 6 pt at rest, 28 and 24 pt in flight (fitted to the recording). At 5.6 pt inside the push is 1.2 pt at rest and 9.6 pt in flight.
- Section 3 explains the curved “1”. 11.4 links to it.
- Learner’s decision: the 3D model of Section 2 stays, although 11.3 has a copy of its own.

## 11.3 — Near the outline the picture is shown upside down (`C`)

- Gives `foldDepth(bevel, edgePush)`: the fold line lies `width − width² ÷ √(width² + push²)` inside the outline, 6.741 pt in flight and 1.132 pt at rest.
- In flight, 15.12 to 24 pt of the glass picture is shown twice, and 0 to 15.12 pt never.
- “Step” names only a step of the stepper, never an amount. The opening view stays far enough away to read the rows (yaw −62°, pitch 26°, 8 px for each pt).

## 11.4 — Build: the lens on the menu (`B`)

- Gives `rimHeight(depth, bevel)`, `rimPush(depth, bevel, edgePush)` and `lensColor(position, layer, menuCenter, halfSize, radius, bevel, edgePush, pixelPt)`. Positions are counted from the top-left corner of the menu’s own rectangle, which is (108.3, 648.6) on the screen.
- First later use: 14.3 calls them in every frame and eases the rim from (28, 24) to (14, 6).

## 12.1 — Joining two shapes softly (`C`)

- Gives `smoothUnion(a, b, k)`. It lowers the smaller reading by at most k ÷ 4, and by nothing when the gap is k or more. The result tells inside from outside. It is not always the shortest distance.
- P = (352.8, 795.6): a = +1.5, b = +2.5, k = 12 gives ≈ −1.0208 pt.

## 12.2 — The outline between button and menu (`B`)

- Gives the outline for any opening fraction f. The middle goes from B = (342.3, 809.6) to M = (238.8, 742.6), the half-sides from (25, 25) to (130.5, 94). The corner easing ends at f = 0.30, the button’s circle is gone at 0.22, and the blend range reaches 12 pt at 0.08.
- At f = 0.04: middle (338.16, 806.92), half-sides 29.22 × 27.76, corner radius 27.76, circle radius ≈ 22.8212, blend range 6 pt.
- Used by 13.5 (moving geometry), 14.2 (the button’s end) and 14.3 (the opening).

## 13.1 — A spring in seconds (`C`)

- One time step: S = k × (T − f), D = −c × v, v′ = v + (S + D) × dt, f′ = f + v′ × dt, with dt = 1/960 s on every screen. That is 8 steps for a 120 Hz frame and 16 for a 60 Hz frame.
- The glass’s spring: stiffness 441, damping 35.7, fitted, not Apple’s. Time 0 is when the glass starts to move, 0.10 s after the touch. The whole trip is ≈ 123.29 pt.
- Gives the Swift types `GlassSpring` with `step(_ dt:)` and `StepClock` with `steps(at:)`. `MenuOpening` shows how one frame uses them: elapsed = now − start. 13.5 writes the real one.
- Words: spring force S and damping force D. The lab’s code says `pull` and `brake`.

## 13.2 — Stiffness and damping: how fast, how much overshoot (`C`)

- Time scale = 1 ÷ √stiffness sets the pace. Damping ratio = damping ÷ (2 × √stiffness) sets the overshoot. The glass’s spring: ≈ 0.047619 s and 0.85.
- The glass settles (within 2%) at time step 193, ≈ 0.2010 s. The highest f ≈ 1.005254 comes at time step 277: the center C of the glass is then ≈ 0.65 pt past M, the center of the open menu.
- Words: there is one piece of glass, and it becomes the open menu. While f is above 1, “C is past M”; never “the glass passes the menu”. Time 0 is when the glass “starts to move”; never “leaves the button”, because the glass is the button at that moment.
- The quick spring (600, 34.3) for 13.3: time scale ≈ 0.040825 s, ratio ≈ 0.700, highest f ≈ 1.043449.
- Adds `timeScale`, `borderDamping`, `dampingRatio` and an initializer from those two to `GlassSpring`.

## 13.3 — checked before the lesson is made

- The runs of the two springs in steps of 1/960 s: the largest gap is 0.174961 at time step 97 (0.10104 s), as in the plan. Near 0.113 s (time step 108) the gap is 0.171796, the amount ≈ 0.95442 and the rise ≈ 34.36 pt.
