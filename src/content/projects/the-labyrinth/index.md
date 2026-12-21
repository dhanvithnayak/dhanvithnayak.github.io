---
title: "The Labyrinth"
description: "An open-source 2D dungeon crawler game"
date: "Jul 26 2024"
repoURL: "https://github.com/dhanvithnayak/The-Labyrinth"
---

![The Labyrinth gameplay screenshot](./screenshot.png)

**The Labyrinth** is a procedurally generated 2D dungeon crawler built in Unity. Every run generates a fresh dungeon layout of rooms and corridors, populates them with patrolling skeletons, and challenges you to clear out every enemy to win.

## Highlights

- **Procedural Dungeon Generation:** Rooms and connecting corridors are generated dynamically using a random walk algorithm (`RoomGenerator`, `CorridorGenerator`, and `InfiniteWorldGenerator`), then rendered onto a Unity Tilemap.
- **Bitmask Auto-Tiling:** `WallGenerator` inspects 4-directional and 8-directional floor neighbors to place matching wall and corner tiles seamlessly around generated rooms.
- **Runtime 2D Pathfinding & Enemy AI:** After generating the map, the game bakes a 2D `NavMeshSurface` (via NavMeshPlus) at runtime. Skeletons wander idle areas, navigate around dungeon walls to chase you once in range, and strike in melee.
- **Combat & AoE Powerup:** Features directional melee attacks alongside a chargeable area-of-effect powerup ring with a cooldown HUD.

## Built With

- Unity `2022.3.10f1` & C#
- Unity Tilemap & Input System
- [NavMeshPlus](https://github.com/h8man/NavMeshPlus) for 2D navigation