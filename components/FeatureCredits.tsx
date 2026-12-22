import { browserFeatures } from "../lib/features";

const featureLine = `${browserFeatures.join(" · ")} ·`;

function FeatureRail({ side }: { side: "left" | "right" }) {
  return (
    <div
      className={`feature-credits-window feature-credits-window--${side}`}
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
    <aside className="feature-credits" aria-label="Aero browser features">
      <FeatureRail side="left" />
      <FeatureRail side="right" />
      <ul className="feature-credits-accessible">
        {browserFeatures.map((feature, index) => (
          <li key={`${index}-${feature}`}>{feature}</li>
        ))}
      </ul>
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
  );
}
