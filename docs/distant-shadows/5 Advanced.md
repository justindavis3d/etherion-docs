# Advanced

You don't need this page to get distant shadows working. Come here to fix one model's shadow, tune the look, check the cost, or control the plugin from scripts.

---

## A different LOD for one model

For objects with a LOD Group, **Shadow LOD** on the manager (under Filters) chooses which LOD is drawn into the shadows. The default, **Lowest Detail**, gives the same outline at these distances and is the cheapest to redraw.

If one model's lowest LOD casts a broken shadow, for example because it was generated automatically, add the **Distant Shadows LOD Override** component to the object with the LOD Group (or any object above it) and choose its Shadow LOD. Everything else keeps the manager's choice.

![The Distant Shadows LOD Override component](images/lod-override.webp)

It works on scene objects, objects with a Dynamic Shadow, and terrain trees when added to the tree's prefab. A model with fewer LODs than the one chosen uses its lowest. Billboard LODs are always left out.

---

## Performance

Distant Shadows gives you shadows out to 150 km at almost the same frame rate as URP's default 50 m shadows. Stretching URP's own shadows to 2 km costs far more.

| Hardware and scene                                            | URP shadows to 50 m (default) | URP 50 m + Distant Shadows to 150 km | URP shadows to 2 km |
| ------------------------------------------------------------- | ----------------------------- | ------------------------------------ | ------------------- |
| RTX 4070 Laptop GPU, 1920 x 1080, URP terrain scene           | 73 FPS                        | **73 FPS**                           | 65 FPS              |
- **Same frame rate as URP's default.** On the laptop, adding Distant Shadows to URP's 50 m shadows cost 0.01 ms per frame, too small to measure.
- **75 times the reach for a fraction of the cost.** On the RTX 3090 with a day and night cycle, Distant Shadows added 0.06 ms. URP's shadows at 2 km added 0.78 ms, 13 times as much.
- **Distance is free.** 2 km and 150 km cost the same.
- **Quality is free.** Low and Ultra cost the same frame time. Only the video memory changes (3 MB to 192 MB).
- **0.02 ms of CPU** per frame.

All results were measured in Windows builds with the benchmark included in the package, with the sun turning. Your results will depend on your hardware and scene, so run the [benchmark](#measure-it-in-your-own-game) on your own project.

There are two separate costs:

- **Reading the shadows:** a small fixed cost on every pixel past URP's Shadow Distance. It doesn't depend on how many objects cast shadows or on Resolution.
- **Redrawing the pictures:** only when the sun or camera has moved far enough, or a Dynamic Shadow changed. It's spread over **Build Frames** frames. With a still sun and a still camera nothing is redrawn.

Memory: add 64 bytes for every mesh and tree the scene search finds (6.4 MB for 100,000 trees) to the preset's video memory.

---

### Make redraws cheaper

- Keep **Shadow LOD** on Lowest Detail. LOD 0 draws many times more triangles for a similar outline.
- Raise **Ignore Objects Shorter Than** so small props are left out.
- Use **Tagged** mode to pick exactly what casts.
- Raise **Build Frames** to spread each redraw over more frames.
- Raise **Rebuild Angle** so the sun has to turn farther before a redraw.
- Set **Leaf Shadows** to Solid to skip the texture read for leaves.

---

### Depth Priming

Turn on Depth Priming in your URP Renderer: select the Universal Renderer asset, then **Rendering > Depth Priming Mode > Forced**. Hidden surfaces then no longer pay for their lighting, URP's shadows or the distant shadow read. It helps most in dense scenes such as forests. In open scenes with little overlap it can cost slightly more.

![Depth Priming Mode on the Universal Renderer asset](images/depth-priming.webp)

---

### Measure it in your own game

Add the **Performance Benchmark** component from the Demo folder to any object and give it a deterministic **Flythrough** path. Tick **Project Settings > Player > Other Settings > Frame Timing Stats**, then build and run. Measure in a build, not in the Editor. Results are saved to a `Benchmarks` folder next to the game's .exe.

In the Unity Profiler the manager's work shows under the markers `DistantShadows.Update`, `.TrackChanges`, `.Scheduler`, `.StartRedraw`, `.Redraw` and `.Publish`.

---

## A fast moving sun

If shadows lag behind a fast sun or move in visible steps, set **Updates Per Second** (under Moving Sun and Updates) with **Build Frames** 1 and **Fade Between Updates** on. 1 to 2 is enough for a 16 minute day. A faster sun needs more.

---

## A moon at night

If one Directional Light plays both the sun and the moon, you don't need to do anything. Distant shadows already follow it.

If you use a second Directional Light for the moon, drag it into **Moon** on the manager (under Setup). Distant shadows then follow whichever of the two lights is URP's main light:

| Your lights | Distant shadows are drawn for |
|---|---|
| The Sun light is disabled, or its Intensity is 0 | The Moon |
| The Moon light is disabled, or its Intensity is 0 | The Sun |
| Both are lit | The one set as the Sun Source in **Window > Rendering > Lighting > Environment**. If neither is, the one with the higher Intensity |

A line under the Moon field shows which light the shadows are drawn for right now.

When the shadows change from one light to the other, every level is redrawn. This takes about 1 second at 60 FPS with the default Build Frames of 16. Until it finishes, **Shadow When Sun Is Down** applies.

URP gives shadows to one Directional Light at a time, its main light. So the sun and the moon can't both cast shadows in the same frame, in URP's own shadows or in distant shadows. Every setting that mentions the sun applies to the moon in the same way.

---

## Scripting

Namespace `Etherion.DistantShadows`.

```csharp
// The manager
manager.showDistantShadows = false;      // off or on instantly
manager.shadowStrength = 0.8f;           // look settings can be set at any time
manager.SetQuality(DistantShadowsManager.QualityLevel.Medium);   // for a graphics options menu
manager.RefreshAll();                    // search the scene again and redraw (one slower frame)
Light light = manager.ActiveLight;       // the light the shadows are drawn for right now (Sun or Moon)

// Tell every manager that something changed
DistantShadowsManager.NotifyChanged();         // redraw every level, spread over frames
DistantShadowsManager.NotifyChanged(bounds);   // redraw only the levels that area can cast into

// One object with a Distant Shadows Dynamic Shadow
dynamicShadow.NotifyChanged();
dynamicShadow.MeshesChanged();
dynamicShadow.StartMoving();
dynamicShadow.StopMoving();
dynamicShadow.ShadowUpdates = DistantShadowsDynamicShadow.UpdateMode.EveryFrame;

// LOD choice
manager.shadowLod = DistantShadowsManager.ShadowLod.LOD0;       // call RefreshAll() afterwards
lodOverride.ShadowLod = DistantShadowsManager.ShadowLod.LOD0;   // this model only
```

Call `RefreshAll()` after loading more of the map, at a moment a slower frame doesn't show, such as a loading screen.

All source code is included and commented. `DistantShadowsManager.cs` starts with a map of the files.

---

## Settings reference

Every setting has a tooltip. Settings that do nothing with your current choices are hidden.

---

### Setup

| Setting | What it does |
|---|---|
| Sun | The Directional Light that acts as the sun. Leave it empty to use the Sun Source from the Lighting window or, if none is set, the brightest Directional Light |
| Moon | Optional. A second Directional Light that acts as the moon. Leave it empty if the scene has no moon, or if one light plays both parts. See [A moon at night](#a-moon-at-night) |
| Follow Camera | The camera the distant shadows are centred on. Leave it empty to use the Main Camera |
| Show Distant Shadows | Instant on or off, for comparisons |

---

### Quality

| Setting | What it does |
|---|---|
| Quality | Low, Medium, High (default), Ultra or Custom |
| Shadow Distance (km) | How far distant shadows reach. Default 150, the maximum |
| Resolution | Custom only. 512, 1024, 2048 or 4096 |
| Moving Shadow Resolution | Full (default), Half, Quarter or Eighth |

---

### What Casts Shadows

| Setting | What it does |
|---|---|
| Caster Mode | Auto or Tagged |
| Caster Layers | Auto: only objects on these layers |
| Caster Tags | Tagged: the tags that mark casters |
| Terrain Casts Shadows | Unity Terrain ground casts shadows |
| Include Terrain Trees | Trees painted on Unity Terrain cast shadows |
| Exclude | Objects that never cast, with everything under them |
| Ignore Objects Shorter Than | Auto: in meters. Default 2 |
| Ignore Objects Wider Than | Auto: in meters. Default 0 = no limit |
| Skip Moving Objects | Auto: skip objects with a Rigidbody or Animator. Default on |
| Skip Transparent | Auto: skip transparent materials. Default on |
| Shadow LOD | Which LOD of each LOD Group is drawn. Default Lowest Detail |

---

### Leaves

| Setting | What it does |
|---|---|
| Leaf Shadows | Leafy, Solid or None |
| Leaf Fill | Leafy only. 0 to 2, default 1 |
| Alpha Texture Names | The texture slots read for see-through areas |

---

### Look

| Setting | What it does |
|---|---|
| Shadow Strength | 0 = off, 1 = the sun is fully blocked (default), above 1 = ambient light inside the shadow is darkened too |
| Fade Mode | Auto (default): distant shadows take over exactly where URP's shadows fade out. Manual: use Fade Start and Fade End |
| Fade Start, Fade End | Manual only. Distance from the camera, in meters |
| Shadow When Sun Is Down | On (default): at night, everything past URP's shadows counts as in shadow. Off: no distant shadows at night |

---

### Moving Sun and Updates

| Setting | What it does |
|---|---|
| Rebuild Angle | Degrees the sun turns before the first level is redrawn. Default 0.25. Levels 2, 3 and 4 wait for 2, 3 and 4 times this |
| Updates Per Second | 0 (default) = off. Above 0: while the sun turns, the first level is redrawn this many times a second, whatever the sun's speed |
| Fade Between Updates | Shown when Updates Per Second is above 0. On (default): each new picture fades in until the next update, so shadows glide without stopping |
| Build Frames | Frames each redraw is spread over. Default 16 |
| Fade In Time | Seconds a redrawn shadow takes to fade in. Default 0.15 |
| Refresh Interval | Above 0 = also redraw every level every this many seconds. Default 0 |

Changing Build Frames or Rebuild Angle by hand switches Quality to Custom.

---

### Advanced

| Setting | What it does |
|---|---|
| Depth Bias | Stops objects shadowing themselves (stripes, speckles). Default 1.5. Too high and shadows start a little way out from the base of their caster |
| Normal Bias | The same, for surfaces the sun only grazes. Default 1 |
| Max Shadow Length | How long a shadow can stretch from its caster, in meters. Default 3000 |
| Fit Levels To Scene | On (default): levels are never wider than the scene, so small maps get sharper far shadows. Turn off if most of your world is spawned while playing |
| Terrains | The Unity Terrains to use. Leave it empty to use every active terrain |

---

### What a change costs

| Change | Cost |
|---|---|
| Look, fade and bias settings | Apply instantly |
| Shadow Distance, Fit Levels To Scene, Max Shadow Length | Redraw the levels |
| Caster, leaf and quality settings | Search the scene again (one slower frame) |

[Next: Troubleshooting →](<6 Troubleshooting.md>){ .md-button .md-button--primary }
