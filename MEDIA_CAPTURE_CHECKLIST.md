# Hero media capture checklist

| Asset ID | Section | Capture description | Recommended duration | Recommended dimensions | Aspect ratio | Media type | Audio | Loop | Poster required | Current status |
|---|---|---|---|---|---|---|---|---|---|---|
| `hero-browser-media` | Landing page hero | Aero Today transitions into split-view browsing with a PDF and Intelligence pane, followed by additional browser windows. Keep the entire browser frame visible; do not crop or add unrelated content. | 6.28 seconds | 2856 x 2166 | 1.32:1 | H.264 MP4, 25 fps | No | Yes | Yes, 2856 x 2166 | Supplied video in use |

The hero plays directly without a frame, slider, or cropping; its ratio comes from the manifest and matches the video dimensions. Pointer movement tilts the hero more strongly, while touch and reduced-motion users see a static poster. The MP4 retains the supplied video's 2856 x 2166 resolution and uses web-friendly H.264 encoding. Replace the video and poster and update only the `hero-browser-media` entry in `lib/media.ts`.
