import { browserFeatures } from "../lib/features";

const featureLine = `${browserFeatures.join(" · ")} ·`;

function FeatureRail({ side }: { side: "left" | "right" | "mobile-top" | "mobile-bottom" }) {
  const mobile = side.startsWith("mobile-");

  return (
    <div
      className={
        mobile
          ? `feature-credits-mobile feature-credits-mobile--${side.slice("mobile-".length)}`
          : `feature-credits-window feature-credits-window--${side}`
      }
      aria-hidden="true"
    >
      <div className="feature-credits-track">
        {[0, 1].map((copy) => (
          <span className="feature-credits-copy" key={copy}>
            {featureLine}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function FeatureCredits() {
  return (
    <>
      <aside className="feature-credits" aria-label="Aero browser features">
        <FeatureRail side="left" />
        <FeatureRail side="right" />
        <ul
          className="feature-credits-static"
          aria-label="Aero browser features"
          tabIndex={0}
        >
          {browserFeatures.map((feature, index) => (
            <li key={`${index}-${feature}`}>{feature}</li>
          ))}
        </ul>
      </aside>
      <FeatureRail side="mobile-top" />
      <FeatureRail side="mobile-bottom" />
      <ul className="feature-credits-accessible" aria-label="Aero browser features">
        {browserFeatures.map((feature, index) => (
          <li key={`${index}-${feature}`}>{feature}</li>
        ))}
      </ul>
    </>
  );
}
