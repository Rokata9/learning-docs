# What the lessons share, and what each leaves for later ones

Everything else is in the page itself. What the recording shows is in [safari-menu.md](safari-menu.md). Positions are in pt on the screen unless a line says otherwise.

## The glass

- Units: pt on the 402 × 874 pt screen of the iPhone 16 Pro, from its top-left corner, x to the right, y toward the bottom. iOS 17 or later.
- The resting menu: a rounded rectangle 261 × 188 pt, center (238.8, 742.6), corner radius 36 (left 108.3, right 369.3, top 648.6, bottom 836.6). The “⋯” button: a circle of radius 25 around (342.3, 809.6). Both measured on the screen recording, good to about ±4 pt; not Apple's numbers.
- The rim, the rounded edge of the glass: a quarter circle seen from the side, 14 pt wide and 14 pt high at rest (chosen). Height d pt inside the outline: √(14² − (14 − d)²) up to d = 14, then 14. In flight: 28 pt wide, push 24 pt on the outline (chosen, fitted to the recording).
- The lamp of the rim line: L = (−0.48, −0.60, 0.64), toward the top left and up out of the screen (chosen: it fits one frame).
- The recording: `lessons/safari-recording/`, ten frames of the opening, named by the seconds after the touch. 643 × 394 px show 402 × 246 pt of the screen, from y = 624 pt.

## The lab

- `/Users/rosen/Code/liquid-glass`, on the learner's Mac only. It is a project of its own, with the same name as the folder of this course. Its source files are in `liquid-glass/` inside it, and the paths below start there. A lesson with code to run has its own screen: Lessons 3, 4, 7, 9, 14 and 15 so far. Its files are in `liquid-glass/lessonNN/`, with `LessonNNScreen.swift`. In `LabHost.swift` it has a line in the list `screens` and a `case`, and `latestLesson` names the newest one. `shader/` has `ShaderRect` and the check that marks differences from an answer key red. Xcode picks up new files under `liquid-glass/` by itself: never edit `project.pbxproj` for them. `./check-lab.sh 9` builds the lab and takes pictures of the screen of Lesson 9 in light and dark.
- The learner's finished shader functions are in `liquid-glass/`, one file for each topic: `MenuShape.h` (outline, way out, joined outline), `MenuLens.h` (lens) and `MenuLight.h` (rim line, resting menu with shadow). `MenuGlass.h` only includes the three, and a shader includes `MenuGlass.h`. The builds up to Lesson 9 are finished. `MenuSprings.swift` holds `GlassSpring` and `StepClock` of Lesson 10, for the lessons and for screen 100.
- `liquid-glass/shortcut/` is a finished model of the whole menu, screen 100 in the lesson picker. `SafariMenuMotion.swift` and `SafariMenuGlass.metal` are the answer keys for the builds in Lessons 16–19. Lesson 14 has a key of its own.

## Lesson 1 — Which way is out? (`C`)

- Gives `float2 outwardAt(float2 P, float4 box, float cornerRadius)`: the direction straight out near a pixel, from four samples 0.50 pt away. At the middle of the menu it returns (0, 0).
- Corner example: P = (126.06, 660.28), 5.60 pt inside, outward ≈ (−0.60, −0.80). Lessons 5 and 7 use the same P.

## Lesson 2 — The rim line (`C`)

- Gives `half3 addRimLine(half3 color, float sd, float2 outward)`. Fade 1.20 pt, strength 0.125, light 0.40 from all around and up to 0.60 from the lamp. The size of the score counts, so opposite corners are equally bright.
- P = (122.916, 656.088), 0.36 pt inside: band weight 0.784, light ≈ 0.8608, gray 0.10 → ≈ 0.1844.

## Lesson 3 — Build: the resting menu’s outline, rim line and shadow (`B`)

- Gives `restingMenuColor` (in the lab’s `MenuLight.h`) and the geometry functions (in `MenuShape.h`), which measure positions from the middle of the menu.
- Starting gray 0.10, page gray 0.16. Shadow: 12 pt wide, shifted 4 pt down, strength 0.24. Coverage is worked out at 3 device px for each pt.
- The page uses a rim fade of 2.00 and strength 0.25, the lab 1.20 and 0.125. The learner chose to leave the page as it is.

## Lesson 4 — The glass picture, and the shader that reads it (`E`)

- The glass picture is a second drawing of the page: blur 18 pt, dark tint at 0.55, sharp rows on top. SwiftUI hands it to Metal through `layerEffect`. The color that `layer.sample` returns is premultiplied. The largest read is 24 pt on each axis.

## Lesson 5 — The push: largest on the outline, 0 on the flat top (`C`)

- A pixel reads at `position − outward × push`. Rim and maximum push: 14 and 6 pt at rest, 28 and 24 pt in flight (fitted to the recording). At 5.6 pt inside the push is 1.2 pt at rest and 9.6 pt in flight.
- Section 3 explains the curved “1”. Lesson 7 links to it.
- Learner’s decision: the 3D model of Section 2 stays, although Lesson 6 has a copy of its own.

## Lesson 6 — Near the outline the picture is shown upside down (`C`)

- Gives `foldDepth(bevel, edgePush)`: the fold line lies `width − width² ÷ √(width² + push²)` inside the outline, 6.741 pt in flight and 1.132 pt at rest.
- In flight, 15.12 to 24 pt of the glass picture is shown twice, and 0 to 15.12 pt never.
- “Step” names only a step of the stepper, never an amount. The opening view stays far enough away to read the rows (yaw −62°, pitch 26°, 8 px for each pt).

## Lesson 7 — Build: the lens on the menu (`B`)

- Gives `rimHeight(depth, bevel)`, `rimPush(depth, bevel, edgePush)` and `lensColor(position, layer, menuCenter, halfSize, radius, bevel, edgePush, pixelPt)`. Positions are counted from the top-left corner of the menu’s own rectangle, which is (108.3, 648.6) on the screen.
- First later use: Lesson 17 calls them in every frame and eases the rim from (28, 24) to (14, 6).

## Lesson 8 — Joining two shapes softly (`C`)

- Gives `smoothUnion(a, b, k)`. It lowers the smaller reading by at most k ÷ 4, and by nothing when the gap is k or more. The result tells inside from outside. It is not always the shortest distance.
- P = (352.8, 795.6): a = +1.5, b = +2.5, k = 12 gives ≈ −1.0208 pt.

## Lesson 9 — The outline between button and menu (`B`)

- Gives the outline for any opening fraction f. The middle goes from B = (342.3, 809.6) to M = (238.8, 742.6), the half-sides from (25, 25) to (130.5, 94). The corner easing ends at f = 0.30, the button’s circle is gone at 0.22, and the blend range reaches 12 pt at 0.08.
- At f = 0.04: middle (338.16, 806.92), half-sides 29.22 × 27.76, corner radius 27.76, circle radius ≈ 22.8212, blend range 6 pt.
- Used by Lessons 14 (moving geometry), 16 (the button’s end) and 17 (the opening).

## Lesson 10 — A spring in seconds (`C`)

- One time step: S = k × (T − f), D = −c × v, v′ = v + (S + D) × dt, f′ = f + v′ × dt, with dt = 1/960 s on every screen. That is 8 steps for a 120 Hz frame and 16 for a 60 Hz frame.
- The glass’s spring: stiffness 441, damping 35.7, fitted, not Apple’s. Time 0 is when the glass starts to move, 0.10 s after the touch. The whole trip is ≈ 123.29 pt.
- Gives the Swift types `GlassSpring` with `step(_ dt:)` and `StepClock` with `steps(at:)`. `MenuOpening` shows how one frame uses them: elapsed = now − start. Lesson 14 writes the real one.
- Words: spring force S and damping force D. The lab’s code says `pull` and `brake`.

## Lesson 11 — Stiffness and damping (`C`)

- Kept very short at the learner’s ask on 2026-12-27. It teaches two sentences only: more stiffness makes the glass faster; too little damping makes it go too far and come back. No time scale, no damping ratio, no √stiffness: later lessons do not use them either.
- The glass’s spring (441, 35.7) comes to rest after about 0.20 s and goes about 0.65 pt too far, which nobody sees.
- For Lesson 12: the quick spring (600, 34.3) is ahead because it is stiffer. Its highest f is ≈ 1.043449.
- Words (Lessons 9 to 11): there is one piece of glass, and it becomes the open menu. From Lesson 12 on, that shape is called “the menu”: the learner did not know what “the glass” meant. While f is above 1, “C is past M”; never “the glass passes the menu”. Time 0 is when the glass “starts to move”; never “leaves the button”, because the glass is the button at that moment.

## Lesson 12 — A quick spring ahead of a slow one (`C`)

- Gives `MenuOpening.center(at:)`: gap = |quick − slow|, amount = min(1, gap ÷ 0.18), rise = 36 × amount, and the center moves up by the rise. In code the springs are `slow` (441, 35.7) and `quick` (600, 34.3), and later lessons keep these names. The lab model still calls them `travel` and `lead`, and the amount `unsettled`.
- The example is at 0.1 s (time step 96), with 3 decimals: slow 0.688, quick 0.863, gap 0.175 (the largest), amount 0.972, rise 34.992 pt, center (271.092, 728.512). At 0.113 s (time step 108) the rise is 34.36 pt.
- Chosen: 0.18. Fitted to the recording: 600, 34.3 and 36 pt. With them, C is at most 6.5 pt away from Safari’s center in the seven recorded frames.
- Names: C is the center of our glass, S the center of Safari’s, L the place on the straight line from B to M.
- For Lesson 13: the page says that on closing both springs run from 1 to 0 and the glass swings up too. We know that only from older notes on the recording.

## Lesson 13 — A tap in mid-flight: nothing jumps (`C`)

- Gives `MenuMotion`: `MenuOpening` with `close(at:)`, `run(to:)`, `amount` and `fullGap`. Closing springs: slow 144 and 16.8, quick 2304 and 144 (fitted to an older recording). Full rise at a gap of 0.18 while opening, 0.40 while closing (chosen).
- At the tap, the slow spring keeps its value and velocity. The quick one is put ahead of it again. Both now run to the button (0), so ahead means a smaller value: new quick = slow − amount × 0.40. Its velocity stays, too: copying the one of the slow spring makes no visible difference. So the rise stays the same, and the glass turns after about 0.04 s.
- The example is a tap at 0.1 s: amount 0.972, new gap 0.3888, new quick 0.2992, rise about 35 pt before and after. For the closing numbers, the page uses the fully open menu 24 steps (3 frames) after the tap: slow 0.959, quick 0.721, gap 0.238, rise 21.42 pt with 0.40 and 36 pt with 0.18. The largest gap is 0.442, after 72 steps.
- Settled, do not ask the learner: Lessons 14 and 19 build this rule. `plan.md` (entry 13) and `SafariMenuMotion.swift` still let the quick spring keep its value too. Then the gap passes through 0, and at a tap at 0.1 s the glass drops 19 pt in one frame and comes back up. For tapping “⋯” while closing, the same rule with 0.18 is new quick = slow + amount × 0.18.
- Not taught here: easing a dial, 1/14.4 of the way in every step. The rise does not need it now. The lab model still eases the rows’ blur and opacity and the shape while closing, so Lesson 19 has to explain it.

## Lesson 14 — Build: the menu’s motion (`B`)

- Gives the Swift type `MenuMotion`: `open(at:)`, `close(at:)`, `shape(at:)` and `amount`. `shape(at:)` returns a `MenuShape` with `center`, `halfSize` and `cornerRadius`: a plain rounded rectangle, without the small circle on the button and without the rounder shape in flight. Lesson 17 adds both.
- The learner writes `open(at:)` and the size in `shape(at:)`, in the lab’s `lesson14/MenuMotionExercise.swift`. The key and the check of four runs are beside it. Done: all four runs pass.
- The example is a tap on “⋯” 0.175 s (168 steps) after the menu started to close: slow 0.238, quick 0.048, amount 0.475, new quick 0.3235, half sizes 50.109 × 41.422 pt, corner radius 36.596 pt.
- At the end of the closing, slow goes down to −0.045, and the menu is about 41 pt wide for a moment, less than the button. The page says that we do not know if Safari’s menu does this.
- Open, for Lesson 15: `run(to:)` makes up for every step since the last frame. One hour without a frame costs about 0.27 s at the next tap (measured in a debug build on the Mac). Nothing stops the frame clock yet. It can stop when, for both springs, |target − value| and |velocity| are below 0.001 (about 0.54 s after an opening starts, 1.05 s after a closing). Then the step clock must start again at the next tap.

## Lesson 15 — One frame at 120 Hz (`E`)

- Gives, in the lab’s `lesson15/`: `MovingMenu` (the frame loop: a `TimelineView` that is paused when `isAtRest`), `BlurredCopy.make(of:)` (made once at the tap; `box` x 82, y 595, 312 × 266 pt, 1 px per pt) and the shader `menuInFlight`. Lessons 16–19 add to this loop. The shader only cuts out the menu and draws the rim line. It has no bend yet: Lesson 17 adds it, and then `maxSampleOffset` must be 24 pt.
- The idea: in a frame only what is new in this frame, everything else once. At a tap that starts a movement, `start` and `clock` of `MenuMotion` are set anew, so the pause does not count. For that, `start` became a `var`.
- Words: a “frame” is one image of the moving menu, a “refresh” is when the screen can show one. 65 frames for an opening, 126 for a closing. Simulator (60 refreshes): 59 frames per second, 30 with 30 ms of extra work. Nothing is measured on the iPhone yet.
- The learner had the page cut from 3777 to about 1400 words on 2027-01-01. Left out: the bend on stripes, how the box was measured, the time of the blur (about 3 ms in the simulator), and compiling the shader early. `compositingGroup()` must stand before the blur, or black patches appear. `INFOPLIST_KEY_…` does not work for the 120 Hz key, so there is `liquid-glass-Info.plist`.
- Open, for Lesson 17: with the rounder shape and a tap in mid-flight, the menu comes up to y = 611. Then only 16 pt are left above it in `box`, not 24.
