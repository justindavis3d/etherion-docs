# What Casts Shadows

This page shows you how to choose which objects cast distant shadows, how to leave objects out, and how to set up shadows for trees and leaves.

---

## Choose what casts shadows

Set this under **What Casts Shadows** on the manager.

![The What Casts Shadows section](images/what-casts-shadows.webp)

| Caster Mode | What casts |
|---|---|
| Auto (default) | Every Mesh Renderer on **Caster Layers**, with the exceptions below |
| Tagged | Only objects whose tag, or a parent's tag, is in **Caster Tags** (default `DistantShadowCaster`). Create the tag first in **Project Settings > Tags and Layers** |

Auto leaves these out:

- Objects shorter than **Ignore Objects Shorter Than** (2 m). They're too small to see at that distance.
- Renderers with **Cast Shadows** off.
- Objects with a Rigidbody or Animator on them or a parent. They move, so they need the [Dynamic Shadow component](<4 Moving Objects.md#the-dynamic-shadow-component>).
- Transparent materials such as water, glass and particles.

In both modes:

| Setting | What it does |
|---|---|
| Terrain Casts Shadows | Unity Terrain hills and mountains cast shadows |
| Include Terrain Trees | Trees painted on Unity Terrain cast shadows |
| Exclude | These objects, and everything under them, never cast distant shadows |

> [!warning] The whole map is in shadow
> A sky dome or backdrop mesh is casting. Add it to **Exclude**, turn its **Cast Shadows** off, or set **Ignore Objects Wider Than** (for example 1000).

The scene is searched for casters when the manager is enabled and when one of these settings changes. The search takes one slower frame. Objects that come and go while playing are covered on the [next page](<4 Moving Objects.md>).

---

## Trees and leaves

Leaf cards, grass, fences and other alpha-clipped materials are set under **Leaves**.

| Leaf Shadows | Result |
|---|---|
| Leafy (default) | A shadow only where the texture is not see-through |
| Solid | The whole card casts a shadow. Blockier canopies |
| None | No leaf shadow. Trunks and other solid parts still cast |

![Leafy and Solid leaf shadows compared](images/leaf-shadows-compare.webp)

**Leaf Fill** (0 to 2, default 1) is for trees with small, sparse leaves. Far away, one shadow texel covers many leaves and gaps at once, and such trees can lose their leaf shadow completely. Leaf Fill keeps the canopy's outline. 0 = off, 2 = fuller, darker canopies. The leaf texture needs mipmaps.

> [!tip] Leaves cast solid blocks, or no shadow
> The plugin reads the see-through areas from the material's texture. It looks in the slots listed in **Leaf Textures > Alpha Texture Names** (`_BaseMap`, `_MainTex`, `_BaseColorMap`). If your shader uses another name, add it there. In Shader Graph it's the texture's **Reference** name in the Blackboard. The **Log Leaf Materials** button writes to the Console how every material was read.

![The Alpha Texture Names list under Leaf Textures](images/leaf-texture-names.webp)

[Next: Moving Objects →](<4 Moving Objects.md>){ .md-button .md-button--primary }
