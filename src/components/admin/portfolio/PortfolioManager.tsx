"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Upload,
  LoaderCircle,
  Star,
  ExternalLink,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./PortfolioManager.module.css";

type Project = {
  id: string;
  title: string | null;
  slug: string | null;
  description: string | null;
  category: string | null;
  thumbnail_url: string | null;
  project_url: string | null;
  is_published: boolean;
  is_featured: boolean;
  sort_order: number;
  updated_at: string;
};

type ProjectForm = {
  title: string;
  slug: string;
  description: string;
  category: string;
  project_url: string;
  is_published: boolean;
  is_featured: boolean;
  sort_order: number;
};

const emptyForm: ProjectForm = {
  title: "",
  slug: "",
  description: "",
  category: "",
  project_url: "",
  is_published: false,
  is_featured: false,
  sort_order: 0,
};

const supabase = createClient();

export default function PortfolioManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentImage, setCurrentImage] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProjects = useCallback(async () => {
    const { data, error: fetchError } = await supabase
      .from("projects")
      .select(
        "id,title,slug,description,category,thumbnail_url,project_url,is_published,is_featured,sort_order,updated_at",
      )
      .order("sort_order", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      return;
    }

    setProjects((data ?? []) as Project[]);
    setError("");
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error: fetchError } = await supabase
        .from("projects")
        .select(
          "id,title,slug,description,category,thumbnail_url,project_url,is_published,is_featured,sort_order,updated_at",
        )
        .order("sort_order", { ascending: true });

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setProjects((data ?? []) as Project[]);
      }

      setLoading(false);
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  const filteredProjects = projects.filter((project) => {
    const term = search.toLowerCase().trim();

    return (
      (project.title ?? "").toLowerCase().includes(term) ||
      (project.category ?? "").toLowerCase().includes(term) ||
      (project.slug ?? "").toLowerCase().includes(term)
    );
  });

  function makeSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setCurrentImage("");
    setImageFile(null);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEdit(project: Project) {
    setEditingId(project.id);

    setForm({
      title: project.title ?? "",
      slug: project.slug ?? "",
      description: project.description ?? "",
      category: project.category ?? "",
      project_url: project.project_url ?? "",
      is_published: project.is_published,
      is_featured: project.is_featured,
      sort_order: project.sort_order ?? 0,
    });

    setCurrentImage(project.thumbnail_url ?? "");
    setImageFile(null);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function updateField<K extends keyof ProjectForm>(
    key: K,
    value: ProjectForm[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  async function uploadImage(): Promise<string | null> {
    if (!imageFile) {
      return currentImage || null;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(imageFile.type)) {
      throw new Error("Only JPG, PNG and WebP images are allowed.");
    }

    if (imageFile.size > 5 * 1024 * 1024) {
      throw new Error("Image size must be less than 5 MB.");
    }

    const extension = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("portfolio-media")
      .upload(filePath, imageFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: imageFile.type,
      });

    if (uploadError) {
      throw new Error(`Image upload failed: ${uploadError.message}`);
    }

    const { data } = supabase.storage
      .from("portfolio-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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

      if (!title) {
        throw new Error("Project title is required.");
      }

      const slug = makeSlug(form.slug || title);

      if (!slug) {
        throw new Error("Please enter a valid project title or URL slug.");
      }

      const thumbnailUrl = await uploadImage();

      const payload = {
        title,
        slug,
        description: form.description.trim() || null,
        category: form.category.trim() || null,
        project_url: form.project_url.trim() || null,
        thumbnail_url: thumbnailUrl,
        is_published: form.is_published,
        is_featured: form.is_featured,
        sort_order: Number(form.sort_order) || 0,
        updated_at: new Date().toISOString(),
      };

      const result = editingId
        ? await supabase
            .from("projects")
            .update(payload)
            .eq("id", editingId)
            .select("id")
            .single()
        : await supabase.from("projects").insert(payload).select("id").single();

      if (result.error) {
        throw new Error(result.error.message);
      }

      await loadProjects();

      setModalOpen(false);
      setImageFile(null);
      setSuccess(
        editingId
          ? "Project updated successfully."
          : "Project created successfully.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(project: Project) {
    if (actionId) return;

    setActionId(project.id);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const { error: updateError } = await supabase
        .from("projects")
        .update({
          is_published: !project.is_published,
          updated_at: new Date().toISOString(),
        })
        .eq("id", project.id);

      if (updateError) throw updateError;

      await loadProjects();

      setSuccess(
        project.is_published
          ? "Project unpublished successfully."
          : "Project published successfully.",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update project.",
      );
    } finally {
      setActionId(null);
    }
  }

  async function deleteProject(project: Project) {
    if (actionId) return;

    const confirmed = window.confirm(
      `Delete "${project.title ?? "Untitled project"}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setActionId(project.id);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const { error: deleteError } = await supabase
        .from("projects")
        .delete()
        .eq("id", project.id);

      if (deleteError) throw deleteError;

      await loadProjects();
      setSuccess("Project deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete project.",
      );
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className={styles.manager}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>CONTENT MANAGEMENT</span>
          <h1>Portfolio Projects</h1>
          <p>
            Manage the projects displayed on Laksh&apos;s portfolio website.
          </p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={openCreate}
        >
          <Plus size={18} /> Add Project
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
            placeholder="Search projects..."
          />
        </div>

        <span className={styles.total}>
          {filteredProjects.length} project(s)
        </span>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <LoaderCircle className={styles.spinner} size={25} />
          Loading projects...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <Plus size={25} />
          </div>

          <h2>No projects found</h2>
          <p>Add your first portfolio project to get started.</p>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={openCreate}
          >
            <Plus size={17} /> Create Project
          </button>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>PROJECT</th>
                <th>CATEGORY</th>
                <th>STATUS</th>
                <th>FEATURED</th>
                <th>UPDATED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredProjects.map((project) => (
                <tr key={project.id}>
                  <td>
                    <div className={styles.projectCell}>
                      {project.thumbnail_url ? (
                        <Image
                          src={project.thumbnail_url}
                          alt={project.title ?? "Project"}
                          width={58}
                          height={44}
                          unoptimized
                        />
                      ) : (
                        <div className={styles.imagePlaceholder}>
                          <Upload size={17} />
                        </div>
                      )}

                      <div>
                        <strong>{project.title || "Untitled"}</strong>
                        <small>{project.slug}</small>
                      </div>
                    </div>
                  </td>

                  <td>{project.category || "—"}</td>

                  <td>
                    <span
                      className={
                        project.is_published ? styles.published : styles.draft
                      }
                    >
                      {project.is_published ? "Published" : "Draft"}
                    </span>
                  </td>

                  <td>
                    {project.is_featured ? (
                      <Star size={17} fill="#ff0000" color="#ff0000" />
                    ) : (
                      "—"
                    )}
                  </td>

                  <td>
                    {project.updated_at
                      ? new Date(project.updated_at).toLocaleDateString()
                      : "—"}
                  </td>

                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        title={project.is_published ? "Unpublish" : "Publish"}
                        disabled={actionId === project.id}
                        onClick={() => void togglePublish(project)}
                      >
                        {project.is_published ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>

                      {project.project_url && (
                        <a
                          href={project.project_url}
                          target="_blank"
                          rel="noreferrer"
                          title="Open project"
                        >
                          <ExternalLink size={17} />
                        </a>
                      )}

                      <button
                        type="button"
                        title="Edit project"
                        onClick={() => openEdit(project)}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        className={styles.deleteAction}
                        title="Delete project"
                        disabled={actionId === project.id}
                        onClick={() => void deleteProject(project)}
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
            aria-labelledby="project-modal-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>PORTFOLIO EDITOR</span>
                <h2 id="project-modal-title">
                  {editingId ? "Edit Project" : "New Project"}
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
                Project title *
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
                  placeholder="e.g. Brand Film — XYZ"
                />
              </label>

              <label>
                URL slug
                <input
                  value={form.slug}
                  onChange={(event) =>
                    updateField("slug", makeSlug(event.target.value))
                  }
                  placeholder="brand-film-xyz"
                />
              </label>

              <label>
                Category
                <input
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  placeholder="Commercial, Documentary, Wedding..."
                />
              </label>

              <label>
                Project description
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="Describe the project..."
                />
              </label>

              <label>
                Project URL
                <input
                  type="url"
                  value={form.project_url}
                  onChange={(event) =>
                    updateField("project_url", event.target.value)
                  }
                  placeholder="https://..."
                />
              </label>

              <label>
                Project thumbnail
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) =>
                    setImageFile(event.target.files?.[0] ?? null)
                  }
                />
                <small>PNG, JPG or WebP. Maximum 5 MB.</small>
              </label>

              {imageFile && (
                <p className={styles.fileName}>Selected: {imageFile.name}</p>
              )}

              {currentImage && !imageFile && (
                <div className={styles.currentImage}>
                  <Image
                    src={currentImage}
                    alt="Current project thumbnail"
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
                  Publish project
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(event) =>
                      updateField("is_featured", event.target.checked)
                    }
                  />
                  Featured project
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
                    "Create Project"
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
