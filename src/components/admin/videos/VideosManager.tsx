"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  LoaderCircle,
  Star,
  ExternalLink,
  Play,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./VideosManager.module.css";

type Video = {
  id: string;
  title: string | null;
  slug: string | null;
  description: string | null;
  category: string | null;
  video_url: string | null;
  thumbnail_url: string | null;
  is_published: boolean;
  status: "draft" | "published";
  is_featured: boolean;
  sort_order: number;
  updated_at: string;
};

type VideoForm = {
  title: string;
  slug: string;
  description: string;
  category: string;
  video_url: string;
  is_published: boolean;
  is_featured: boolean;
  sort_order: number;
};

const emptyForm: VideoForm = {
  title: "",
  slug: "",
  description: "",
  category: "",
  video_url: "",
  is_published: false,
  is_featured: false,
  sort_order: 0,
};

const supabase = createClient();

function isVideoPublished(video: Video) {
  return video.is_published && video.status === "published";
}

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function isValidVideoUrl(value: string) {
  try {
    const url = new URL(value.trim());

    if (url.protocol !== "https:") return false;

    const hostname = url.hostname.toLowerCase();

    // YouTube
    if (
      ["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"].includes(
        hostname,
      )
    ) {
      return (
        hostname === "youtu.be" ||
        url.pathname.startsWith("/watch") ||
        url.pathname.startsWith("/shorts/") ||
        url.pathname.startsWith("/embed/") ||
        url.pathname.startsWith("/live/")
      );
    }

    // Vimeo
    if (["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(hostname)) {
      return url.pathname.length > 1;
    }

    // Instagram Reels and posts
    if (["instagram.com", "www.instagram.com"].includes(hostname)) {
      return (
        url.pathname.startsWith("/reel/") ||
        url.pathname.startsWith("/reels/") ||
        url.pathname.startsWith("/p/") ||
        url.pathname.startsWith("/tv/")
      );
    }

    return false;
  } catch {
    return false;
  }
}

export default function VideosManager() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<VideoForm>(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentImage, setCurrentImage] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error: fetchError } = await supabase
        .from("videos")
        .select(
          "id,title,slug,description,category,video_url,thumbnail_url,is_published,status,is_featured,sort_order,updated_at",
        )
        .order("sort_order", { ascending: true });

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setVideos((data ?? []) as Video[]);
      }

      setLoading(false);
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  async function loadVideos() {
    const { data, error: fetchError } = await supabase
      .from("videos")
      .select(
        "id,title,slug,description,category,video_url,thumbnail_url,is_published,status,is_featured,sort_order,updated_at",
      )
      .order("sort_order", { ascending: true });

    if (fetchError) throw fetchError;

    setVideos((data ?? []) as Video[]);
  }

  const filteredVideos = videos.filter((video) => {
    const term = search.toLowerCase().trim();

    return (
      (video.title ?? "").toLowerCase().includes(term) ||
      (video.category ?? "").toLowerCase().includes(term) ||
      (video.slug ?? "").toLowerCase().includes(term)
    );
  });

  function updateField<K extends keyof VideoForm>(key: K, value: VideoForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setCurrentImage("");
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEdit(video: Video) {
    setEditingId(video.id);
    setForm({
      title: video.title ?? "",
      slug: video.slug ?? "",
      description: video.description ?? "",
      category: video.category ?? "",
      video_url: video.video_url ?? "",
      is_published: isVideoPublished(video),
      is_featured: video.is_featured,
      sort_order: video.sort_order ?? 0,
    });
    setImageFile(null);
    setCurrentImage(video.thumbnail_url ?? "");
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  async function uploadThumbnail(): Promise<string | null> {
    if (!imageFile) return currentImage || null;

    if (!["image/jpeg", "image/png", "image/webp"].includes(imageFile.type)) {
      throw new Error("Only JPG, PNG and WebP thumbnails are allowed.");
    }

    if (imageFile.size > 5 * 1024 * 1024) {
      throw new Error("Thumbnail size must be less than 5 MB.");
    }

    const extension = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("video-thumbnails")
      .upload(path, imageFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: imageFile.type,
      });

    if (uploadError) {
      throw new Error(`Thumbnail upload failed: ${uploadError.message}`);
    }

    const { data } = supabase.storage
      .from("video-thumbnails")
      .getPublicUrl(path);

    return data.publicUrl;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const title = form.title.trim();
      const videoUrl = form.video_url.trim();

      if (!title) throw new Error("Video title is required.");

      if (!videoUrl || !isValidVideoUrl(videoUrl)) {
        throw new Error("Enter a valid HTTPS YouTube or Vimeo URL.");
      }

      const slug = makeSlug(form.slug || title);

      if (!slug) throw new Error("Please enter a valid video title or slug.");

      const thumbnailUrl = await uploadThumbnail();

      const payload = {
        title,
        slug,
        description: form.description.trim() || null,
        category: form.category.trim() || null,
        video_url: videoUrl,
        thumbnail_url: thumbnailUrl,
        is_published: form.is_published,
        status: form.is_published ? "published" : "draft",
        is_featured: form.is_featured,
        sort_order: Number(form.sort_order) || 0,
        updated_at: new Date().toISOString(),
      };

      const result = editingId
        ? await supabase
            .from("videos")
            .update(payload)
            .eq("id", editingId)
            .select("id")
            .single()
        : await supabase.from("videos").insert(payload).select("id").single();

      if (result.error) throw result.error;

      await loadVideos();
      setModalOpen(false);
      setImageFile(null);
      setSuccess(
        editingId
          ? "Video updated successfully."
          : "Video created successfully.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(video: Video) {
    if (actionId) return;

    setActionId(video.id);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user)
        throw new Error("Your session has expired. Please sign in again.");

      const nextPublished = !isVideoPublished(video);

      const { error: updateError } = await supabase
        .from("videos")
        .update({
          is_published: nextPublished,
          status: nextPublished ? "published" : "draft",
          updated_at: new Date().toISOString(),
        })
        .eq("id", video.id);

      if (updateError) throw updateError;

      await loadVideos();

      setSuccess(
        isVideoPublished(video)
          ? "Video unpublished successfully."
          : "Video published successfully.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update video.");
    } finally {
      setActionId(null);
    }
  }

  async function deleteVideo(video: Video) {
    if (actionId) return;

    const confirmed = window.confirm(
      `Delete "${video.title ?? "Untitled video"}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setActionId(video.id);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user)
        throw new Error("Your session has expired. Please sign in again.");

      const { error: deleteError } = await supabase
        .from("videos")
        .delete()
        .eq("id", video.id);

      if (deleteError) throw deleteError;

      await loadVideos();
      setSuccess("Video deleted successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete video.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className={styles.manager}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>CONTENT MANAGEMENT</span>
          <h1>Videos</h1>
          <p>Manage the videos displayed on Laksh&apos;s portfolio website.</p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={openCreate}
        >
          <Plus size={18} /> Add Video
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}
      {success && <div className={styles.success}>{success}</div>}

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search videos..."
          />
        </div>
        <span className={styles.total}>{filteredVideos.length} video(s)</span>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <LoaderCircle className={styles.spinner} size={25} />
          Loading videos...
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <Play size={25} />
          </div>
          <h2>No videos found</h2>
          <p>Add your first video to get started.</p>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={openCreate}
          >
            <Plus size={17} /> Create Video
          </button>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>VIDEO</th>
                <th>CATEGORY</th>
                <th>STATUS</th>
                <th>FEATURED</th>
                <th>UPDATED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredVideos.map((video) => (
                <tr key={video.id}>
                  <td>
                    <div className={styles.videoCell}>
                      {video.thumbnail_url ? (
                        <Image
                          src={video.thumbnail_url}
                          alt={video.title ?? "Video"}
                          width={68}
                          height={48}
                          unoptimized
                        />
                      ) : (
                        <div className={styles.imagePlaceholder}>
                          <Play size={18} />
                        </div>
                      )}
                      <div>
                        <strong>{video.title || "Untitled"}</strong>
                        <small>{video.slug}</small>
                      </div>
                    </div>
                  </td>
                  <td>{video.category || "—"}</td>
                  <td>
                    <span
                      className={
                        isVideoPublished(video)
                          ? styles.published
                          : styles.draft
                      }
                    >
                      {isVideoPublished(video) ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td>
                    {video.is_featured ? (
                      <Star size={17} fill="#ff0000" color="#ff0000" />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    {video.updated_at
                      ? new Date(video.updated_at).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        title={
                          isVideoPublished(video) ? "Unpublish" : "Publish"
                        }
                        disabled={actionId === video.id}
                        onClick={() => void togglePublish(video)}
                      >
                        {isVideoPublished(video) ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>

                      {video.video_url && (
                        <a
                          href={video.video_url}
                          target="_blank"
                          rel="noreferrer"
                          title="Open video"
                        >
                          <ExternalLink size={17} />
                        </a>
                      )}

                      <button
                        type="button"
                        title="Edit video"
                        onClick={() => openEdit(video)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        className={styles.deleteAction}
                        title="Delete video"
                        disabled={actionId === video.id}
                        onClick={() => void deleteVideo(video)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div
          className={styles.modalBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-modal-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>VIDEO EDITOR</span>
                <h2 id="video-modal-title">
                  {editingId ? "Edit Video" : "New Video"}
                </h2>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setModalOpen(false)}
                disabled={saving}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <label>
                Video title *
                <input
                  required
                  value={form.title}
                  onChange={(event) => {
                    const title = event.target.value;
                    setForm((previous) => ({
                      ...previous,
                      title,
                      slug: previous.slug ? previous.slug : makeSlug(title),
                    }));
                  }}
                  placeholder="e.g. Cinematic Brand Film"
                />
              </label>

              <label>
                URL slug
                <input
                  value={form.slug}
                  onChange={(event) =>
                    updateField("slug", makeSlug(event.target.value))
                  }
                  placeholder="cinematic-brand-film"
                />
              </label>

              <label>
                Video URL *
                <input
                  type="url"
                  required
                  value={form.video_url}
                  onChange={(event) =>
                    updateField("video_url", event.target.value)
                  }
                  placeholder="https://www.youtube.com/watch?v=..."
                />
                <small>
                  Supports YouTube, Vimeo and Instagram Reel HTTPS links.
                </small>
              </label>

              <label>
                Category
                <input
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  placeholder="Commercial, Wedding, Documentary..."
                />
              </label>

              <label>
                Description
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="Describe this video..."
                />
              </label>

              <label>
                Video thumbnail
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) =>
                    setImageFile(event.target.files?.[0] ?? null)
                  }
                />
                <small>JPG, PNG or WebP. Maximum 5 MB.</small>
              </label>

              {imageFile && (
                <p className={styles.fileName}>Selected: {imageFile.name}</p>
              )}

              {currentImage && !imageFile && (
                <div className={styles.currentImage}>
                  <Image
                    src={currentImage}
                    alt="Current video thumbnail"
                    width={120}
                    height={80}
                    unoptimized
                  />
                  <span>Current thumbnail</span>
                </div>
              )}

              <label>
                Display order
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(event) =>
                    updateField("sort_order", Number(event.target.value))
                  }
                />
              </label>

              <div className={styles.checks}>
                <label>
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(event) =>
                      updateField("is_published", event.target.checked)
                    }
                  />
                  Publish video
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(event) =>
                      updateField("is_featured", event.target.checked)
                    }
                  />
                  Featured video
                </label>
              </div>

              {error && <div className={styles.error}>{error}</div>}

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className={styles.spinner} />
                      Saving...
                    </>
                  ) : editingId ? (
                    "Save Changes"
                  ) : (
                    "Create Video"
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
