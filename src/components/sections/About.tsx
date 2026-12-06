"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ProfileImage from "@/assets/Profile.jpeg";

const tools = [
  { name: "Adobe Premiere Pro", pct: 95 },
  { name: "Adobe After Effects", pct: 85 },
  { name: "Adobe Photoshop", pct: 90 },
  { name: "PicsArt", pct: 80 },
];

const traits = [
  "Creative Storytelling",
  "Cinematic Editing",
  "Efficient Workflow",
  "Social Media Content",
  "Professional Thumbnails",
];

export default function About() {
  const toolsRef = useRef<HTMLDivElement | null>(null);
  const [toolsVisible, setToolsVisible] = useState(false);

  useEffect(() => {
    const element = toolsRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setToolsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <section id="about">
      <div className="section-inner">
        <div className="about-grid">
          {/* LEFT - PROFILE IMAGE */}
          <div className="about-left reveal">
            <div className="about-img-wrap">
              <div className="about-avatar-glow" />

              <div className="about-avatar-frame">
                <Image
                  src={ProfileImage}
                  alt="Laksh's creative avatar"
                  fill
                  sizes="(max-width: 768px) 80vw, 35vw"
                  className="about-avatar"
                />
              </div>

              <div className="about-img-tag">
                Video Editor & Thumbnail Designer
              </div>
            </div>

            <div className="about-accent-line" />
          </div>

          {/* RIGHT - ABOUT CONTENT */}
          <div className="about-right">
            <div className="section-label reveal">About Me</div>

            <h2 className="section-heading reveal">
              THE ART OF
              <br />
              <span style={{ color: "var(--red)" }}>VISUAL</span>
              <br />
              STORYTELLING
            </h2>

            <p className="about-bio reveal">
              I&apos;m Laksh, a video editor and thumbnail designer passionate
              about turning ideas into engaging visual experiences. From dynamic
              gaming content and cinematic edits to professional video packages,
              I focus on storytelling, detail, and creativity to make every
              project stand out.
            </p>

            {/* SOFTWARE & TOOLS */}
            <div className="section-label reveal">Creative Toolkit</div>

            <div
              ref={toolsRef}
              className="tools-grid reveal"
              aria-label="Creative software skills"
            >
              {tools.map((tool) => (
                <div className="tool-card" key={tool.name}>
                  <div className="tool-name">{tool.name}</div>

                  <div
                    className="tool-bar-wrap"
                    role="progressbar"
                    aria-label={`${tool.name} proficiency`}
                    aria-valuenow={tool.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="tool-bar"
                      style={{
                        width: toolsVisible ? `${tool.pct}%` : "0%",
                        transition: "width 1.4s ease-out",
                      }}
                    />
                  </div>

                  <div className="tool-pct">{tool.pct}% Proficiency</div>
                </div>
              ))}
            </div>

            {/* CREATIVE SPECIALTIES */}
            <div className="traits-list reveal">
              {traits.map((trait) => (
                <div className="trait" key={trait}>
                  {trait}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
