"use client";

import React, { useEffect, useRef, useState } from "react";

const stats = [
  {
    num: 1.5,
    suffix: "Y",
    desc: "Years Experience",
    decimals: 1,
  },
  {
    num: 100,
    suffix: "+",
    desc: "Edits Delivered",
    decimals: 0,
  },
  {
    num: 50,
    suffix: "+",
    desc: "Thumbnails Made",
    decimals: 0,
  },
  {
    num: 24,
    suffix: "H",
    desc: "Fast Delivery",
    decimals: 0,
  },
  {
    num: null,
    suffix: "",
    desc: "Creative Style",
    decimals: 0,
  },
];

const Stats = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const animationStarted = useRef(false);

  const [counts, setCounts] = useState<number[]>(stats.map(() => 0));

  useEffect(() => {
    const section = sectionRef.current;

    if (!section || animationStarted.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const startAnimation = () => {
      if (animationStarted.current) return;

      animationStarted.current = true;

      if (prefersReducedMotion) {
        setCounts(stats.map((stat) => stat.num ?? 0));
        return;
      }

      const duration = 1800;
      const startTime = performance.now();

      let animationFrame = 0;

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Smooth ease-out animation
        const easedProgress = 1 - Math.pow(1 - progress, 4);

        setCounts(
          stats.map((stat) => {
            if (stat.num === null) return 0;

            const value = stat.num * easedProgress;

            const multiplier = Math.pow(10, stat.decimals);

            return Math.round(value * multiplier) / multiplier;
          }),
        );

        if (progress < 1) {
          animationFrame = requestAnimationFrame(animate);
        } else {
          setCounts(stats.map((stat) => stat.num ?? 0));
        }
      };

      animationFrame = requestAnimationFrame(animate);

      return () => cancelAnimationFrame(animationFrame);
    };

    let cancelAnimation: (() => void) | undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          cancelAnimation = startAnimation();
        }
      },
      {
        threshold: 0.25,
      },
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      cancelAnimation?.();
    };
  }, []);

  return (
    <section id="stats" ref={sectionRef}>
      <div className="section-inner">
        <div className="section-label reveal" style={{ color: "var(--red)" }}>
          By The Numbers
        </div>

        <h2
          className="section-heading reveal"
          style={{ color: "var(--white)" }}
        >
          THE
          <br />
          <span style={{ color: "var(--red)" }}>NUMBERS</span>
        </h2>

        <div className="stats-grid">
          {stats.map((s, i) => (
            <div
              className="stat-cell reveal"
              key={s.desc}
              style={{
                transitionDelay: `${i * 0.1}s`,
              }}
            >
              <div className="stat-num">
                {s.num === null ? "∞" : counts[i].toFixed(s.decimals)}

                <span>{s.suffix}</span>
              </div>

              <div className="stat-desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
