"use client";

import { useEffect, useState } from "react";
import { Star, Quote } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";
import styles from "./Testimonials.module.css";

type Testimonial = {
  id: string;
  client_name: string;
  client_role: string | null;
  company: string | null;
  message: string;
  avatar_url: string | null;
  rating: number;
  is_visible: boolean;
  sort_order: number | null;
};

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadTestimonials() {
      try {
        const supabase = createClient();

        const { data, error: fetchError } = await supabase
          .from("testimonials")
          .select(
            "id,client_name,client_role,company,message,avatar_url,rating,is_visible,sort_order",
          )
          .eq("is_visible", true)
          .order("sort_order", { ascending: true })
          .order("updated_at", { ascending: false });

        if (fetchError) throw fetchError;

        if (active) {
          setTestimonials((data ?? []) as Testimonial[]);
          setError("");
        }
      } catch (err) {
        console.error("Testimonials loading error:", err);

        if (active) {
          setError("Unable to load testimonials. Please try again later.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadTestimonials();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="testimonials" className={styles.testimonialsSection}>
      <div className={`section-inner ${styles.container}`}>
        {/* Section Heading */}
        <div className={styles.sectionLabel}>
          <span />
          CLIENT FEEDBACK
        </div>

        <div className={styles.headingRow}>
          <div>
            <h2 className={styles.heading}>
              WORDS
              <br />
              <span>THAT MATTER.</span>
            </h2>

            <p className={styles.subheading}>
              Real feedback from creative collaborations.
            </p>
          </div>

          {!loading && !error && testimonials.length > 0 && (
            <div className={styles.count}>
              <strong>{String(testimonials.length).padStart(2, "0")}</strong>
              <span>CLIENT REVIEWS</span>
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className={styles.stateMessage}>Loading testimonials...</div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className={styles.errorMessage}>{error}</div>
        )}

        {/* Empty State */}
        {!loading && !error && testimonials.length === 0 && (
          <div className={styles.emptyState}>
            <Quote size={38} strokeWidth={1.5} />
            <h3>NO REVIEWS YET</h3>
            <p>
              Client feedback will appear here once testimonials are published.
            </p>
          </div>
        )}

        {/* Testimonial Cards */}
        {!loading && !error && testimonials.length > 0 && (
          <div className={styles.testimonialsGrid}>
            {testimonials.map((item, index) => {
              const rating = Math.min(
                5,
                Math.max(0, Math.round(item.rating || 0)),
              );

              const initials = item.client_name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((part) => part.charAt(0).toUpperCase())
                .join("");

              return (
                <article
                  key={item.id}
                  className={styles.testimonialCard}
                  style={{
                    animationDelay: `${index * 100}ms`,
                  }}
                >
                  <div className={styles.cardTop}>
                    <div className={styles.quoteWrapper}>
                      <Quote size={30} strokeWidth={1.6} />
                    </div>

                    <div
                      className={styles.rating}
                      aria-label={`${rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          size={15}
                          fill={i < rating ? "currentColor" : "none"}
                          strokeWidth={1.7}
                        />
                      ))}
                    </div>
                  </div>

                  <p className={styles.message}>&ldquo;{item.message}&rdquo;</p>

                  <div className={styles.clientInfo}>
                    <div className={styles.avatar}>
                      {item.avatar_url && (
                        <Image
                          src={item.avatar_url}
                          alt={`${item.client_name} avatar`}
                          width={50}
                          height={50}
                          sizes="50px"
                          unoptimized
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}

                      <span>{initials || "C"}</span>
                    </div>

                    <div className={styles.clientDetails}>
                      <h3>{item.client_name}</h3>

                      {(item.client_role || item.company) && (
                        <p>
                          {[item.client_role, item.company]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>

                  <span className={styles.cardNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
