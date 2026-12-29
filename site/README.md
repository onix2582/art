# Warrior · Awakening

Open index.html in a WebGL 2 browser to explore the animated warrior. Drag to orbit, scroll or pinch to zoom, and use the timeline to inspect a pose. The standalone viewer contains the model and Three.js. It works offline and can also be hosted as a single file.

To embed the viewer on an existing site, place index.html in a folder named warrior and use this example.

```html
<iframe title="Animated mechanical warrior" src="warrior/index.html"
  loading="lazy" style="border:0;width:100%;height:80vh"></iframe>
```

Warrior.glb is the separate glTF 2.0 asset for a 3D engine or web viewer. It uses meters, Y up, and a 20-second clip named Awakening. Play it on repeat. Articulated parts use node transforms. Use environment lighting for the metallic surfaces. The stage, particles, camera movement, and glow effects belong to the presentation.

Warrior-web.mp4 is the smaller 720 × 1080 silent H.264 version. For a video embed, place it and poster.jpg in the warrior folder.

```html
<video src="warrior/Warrior-web.mp4" poster="warrior/poster.jpg"
  controls playsinline muted loop preload="metadata"
  style="width:100%;max-width:720px;height:auto"></video>
```
