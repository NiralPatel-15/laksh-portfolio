"use client";

import React from "react";

const Hero = () => {
  return (
    <section className="hero" id="home">
      <div className="hero-bg-text">LAKSH</div>

      <div style={{ position: "relative", zIndex: 2 }}>
        <div className="hero-eyebrow">✦ Available for freelance work</div>

        <div className="hero-name">LAKSH</div>

        <div className="hero-title-wrap">
          <span className="hero-title t1">VIDEO EDITOR</span>
        </div>

        <div className="hero-title-wrap">
          <span className="hero-title t2">THUMBNAIL DESIGNER</span>
        </div>

        <div className="hero-title-wrap">
          <span className="hero-title t3">Creative Visual Artist</span>
        </div>

        <div className="hero-divider" />

        <p className="hero-bio">
          Hello Laksh here I am video editor and have good experience with
          editing stuff can work in different different type of video news Doing
          edit for last 1.5y
        </p>

        <div className="hero-cta">
          <button
            className="btn-primary"
            onClick={() =>
              document.getElementById("portfolio")?.scrollIntoView({
                behavior: "smooth",
              })
            }
          >
            View Portfolio
          </button>

          <button
            className="btn-secondary"
            onClick={() =>
              document.getElementById("contact")?.scrollIntoView({
                behavior: "smooth",
              })
            }
          >
            Contact Me
          </button>
        </div>
      </div>

      {/* Rotating badge */}
      <div
        className="hero-badge"
        style={{
          opacity: 0,
          animation:
            "rotateBadge 12s linear infinite, slideUp 1s ease forwards 1.5s",
        }}
      >
        <svg viewBox="0 0 120 120">
          <defs>
            <path
              id="circle"
              d="M 60,60 m -45,0 a 45,45 0 1,1 90,0 a 45,45 0 1,1 -90,0"
            />
          </defs>

          <text
            fill="#282828"
            fontSize="10"
            fontFamily="Barlow Condensed, sans-serif"
            fontWeight="700"
            letterSpacing="3"
          >
            <textPath href="#circle">
              VIDEO EDITOR ✦ THUMBNAIL DESIGNER ✦
            </textPath>
          </text>
        </svg>

        <div className="hero-badge-center">L</div>
      </div>

      <div className="hero-counter">
        <div className="hero-stat">
          <div className="hero-stat-num">
            1.5<span>Y</span>
          </div>

          <div className="hero-stat-label">Experience</div>
        </div>

        <div className="hero-stat">
          <div className="hero-stat-num">
            100<span>+</span>
          </div>

          <div className="hero-stat-label">Edits</div>
        </div>

        <div className="hero-stat">
          <div className="hero-stat-num">
            50<span>+</span>
          </div>

          <div className="hero-stat-label">Thumbnails</div>
        </div>
      </div>

      <div className="hero-scroll-hint">
        <div className="scroll-line" />

        <div className="scroll-text">Scroll to explore</div>
      </div>
    </section>
  );
};

export default Hero;