export type HeroMediaType = "image" | "video";

export type MediaAsset = {
  id: string;
  section: string;
  capture: string;
  dimensions: string;
  aspectRatio: string;
  imageFileName: string;
  videoFileName: string;
  posterFileName: string;
  type: HeroMediaType;
  status: "needs-capture" | "ready";
  src: string | null;
  poster: string | null;
};

export const aeroMedia: Record<string, MediaAsset> = {
  "hero-browser-media": {
    id: "hero-browser-media",
    section: "Landing page hero",
    capture: "Aero Today followed by split-view browsing with a PDF and Intelligence pane, then additional browser windows.",
    dimensions: "2856 x 2166 (native video resolution)",
    aspectRatio: "2856 / 2166",
    imageFileName: "hero-browser-screenshot.png",
    videoFileName: "hero-browser-video.mp4",
    posterFileName: "hero-browser-poster.jpg",
    type: "video",
    status: "ready",
    src: "/aero/media/videos/hero-browser-video.mp4",
    poster: "/aero/media/posters/hero-browser-poster.jpg",
  },
};

export const aeroBrand = {
  logo: {
    src: "/aero/media/images/aero-globe.png",
    alt: "Aero browser icon",
  },
};

export const heroBrowserMedia = aeroMedia["hero-browser-media"];
