# Getting Started

This page shows you how to install Distant Shadows, add the manager to your scene, and choose the quality and shadow distance. It takes about 5 minutes.

---

## 1. Import the package

Import the Distant Shadows package. It goes into `Assets/EtherionDesigns/DistantShadowsURP`. You can move the folder.

---

## 2. Import the shaders for your Unity version

If you are using a Unity version newer than 2022.3:

1. Open `EtherionDesigns/DistantShadowsURP/Unity Version Shaders`.
2. Double-click the package that matches your Unity version, for example `Unity Lit Shaders 6.3`.
3. Click **Import** and let it overwrite the existing files.

![The Unity Version Shaders folder](images/unity-version-shaders.webp)

Your materials stay linked. Do this again whenever you move the project to a newer Unity version.

---

## 3. Add the manager

1. Create an empty GameObject.

    ![Creating an empty GameObject|442](images/create-empty-gameobject.webp)

2. Add the **Distant Shadows Manager** component. Use one per scene.

    ![Adding the Distant Shadows Manager component](images/add-distantshadowsmanager-component.webp)

3. Look at the box at the top of the component. **Ready.** means everything was found. Otherwise it tells you what is missing. See [Troubleshooting](<6 Troubleshooting.md>).

![The Distant Shadows Manager showing Ready.](images/manager-ready.webp)

The sun and the camera are found for you: the Sun Source from the Lighting window (or the brightest Directional Light) and the Main Camera.

If your day-night cycle uses a second Directional Light for the moon, see [A moon at night](<5 Advanced.md#a-moon-at-night>).

---

## 4. Pick quality and distance

The Quality section has three settings. Quality and Shadow Distance decide most of it. The box under them shows each level's radius, shadow detail and memory, and updates as you change them.

![The Quality section of the manager](images/quality-section.webp)

**Quality** sets sharpness and video memory:

| Preset | Resolution | Video memory | Sharpest texel | Suits |
|---|---|---|---|---|
| Low | 512 | 3 MB | 1.17 m | Mobile and web |
| Medium | 1024 | 12 MB | 0.59 m | Low-end PCs and consoles |
| High (default) | 2048 | 48 MB | 0.29 m | Most PCs and consoles |
| Ultra | 4096 | 192 MB | 0.15 m | High-end PCs |

**Shadow Distance (km)** is how far from the camera distant shadows reach. The default is 150, which is also the maximum. Lowering it does not make the game faster. Lower it only if you want sharper shadows at middle distances:

| Shadow Distance | Farthest level's texel (High) |
|---|---|
| 8.1 km | 7.9 m |
| 20 km | 19.5 m |
| 50 km | 48.8 m |
| 150 km | 146 m |

The camera's **Far Clip Plane** must reach as far as Shadow Distance.

**Moving Shadow Resolution** only matters if you have objects that move while playing (vehicles, opening gates). They get their own sharper shadow, drawn every frame. This setting makes those shadows coarser to save a little GPU time:

| Moving Shadow Resolution | Result |
|---|---|
| Full (default) | As sharp as the screen can show, and never softer than the static shadows around them |
| Half, Quarter, Eighth | Fewer shadow pixels along each side. Softer, blockier and a little quicker to draw |

Full suits most games. Choose Half or lower only if you have many moving objects on screen and need to save GPU time. While the game is playing, the manager's **Status** section shows how many moving objects there are and what their shadows cost.

This setting is the default for every moving object. To give one object a different resolution, change **Moving Shadow Resolution** on that object's **Distant Shadows Dynamic Shadow** component. See [Objects with real-time movement](<4 Moving Objects.md#objects-with-real-time-movement>).

Your materials don't show distant shadows yet. The next page sets them up.

[Next: Materials →](<2 Materials.md>){ .md-button .md-button--primary }
