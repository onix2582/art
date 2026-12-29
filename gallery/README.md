# Kinetic Studies

Open index.html in Chrome, Edge, or another WebGL 2 browser. The room, artwork, and all five moving sculptures are embedded in that file. No server is required for local viewing. To share it online, host index.html as a static page.

Choose Gallery or a sculpture from the menu. Drag to orbit and scroll or pinch to zoom. Start tour plays from the selected chapter. Drag to take control of the camera again. Pause stops the animation, and the slider jumps to any point in the tour.

## Tour

| Time | Exhibit |
| --- | --- |
| 00:00–00:10 | Gallery |
| 00:10–00:20 | Antidote |
| 00:20–00:30 | Face |
| 00:30–00:40 | Warrior |
| 00:40–00:50 | Life |
| 00:50–01:00 | Ufo |

Gallery-web.mp4 is a silent H.264 movie at 1280 × 720, 30 fps. Use poster.jpg for the video preview.

## 3D assets

Gallery.glb includes the entire room, framed artwork, and five sculptures. Use Gallery_Camera to look into the room from the entrance. Play the Gallery animation on repeat. All five pieces move simultaneously in a 10-second cycle. The guided camera moves, dynamic lighting, and mirror floor are implemented in the HTML viewer.

Each separate GLB contains one sculpture. The four new pieces are sculptural interpretations of the drawings. Antidote, Face, Life, and Ufo have 10-second loops. The separate Warrior.glb retains the original 20-second animation, which runs at double speed in the room. Use environment lighting for the metallic surfaces.

## Website example

If you upload the files into a folder called gallery, you can embed the interactive room with this markup.

```html
<iframe src="gallery/index.html" title="Kinetic Studies" loading="lazy"
        style="border:0;width:100%;aspect-ratio:16/9;min-height:360px"></iframe>
```

For the smaller movie, use this player.

```html
<video src="gallery/Gallery-web.mp4" poster="gallery/poster.jpg"
       controls playsinline muted preload="metadata" style="width:100%"></video>
```
