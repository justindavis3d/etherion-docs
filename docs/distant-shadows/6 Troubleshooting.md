# Troubleshooting

---

## The status box

| The box says | Fix |
|---|---|
| No sun was found | Add a Directional Light to the scene, or assign one to **Sun** |
| Nothing casts distant shadows | The scene search found nothing. Check **Caster Mode**, **Caster Layers** or **Caster Tags**, and **Ignore Objects Shorter Than** |
| Moon is not a Directional Light | Assign a Directional Light to **Moon**, or leave it empty |
| Caster Shader is missing | Assign `Shaders/DistantShadowsCaster` to the **Caster Shader** field that appears under it |
| Deferred Shader is missing | Assign `Shaders/DistantShadowsDeferred` to the **Deferred Shader** field that appears under it |

---

## No shadow where there should be one

| Problem | Fix |
|---|---|
| No distant shadows on an object or on the terrain | Its material must use a Distant Shadows shader or the Shader Graph node. See [Materials](<2 Materials.md>) |
| An object casts no distant shadow | In Auto mode it may be filtered out: shorter than **Ignore Objects Shorter Than**, **Cast Shadows** off, a Rigidbody or Animator on it or a parent, a transparent material, or a layer not in **Caster Layers**. Skinned meshes never cast |
| A spawned or moved object has no shadow, or leaves its old one behind | Add the **Distant Shadows Dynamic Shadow** component, or call `RefreshAll()`. See [Objects that spawn or change](<4 Moving Objects.md#objects-that-spawn-or-change>) |
| Tree leaves cast solid blocks, or no shadow | See [Trees and leaves](<3 What Casts Shadows.md#trees-and-leaves>) |
| The moon casts no distant shadows | Drag the moon's Directional Light into **Moon** on the manager, and disable the Sun light or set its Intensity to 0 at night. See [A moon at night](<5 Advanced.md#a-moon-at-night>) |
| It works in the Editor but not in a build | The status box must say **Ready.** on the manager in the scene that is built |

---

## Shadows look wrong

| Problem | Fix |
|---|---|
| Materials are pink, or the Console shows errors in the Distant Shadows shaders | The shaders don't match your Unity version. Import the package for your version from `Unity Version Shaders`. See [Getting Started](<1 Getting Started.md#2-import-the-shaders-for-your-unity-version>) |
| The whole map is in shadow | A sky dome or backdrop mesh is casting. Add it to **Exclude** |
| Stripes or speckles on objects in distant shadow | Raise **Depth Bias**, then **Normal Bias** |
| Shadows start a little way out from the base of trees and rocks | Lower **Depth Bias** |
| One model casts a broken or blotchy shadow but looks fine up close | Its lowest LOD may be broken. Add a **Distant Shadows LOD Override** set to LOD 0. See [A different LOD for one model](<5 Advanced.md#a-different-lod-for-one-model>) |
| A Shader Graph material is too bright or too dark inside distant shadows | The node's inputs must be the same values the Master Stack gets, and the graph's **Precision** must be **Single** |
| A visible line where URP's shadows end and distant shadows begin | Leave **Fade Mode** on Auto. In Manual, set **Fade End** to no more than URP's Shadow Distance |
| Shadows lag behind a fast sun, or move in visible steps | See [A fast moving sun](<5 Advanced.md#a-fast-moving-sun>) |
| Too dark in Deferred on a shader you edited for an earlier version | Remove the `DistantShadow` and `DistantShadowLightScale` lines from the shader's GBuffer pass. They're no longer needed and apply the shadow twice |

---

## Performance

| Problem | Fix |
|---|---|
| A hitch when the scene loads or when `RefreshAll()` is called | That's the scene search. Call `RefreshAll()` during a loading screen |
| Redraws cost too much | See [Make redraws cheaper](<5 Advanced.md#make-redraws-cheaper>) |

---

## Known limits

- One Directional Light at a time: the sun, or the moon at night. The sun and the moon can't both cast shadows in the same frame. No point or spot light shadows.
- Skinned meshes (characters) don't cast distant shadows. Mesh Renderers, Unity Terrain and terrain trees do.
- Wind and other vertex animation are not applied to distant shadows.
- Up to 32 moving objects get a sharp shadow of their own. Others are blockier, and very small or very far ones get none.
- Leaf gaps are read from each material's alpha texture and cutoff. Materials that cut holes another way (dithering, procedural masks) cast solid shadows.
- Terrain holes are not cut out of the terrain's shadow.
- With the sun less than 0.3 degrees above the horizon the shadows stop updating and **Shadow When Sun Is Down** applies.
- Deferred and Deferred+: objects lit with Subtractive baked lighting receive no distant shadow.
- Unity 2022.3, Deferred: opaque materials receive no distant shadows while **Native RenderPass** is ticked on the Universal Renderer asset. It's off by default.
- OpenGL ES 3 and WebGL 2: moving objects don't get pictures of their own. They all use the coarser shared shadow.

---

## Still stuck?

Join our [support Discord](http://dsc.gg/etheriondesigns) for the fastest help, or use the [contact form](https://www.etheriondesigns.com/contact).
