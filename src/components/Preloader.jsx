import { useState } from "react";
import { gsap, useGSAP } from "../lib/gsap.js";

export default function Preloader({ ready }) {
  const [visible, setVisible] = useState(true);

  useGSAP(
    () => {
      if (!ready || !visible) return;

      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => setVisible(false),
      });

      timeline
        .to(".preloader__line span", { scaleX: 1, duration: 0.55 })
        .to(".preloader__mark", { y: -18, autoAlpha: 0, duration: 0.45 }, "-=0.1")
        .to(".preloader", { yPercent: -100, duration: 0.8 }, "-=0.28");
    },
    { dependencies: [ready, visible], revertOnUpdate: true },
  );

  if (!visible) return null;

  return (
    <div className="preloader" aria-hidden="true">
      <div className="preloader__mark">
        <span>A</span>
        <p>Aurevia Private Residence</p>
      </div>
      <div className="preloader__line">
        <span />
      </div>
    </div>
  );
}
