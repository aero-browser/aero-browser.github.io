# Hero media capture checklist

| Asset ID | Section | Capture description | Recommended dimensions | Aspect ratio | Formats supported | Status |
|---|---|---|---|---|---|---|
| `hero-browser-media` | Landing page hero | Before: Aero with a webpage and sidebar media player. After: Aero with a PDF and AI assistant in split view. Both captures should show the same browser dimensions and alignment. | 1180 x 768 each | 1.54:1 | Comparison screenshots `hero-browser-before.png` and `hero-browser-after.png`; or muted video `hero-browser-video.mp4` with poster `hero-browser-poster.jpg` | Supplied comparison screenshots in use |

The comparison is shown directly on the page without a surrounding frame, and its layout ratio comes from the manifest. Drag or focus the divider and use the arrow keys to compare the two states. Pointer movement gives the hero a restrained tilt and depth response. For future captures, keep the browser viewport and alignment identical, show real Aero UI, remove debug overlays and the cursor, and avoid unrelated imagery. Video is muted and loops; its poster is required. Replace the files and update only the `hero-browser-media` entry in `lib/media.ts`.
