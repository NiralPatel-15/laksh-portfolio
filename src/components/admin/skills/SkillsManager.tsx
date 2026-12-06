"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./SkillsManager.module.css";

type Skill = {
  id: string;
  title: string | null;
  slug: string | null;
  category: string | null;
  proficiency: number;
  description: string | null;
  icon: string | null;
  is_visible: boolean;
  sort_order: number;
  updated_at: string;
};

type SkillForm = {
  title: string;
  slug: string;
  category: string;
  proficiency: number;
  description: string;
  icon: string;
  is_visible: boolean;
  sort_order: number;
};

const emptyForm: SkillForm = {
  title: "",
  slug: "",
  category: "Video Editing",
  proficiency: 80,
  description: "",
  icon: "",
  is_visible: true,
  sort_order: 0,
};

const supabase = createClient();

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function SkillsManager() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SkillForm>(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error: fetchError } = await supabase
        .from("skills")
        .select(
          "id,title,slug,category,proficiency,description,icon,is_visible,sort_order,updated_at",
        )
        .order("sort_order", { ascending: true });

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setSkills((data ?? []) as Skill[]);
      }

      setLoading(false);
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  async function loadSkills() {
    const { data, error: fetchError } = await supabase
      .from("skills")
      .select(
        "id,title,slug,category,proficiency,description,icon,is_visible,sort_order,updated_at",
      )
      .order("sort_order", { ascending: true });

    if (fetchError) throw fetchError;

    setSkills((data ?? []) as Skill[]);
  }

  const filteredSkills = skills.filter((skill) => {
    const term = search.toLowerCase().trim();

    return (
      (skill.title ?? "").toLowerCase().includes(term) ||
      (skill.category ?? "").toLowerCase().includes(term) ||
      (skill.slug ?? "").toLowerCase().includes(term)
    );
  });

  function updateField<K extends keyof SkillForm>(key: K, value: SkillForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEdit(skill: Skill) {
    setEditingId(skill.id);
    setForm({
      title: skill.title ?? "",
      slug: skill.slug ?? "",
      category: skill.category ?? "",
      proficiency: skill.proficiency ?? 80,
      description: skill.description ?? "",
      icon: skill.icon ?? "",
      is_visible: skill.is_visible,
      sort_order: skill.sort_order ?? 0,
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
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
      if (!title) throw new Error("Skill name is required.");

      const proficiency = Number(form.proficiency);
      if (
        !Number.isInteger(proficiency) ||
        proficiency < 0 ||
        proficiency > 100
      ) {
        throw new Error("Proficiency must be a whole number from 0 to 100.");
      }

      const payload = {
        name: title,
        title,
        slug: makeSlug(form.slug || title),
        category: form.category.trim() || null,
        proficiency,
        description: form.description.trim() || null,
        icon: form.icon.trim() || null,
        is_visible: form.is_visible,
        sort_order: Number(form.sort_order) || 0,
        updated_at: new Date().toISOString(),
      };

      const result = editingId
        ? await supabase
            .from("skills")
            .update(payload)
            .eq("id", editingId)
            .select("id")
            .single()
        : await supabase.from("skills").insert(payload).select("id").single();

      if (result.error) throw result.error;

      await loadSkills();
      setModalOpen(false);
      setSuccess(
        editingId
          ? "Skill updated successfully."
          : "Skill created successfully.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleVisibility(skill: Skill) {
    if (actionId) return;

    setActionId(skill.id);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user)
        throw new Error("Your session has expired. Please sign in again.");

      const { error: updateError } = await supabase
        .from("skills")
        .update({
          is_visible: !skill.is_visible,
          updated_at: new Date().toISOString(),
        })
        .eq("id", skill.id);

      if (updateError) throw updateError;

      await loadSkills();
      setSuccess(
        skill.is_visible
          ? "Skill hidden from the public website."
          : "Skill is now visible on the public website.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update skill.");
    } finally {
      setActionId(null);
    }
  }

  async function deleteSkill(skill: Skill) {
    if (actionId) return;

    const confirmed = window.confirm(
      `Delete "${skill.title ?? "Untitled skill"}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setActionId(skill.id);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user)
        throw new Error("Your session has expired. Please sign in again.");

      const { error: deleteError } = await supabase
        .from("skills")
        .delete()
        .eq("id", skill.id);

      if (deleteError) throw deleteError;

      await loadSkills();
      setSuccess("Skill deleted successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete skill.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className={styles.manager}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>CONTENT MANAGEMENT</span>
          <h1>Skills</h1>
          <p>
            Manage the creative and technical skills shown on the portfolio.
          </p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={openCreate}
        >
          <Plus size={18} /> Add Skill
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
            placeholder="Search skills..."
          />
        </div>
        <span className={styles.total}>{filteredSkills.length} skill(s)</span>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <LoaderCircle className={styles.spinner} size={25} />
          Loading skills...
        </div>
      ) : filteredSkills.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <Sparkles size={25} />
          </div>
          <h2>No skills found</h2>
          <p>Add your first skill to get started.</p>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={openCreate}
          >
            <Plus size={17} /> Create Skill
          </button>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>SKILL</th>
                <th>CATEGORY</th>
                <th>PROFICIENCY</th>
                <th>VISIBILITY</th>
                <th>ORDER</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredSkills.map((skill) => (
                <tr key={skill.id}>
                  <td>
                    <div className={styles.skillCell}>
                      <div className={styles.skillIcon}>
                        <Sparkles size={17} />
                      </div>
                      <div>
                        <strong>{skill.title || "Untitled"}</strong>
                        <small>{skill.slug}</small>
                      </div>
                    </div>
                  </td>
                  <td>{skill.category || "—"}</td>
                  <td>
                    <div className={styles.proficiency}>
                      <div className={styles.progressTrack}>
                        <span
                          style={{
                            width: `${Math.min(100, Math.max(0, skill.proficiency ?? 0))}%`,
                          }}
                        />
                      </div>
                      <small>{skill.proficiency ?? 0}%</small>
                    </div>
                  </td>
                  <td>
                    <span
                      className={
                        skill.is_visible ? styles.visible : styles.hidden
                      }
                    >
                      {skill.is_visible ? "Visible" : "Hidden"}
                    </span>
                  </td>
                  <td>{skill.sort_order}</td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        title={skill.is_visible ? "Hide skill" : "Show skill"}
                        disabled={actionId === skill.id}
                        onClick={() => void toggleVisibility(skill)}
                      >
                        {skill.is_visible ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                      <button
                        type="button"
                        title="Edit skill"
                        onClick={() => openEdit(skill)}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        type="button"
                        className={styles.deleteAction}
                        title="Delete skill"
                        disabled={actionId === skill.id}
                        onClick={() => void deleteSkill(skill)}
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
            aria-labelledby="skill-modal-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>SKILLS EDITOR</span>
                <h2 id="skill-modal-title">
                  {editingId ? "Edit Skill" : "New Skill"}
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
                Skill name *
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
                  placeholder="e.g. Adobe Premiere Pro"
                />
              </label>

              <label>
                URL slug
                <input
                  value={form.slug}
                  onChange={(event) =>
                    updateField("slug", makeSlug(event.target.value))
                  }
                  placeholder="adobe-premiere-pro"
                />
              </label>

              <label>
                Category
                <input
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  placeholder="Video Editing, Motion Graphics..."
                />
              </label>

              <label>
                Proficiency: {form.proficiency}%
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={form.proficiency}
                  onChange={(event) =>
                    updateField("proficiency", Number(event.target.value))
                  }
                />
              </label>

              <label>
                Icon name (optional)
                <input
                  value={form.icon}
                  onChange={(event) => updateField("icon", event.target.value)}
                  placeholder="e.g. video, film, camera"
                />
                <small>
                  Stored as text; the public UI can map this to an icon.
                </small>
              </label>

              <label>
                Description
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="Describe this skill..."
                />
              </label>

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
                    checked={form.is_visible}
                    onChange={(event) =>
                      updateField("is_visible", event.target.checked)
                    }
                  />
                  Show on public website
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
                    "Create Skill"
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
