<p align="center">
  <a href="https://akarui-sakib.github.io/midnight-snack-thief/"><img src="media/cover.jpg" width="100%" alt="The Midnight Snack Thief · An orange tabby with an empty bowl at midnight"></a>
</p>

<p align="center">
  <a href="https://akarui-sakib.github.io/midnight-snack-thief/"><img src="media/play.svg" width="200" alt="Play now"></a>
  &nbsp;
  <a href="media/trailer.mp4"><img src="media/watch.svg" width="200" alt="Watch the 12-second trailer"></a>
</p>

<h3 align="center">Can you steal dinner twice and still look innocent by morning?</h3>

<p align="center">
  It’s midnight. Your bowl is empty. The humans are asleep. The dog is a problem.<br>
  Grab at least three snacks and get back to bed before sunrise. :3
</p>

<p align="center">
  <a href="media/trailer.mp4"><img src="media/run.gif" width="640" alt="A tabby sneaks through the house, raids the kitchen and enjoys the loot"></a><br>
  <a href="media/trailer.mp4">Watch with sound · 0:12</a> &nbsp; / &nbsp; <a href="#controls">Controls</a> &nbsp; / &nbsp; <a href="#inside-the-game">Inside the game</a>
</p>

## The route

| 01 · The Great Escape | 02 · The Sneaky Hallway |
|:---|:---|
| ![The bedroom door marked by a spinning paw](media/door.jpg) | ![A can in the middle of the hallway](media/hall.jpg) |
| Hop off the bed and follow the pink paw to the door. | Stick to the rug. Knocking over a can wakes the whole family. |
| **03 · The Kitchen Heist** | **04 · The Dog Is Awake** |
| ![Drumstick on the kitchen counter](media/kitchen.jpg) | ![The family dog in the living room](media/dog.jpg) |
| Jump onto the counter for chicken. The salmon in the fridge is worth double. | Reach the clock across the lounge. Hide under a sofa if Biscuit spots you. |

**05 · The Great Escape Home** gives you 48 seconds to cross the house in reverse and jump onto your bed. Finish with all six snacks and zero detections for three stars.

## Controls

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Move and look | WASD and drag, or arrow keys to look | Left stick and drag the scene |
| Sneak or run | Hold C or Shift | Tap Sneak or Run to toggle |
| Jump | Space | Jump |
| Open, climb or steal | E | Use |
| Meow | M | Meow |
| Inventory and pause | I and Esc | Bag and Ⅱ |

> **Tip** · Meow beside a sofa, then sneak away. The dog investigates where the sound came from.

## Inside the game

- **Three.js and WebGL 2** render the house and animate the tabby’s ears, paws and tail. The camera moves closer when furniture blocks its view.
- **Stealth AI** checks sound distance, sight lines and cover. The parents and dog use a grid to navigate around furniture as they investigate, chase and return home.
- **Web Audio** plays the parents’ conversation in sequence. Menu clicks and paw chimes stay separate from noises that alert the family.
- **Pointer Events and localStorage** support simultaneous touch controls, saved settings and chapter checkpoints.

<details>
<summary><strong>Run locally or explore the source</strong></summary>

Download the <a href="https://raw.githubusercontent.com/akarui-sakib/Midnight-snack-thief/main/index.html">standalone HTML</a> and open the saved file in a WebGL 2 browser. On phones, use the Play button above and turn the phone sideways.

The editable Vite project lives in <a href="project/">project/</a>. With Node.js 22 or 24 installed, run

```sh
cd project
npm ci
npm run dev
```

Run `npm run standalone` to build the offline version. Copy the generated `Midnight-Snack-Thief.html` to the repository root as `index.html` to refresh the playable copy. See the <a href="project/README.md">development notes</a> for the browser tests.

</details>

---

<p align="center">
  <strong>The Midnight Snack Thief</strong> · A game by <a href="https://github.com/akarui-sakib">@akarui-sakib</a><br>
  <sub>All six snacks were acquired legally, according to the cat.</sub>
</p>
