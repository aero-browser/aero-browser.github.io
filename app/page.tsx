import Image from "next/image";
import type { CSSProperties } from "react";
import InteractiveGrid from "../components/InteractiveGrid";
import FeatureCredits from "../components/FeatureCredits";
import MediaSlot from "../components/MediaSlot";
import WaitlistForm from "../components/WaitlistForm";
import { aeroBrand, heroBrowserMedia } from "../lib/media";

export default function Page() {
  const [aspectWidth, aspectHeight] = heroBrowserMedia.aspectRatio.split("/").map(Number);
  const mediaStyle: CSSProperties & {
    "--media-aspect-ratio": string;
    "--media-ratio": string;
  } = {
    "--media-aspect-ratio": heroBrowserMedia.aspectRatio,
    "--media-ratio": String(aspectWidth / aspectHeight),
  };

  return (
    <main className="landing" aria-labelledby="product-name">
      <InteractiveGrid />
      <div className="intro-reveal" aria-hidden="true">
        <Image
          className="intro-reveal-mark"
          src={aeroBrand.logo.src}
          alt=""
          width={42}
          height={42}
          priority
        />
      </div>
      <section className="hero">
        <div className="hero-heading">
          <p className="hero-eyebrow">INTRODUCING</p>
          <div className="hero-brand-lockup">
            <Image
              className="hero-brand-logo"
              src={aeroBrand.logo.src}
              alt=""
              width={96}
              height={96}
            />
            <h1 id="product-name" className="hero-wordmark">aero.</h1>
          </div>
        </div>
        <FeatureCredits />
        <div className="hero-media-region" style={mediaStyle}>
          <MediaSlot />
        </div>
        <div className="hero-action-group">
          <p className="hero-tagline">the internet is finally yours</p>
          <WaitlistForm />
        </div>
      </section>
    </main>
  );
}
