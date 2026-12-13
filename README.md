# MUEngine

A multi-use game engine for custom **2D and 3D RPGs**, with three coding schemes that you pick per project:

| Scheme | Style | External program calls |
|---|---|---|
| **TypeCode** | Text commands: `move`, `action`, `objectCall`, `func`, `say`, `ask`… | Yes |
| **FlowPrint** | Node graph with exec and data wires (Blueprint-style) | Yes |
| **BlockChart** | Snap-together blocks (Scratch-style) | No, by design |

All three compile to the same AST and run on one interpreter, so they share the same game features.

## Running

```powershell
npm install
npm start          # desktop app (Electron)
npm run web        # editor in a browser at http://127.0.0.1:5180 (no external calls, no export)
npm test           # language and Compile and Check tests
npm run docs       # rebuild the HTML documentation in docs\
npm run dist       # build dist\MUEngine\MUEngine.exe (add :zip for a .zip)
```

`npm run dist` builds a standalone Windows program in `dist\MUEngine\`. Copy the whole folder; `MUEngine.exe` runs without Node or npm.

Projects are saved to `Documents\MUEngine Projects\<name>\project.json`. Imported images, sounds and icons go in its `assets\` folder.

The UI uses a Windows 10 style: flat light surfaces, Segoe UI, the blue Windows accent, menu bar with Alt shortcuts, toolbars, Project Explorer tree, property grid, Output pane, a blue status bar, and dialog windows with white title bars. The documentation uses the same look.

> npm 11+ asks you to approve Electron's install script. This repo's `package.json` already approves it.
> If `npm start` says Electron "failed to install correctly", delete `node_modules\electron\dist` and run `node node_modules\electron\install.js`.

## Engine features

- **Project hub**: create a project by choosing 2D or 3D, a coding scheme, and either an empty scene or the RPG starter. The starter has a player, an NPC with a quest dialog, coins, and walls, already scripted in the chosen scheme.
- **Editor**: hierarchy, inspector, scene view, script editor, console, multiple scenes, and autosave.
  - 2D: drag to move, drag the corner handle to resize, grid snap.
  - 3D: three.js gizmos to move, rotate, and scale (W/E/R keys).
- **Built-in controllers**: top-down and platformer for 2D; walk + jump with a follow camera for 3D.
- **Grid movement (2D)**: in **Project Settings → General → Player movement**, choose *Grid steps*.
  - The top-down player then moves one tile at a time, up/down/left/right only, like classic RPGs.
  - A step always finishes, and the most recent arrow held wins.
  - Walls and solid tiles block a whole step; the player just turns to face them.
  - E talks to whatever is in the tile you face.
  - The step size defaults to the tile size.
- **Collision boxes (2D)**: each object's **Collision** setting in the property grid:
  - *Whole sprite* (default): the object's full size.
  - *One tile (at the feet)*: a single tile at the bottom of the sprite, so tall characters fit 1-tile corridors, can overlap walls behind them, and line up with grid steps. "On tile" events and `cellX`/`cellY` use the feet too.
  - *Custom box*: set the box's size and offset. The editor draws it as a green outline on the selected object.
  - Scripts can change it: `self.collision = "tile"`, `self.colW = 20`.
- **Lock to frame (2D)**: tick it on an object with a sprite or sprite sheet and its size snaps to ×¼, ×½, ×1, ×2, ×3… of one frame. Pick a **Scale** in the property grid, or drag the corner handle; it keeps the frame's proportions. Changing the sheet or sprite re-snaps it.
- **NPC grid steps (2D)**:
  - `walk self, "left", 3` walks tiles and waits until done. Directions: up/down/left/right, `random`, `toward`/`away` (the player).
  - `turn self, "toward"` faces a direction without moving; `isWalking(obj)` tells if it's still walking.
  - If the way is blocked, a step waits up to 1 second, then is skipped.
  - Set an NPC's **Controller** to `wander` and it strolls around on its own, staying within `range` tiles of its start (object variable, default 3). It stands still while a dialog box is open and while you're talking to it (its `interact` script is running), then carries on after a short pause.
  - In grid mode, NPCs turn to face the player when talked to.
  - FlowPrint: *Walk Steps* / *Turn* nodes. BlockChart: *walk N steps* / *turn to face* blocks.
- **Dialog portraits**: give a character a **Portrait** image in the property grid.
  - `say "…", "Elder"` shows the Elder's portrait on the right of the card. A card with no portrait has no gap.
  - Or pass one directly: `say "Hi", "Elder", "assets/elder.png"`. `ask` uses the asking object's portrait; `askAs(q, speaker, portrait, choices…)` adds a speaker name.
  - `setPortrait obj, "assets/happy.png"` changes it at run time (e.g. for expressions).
- **Depth sort (2D)**: objects with **Depth sort** ticked (players and NPCs by default) are drawn by where their feet are. Whoever is lower on screen is in front, so walking behind an NPC puts it over the player and walking in front puts the player over it. Depth-sorted objects share the lowest of their layers; other objects keep their layer.
- **Responses**: `respond "Hi! Who are you?"` shows a reply from the player, with the player's portrait on the **left** of the card and a green name tag. `respond "Halt!", "Guard"` replies as another character (its portrait, if it has one). An optional third argument gives a portrait image. FlowPrint: *Respond* node. BlockChart: *player responds* / *respond … as …* blocks.
- **Dialog pauses**: a `|` in dialog text stops typing until the player presses a key, then the text carries on in the same card: `say "Wait...| Is that you?"`. Use `||` for a real `|` character.
- **RPG systems**:
  - dialog boxes with a typewriter effect and speaker names
  - choice menus (`ask`)
  - inventory (`give` / `take` / `has`)
  - HUD text and toasts
  - E-to-interact with nearby objects
  - solid collisions and collide events filtered by name or tag
  - scene changes (`goto`), spawning copies, timers (`on every`)
- **Global script**: the "Game" entry in the hierarchy. It keeps running across scene changes.
- **Undo/redo** (Ctrl+Z / Ctrl+Y), F5 to play, Shift+F5 to stop.

### Tilemap painter
Press **T**, or click *Tile painter* on the toolbar. The modes are Select, Paint, Fill and Erase, in 2D and 3D. **Tools → Tileset Editor** sets each tile's name, colour, optional image, *solid* flag and 3D height. Solid tiles block movement. Scripts: `setTile i, j, "Stone Wall"`, `clearTile`, `getTile(i, j)`, `tileAt(x, y)`, `cellX(obj)`, and `on tile "Lava" { … }`.

### Sprite animation
Select an object and click **Animations…**. Choose a sprite-sheet image, set the columns × rows, then add named animations (frames like `0-3` or `0,1,2,1`, an fps, and a loop setting). *Add RPG walk set* fills in idle and walk_down/left/right/up for a 4×4 sheet. With *Auto-animate* on, the controllers play `walk_<dir>`/`walk` while moving and `idle_<dir>`/`idle` when still. Scripts: `play self, "attack"`, `stopAnim`, `animFrame(obj)`, and `on animEnd`.

### Files pane and script files
The **Files** pane under the Project Explorer shows the project's `assets/` and `scripts/` folders.
- New projects start with `assets/images`, `assets/audio` and `scripts`. Imported images and sounds go into the matching folder.
- Toolbar and right-click menu: new folder, import files here, new script file, rename, delete (Recycle Bin), copy path, show in Explorer.
- Drag files or folders onto a folder to move them. Every reference in the project (sprites, portraits, sheets, tiles, music, icon, script files, and quoted paths in scripts) is updated to the new path.
- Click an image to see a thumbnail and its size, or a sound to play it.
- **Script files** (`.tcs` TypeCode, `.fps` FlowPrint, `.bcs` BlockChart) can be shared by many objects. Set an object's **Script file** in the property grid, or click **Save as…** to turn its script into a file. Double-click a script file to edit it; changes are saved to the file and affect every object that uses it.
- In the browser preview, folders and script files are kept in browser storage; importing images and sounds needs the desktop app.

### NPC movement (2D)
These walk around solid tiles and solid objects (by each object's collision box), in grid steps or free movement:

| TypeCode | FlowPrint | BlockChart | Does |
|---|---|---|---|
| `pathTo self, player` | Path Find To | path find to … | walks next to an object; waits; returns true if it got there |
| `pathTo self, 160, 96` | Path Find To Point | path find to x … y … | walks to a point (as close as it can if blocked) |
| `follow self, player, 2` | Follow | follow … keeping … tiles away | keeps following in the background |
| `wander self, 3` | Wander | wander within … tiles | random steps around where it is now |
| `stopMoving self` | Stop Moving | stop moving | stops follow / wander / path find |
| `canReach(self, player)` | Can Reach | can reach …? | is there a way there? |
| `isWalking(self)`, `isFollowing(self)` | Is Moving | | still moving? |

**How follow works:** the follower walks the trail of tiles the target has left (oldest first), like party members in an RPG, instead of searching a path to the target every step. It only searches a path when it isn't on the trail yet (e.g. it starts far away). A trail tile that stays blocked for a few seconds is skipped.

### Sound effects (SoundFX)
- **Game → Game Sound Effects…** (also the *SoundFX* button on *Game (global script)*): the player's footsteps, bump and jump sounds, and the dialog sounds: dialog opens, typing voice, next line, dialog closes, choice cursor, choice picked. You can also set how often the typing sound plays and whether its pitch varies.
- **SoundFX** button next to *Script* / *Animations* on any object: that object's footsteps, bump, jump and **dialog voice** (the typing sound when it is the speaker). *Game default* uses the game's sound; NPCs only make footstep and bump sounds if you pick one for them.
- Sounds can be your audio files (assets) or built-in synthesized ones (blips, steps, bump, cursor, select…), so they work with no files at all. ▶ previews.

### Parameters
`setParam player, "speed", 240` and `getParam(player, "speed")` (FlowPrint: *Set Parameter* / *Get Parameter*; BlockChart: *set … of … to …* / *parameter … of …*) change and read an object's values: `speed`, `jump`, `gravity`, `range` (wander), `controller` (none/topdown/platformer/walk3d/wander), `solid`, `visible`, `collision`, `layer`, `opacity`, `color`, `facing`, `label`, and any other property or variable. With **`game`** as the target they are game settings: `movement` (`"grid"`/`"free"`), `stepSize`, `background` (`tileSize` can be read).

### FlowPrint: selecting, copying and pasting
- **Box select**: drag on empty canvas. Ctrl/Shift+drag or Ctrl/Shift+click adds to (or removes from) the selection. **Ctrl+A** selects everything, **Esc** clears.
- Dragging any selected node moves the whole selection.
- **Ctrl+C / Ctrl+X / Ctrl+V** copy, cut and paste (pasted at the mouse). Wires between the copied nodes come along. You can paste into another object's script. **Ctrl+D** duplicates, **Del** deletes the selection.
- Right- or middle-drag pans the canvas; a right-click without moving opens the add-node menu.
- Nodes grow taller when a long label wraps.

**Say / Ask "show name"**: tick *show name* to put the speaking object's name (its Label, if set) on the card when no speaker is chosen.

### FlowPrint: drag a wire into empty space
Drag from any pin and let go on empty canvas: a menu lists every node that can connect to that pin, with **★ Recommended** ones first (e.g. Say/Branch/Wait for an exec output, Branch/Not for a true/false output, Get Property/Distance for an object, events for an exec input). Type to search, use ↑/↓ and Enter, or click. The new node is placed next to the drop point and wired up automatically. Esc cancels.

### FlowPrint dropdowns
Node inputs that take a known name are dropdown lists filled from the project: objects (plus self/player/other), scenes, tiles, animations, keys, properties, variables, items, actions, functions, images, sounds, files and external programs. Pick **✎ Other…** to type a value that isn't listed.

### Sounds
**Tools → Asset Manager** imports, previews and deletes images, sounds and icons. **Scene Properties** sets each scene's background music. Scripts: `playSound "assets/hit.wav", 0.8`, `playMusic`, `stopMusic`.

### Save / load
Scripts can save to and load from numbered slots: `saveGame 1`, `loadGame 1`, `hasSave(1)`, `deleteSave 1`, and `on load { … }`. A save stores the scene, every object, variables, globals, tiles and inventory. In the desktop app saves go to `%APPDATA%\<Game>\saves`; in the browser they go to localStorage.

### Export as .exe
**Game → Export Game as .exe…** creates `<Game>\<Game>.exe` in a folder you pick. You set the game's name, version, company and .ico icon, which are stamped into the exe. The window size, full-screen and resizable options are in Project Settings. Exported games open straight into the game, in the window frame chosen in the UI Editor. Esc shows the pause menu (Resume / Save / Load / Full Screen / Quit, plus any action buttons you added), and F11 toggles full screen. The export folder is about 280 MB because it includes the runtime.

**MUE pack files.** With *Pack into MUE pack files* ticked (the default), the game's files are bundled in `resources\game` as:

| File | Holds |
|---|---|
| `game.MUEpak` | project data and scripts (compressed) |
| `sprites.MUEsprites` | images: sprites, sheets, portraits, tiles |
| `sound.MUEsound` | audio: sound effects and music |

The game reads them directly. Programs and documents used by External Call / Open File stay as normal files next to them, because Windows can only run or open real files (Open File on a packed document opens a temp copy). Untick the option to copy every file as it is. Packing keeps the files tidy and out of casual view; it is not encryption.

### Script tabs
Several scripts can be open at once, each in its own tab named after its object, *Game (global)* or the script file. Double-click an object (or use its *Script* button, or open a file from the Files pane) to open or switch to its tab; clicking in the Project Explorer just selects. Close tabs with × or a middle-click. Renaming an object renames its tab, and deleting it closes it.

### Long Conversation
Writes a whole conversation in one window: each line is a **Say** (portrait on the right) or a **Reply** (`respond`, portrait on the left) with a speaker, a portrait and the text. Add lines with Add Line / Add Reply or Ctrl+Enter (the speaker from two lines up is filled in), reorder by dragging the grip, with ▲ ▼ or Alt+↑/↓, duplicate or delete them. A preview draws the selected line with the game's UI theme.
- **FlowPrint**: the *Long Conversation* node (Dialog). Click *Edit Conversation…* on it, or double-click it. The node lists its first lines.
- **TypeCode**: the *💬 Long Conversation…* button above the code (Ctrl+Shift+C) writes plain `say` / `respond` lines between `// conversation "Name"` and `// end conversation` at the caret (inside a new `on interact` block if the caret is outside every event). With the caret inside one, the button edits it. *Add Code* keeps a line of code (e.g. `wait 1`) in the conversation.

Code: `src/lang/conversation.js` (lines ↔ TypeCode text, FlowPrint compile) and `src/dialogs/conversation.js` (the window).

### UI Editor (game UI and window)
**Tools → UI Editor** (Ctrl+U, toolbar button next to the Animation Editor), with a live preview:
- **Theme & Font**: presets (Classic RPG, Modern Dark, Parchment, Retro Pixel, Minimal Light), font or a font file from the project, size, colour, shadow.
- **Dialog Box**: position, size, colours / opacity or a background image, border, outline, corners, typing speed, opening animation, "more" marker.
- **Name Tag & Portrait**, **Choices**, **HUD & Toasts**: tag style and colours (replies have their own), portrait frame, choice highlight and marker, HUD/toast corner and colours.
- **Pause Menu**: style (window, panel, side bar, big text), title, darkening, colours, fonts, which buttons show, their names and order, and *action buttons* that send an action to every script. Esc opens it in play test too.
- **Screen Elements**: labels (`Gold: {gold}`, `{item:Potion}`), bars (value / max variables) and pictures drawn over the game. Scripts use `showUI "Name"`, `hideUI "Name"` and `setUIText "Name", "text"` (FlowPrint: Show UI / Hide UI / Set UI Text; BlockChart: *show / hide screen element*, *set screen element … text*).
- **Game Window** (exported .exe): standard Windows frame, a coloured title bar with Windows' own buttons, a fully custom title bar drawn by the game (Windows-style, narrow or round buttons), or borderless; title text, colours, height, icon, title position.

The theme is saved in `project.settings.ui`; older projects get the Classic look. Code: `src/runtime/ui-theme.js` (theme → CSS, pause menu, title bar, screen elements), `src/dialogs/ui-editor.js`, `src/dialogs/ui-preview.js`; the window frame is set up in `main.js`.

## Compile and Check
The **Compile and Check** button (left of Play, **F7**, or **Game → Compile and Check**) checks every script in the project (all scenes, the global script and script files) without running the game.
- The script area flashes **red** for errors or **yellow** for warnings only (green when everything is fine). A banner says **ERROR** or **WARN**, where the problem is and why; ◀ ▶ step through them.
- The script with the problem opens and the exact field is outlined with the reason under it: the word in TypeCode (and its line number), the node and pin or box in FlowPrint, the block and slot in BlockChart. Property problems (a missing sprite file…) outline the row in the Properties pane.
- Script tabs show a red/yellow count. The Output pane lists every problem; click one to jump to it. After a check, results update as you edit.
- **Errors** are things that stop a script or can't work: syntax errors, unknown commands or names, too few values, missing scenes/objects/tiles/functions/define blocks, bad directions, external calls while they are disabled, 2D-only commands in 3D, wrong wire types and data loops.
- **Warnings** still run but are probably mistakes: unconnected nodes and loose blocks, empty events, code after `stop`, unknown key or event names, actions nobody sends or hears, missing files and animations, waiting commands outside events, empty conditions, variables never set, dividing by 0, no player in the start scene.

Rules live in `src/lang/check.js`; they read argument kinds from `src/lang/help.js`.

### FlowPrint hover cards
Rest the mouse on a node (on the canvas, in the palette or in the add-node menu) to see what it does, its inputs and outputs, and a short example, plus any Compile and Check problem in it. BlockChart palette blocks show the same description and example as a tooltip.

## Documentation
`docs\` is a set of HTML pages with a collapsible contents tree (section → page → heading → entry) and search (Ctrl+K): how to use the editor, building worlds, game features, scripting, exporting, and a full reference for TypeCode (every command and event), FlowPrint (every node, drawn as it looks) and BlockChart (every block), plus object properties, parameters, key names and every Compile and Check message. Open it from **Help → Documentation** (Ctrl+F1), **Help → <scheme> Reference (docs)**, or the start page's Help menu.

The reference is generated from the engine's own definitions by `tools/build-docs.mjs` (`npm run docs`; `npm run dist` runs it too), so it always matches what the engine has. Descriptions and examples for commands, nodes and blocks are in `src/lang/help.js`; `npm test` fails if a runtime command has none.

## TypeCode in 30 seconds

```
var hp = 10                     // object variable
global gold = 0                 // shared by all scripts

on interact {                   // player pressed E next to me
  var c = ask("Buy a potion for 5 gold?", "Yes", "No")
  if c == 1 and gold >= 5 {
    gold -= 5
    give "Potion"
    say "Pleasure doing business.", "Merchant"
  }
}

on collide "enemy" { objectCall other, "hurt", 2 }
func hurt(n) { hp -= n; if hp <= 0 { destroy self } }
```

The Script tab has a clickable reference listing every command.

## External calls (TypeCode and FlowPrint)

Configure these in **Project Settings → External Calls**. The desktop main process re-reads the saved settings on every call, so a script can't loosen them at run time.

- **Permission**:
  - *Disabled* (the default)
  - *Ask every time*: a native confirm dialog shows the exact command first
  - *Registered programs only*
  - *Unrestricted*
- **Registered programs**: give each one an ID, a path, default args, a working folder, wait-or-not, a timeout, and what it returns (text output, JSON, exit code, or nothing).
- **While a program runs**: pause the whole game (like RPG Maker XP), or keep the game running and pause only the calling script.
- **If a call fails**: carry on (the message goes in `externalError`), or stop the script with an error.
- **Instructions from external programs**: lines a program prints after `listen`, or appends to an inbox file, can be:
  - ignored
  - fired as an `on external` event only
  - run as a safe subset of TypeCode
  - run as full TypeCode
- **Opening files**: off, inside the project folder only, or any file.
- **Passing globals**: optionally pass global variables to programs as `MU_VAR_<name>` environment variables.

How a script uses it:

```
result = external("myTool", "arg1")    // run, wait, get output
openFile "docs/manual.pdf"
var h = listen("companion")             // its output lines become instructions
sendExternal h, "player entered town"   // write to its input
on external { log line }
```

Programs are started without a shell. `.bat`/`.cmd` files go through `cmd.exe` with every argument quoted, and arguments containing `" % ^ & | < > !` are refused. BlockChart projects are refused in the main process even if `project.json` is edited by hand.

## Layout

```
main.js / preload.js         Electron shell, file I/O, external-call broker
pack.js                      MUE pack files (.MUEpak / .MUEsprites / .MUEsound)
src/sfx.js                   sound effects (built-in synth sounds, playback)
src/hub.js                   start page and New Project wizard
src/editor.js                editor shell (menus, explorer, property grid, tile painter)
src/player.js                runs exported games
src/dialogs/*                asset manager, tileset, animation, scene, export, UI Editor, Long Conversation
src/ui.js, icons.js          dialog windows, menus, toolbars; SVG icons
src/runtime/ui-theme.js      game UI themes (dialog box, pause menu, screen elements, title bar)
src/settings.js              project settings
tools/build-exe.mjs          builds MUEngine.exe
src/lang/typecode.js         lexer and parser
src/lang/interpreter.js      shared generator-based interpreter
src/lang/flowprint.js        node definitions and graph compiler
src/lang/blockchart.js       block definitions and compiler
src/lang/check.js            Compile and Check rules
src/lang/conversation.js     Long Conversation lines (TypeCode text and FlowPrint compile)
src/lang/help.js             descriptions and examples for every command, node and block
tools/build-docs.mjs         builds docs\ (pages; tools/docs-src has its CSS and script)
src/runtime/game.js          world, physics, controllers, RPG UI, built-in commands
src/render/view2d.js, view3d.js
src/editors/*                the three script editors
```
