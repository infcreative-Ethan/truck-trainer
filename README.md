# 北美卡车训练场 / North American Truck Trainer

Original offline 2D CDL learning game for a tractor and adjustable semi-trailer. Not an official CDL product or a validated real-vehicle simulator.

## Download Android APK / 安卓安装包

- [Latest: TruckTrainer v1.1.0 APK](downloads/TruckTrainer-v1.1.0.apk) (Android 6.0+, API 23; development-signed)
- [Previous: TruckTrainer v1.0.0 APK](downloads/TruckTrainer-v1.0.0.apk)
- [Previous: TruckTrainer v0.9.0 APK](downloads/TruckTrainer-v0.9.0.apk)
- [Previous: TruckTrainer v0.8.0 APK](downloads/TruckTrainer-v0.8.0.apk)
- [Previous: TruckTrainer v0.7.0 APK](downloads/TruckTrainer-v0.7.0.apk)
- [Previous: TruckTrainer v0.6.0 APK](downloads/TruckTrainer-v0.6.0.apk)
- [Previous: TruckTrainer v0.5.0 APK](downloads/TruckTrainer-v0.5.0.apk)
- [Previous: TruckTrainer v0.4.0 APK](downloads/TruckTrainer-v0.4.0.apk)
- [Previous: TruckTrainer v0.3.0 APK](downloads/TruckTrainer-v0.3.0.apk)

The physics model and browser interactions were tested; physical Android-device testing is still pending. No network permission is required. 下载后可在安卓手机上安装，游戏为离线 2D 学习模拟，不是官方 CDL 考试软件或真实车辆操作指南。

## v1.1.0

English menus, driving controls, inspection tasks and tests. Tap 中文释义 for a bilingual list of terms on the current screen. Close it to continue practicing.

## v1.0.0

- Open 声音 for two independent, opt-in controls. Driving sounds use an offline Web Audio mixer with RPM-dependent harmonics, reverse beeps, air release, low-air warning, indicator clicks and a horn. The volume slider affects these effects only.
- Original bilingual examiner prompts for all driving scenarios and training modules. Tap 重听指令 to repeat. Automatic speech requires an installed local English TTS voice. Captions still work without one. These are game prompts, not official examiner scripts.
- Multi-turn touch steering uses the signed angle between consecutive grip vectors, skips the center dead zone, rejects jumps across the hub and handles coalesced touch samples. A short left/right tap makes a fine adjustment and holding ramps up the turning rate. Simultaneous pedal use remains supported.
- Added cab, mirror, vehicle shadow, pavement, kerb, intersection planting and steering wheel details. Compact landscape layouts were checked at 640×320, 800×360 and 960×480.
- Browser smoke tests render all six sound types into an offline audio buffer and check peak levels. Speech calls use a test bridge. Actual device playback, voice availability and touch feel need Android testing.

## v0.9.0

- 训练计划 groups a 25-question quiz, 49-point inspection, pressure and functional brake checks, coupling, four maneuver courses and two simulated intersection turns into an 11-stage game. Tap 下一项 between stages. Completed stages persist, unfinished stages restart after relaunch. View the last ten reports on the device.
- The game uses per-stage goals with additional inspection and brake checks. It does not reproduce official scoring, an entire on-road exam or an actual CDL qualification.
- Seven optional backing challenges unlock in order when completed in exam mode with no contacts and at most three pull-ups. All standard practice courses remain open.
- Weak-area practice uses the last 30 completed driving sessions, recent module results, and knowledge questions that still need correction. Review missed walkaround components directly.
- In normal driving practice, open 仪表 while stopped and tap 漏气演练 to simulate falling pressure, dashboard warnings and automatic braking. Stop and end the drill to reset the simulated pressure. The pressure model, interlock, recovery and scoring are game rules. Never use the drill as a real vehicle operating procedure.
- Updated tractor body, trailer details, loading dock markings and gauges. Model and browser integration tests include progress, stage submission, level gates, and simulated pressure loss.

## v0.8.0

- Reverse coach (倒车陪练) compares trailer tail center displacement in the initial trailer frame for two paths over up to 3 m of tractor travel. One keeps current steering and the other assumes instantly centered front wheels. Both stop predicting at the first simulated obstacle or articulation limit. The actual wheel takes time to unwind. Exam mode suppresses these comparisons.
- Replay menu (分段复盘) groups nearby clearance warnings, contacts, articulation and gear changes. Selecting an event plays from up to 3 seconds before it to 1.5 seconds afterwards. Samples and events are session-only.
- Independent left and right mirror adjustment up to 10 degrees inward or outward. Mirror wheel positions now match the configured sliding tandem. Added reflective stripes, rear lamp details and dock stripe.
- Clear, night, rain and rainy night modes with windshield wipers and linked headlights. These are visual effects only. Tire grip and stopping distance are unchanged. All feedback uses the game's simplified geometry and should not be used to judge real clearance.

## v0.7.0

- Driving screen: tap 仪表 for gear, speed, simulated RPM, two air readings, turn signals, hazards, headlights and engine control. The vehicle starts running. The simulated ignition interlock requires neutral and the parking brake while stopped. The separate cab trainer remains available.
- Tap the trailer length on the bottom bar while stopped to choose 40, 48 or 53 feet, adjust the tandem position by 1.15 m either side of the nominal center or enable optional forward steering return. Changes of vehicle geometry restart the current course and discard that run's replay. Geometry and steering preferences persist locally.
- Both the manual center button and C key now unwind the wheel over time. Turning the wheel interrupts centering. Reverse driving keeps manual control. These rates, dimensions and pressure responses are illustrative, with no manufacturer calibration.
- New loading dock (tail center in the yellow band) and truck stop (back between parked trailers) with solid obstacles and reference routes. Starting trailer headings on curved backing lessons are recalculated for the selected axle location.
- Nine setups tested across eleven goal-based courses, plus free driving. Original air tests and the driving readouts run independently.

## v0.6.0

- Open 操作台 for an independent offline 2D practice station. Twelve bilingual cab prompts, interactive switches, animated instrument needles, turn signals, headlights, washers, wipers and a visual horn indicator. The dashboard is a stationary teaching model. It does not change the driving yard.
- Coupling and uncoupling drills extend the existing 14/8 steps with lateral alignment, incremental movement, separate air and electrical lines, landing gear travel, locks, wheel chocks and a pause to recheck support. Hint highlighting can be disabled. Movement is discrete and several inspection and securing actions are combined.
- Five shuffled diagnostic cases use readings from the pressure simulator. Reveal all four observations before answering, then review your results. The latest 30 completed lab records are saved locally and the exam center shows the last five.
- Simulation values, controls and interlocks are simplified learning exercises. Consult the relevant manual and a qualified instructor for actual vehicles.

## v0.5.0

- Interactive walkaround inspection: 11 station locations and 49 inspection points covering 35 component categories, with original close-up 2D graphics and 41 illustrated fault examples. Click a station and component, perform the simulated observation, then classify the component as normal or defective. The simulation covers cab, front, engine bay, left/right steering and drive axles, coupling, trailer sides and rear.
- Secure the simulated vehicle (parking brake, neutral and wheel chocks) before starting. Select random fault practice, a random fault exam with hidden feedback, or a clean-vehicle practice. The exam allows answer revision before submission; feedback in practice is immediate.
- Review a detailed bilingual report with correct answers, missed defects, false alarms, unanswered inspection points, and the overall simulated vehicle condition decision. Reopen the illustrated evidence and English inspection expressions. Scores and recent sessions persist locally. Repeat the same simulated vehicle or generate another.
- 500 seeded inspection sessions, all 41 fault graphics, safety interlocks, feedback/revision, scoring, and browser UI flows tested. These training stations, fault simulations and scoring are educational designs, not exact Pennsylvania exam checkpoints, validated vehicle diagnostic procedures, or an official passing standard.

## v0.4.0

- Live 2D left/right mirror and forward-window displays derived from the articulated vehicle's current position and heading. Approximate ground-plane projection, trailer body, occlusion, painted target boundaries and cones; no 3D engine or measured optical model. Tap an individual view to enlarge it and tap it again to restore all three; toggle standard/wide mirror coverage.
- Mirror practice hides the global top-down map and trajectory cues. Starting exam practice while in mirror view locks that view, suppresses numeric articulation/clearance cues and disables in-progress replay; a stationary simulated out-of-cab look remains available after neutral and parking brake. The mirror exam is a game exercise, not the official CDL skills test.
- Seeded random variations for straight, offset, alley, angled and parallel backing: different starting distance/approach angles, left/right mirrored layouts and varying lane width. Each generated course is checked against its reference route before use; resetting repeats the same seed, while changing the course generates another seed. The original layouts remain available.
- Added game-only articulation growth, tractor-swing and trailer-clearance coaching alerts, extended local driving history (last 100 completed sessions) with mirror practice time, mirrored exam and randomized-course results, and completion feedback.
- Tests validate left/right view orientation, occlusion and clipping, mirror focus, and 400 generated course demonstrations. The two-dimensional mirror graphics are simplified and do not establish real-world clearance, mirror adjustment or an official scoring standard.

## v0.3.0

- Ten driving scenarios (nine goal-based courses plus free practice): the existing eight scenarios and two original forward left/right street turns with curb obstacles, illustrating trailer off-tracking.
- Reference demonstrations validated against the collision model, route-reference coaching, replay with seeking and 1×/2×/4× playback, 1×/1.5×/2× zoom, and an enlarged simulated out-of-cab rear-view inspection. Recorded replays are session-only; training results persist locally.
- Touch-position proportional throttle/brake, low-speed training toggle, mph speed display, approximate obstacle-clearance indicator, separate nose/trailer-axle/trailer-tail prediction lines, and expanded completion feedback. These indicators and example courses are simplified game models, not actual clearance measurements or an official exam score.
- Inspection practice provides immediate location and condition feedback with English phrase replay, keeps missed items for targeted retry, and adds a bilingual 12-item vocabulary listening drill (TTS depends on the device).
- Parking and service brake function check: separate tractor and trailer parking-brake tests, then simulated service braking, with a randomized fault-identification mode alongside the existing air-pressure stages.
- 48 original bilingual knowledge questions, all previous coupling and brake-pressure training, and extended local progress records. Prior v0.2 progress remains compatible.

## v0.2.0 baseline

- Adjustable 4/5/6 steering-wheel turns lock to lock (default five, ±900°). Wheel rotation maps to the virtual road-wheel angle, default maximum 35°, with individual front wheel display based on Ackermann geometry. These are configurable illustrative model parameters, not measurements from a specific tractor.
- Eight driving scenarios: forward stop, straight-line backing, forward offset tracking, reverse offset backing, 90° alley dock, 45° angled backing, parallel parking, free practice. The four modernized Pennsylvania maneuvers are represented by simplified training yards, not official course dimensions.
- Practice trajectory guidance and exam practice with parking brake, neutral gear, horn submission and simulated look counter.
- 35 bilingual inspection study items across cab, exterior lights, engine, steering axle, sides, coupling and trailer. Original 2D location diagrams, English phrases, defect examples, and randomized/complete identification and inspection quizzes.
- Interactive four-stage air-brake simulator: two simulated pressure gauges, wheel chocks, engine/key, parking/trailer valves, applied leak-timer, fan-down warning, emergency brake, normal and four fault cases. Virtual time is accelerated only for the game.
- 14 combined coupling and 8 combined uncoupling sequence actions with illustrated states and practice/exam modes.
- 36 original bilingual knowledge questions, randomized exams, corrections and local progress history.
- Offline Android WebView; no internet permission, no account. English read-aloud uses an installed offline English TTS voice. It does not score speech.

## References

PennDOT Commercial Driver's Manual (PUB 223), §§ 2, 5, 6, 10M, 11M:
https://www.pa.gov/content/dam/copapwp-pagov/en/penndot/documents/public/dvspubsforms/bdl/bdl-manuals/commercial-drivers-manual/pub223.pdf

PennDOT CDL Skills Test:
https://www.pa.gov/agencies/dmv/driver-services/commercial-drivers/cdl-skills-test

The bilingual phrases, diagrams and quizzes are original educational summaries. The simulator does not replace supervised real vehicle training, the official manual, vehicle manufacturer's instructions, formal knowledge tests, or the on-road CDL exam.

## Try in browser

Open app/src/main/assets/index.html in a modern browser. Keyboard: arrows left/right steering; Space throttle; Down brake; C center; 1/2/3 D/N/R; P restart.
Optional query parameter ?screen=course, lab, inspection, air, couple, quiz, or guide opens that module.

## Tests

    node tests/physics.test.js
    node tests/reachability.js
    node tests/training.test.js
    node tests/mirrors.test.js
    node tests/walkaround.test.js
    node tests/lab.test.js
    node tests/rig.test.js
    node tests/backing.test.js
    node tests/course.test.js
    node tests/sound.test.js

The tests cover rotation conversion and travel limits, turning geometry, proportional pedals, straight parking, all eleven goal-based demonstration routes, all simulated air-brake and functional-brake fault cases, coupling sequences and question banks. tests/ui-smoke-inject.js can be appended to a temporary copy of index.html after the application scripts to test navigation and interaction with an isolated headless browser.

## Build APK on Windows

Install JDK, Android SDK Platform 36, Android Build Tools 36.0.0. Run:

    powershell -ExecutionPolicy Bypass -File build-apk.ps1 -Jdk "C:\path\to\jdk"

The build produces a development-signed APK. Preserve build/dev.keystore privately to update existing installations; never publish signing keys. APK contents and signatures are verified after building.
