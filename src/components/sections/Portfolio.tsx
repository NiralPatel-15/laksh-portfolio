"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Play, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Project = {
  id: string;
  title: string;
  category: string | null;
  thumbnail_url: string | null;
  project_url: string | null;
  sort_order: number | null;
};

type Video = {
  id: string;
  title: string;
  category: string | null;
  is_published: boolean;
  status: "draft" | "published";
  thumbnail_url: string | null;
  video_url: string | null;
};

type Tab = "thumbnails" | "videos" | "reels";

export default function Portfolio() {
  const [activeTab, setActiveTab] = useState<Tab>("thumbnails");
  const [projects, setProjects] = useState<Project[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPortfolio() {
      try {
        const supabase = createClient();

        const [projectResult, videoResult] = await Promise.all([
          supabase
            .from("projects")
            .select("id,title,category,thumbnail_url,project_url,sort_order")
            .eq("is_published", true)
            .order("sort_order", { ascending: true }),

          // Use only columns confirmed in your Supabase videos table.
          supabase
            .from("videos")
            .select(
              "id,title,category,is_published,status,thumbnail_url,video_url",
            )
            .eq("is_published", true)
            .eq("status", "published")
            .order("created_at", { ascending: false }),
        ]);

        if (projectResult.error) {
          throw new Error(`Projects: ${projectResult.error.message}`);
        }

        if (videoResult.error) {
          throw new Error(`Videos: ${videoResult.error.message}`);
        }

        if (!active) return;

        setProjects(projectResult.data ?? []);
        setVideos(videoResult.data ?? []);
        setError("");
      } catch (err) {
        console.error("Portfolio loading error:", err);

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load portfolio work.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadPortfolio();

    // Automatically check for newly published work every minute.
    const refreshInterval = window.setInterval(() => {
      void loadPortfolio();
    }, 60000);

    return () => {
      active = false;
      window.clearInterval(refreshInterval);
    };
  }, []);

  const thumbnailProjects = projects.filter((project) =>
    /thumbnail/i.test(project.category ?? ""),
  );

  // Your saved category is "Reels", so this matches it.
  const reels = videos.filter((video) =>
    /reel|short/i.test(video.category ?? ""),
  );

  const longVideos = videos.filter(
    (video) => !/reel|short/i.test(video.category ?? ""),
  );

  function openVideo(url: string | null) {
    if (!url) return;

    window.open(url, "_blank", "noopener,noreferrer");
  }

  const thumbnailLoop = [...thumbnailProjects, ...thumbnailProjects];
  const reelLoop = [...reels, ...reels];
  const videoLoop = [...longVideos, ...longVideos];

  return (
    <section id="portfolio" className="portfolio-section">
      <div className="section-inner">
        <div className="section-label reveal">Portfolio / Selected Work</div>

        <h2 className="section-heading reveal">
          MY BEST
          <br />
          <span style={{ color: "var(--red)" }}>WORK</span>
        </h2>

        <div className="portfolio-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "thumbnails"}
            className={`tab-btn ${activeTab === "thumbnails" ? "active" : ""}`}
            onClick={() => setActiveTab("thumbnails")}
          >
            Thumbnails
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "videos"}
            className={`tab-btn ${activeTab === "videos" ? "active" : ""}`}
            onClick={() => setActiveTab("videos")}
          >
            Long Format
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "reels"}
            className={`tab-btn ${activeTab === "reels" ? "active" : ""}`}
            onClick={() => setActiveTab("reels")}
          >
            Reels / Shorts
          </button>
        </div>

        {loading && <p className="portfolio-state">Loading selected work...</p>}

        {!loading && error && (
          <p className="portfolio-state portfolio-state-error">{error}</p>
        )}

        {!loading && !error && (
          <>
            {/* THUMBNAILS */}
            {activeTab === "thumbnails" && (
              <div className="portfolio-panel">
                <div className="portfolio-panel-heading">
                  <div>
                    <span className="portfolio-eyebrow">01 / DESIGN</span>
                    <h3>Thumbnail Showcase</h3>
                  </div>

                  <span className="portfolio-count">
                    {thumbnailProjects.length.toString().padStart(2, "0")} WORKS
                  </span>
                </div>

                {thumbnailProjects.length > 0 ? (
                  <div className="portfolio-marquee portfolio-marquee-horizontal">
                    <div className="portfolio-marquee-track thumbnail-track">
                      {thumbnailLoop.map((project, index) => (
                        <a
                          key={`${project.id}-${index}`}
                          className="showcase-thumbnail"
                          href={project.project_url || undefined}
                          target={project.project_url ? "_blank" : undefined}
                          rel={
                            project.project_url
                              ? "noopener noreferrer"
                              : undefined
                          }
                          onClick={(event) => {
                            if (!project.project_url) {
                              event.preventDefault();
                            }
                          }}
                          aria-label={`View ${project.title}`}
                        >
                          <div className="showcase-thumbnail-image">
                            {project.thumbnail_url ? (
                              <Image
                                src={project.thumbnail_url}
                                alt={project.title}
                                fill
                                sizes="(max-width: 768px) 85vw, 420px"
                                className="portfolio-image"
                              />
                            ) : (
                              <span>{project.title}</span>
                            )}

                            <div className="showcase-image-overlay">
                              <span>{project.title}</span>
                              <ExternalLink size={18} />
                            </div>
                          </div>

                          <div className="showcase-card-caption">
                            <span>{project.title}</span>
                            <span>THUMBNAIL</span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="portfolio-empty">
                    No published thumbnail projects yet.
                  </p>
                )}
              </div>
            )}

            {/* LONG FORMAT VIDEOS */}
            {activeTab === "videos" && (
              <div className="portfolio-panel">
                <div className="portfolio-panel-heading">
                  <div>
                    <span className="portfolio-eyebrow">02 / FILMMAKING</span>
                    <h3>Long Format Films</h3>
                  </div>

                  <span className="portfolio-count">
                    {longVideos.length.toString().padStart(2, "0")} VIDEOS
                  </span>
                </div>

                {longVideos.length > 0 ? (
                  <div className="long-video-window">
                    <div className="long-video-track">
                      {videoLoop.map((video, index) => (
                        <article
                          className="long-video-card"
                          key={`${video.id}-${index}`}
                        >
                          <button
                            type="button"
                            className="long-video-preview"
                            onClick={() => openVideo(video.video_url)}
                            disabled={!video.video_url}
                            aria-label={`Watch ${video.title}`}
                          >
                            {video.thumbnail_url ? (
                              <Image
                                src={video.thumbnail_url}
                                alt={video.title}
                                fill
                                sizes="(max-width: 768px) 90vw, 580px"
                                className="portfolio-image"
                              />
                            ) : (
                              <span className="video-placeholder">
                                {video.title}
                              </span>
                            )}

                            <span className="long-video-play">
                              <Play size={22} fill="currentColor" />
                            </span>

                            <span className="long-video-category">
                              {video.category || "VIDEO"}
                            </span>
                          </button>

                          <div className="long-video-details">
                            <div>
                              <span className="portfolio-eyebrow">
                                FEATURED WORK
                              </span>
                              <h4>{video.title}</h4>
                            </div>

                            {video.video_url && (
                              <button
                                type="button"
                                className="portfolio-watch-link"
                                onClick={() => openVideo(video.video_url)}
                              >
                                WATCH <ExternalLink size={15} />
                              </button>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="portfolio-empty">
                    No published long-format videos yet.
                  </p>
                )}
              </div>
            )}

            {/* REELS AND SHORTS */}
            {activeTab === "reels" && (
              <div className="portfolio-panel">
                <div className="portfolio-panel-heading">
                  <div>
                    <span className="portfolio-eyebrow">03 / SHORT FORM</span>
                    <h3>Reels & Shorts</h3>
                  </div>

                  <span className="portfolio-count">
                    {reels.length.toString().padStart(2, "0")} VIDEOS
                  </span>
                </div>

                {reels.length > 0 ? (
                  <div className="portfolio-marquee portfolio-marquee-horizontal">
                    <div className="portfolio-marquee-track reel-track">
                      {reelLoop.map((video, index) => (
                        <button
                          type="button"
                          className="showcase-reel"
                          key={`${video.id}-${index}`}
                          onClick={() => openVideo(video.video_url)}
                          disabled={!video.video_url}
                          aria-label={`Watch ${video.title}`}
                        >
                          <div className="showcase-reel-image">
                            {video.thumbnail_url ? (
                              <Image
                                src={video.thumbnail_url}
                                alt={video.title}
                                fill
                                sizes="(max-width: 768px) 75vw, 280px"
                                className="portfolio-image"
                              />
                            ) : (
                              <span>{video.title}</span>
                            )}

                            <span className="reel-play">
                              <Play size={20} fill="currentColor" />
                            </span>

                            <span className="reel-title">{video.title}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="portfolio-empty">
                    No published reels or shorts yet. Add a video with category
                    &#34;Reels&#34; and enable &#34;Publish video&#34; in the
                    Admin Dashboard.
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
