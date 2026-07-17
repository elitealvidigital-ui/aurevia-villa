import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  ChefHat,
  Dumbbell,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trees,
  Waves,
} from "lucide-react";
import CinematicScene from "./components/CinematicScene.jsx";
import Navigation from "./components/Navigation.jsx";
import Preloader from "./components/Preloader.jsx";
import { chapters, gallery, mediaPath, property } from "./data/site.js";
import { gsap, ScrollTrigger, useGSAP } from "./lib/gsap.js";

const sceneById = Object.fromEntries(chapters.map((chapter) => [chapter.id, chapter]));

export default function App() {
  const appRef = useRef(null);
  const [activeId, setActiveId] = useState("home");
  const [heroReady, setHeroReady] = useState(false);

  const handleActive = useCallback((id) => setActiveId(id), []);

  const handleInternalNavigation = useCallback((event) => {
    const anchor = event.target.closest?.('a[href^="#"]');
    if (!anchor || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const href = anchor.getAttribute("href");
    if (!href || href === "#") return;

    const target = document.querySelector(href);
    if (!target) return;

    event.preventDefault();
    window.history.pushState(null, "", href);
    if (sceneById[href.slice(1)]) {
      setActiveId(href.slice(1));
    }
    const scrollToTarget = () => {
      ScrollTrigger.refresh();
      const top = target.getBoundingClientRect().top + window.scrollY;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top,
        behavior: reducedMotion ? "auto" : "smooth",
      });

      if (!reducedMotion) {
        let settleTimer;
        const alignExactly = () => {
          window.clearTimeout(settleTimer);
          window.removeEventListener("scrollend", alignExactly);
          const correction = target.getBoundingClientRect().top;
          if (Math.abs(correction) > 1) {
            const previousBehavior = document.documentElement.style.scrollBehavior;
            document.documentElement.style.scrollBehavior = "auto";
            window.scrollTo(window.scrollX, window.scrollY + correction);
            document.documentElement.style.scrollBehavior = previousBehavior;
            ScrollTrigger.update();
          }
        };

        window.addEventListener("scrollend", alignExactly, { once: true });
        settleTimer = window.setTimeout(alignExactly, 1800);
      }
    };

    if (anchor.closest(".mobile-nav")) {
      window.setTimeout(scrollToTarget, 60);
    } else {
      window.requestAnimationFrame(scrollToTarget);
    }
  }, []);

  useEffect(() => {
    const fallback = window.setTimeout(() => setHeroReady(true), 3500);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => window.clearTimeout(fallback);
  }, []);

  useGSAP(
    () => {
      const app = appRef.current;
      const media = gsap.matchMedia();
      const progressTrigger = ScrollTrigger.create({
        trigger: app,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => app.style.setProperty("--journey-progress", self.progress.toFixed(4)),
      });

      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(".reveal", { autoAlpha: 0, y: 34 });
        const revealTriggers = ScrollTrigger.batch(".reveal", {
          start: "top 82%",
          once: true,
          onEnter: (elements) =>
            gsap.to(elements, {
              autoAlpha: 1,
              y: 0,
              duration: 0.75,
              stagger: 0.05,
              ease: "power3.out",
              overwrite: true,
            }),
        });

        gsap.utils.toArray(".gallery-frame").forEach((frame) => {
          const image = frame.querySelector("img");
          gsap.fromTo(
            image,
            { scale: 1.08, yPercent: -2 },
            {
              scale: 1,
              yPercent: 2,
              ease: "none",
              scrollTrigger: {
                trigger: frame,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            },
          );
        });

        const blueprintTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: ".blueprint",
            start: "top 65%",
            end: "bottom 55%",
            scrub: 1,
          },
        });

        blueprintTimeline
          .fromTo(
            ".blueprint__image",
            { clipPath: "inset(0 100% 0 0)" },
            { clipPath: "inset(0 0% 0 0)", duration: 0.65, ease: "none" },
          )
          .fromTo(
            ".blueprint__trace path",
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 0.75, stagger: 0.08, ease: "none" },
            0.1,
          );

        return () => revealTriggers.forEach((trigger) => trigger.kill());
      });

      return () => {
        progressTrigger.kill();
        media.revert();
      };
    },
    { scope: appRef },
  );

  const emailHref = `mailto:${property.email}?subject=${encodeURIComponent(
    "Aurevia private viewing request",
  )}`;

  return (
    <div className="app" ref={appRef} onClick={handleInternalNavigation}>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Preloader ready={heroReady} />
      <div className="journey-progress" aria-hidden="true">
        <span />
      </div>
      <Navigation activeId={activeId} />

      <main id="main-content">
        <CinematicScene
          id="home"
          chapter={sceneById.home}
          video={mediaPath("video", "01-arrival.mp4")}
          poster={mediaPath("poster", "01-arrival.webp")}
          scrollScreens={2.35}
          priority
          hero
          tone="left"
          onReady={() => setHeroReady(true)}
          onActive={handleActive}
          cues={[
            {
              at: 0,
              until: 0.31,
              eyebrow: property.hero.eyebrow,
              title: property.hero.title,
              body: property.hero.body,
              actions: [
                { label: "Enter the residence", href: "#residence", primary: true, direction: "down" },
                { label: "Private viewing", href: "#contact" },
              ],
            },
            {
              at: 0.64,
              until: 0.92,
              eyebrow: "Chapter 01 / Arrival",
              title: "Follow the light inside.",
              body: "The garden gives way to a calm, double-height threshold.",
            },
          ]}
        />

        <section className="residence-intro" id="residence" aria-labelledby="residence-title">
          <div className="residence-intro__image" aria-hidden="true">
            <img
              src={mediaPath("image", "01-exterior.webp")}
              alt=""
              width="1672"
              height="939"
            />
          </div>
          <div className="residence-intro__content">
            <p className="eyebrow reveal">The residence</p>
            <h2 className="reveal" id="residence-title">
              Drawn in stone.<br />Finished in light.
            </h2>
            <p className="residence-intro__lead reveal">
              Aurevia is imagined as a sequence of quiet reveals: an illuminated approach, a generous
              social core, private rooms at the garden edge, and water always within sight.
            </p>
            <dl className="residence-facts reveal">
              <div>
                <dt>Character</dt>
                <dd>Private tropical residence</dd>
              </div>
              <div>
                <dt>Architecture</dt>
                <dd>Stone, glass and warm timber</dd>
              </div>
              <div>
                <dt>Living</dt>
                <dd>Seamless indoor-outdoor flow</dd>
              </div>
              <div>
                <dt>Viewing</dt>
                <dd>By private appointment</dd>
              </div>
            </dl>
          </div>
        </section>

        <CinematicScene
          id="interiors"
          chapter={sceneById.interiors}
          video={mediaPath("video", "02-grand-foyer.mp4")}
          poster={mediaPath("poster", "02-grand-foyer.webp")}
          scrollScreens={1.85}
          tone="right"
          onActive={handleActive}
          cues={[
            {
              at: 0,
              until: 0.33,
              eyebrow: "Chapter 02 / The threshold",
              title: "Architecture opens in layers.",
              body: "A measured entrance expands into a double-height room shaped by reflection and glow.",
            },
            {
              at: 0.63,
              until: 0.93,
              eyebrow: "Volume & material",
              title: "Grand in scale. Quiet in feeling.",
              body: "Marble, timber and glass hold the room together without asking for attention.",
            },
          ]}
        />

        <CinematicScene
          id="living"
          chapter={sceneById.living}
          video={mediaPath("video", "03-living-kitchen.mp4")}
          poster={mediaPath("poster", "03-living-kitchen.webp")}
          scrollScreens={1.75}
          tone="left"
          onActive={handleActive}
          features={[
            { label: "Garden-facing lounge", at: 0.16, icon: Trees },
            { label: "Sculptural kitchen", at: 0.52, icon: ChefHat },
          ]}
          cues={[
            {
              at: 0,
              until: 0.34,
              eyebrow: "Chapter 03 / The living core",
              title: "Made for evenings that linger.",
              body: "The social spaces share one uninterrupted horizon across lounge, kitchen and garden.",
            },
            {
              at: 0.62,
              until: 0.92,
              eyebrow: "A room without edges",
              title: "The kitchen joins the conversation.",
              body: "A marble island anchors the room while the landscape remains the final wall.",
            },
          ]}
        />

        <section className="gallery" aria-labelledby="gallery-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow reveal">A study in atmosphere</p>
              <h2 className="reveal" id="gallery-title">
                Every room holds<br />the same warm horizon.
              </h2>
            </div>
            <p className="reveal">
              The material language stays consistent while each space finds its own pace.
            </p>
          </div>
          <div className="gallery-grid">
            {gallery.map((item, index) => (
              <figure className={`gallery-item gallery-item--${index + 1}`} key={item.title}>
                <div className="gallery-frame">
                  <img
                    src={item.src}
                    alt={item.alt}
                    width="1672"
                    height="939"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption className="reveal">
                  <span>0{index + 1}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.caption}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <CinematicScene
          id="sanctuary"
          chapter={sceneById.sanctuary}
          video={mediaPath("video", "04-private-suite.mp4")}
          poster={mediaPath("poster", "04-private-suite.webp")}
          scrollScreens={1.85}
          tone="right"
          onActive={handleActive}
          features={[
            { label: "Private suite", at: 0.16, icon: BedDouble },
            { label: "Pool connection", at: 0.63, icon: Waves },
          ]}
          cues={[
            {
              at: 0,
              until: 0.34,
              eyebrow: "Chapter 04 / The private wing",
              title: "Rest, framed by the garden.",
              body: "The suite is composed around soft light, low contrast and a direct view to water.",
            },
            {
              at: 0.64,
              until: 0.94,
              eyebrow: "Inside becomes outside",
              title: "One glide from sanctuary to water.",
              body: "Glass opens the room into a private pool edge and a landscape of palms.",
            },
          ]}
        />

        <CinematicScene
          id="amenities"
          chapter={sceneById.amenities}
          video={mediaPath("video", "05-amenities.mp4")}
          poster={mediaPath("poster", "05-amenities.webp")}
          scrollScreens={1.55}
          tone="left"
          onActive={handleActive}
          features={[
            { label: "Rest", at: 0.08, icon: Sparkles },
            { label: "Train", at: 0.38, icon: Dumbbell },
            { label: "Arrive privately", at: 0.73, icon: ShieldCheck },
          ]}
          cues={[
            {
              at: 0,
              until: 0.31,
              eyebrow: "Chapter 05 / Daily rituals",
              title: "Wellness belongs at home.",
              body: "Private spaces for rest, movement and recovery are woven into the residence.",
            },
            {
              at: 0.69,
              until: 0.94,
              eyebrow: "A discreet arrival",
              title: "Privacy, from room to road.",
              body: "A secure service edge completes the journey without interrupting the calm within.",
            },
          ]}
        />

        <section className="blueprint" id="plan" aria-labelledby="blueprint-title">
          <div className="blueprint__visual" aria-hidden="true">
            <img
              className="blueprint__image"
              src={mediaPath("image", "08-blueprint.webp")}
              alt=""
              width="1672"
              height="939"
              loading="lazy"
            />
            <svg className="blueprint__trace" viewBox="0 0 1000 700" role="presentation">
              <path pathLength="1" d="M145 108H462V302H610V559H145Z" />
              <path pathLength="1" d="M507 90H848V355H672V574H507Z" />
              <path pathLength="1" d="M213 184H376V270H213ZM579 167H774V291H579Z" />
            </svg>
          </div>
          <div className="blueprint__content">
            <p className="eyebrow reveal">The spatial idea</p>
            <h2 className="reveal" id="blueprint-title">
              Designed as a rhythm,<br />not a collection of rooms.
            </h2>
            <p className="blueprint__lead reveal">
              Social, private and wellness spaces follow a clear garden-facing axis, giving every transition
              a sense of direction and every room a relationship with the landscape.
            </p>
            <ul className="blueprint__points">
              <li className="reveal"><Trees aria-hidden="true" /> Garden-facing social core</li>
              <li className="reveal"><BedDouble aria-hidden="true" /> Quiet private wing</li>
              <li className="reveal"><Dumbbell aria-hidden="true" /> Dedicated wellness zone</li>
              <li className="reveal"><ShieldCheck aria-hidden="true" /> Discreet service arrival</li>
            </ul>
            <p className="blueprint__note reveal">
              Concept presentation. Verified dimensions, specifications and availability are supplied in the
              private property dossier.
            </p>
            <a className="text-link reveal" href="#enquire">
              Request the private dossier <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
        </section>

        <CinematicScene
          id="contact"
          chapter={sceneById.contact}
          video={mediaPath("video", "06-finale.mp4")}
          poster={mediaPath("poster", "06-finale.webp")}
          scrollScreens={1.85}
          tone="left"
          onActive={handleActive}
          cues={[
            {
              at: 0,
              until: 0.35,
              eyebrow: "Chapter 06 / The return",
              title: "The day closes around the water.",
              body: "At sunset, the residence becomes quieter, warmer and entirely its own world.",
            },
            {
              at: 0.61,
              until: 1.05,
              eyebrow: "Your private journey",
              title: "Some homes are viewed. This one is experienced.",
              body: "Request the private dossier or arrange a guided viewing of Aurevia.",
              actions: [{ label: "Arrange a private viewing", href: "#enquire", primary: true }],
            },
          ]}
        />

        <section className="enquiry" id="enquire" aria-labelledby="enquiry-title">
          <div className="enquiry__title">
            <p className="eyebrow reveal">Private enquiries</p>
            <h2 className="reveal" id="enquiry-title">
              Continue the journey<br />in person.
            </h2>
          </div>
          <div className="enquiry__details">
            <p className="reveal">
              Receive the verified residence dossier, availability and a personally arranged viewing window.
            </p>
            <div className="enquiry__meta reveal">
              <p><CalendarDays aria-hidden="true" /> {property.availability}</p>
              <p><MapPin aria-hidden="true" /> {property.location}</p>
            </div>
            <a className="button button--primary reveal" href={emailHref}>
              <Mail size={17} aria-hidden="true" />
              Request a private viewing
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wordmark wordmark--footer" aria-label={`${property.name} ${property.descriptor}`}>
          <span className="wordmark__monogram">A</span>
          <span>
            <strong>{property.name}</strong>
            <small>{property.descriptor}</small>
          </span>
        </div>
        <p>Concept residence presentation. Details subject to verification.</p>
        <a href="#home">Return to arrival</a>
      </footer>
    </div>
  );
}
