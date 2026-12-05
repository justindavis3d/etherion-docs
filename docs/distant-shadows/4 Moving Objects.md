# Moving Objects

This page shows you how to give distant shadows to objects that change while the game is playing, using the Distant Shadows Dynamic Shadow component. It covers three cases:

- Objects that spawn or change in one step, such as a placed building or a plant's growth stages.
- Objects with real-time movement, such as vehicles.
- Objects with infrequent movement, such as gates or giant destructible pillars.

---

## The Dynamic Shadow component

Add the **Distant Shadows Dynamic Shadow** component to every GameObject that moves, spawns or changes while the game is playing. All three cases on this page use this one component.

Where it goes:

- Put it on the GameObject that moves, such as the vehicle, the gate or the plant. Do not put it on the manager.
- Put it on the top object of the thing that moves. One component covers every Mesh Renderer on that object and on its children, so a vehicle with 20 parts needs 1 component, on its root.
- For objects that are spawned from a prefab, add it to the root of the prefab. Every spawned copy then has it.
- Objects that are in the scene from the start and never move or change do not need it. The manager finds those by itself.

It's needed because the manager only searches the scene for shadow casters when it is enabled. It does not notice an object that spawns, changes shape or moves after that. An object with this component always casts a distant shadow, even if the manager's **What Casts Shadows** settings would leave it out.

To add it:

1. Select the GameObject that moves, or open its prefab and select the root.
2. In the Inspector, click **Add Component** and pick **Distant Shadows Dynamic Shadow**.

    ![Picking Distant Shadows Dynamic Shadow in the Add Component list](images/add-dynamic-shadow-component.webp)

The component then shows in the Inspector:

![The Distant Shadows Dynamic Shadow component](images/dynamic-shadow-component.webp)

Then set **Shadow Updates**. It decides how the object's shadow is kept up to date:

![The Shadow Updates dropdown with When It Changes and Every Frame](images/dynamic-shadow-updates.webp)

| Movement Type                                                                                    | Shadow Updates                         | Section                                                               |
| ------------------------------------------------------------------------------------------------ | -------------------------------------- | --------------------------------------------------------------------- |
| Spawns, is removed, or changes in steps *(such as a placed building or a plant's growth stages)* | When It Changes (default)              | [Objects that spawn or change](#objects-that-spawn-or-change)         |
| Moves all the time *(such as a vehicle)*                                                         | Every Frame                            | [Objects with real-time movement](#objects-with-real-time-movement)   |
| Stands still most of the time and moves now and then *(such as a gate)*                          | When It Changes, plus two script calls | [Objects with infrequent movement](#objects-with-infrequent-movement) |

When you add the component in the Editor to an object that has a Rigidbody or an Animator, on itself or on a parent, it picks Every Frame for you.

In the code examples on this page, `dynamicShadow` is the component on your object:

```csharp
using Etherion.DistantShadows;

var dynamicShadow = GetComponent<DistantShadowsDynamicShadow>();
```

---

## Objects that spawn or change

A spawned tree, a building the player places, a plant that grows: leave **Shadow Updates** on **When It Changes**. The object's shadow then appears, changes and disappears with it.

These settings on the component control when the shadow is redrawn:

| Setting | What it does | Default |
|---|---|---|
| Redraw On Change | Redraw straight away when the object is enabled or disabled | On |
| Track Changes | Check the object regularly and redraw if it has grown, shrunk or moved. Turn off for objects that never change after they appear | On |
| Check Interval | Seconds between those checks | 1 |
| Change Threshold | How far the outline must change before a redraw, in meters | 0.25 |

Only the levels the object can cast into are redrawn, and the new shadow fades in over **Fade In Time** (0.15 seconds). Copies that share a mesh and material are drawn together, so 1,000 copies of one plant cost 1 draw call per redraw.

If you already know when the object changes, turn **Track Changes** off and tell it yourself:

```csharp
dynamicShadow.NotifyChanged();   // redraw now, for example at each growth stage of a plant
dynamicShadow.MeshesChanged();   // call after adding or removing meshes under the object
```

---

## Objects with real-time movement

Vehicles, airships, trains, a rolling boulder, etc.., set **Shadow Updates** to **Every Frame**.

![Shadow Updates set to Every Frame](images/dynamic-shadow-every-frame.webp)

The shadow is drawn again on every frame, exactly where the object is, so it never lags behind. The rest of the scene's shadows are not redrawn because of it.

What to expect:

- Each moving object gets its own shadow picture, up to 1024 x 1024, sized for how big the object looks on screen. It's never softer than the static distant shadows around it.
- Up to 32 moving objects get a picture of their own: the ones that look largest on screen. Any others share the coarser shadow of the scene.
- An object smaller than about 4 screen pixels gets no moving shadow. For a car on a 1440-pixel-high screen that's beyond about 1.6 km.
- An object whose shadow is outside the view of every camera is skipped, so it costs almost nothing.

**Moving Shadow Resolution** makes those pictures coarser: Half, Quarter or Eighth of the texels along each side. Set the default on the manager (Quality section, default Full). If one object needs something else, change **Moving Shadow Resolution** on that object's Dynamic Shadow component (default Manager Default).

While the game runs, the manager's **Status** section shows the number of moving objects, how many have their own picture, the draw calls, the video memory and the CPU time.

![The Status line for moving objects while playing](images/moving-status.webp)

---

## Objects with infrequent movement

A gate that opens, a drawbridge, a lift: objects that stand still most of the time. They only need a moving shadow while they move, so you switch it on and off yourself.

1. Leave **Shadow Updates** on **When It Changes**.

    ![Shadow Updates left on When It Changes](images/dynamic-shadow-when-it-changes.webp)

2. Call **StartMoving** on the Dynamic Shadow component when the movement begins, and **StopMoving** when it ends. From StartMoving on, the shadow is drawn every frame and follows the object with no delay. After StopMoving it goes back into the stored shadow pictures and costs nothing per frame.

You can make these two calls in any of three ways. Pick the one that matches how your object is moved.

**From your own script.** Call them on each side of the code that moves the object. This example opens a gate over 2 seconds:

```csharp hl_lines="11 12 23 24"
using System.Collections;
using UnityEngine;
using Etherion.DistantShadows;

public class OpenGate : MonoBehaviour
{
    public IEnumerator Open()
    {
        var dynamicShadow = GetComponent<DistantShadowsDynamicShadow>();

        // ===== START MOVING: call this BEFORE the object starts to move =====
        dynamicShadow.StartMoving();

        Quaternion closed = transform.localRotation;
        Quaternion open = closed * Quaternion.Euler(0f, 90f, 0f);
        for (float t = 0f; t < 1f; t += Time.deltaTime / 2f)
        {
            transform.localRotation = Quaternion.Slerp(closed, open, t);
            yield return null;
        }
        transform.localRotation = open;

        // ===== STOP MOVING: call this AFTER the object has stopped =====
        dynamicShadow.StopMoving();
    }
}
```

**From a UnityEvent in the Inspector**, such as a button's **On Click** or a trigger event:

1. Click **+** on the event to add a new entry.
2. Drag the GameObject that has the Dynamic Shadow component into the object box.
3. In the function dropdown, pick **DistantShadowsDynamicShadow > StartMoving()**.
4. Add a second event, at the point where the movement ends, and pick **StopMoving()** the same way.

![Picking StartMoving in a UnityEvent](images/unityevent-startmoving.webp)

**From an Animation Event**, when the movement is an animation clip:

1. Make sure the Dynamic Shadow component is on the same GameObject as the Animator. Animation Events can only call components on that object.
2. Open the clip in the **Animation** window.
3. Move to the first frame, click **Add Event**, and pick **StartMoving** in the Inspector.
4. Move to the last frame, click **Add Event**, and pick **StopMoving**.

After StopMoving the object keeps its moving shadow for about a third of a second, until the stored pictures have been redrawn with it, so the shadow never blinks off. `Demo/Prefabs/Prefab_Gate` with `GateDemo.cs` is a working example.

[Next: Advanced →](<5 Advanced.md>){ .md-button .md-button--primary }
