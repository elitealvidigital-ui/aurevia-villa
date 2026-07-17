import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "../lib/gsap.js";

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const update = () => setMatches(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, [query]);

  return matches;
}

export default function CinematicScene({
  id,
  chapter,
  video,
  poster,
  cues,
  features = [],
  scrollScreens = 1.8,
  priority = false,
  hero = false,
  tone = "center",
  onReady,
  onActive,
}) {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const videoRef = useRef(null);
  const [nearViewport, setNearViewport] = useState(priority);
  const [duration, setDuration] = useState(0);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (nearViewport || !rootRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNearViewport(true);
        observer.disconnect();
      },
      { rootMargin: "130% 0px" },
    );

    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, [nearViewport]);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement || !nearViewport || !isMobile || reduceMotion) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoElement.play().catch(() => undefined);
        } else {
          videoElement.pause();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(videoElement);
    return () => observer.disconnect();
  }, [isMobile, nearViewport, reduceMotion]);

  useGSAP(
    () => {
      const root = rootRef.current;
      const stage = stageRef.current;
      const videoElement = videoRef.current;
      if (!root || !stage) return;

      const cueElements = gsap.utils.toArray(".scene-cue");
      const featureElements = gsap.utils.toArray(".scene-feature");
      const media = gsap.matchMedia();

      if (cueElements.length === 0) return;

      media.add(
        {
          desktop: "(min-width: 768px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { desktop, reduce } = context.conditions;

          if (reduce) {
            gsap.set([...cueElements, ...featureElements], { clearProps: "all" });
            ScrollTrigger.create({
              trigger: root,
              start: "top 55%",
              end: "bottom 45%",
              onEnter: () => onActive(id),
              onEnterBack: () => onActive(id),
            });
            return;
          }

          if (!desktop) {
            ScrollTrigger.create({
              trigger: root,
              start: "top 55%",
              end: "bottom 45%",
              onEnter: () => onActive(id),
              onEnterBack: () => onActive(id),
            });

            gsap.fromTo(
              cueElements[0],
              { autoAlpha: 0, y: 24 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.7,
                ease: "power3.out",
                scrollTrigger: { trigger: root, start: "top 72%", once: true },
              },
            );
            return;
          }

          if (!duration || !videoElement) return;

          const playhead = { time: 0 };
          gsap.set(cueElements, { autoAlpha: 0, y: 32 });
          gsap.set(cueElements[0], { autoAlpha: 1, y: 0 });
          if (featureElements.length > 0) {
            gsap.set(featureElements, { autoAlpha: 0, y: 18 });
          }

          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: () => `+=${Math.round(window.innerHeight * scrollScreens)}`,
              scrub: 1.15,
              pin: stage,
              pinSpacing: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onEnter: () => onActive(id),
              onEnterBack: () => onActive(id),
              onUpdate: (self) => {
                root.style.setProperty("--scene-progress", self.progress.toFixed(4));
              },
            },
          });

          timeline
            .to(
              playhead,
              {
                time: Math.max(duration - 0.08, 0),
                duration: 1,
                onUpdate: () => {
                  if (
                    videoElement.readyState >= 2 &&
                    Math.abs(videoElement.currentTime - playhead.time) > 0.025
                  ) {
                    videoElement.currentTime = playhead.time;
                  }
                },
              },
              0,
            )
            .fromTo(
              videoElement,
              { scale: 1.015 },
              { scale: 1.065, duration: 1 },
              0,
            );

          cueElements.forEach((element, index) => {
            const at = Number(element.dataset.at || 0);
            const until = Number(element.dataset.until || 1.05);

            if (index === 0) {
              if (until <= 1) {
                timeline.to(
                  element,
                  { autoAlpha: 0, y: -24, duration: 0.08, ease: "power2.in" },
                  until,
                );
              }
              return;
            }

            timeline.fromTo(
              element,
              { autoAlpha: 0, y: 32 },
              { autoAlpha: 1, y: 0, duration: 0.09, ease: "power3.out" },
              at,
            );

            if (until <= 1) {
              timeline.to(
                element,
                { autoAlpha: 0, y: -24, duration: 0.07, ease: "power2.in" },
                until,
              );
            }
          });

          featureElements.forEach((element) => {
            timeline.fromTo(
              element,
              { autoAlpha: 0, y: 18 },
              { autoAlpha: 1, y: 0, duration: 0.08, ease: "power3.out" },
              Number(element.dataset.at || 0.2),
            );
          });
        },
      );

      return () => media.revert();
    },
    {
      scope: rootRef,
      dependencies: [duration, nearViewport, scrollScreens],
      revertOnUpdate: true,
    },
  );

  const handleLoadedMetadata = () => {
    const videoElement = videoRef.current;
    if (!videoElement) return;
    setDuration(videoElement.duration || 10);
    videoElement.currentTime = 0.001;
    if (priority) onReady?.();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  return (
    <section
      className={`cinematic-scene cinematic-scene--${tone} ${hero ? "is-hero" : ""}`}
      id={id}
      ref={rootRef}
      aria-labelledby={`${id}-title`}
    >
      <div className="scene-stage" ref={stageRef}>
        <video
          className="scene-video"
          ref={videoRef}
          src={nearViewport ? video : undefined}
          poster={poster}
          preload={priority ? "auto" : "metadata"}
          muted
          playsInline
          loop={isMobile}
          aria-hidden="true"
          tabIndex="-1"
          onLoadedMetadata={handleLoadedMetadata}
        />
        <div className="scene-scrim" aria-hidden="true" />
        <div className="scene-grain" aria-hidden="true" />

        <div className="scene-copy-wrap">
          {cues.map((cue, index) => {
            const Heading = hero && index === 0 ? "h1" : "h2";
            return (
              <article
                className="scene-cue"
                data-at={cue.at}
                data-until={cue.until}
                key={`${cue.title}-${index}`}
              >
                <p className="eyebrow">{cue.eyebrow}</p>
                <Heading id={index === 0 ? `${id}-title` : undefined}>{cue.title}</Heading>
                {cue.body && <p className="scene-cue__body">{cue.body}</p>}
                {cue.actions && (
                  <div className="scene-actions">
                    {cue.actions.map((action) => (
                      <a
                        className={action.primary ? "button button--primary" : "button button--quiet"}
                        href={action.href}
                        key={action.label}
                      >
                        {action.label}
                        {action.direction === "down" ? (
                          <ArrowDown size={17} aria-hidden="true" />
                        ) : (
                          <ArrowRight size={17} aria-hidden="true" />
                        )}
                      </a>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {features.length > 0 && (
          <ul className="scene-features" aria-label="Residence features">
            {features.map(({ label, at, icon: Icon }) => (
              <li className="scene-feature" data-at={at} key={label}>
                <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="scene-chapter" aria-hidden="true">
          <span>{chapter.number}</span>
          <p>{chapter.label}</p>
          <div className="scene-chapter__track">
            <i />
          </div>
        </div>

        {hero && (
          <a className="scroll-cue" href="#residence" aria-label="Continue to the residence story">
            <span>Scroll to enter</span>
            <ArrowDown size={18} aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}
