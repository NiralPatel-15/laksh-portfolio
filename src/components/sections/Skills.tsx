"use client";

import React, { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Skill = {
  id: string;
  title: string;
  proficiency: number;
  category: string | null;
  description: string | null;
  icon: string | null;
  is_visible: boolean;
  sort_order: number | null;
};

export default function Skills() {
  const skillsRef = useRef<HTMLDivElement | null>(null);

  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillsVisible, setSkillsVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSkills() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("skills")
          .select(
            "id,title,proficiency,category,description,icon,is_visible,sort_order",
          )
          .eq("is_visible", true)
          .order("sort_order", { ascending: true });

        if (error) throw error;

        if (active) {
          setSkills((data ?? []) as Skill[]);
          setError("");
        }
      } catch (err) {
        console.error("Skills loading error:", err);

        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load skills.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadSkills();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const element = skillsRef.current;

    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSkillsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <section id="skills">
      <div className="section-inner" ref={skillsRef}>
        <div className="section-label reveal">Skills</div>

        <h2 className="section-heading reveal">
          MASTERY
          <br />
          <span style={{ color: "var(--red)" }}>LEVEL</span>
        </h2>

        {loading && <p className="portfolio-loading">Loading skills...</p>}

        {!loading && error && <p className="portfolio-error">{error}</p>}

        {!loading && !error && (
          <div className="skills-grid">
            {skills.map((skill, index) => (
              <div
                className={`skill-item reveal ${
                  skillsVisible ? "visible" : ""
                }`}
                key={skill.id}
                style={{
                  transitionDelay: `${index * 0.07}s`,
                }}
              >
                <div className="skill-top">
                  <div>
                    <div className="skill-name">{skill.title}</div>

                    {skill.category && (
                      <small className="skill-category">{skill.category}</small>
                    )}
                  </div>

                  <div className="skill-pct">{skill.proficiency}%</div>
                </div>

                <div className="skill-track">
                  <div
                    className="skill-fill"
                    style={{
                      width: skillsVisible
                        ? `${Math.min(100, Math.max(0, skill.proficiency))}%`
                        : "0%",
                    }}
                  />
                </div>
              </div>
            ))}

            {skills.length === 0 && <p>No skills have been published yet.</p>}
          </div>
        )}
      </div>
    </section>
  );
}
