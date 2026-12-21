# 北美卡车训练场 / North American Truck Trainer

Original offline 2D CDL learning game for a tractor and 53-foot semi-trailer. Not an official CDL product or a validated real-vehicle simulator.

## Download Android APK / 安卓安装包

[Download TruckTrainer v0.3.0 APK](downloads/TruckTrainer-v0.3.0.apk) (Android 6.0+, API 23; development-signed). The physics model and browser interactions were tested; physical Android-device testing is still pending. No network permission is required.

下载后可在安卓手机上安装，游戏为离线 2D 学习模拟，不是官方 CDL 考试软件或真实车辆操作指南。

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
Optional query parameter ?screen=inspection, air, couple, quiz, or guide opens that module.

## Tests

    node tests/physics.test.js
    node tests/reachability.js
    node tests/training.test.js

The tests cover rotation conversion and travel limits, turning geometry, proportional pedals, straight parking, all nine goal-based demonstration routes, all simulated air-brake and functional-brake fault cases, coupling sequences and question banks. tests/ui-smoke-inject.js can be appended to a temporary copy of index.html after the application scripts to test navigation and interaction with an isolated headless browser.

## Build APK on Windows

Install JDK, Android SDK Platform 36, Android Build Tools 36.0.0. Run:

    powershell -ExecutionPolicy Bypass -File build-apk.ps1 -Jdk "C:\path\to\jdk"

The build produces a development-signed APK. Preserve build/dev.keystore privately to update existing installations; never publish signing keys. APK contents and signatures are verified after building.
