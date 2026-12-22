---
title: "Glint"
description: "Batteries-included C++17 OpenGL framework for graphics projects"
date: "May 07 2025"
repoURL: "https://github.com/CGS-IITKGP/OpenGL-template"
---

**Glint** is a cross-platform C++17 OpenGL starter framework originally built as [dhanvithnayak/OpenGL-template](https://github.com/dhanvithnayak/OpenGL-template) and maintained for [Computer Graphics Society (CGS), IIT Kharagpur](https://github.com/CGS-IITKGP). Instead of stopping at a bare window setup, it bundles the core subsystems needed to jump straight into rendering, shaders, and graphics experiments.

## Highlights

- **Multi-Stage Shader System:** Unified `Shader` abstraction supporting vertex, fragment, geometry (OpenGL 4.1+), and compute shaders (OpenGL 4.3+ with SSBO barriers).
- **Live Shader Hot-Reloading:** Watches shader directories in the background via `FileWatch` (plus manual reload on `R`) so you can iterate on GLSL without recompiling or restarting the app.
- **3D Model & Texture Pipeline:** Includes `Model` and `Mesh` loaders powered by Assimp and `stb_image`, alongside a 3D `Camera` with WASD, mouse look, and scroll zoom controls.
- **Cross-Platform CMake Build:** Vendors `GLFW`, `GLAD`, `GLM`, and `Assimp` as submodules with an OpenGL 4.1 Core Profile default for macOS compatibility (plus an `UPGRADE.md` guide for OpenGL 4.3+ compute workflows).

## Built With

- C++17 & CMake
- OpenGL 4.1+ / GLAD / GLFW / GLM
- Assimp & `stb_image`
- `FileWatch` for shader hot-reloading