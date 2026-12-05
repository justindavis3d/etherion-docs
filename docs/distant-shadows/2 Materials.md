# Materials

This page shows you how to make your materials show distant shadows. It covers URP's default materials, your own Shader Graph materials, and hand-written shaders.

A material only **shows** distant shadows if its shader reads them. What you need to do depends on the shader your material uses:

| Your material uses | What to do |
|---|---|
| A URP default shader: Lit, Simple Lit, Complex Lit or Terrain Lit | Swap it for the Distant Shadows copy. See [Set up your URP Default Materials](#set-up-your-urp-default-materials) |
| Your own Shader Graph | Add the Distant Shadows node. See [Shader Graph materials](#shader-graph-materials) |
| A hand-written shader, or one from Amplify Shader Editor | Add a few lines of code. See [Hand-written shaders](#hand-written-shaders) |

---

## Set up your URP Default Materials

If your materials use URP's own Lit, Simple Lit, Complex Lit or Terrain Lit shader, change each material's shader to the Distant Shadows copy:

| Your material uses | Change its shader to |
|---|---|
| Universal Render Pipeline/Lit | Distant Shadows/Lit |
| Universal Render Pipeline/Simple Lit | Distant Shadows/Simple Lit |
| Universal Render Pipeline/Complex Lit | Distant Shadows/Complex Lit |
| Universal Render Pipeline/Terrain/Lit | Distant Shadows/Terrain Lit |

![Changing a material's shader to Distant Shadows/Lit](images/material-shader-dropdown.webp)

The Distant Shadows shaders are copies of URP's own with the distant shadow added. Every setting is the same, so your materials keep all their textures and values.

**Terrain:** select the terrain, open **Terrain Settings > Material** and change that material's shader. If the terrain still uses Unity's default terrain material, which can't be edited, create a new material with **Distant Shadows/Terrain Lit** and assign it there.

---

## Shader Graph materials

This works for any URP Lit Shader Graph, on meshes or terrain.

1. Open the graph, press **Space** and add the node **SubGraph_DistantShadows**.
2. Connect its inputs to the same values you feed the Master Stack:

    | Input | Connect |
    |---|---|
    | Normal | The tangent-space normal. Leave empty if the graph has no normal map |
    | BaseColor | The base colour |
    | Metallic | The metallic value |
    | Smoothness | The smoothness value |
    | Specular | Specular workflow only: the specular colour |

3. Connect its **Emission** output to the Master Stack's **Emission**. If the graph already has emission, add the two together.
4. Set the graph's **Precision** to **Single** (Graph Inspector > Graph Settings).

![SubGraph_DistantShadows connected in a Shader Graph](images/shadergraph-node.webp)

`Shaders/Shader_DistantShadows_Example` is a finished graph to copy from.

> [!warning] The inputs must match the Master Stack
> The node works out how much sunlight the surface would get and takes it away inside the shadow. If an input differs from what the Master Stack gets, shadowed areas come out too bright or too dark.

The node also has a **Shadow_Mask** output for your own effects: 1 = lit, 0 = in distant shadow.
This only really exists for advanced shader work and more stylized effects.

---

## Hand-written shaders

This also covers shaders saved from a node editor such as Amplify Shader Editor. For Shader Graph, use the [node](#shader-graph-materials) instead.

Only the Forward pass needs changing (usually named `Forward`, `ForwardLit` or tagged `"LightMode"="UniversalForward"`).

**Step 1.** Find this line in the pass:

```hlsl
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
```

and add this line straight after it. Change the path if you moved the folder.

```hlsl
#include "Assets/EtherionDesigns/DistantShadowsURP/Shaders/DistantShadows.hlsl"
```

**Step 2.** Find where the shader reads the sun.

If it calls `GetMainLight(`, add three lines straight after that line:

```hlsl
Light mainLight = GetMainLight(shadowCoord);
float distantShadow;
DistantShadow_float(positionWS, normalWS, distantShadow);
mainLight.shadowAttenuation = min(mainLight.shadowAttenuation, saturate(distantShadow));
```

If it calls `UniversalFragmentPBR(`, also include `Shaders/URP Lit Shaders/DistantShadowsLitLighting.hlsl` and replace the call:

```hlsl
float distantShadow;
DistantShadow_float(inputData.positionWS, inputData.normalWS, distantShadow);
half4 color = DS_UniversalFragmentPBR(inputData, surfaceData, distantShadow);
```

If it works out the sun's light itself, multiply the sun's light (not the ambient light) by `saturate(distantShadow)`.

`distantShadow` is 1 when lit and 0 in distant shadow. The world position must be a `float`, not a `half`.

---

## Check that it works

Look past URP's Shadow Distance. Hills, buildings and trees now cast shadows. Untick **Show Distant Shadows** on the manager to compare.

Distant shadows also show in the Scene view while editing.

[Next: What Casts Shadows →](<3 What Casts Shadows.md>){ .md-button .md-button--primary }
