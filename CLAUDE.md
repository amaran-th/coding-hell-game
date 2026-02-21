# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install   # Install dependencies
npm start     # Start dev server with nodemon (auto-reload) on localhost:3000
```

There are no tests configured (`npm test` exits with error).

## Setup Requirements

The database config file `config/config.json` is gitignored and must be created manually:

```json
{
  "development": {
    "username": "...",
    "password": "...",
    "database": "...",
    "host": "...",
    "dialect": "mysql"
  }
}
```

GCC must be installed for the C code compilation feature to work (the backend spawns `gcc` via `child_process`).

## Architecture

**Coding Hell** is a web-based educational game teaching C programming through block-based drag-and-drop coding mechanics.

### Stack
- **Backend:** Node.js + Express.js server ([index.js](index.js))
- **Frontend Game Engine:** Phaser 3 (v3.55.2), loaded as a minified bundle ([assets/js/phaser.min.js](assets/js/phaser.min.js))
- **Database:** MySQL via Sequelize ORM ([models/](models/))
- **Auth:** Express-session + PBKDF2/SHA512 password hashing
- **Maps:** Tiled JSON format (`.json` files in [assets/](assets/))

### Backend ([index.js](index.js) + [router/](router/))

The Express server handles:
- Authentication routes (login, register, logout)
- Stage progression API (`/stage` routes in [router/stage.js](router/stage.js))
- **C code compilation:** Writes user code to `test.c`, spawns `gcc`, captures stdout/stderr, and returns results as JSON

### Frontend Game ([assets/js/](assets/js/))

Built entirely with **Phaser 3 Scenes**. Each game state is a scene registered in [assets/js/main.js](assets/js/main.js):

| Scene | File | Purpose |
|-------|------|---------|
| `Start` | [Start.js](assets/js/Start.js) | Asset preloading (~2000 lines), title screen |
| `ZeroStage` | [ZeroStage.js](assets/js/ZeroStage.js) | Tutorial/intro |
| `FirstStage`–`SixthStage` | [stages/](assets/js/stages/) | 6 main learning levels |
| `Quiz`, `Quiz2` | [stages/Quiz.js](assets/js/stages/Quiz.js) | Knowledge check scenes |

**Key game systems:**
- **[Player.js](assets/js/Player.js):** WASD movement, animations, collision
- **[Dialog.js](assets/js/Dialog.js):** NPC dialogue and narrative flow
- **[DragAndDrop.js](assets/js/DragAndDrop.js):** Drop zones for code piece placement
- **[CodePiece.js](assets/js/CodePiece.js):** Draggable C code snippet blocks
- **[Command.js](assets/js/Command.js):** Code editor UI and compile button
- **[Inventory.js](assets/js/Inventory.js):** Item collection mechanic
- **[MiniMap.js](assets/js/MiniMap.js):** Minimap overlay

### Database Schema

Single `User` table (named `"test"` in Sequelize):
- `no` (PK, auto-increment), `nickname`, `id`, `pw`, `salt`, `stage`
- `stage` integer tracks player progress; increments on each stage completion

### Stage Progression Flow

1. Player completes a stage → frontend calls `/stage` API
2. Backend increments `user.stage` in DB
3. Next scene is started via Phaser's `this.scene.start(nextSceneName)`
