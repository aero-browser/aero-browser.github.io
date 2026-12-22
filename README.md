# aero.

Single-screen OLED landing page for Aero. The page uses the existing Next.js 15, React 19, and TypeScript project.

## Run locally

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm run build` for a production build. The landing view is one viewport tall and does not scroll. On initial load, the centered Aero mark pulses through a few size bounces, then expands and blurs into a color wash to reveal the page; this intro is skipped for reduced-motion preferences.

Append `?assets=1` to show the hero media ID, capture description, and recommended dimensions.

## Brand assets

- The supplied Aero globe artwork is copied to `public/aero/media/images/aero-globe.png` and referenced from the central manifest.
- The real Aero font file was not included in the available assets. The stylesheet asks for the `Aero` family first and falls back to the system display face. When the licensed Aero font file is available, place it in `public/aero/fonts/` and add a local `@font-face` declaration in `app/globals.css`.
- The hero wordmark and icon use a shared fixed grid and line box, with an em-scaled optical adjustment for consistent alignment across responsive sizes and font fallbacks.
- `public/aero/media/images/hero-browser-before.png` and `hero-browser-after.png` are the supplied comparison screenshots. They are shown at the same size without a surrounding frame or cropping, with a draggable divider. Replace either file and update the `hero-browser-media` manifest entry as needed.

## Hero media

`lib/media.ts` is the media manifest. `hero-browser-media` supports:

- Before/after comparison: place `hero-browser-before.png` and `hero-browser-after.png` in `public/aero/media/images/`, set their `comparison.before.src` and `comparison.after.src` manifest entries, and set `type` to `"comparison"`. The divider supports mouse, touch, and keyboard input.
- Single screenshot: place `hero-browser-screenshot.png` in `public/aero/media/images/`, then set the manifest `type` to `"image"`, `src` to `"/aero/media/images/hero-browser-screenshot.png"`, and `status` to `"ready"`.
- Video: place `hero-browser-video.mp4` in `public/aero/media/videos/` and `hero-browser-poster.jpg` in `public/aero/media/posters/`, then set `type` to `"video"`, the matching `src` and `poster` paths, and `status` to `"ready"`.

The UI consumes the manifest, not hardcoded media paths. Video is muted, inline, looping, and uses a poster. Reduced-motion users see a still frame.
The hero image tilts and shifts slightly with mouse movement anywhere in the viewport. Touch and reduced-motion users see it in a static state.

## Interactive dot grid

`components/InteractiveGrid.tsx` draws the OLED-black dot grid at device pixel ratio, with an area cap for large displays. Every dot uses the same gray color and size. Pointer movement briefly translates the grid as one field and separates nearby dots without changing their color; no laser tail is drawn. The animation stops after the interaction fades; it does not run continuously. Touch and reduced-motion modes keep the static grid and disable the pointer effect.

`lib/features.ts` contains the complete shuffled, uppercase feature list. `components/FeatureCredits.tsx` shows the same dot-separated list in full-height rails on both sides on desktop: the left scrolls up and the mirrored right scrolls down. On mobile, those rails become horizontal crawls above and below the browser image, moving in opposite directions. Reduced-motion mode provides static, manually scrollable mobile crawls and a keyboard-scrollable desktop list; screen readers get one accessible list.

## Waitlist storage

The website is exported as a static GitHub Pages site, so the form sends its insert directly to Supabase PostgREST with the public anon key. Only the anon key is included in the browser bundle; never use a service-role key here.

1. Apply both migrations in `supabase/migrations/` to the existing Supabase project using the SQL editor or your normal migration workflow. The second migration adds the optional message, all six supported operating systems, normalized duplicate protection, and insert-only permissions; it does not create another table.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for local development.
3. Configure GitHub Actions repository variables with those same names for the Pages build. The anon key is designed to be public; RLS and table grants prevent public reads, updates, or deletes.
4. Restart the Next.js development server after editing `.env.local`.

The existing table stores email, operating system, consent, source, and a database-generated timestamp; it now also stores an optional message. The form validates email and consent, requires a supported OS, prevents repeat clicks during submission, reports duplicates distinctly, and only shows the success state after Supabase confirms an insert. Public roles have insert permission only; no public read policy or select grant exists. Verify the applied policies in the target Supabase project before launch.

## Browser and release QA

- [ ] Safari: one-viewport layout, form/dialog, grid, reduced motion
- [ ] Chrome: one-viewport layout, form/dialog, grid, reduced motion
- [ ] Firefox: one-viewport layout, form/dialog, grid, reduced motion
- [ ] Desktop at small laptop height and large OLED resolution
- [ ] Mobile portrait: same hierarchy, no unnecessary vertical scroll
- [ ] OLED black background and crisp dense grid
- [ ] Pointer speed shift, local dot separation/brightness, and no cursor tail
- [ ] Touch/reduced motion: static grid and no pointer parallax
- [ ] Keyboard and screen reader access to waitlist fields, validation, and confirmation
- [ ] `?assets=1` shows the hero asset details; default mode hides inspection labels
- [ ] Before/after comparison works with mouse, touch, and keyboard; image replacement is configured in the manifest
- [ ] Single screenshot and muted video/poster replacement via the manifest
- [ ] Supabase migration/RLS: anon insert succeeds; anon select is denied
