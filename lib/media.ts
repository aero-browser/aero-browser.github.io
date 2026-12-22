export type HeroMediaType = "image" | "video" | "comparison";

export type MediaComparison = {
  before: {
    src: string;
    alt: string;
  };
  after: {
    src: string;
    alt: string;
  };
};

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
  comparison: MediaComparison | null;
};

export const aeroMedia: Record<string, MediaAsset> = {
  "hero-browser-media": {
    id: "hero-browser-media",
    section: "Landing page hero",
    capture: "Before-and-after Aero browser views: a single page with the sidebar media widget, then a PDF and AI assistant in split view.",
    dimensions: "1180 x 768 per screenshot",
    aspectRatio: "1180 / 768",
    imageFileName: "hero-browser-before.png",
    videoFileName: "hero-browser-video.mp4",
    posterFileName: "hero-browser-poster.jpg",
    type: "comparison",
    status: "ready",
    src: null,
    poster: null,
    comparison: {
      before: {
        src: "/aero/media/images/hero-browser-before.png",
        alt: "Aero browser showing a webpage with its vertical sidebar and media player.",
      },
      after: {
        src: "/aero/media/images/hero-browser-after.png",
        alt: "Aero browser showing a PDF beside an AI assistant in split view.",
      },
    },
  },
};

export const aeroBrand = {
  logo: {
    src: "/aero/media/images/aero-globe.png",
    alt: "Aero browser icon",
  },
};

export const heroBrowserMedia = aeroMedia["hero-browser-media"];
