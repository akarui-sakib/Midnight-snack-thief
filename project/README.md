# The Midnight Snack Thief

Double-click Midnight-Snack-Thief.html for the offline game. Use a WebGL 2 browser. On a phone, open the game in the actual browser. Some file viewers only show a preview. Hosting the HTML on a static website is the most reliable phone option. Audio starts after a button click. Keep the same browser and location to retain saves. Some browsers restrict local storage for file URLs.

## Develop

Install Node.js 22 or 24 with npm. Open a terminal in this extracted folder and run

    npm ci
    npm run dev

Open the local address printed by Vite. Run npm run build for the dist folder or npm run standalone to regenerate both dist and the portable HTML. No remote models or keys are needed.

## Play

On phones, turn sideways for a wider view. Use the left joystick to walk and drag the scene to orbit. Tap Run or Sneak to toggle. Use opens doors and takes food. The pause icon and Bag are at the top right. The spinning paw marks checkpoints. Only food has gold markers.

WASD moves relative to the camera. Drag the mouse or use arrows to turn. Hold C to crouch, Shift to sprint. Space jumps. E opens, climbs and steals. M meows. I opens your bag. Escape pauses.

1. The Great Escape — leave the bed, approach the door and use E.
2. The Sneaky Hallway — avoid cans and use the rug to muffle your steps.
3. The Kitchen Heist — take three snacks or search for all six. Jump first for high food. Open the fridge for salmon.
4. The Dog Is Awake — reach the clock. Hide under sofas or inside the teal cupboard.
5. The Great Escape Home — get back on the bed in 48 seconds. You begin facing home. The hallway side table makes good cover.

Each level and snack gives 100 points, with 100 extra for salmon. Speed adds up to 300 points minus elapsed whole seconds, floored at zero. Detections cost 40 points and failed attempts cost 60. Finish for one star, bring four or more snacks with at most two detections for two stars, or collect everything without detection for three.

## Verification

From the project root, install Python Playwright and Chromium, then run

    python -m pip install playwright
    python -m playwright install chromium
    python tests/run.py
    python tests/offline.py

The CHROMIUM environment variable can point to an existing compatible browser executable. The campaign test starts Vite on port 5190, drives the development simulation at 60 steps per second, and checks the end result. It advances game logic directly, without drawing every frame. The offline smoke test loads the standalone file with networking disabled and starts play.

The automated Chromium campaign earned three stars with 1,466 points, six snacks and zero detections. Other checks exercised save/continue, cupboard hiding, AI response, retry, camera rotation, settings and invalid save data. The timeout check shortens the remaining time. These tests do not measure hardware FPS, subjective sound quality or browser compatibility outside Chromium.

## Design and limits

The connected house has a linear floor plan with open sleeping alcoves. Models use procedural geometry, a small embedded glTF marker and scripted joint motion. The eight supplied MP3 recordings play through Web Audio. The typewriter plays on menu selections. The achievement chime plays once for each checkpoint including the return trip. Mom’s clip triggers Dad’s reply on completion. Remaining effects use Web Audio synthesis and the victory track was generated with Sound. Shadows use soft contact patches. Collision uses box volumes and AI uses a grid. At close quarters the camera can move very close or temporarily hide the cat. Checkpoints restore position, chapter, bag and doors. Enemy patrols and loose cans reset on load. Selecting an unlocked chapter replaces Continue. Touch controls were tested in Chromium emulation, not on a physical handset.

The reference lettering is approximated with embedded Fredoka and Quicksand fonts. Both licenses are in src/assets.

Three.js license is included in THREE-LICENSE.txt.
