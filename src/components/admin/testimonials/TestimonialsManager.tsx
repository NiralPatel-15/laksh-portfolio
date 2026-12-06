"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Star,
  X,
  MessageSquareQuote,
  RefreshCw,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./TestimonialsManager.module.css";

type Testimonial = {
  id: string;
  client_name: string;
  client_role: string | null;
  company: string | null;
  message: string;
  avatar_url: string | null;
  rating: number;
  is_visible: boolean;
  sort_order: number;
  updated_at: string;
};

type TestimonialForm = {
  client_name: string;
  client_role: string;
  company: string;
  message: string;
  avatar_url: string;
  rating: number;
  is_visible: boolean;
  sort_order: number;
};

const emptyForm: TestimonialForm = {
  client_name: "",
  client_role: "",
  company: "",
  message: "",
  avatar_url: "",
  rating: 5,
  is_visible: true,
  sort_order: 0,
};

const supabase = createClient();

export default function TestimonialsManager() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [form, setForm] = useState<TestimonialForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadTestimonials = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("testimonials")
      .select(
        "id,client_name,client_role,company,message,avatar_url,rating,is_visible,sort_order,updated_at",
      )
      .order("sort_order", { ascending: true })
      .order("updated_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setTestimonials([]);
    } else {
      setTestimonials((data ?? []) as Testimonial[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error: fetchError } = await supabase
        .from("testimonials")
        .select(
          "id,client_name,client_role,company,message,avatar_url,rating,is_visible,sort_order,updated_at",
        )
        .order("sort_order", { ascending: true })
        .order("updated_at", { ascending: false });

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
        setTestimonials([]);
      } else {
        setTestimonials((data ?? []) as Testimonial[]);
      }

      setLoading(false);
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  const filteredTestimonials = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return testimonials;

    return testimonials.filter((item) =>
      [
        item.client_name,
        item.client_role ?? "",
        item.company ?? "",
        item.message,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [testimonials, search]);

  function openCreateModal() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setIsModalOpen(true);
  }

  function openEditModal(item: Testimonial) {
    setEditingId(item.id);
    setForm({
      client_name: item.client_name ?? "",
      client_role: item.client_role ?? "",
      company: item.company ?? "",
      message: item.message ?? "",
      avatar_url: item.avatar_url ?? "",
      rating: item.rating ?? 5,
      is_visible: item.is_visible,
      sort_order: item.sort_order ?? 0,
    });
    setError("");
    setSuccess("");
    setIsModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setIsModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function updateField<K extends keyof TestimonialForm>(
    field: K,
    value: TestimonialForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const clientName = form.client_name.trim();
    const message = form.message.trim();

    if (!clientName || !message) {
      setError("Client name and testimonial message are required.");
      return;
    }

    if (form.rating < 1 || form.rating > 5) {
      setError("Rating must be between 1 and 5.");
      return;
    }

    setSaving(true);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setError("Your session has expired. Please log in again.");
      setSaving(false);
      return;
    }

    const payload = {
      client_name: clientName,
      client_role: form.client_role.trim() || null,
      company: form.company.trim() || null,
      message,
      avatar_url: form.avatar_url.trim() || null,
      rating: form.rating,
      is_visible: form.is_visible,
      sort_order: Number(form.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase.from("testimonials").update(payload).eq("id", editingId)
      : await supabase.from("testimonials").insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setSuccess(editingId ? "Testimonial updated." : "Testimonial added.");
    setSaving(false);
    setIsModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);

    await loadTestimonials();
  }

  async function toggleVisibility(item: Testimonial) {
    setError("");
    setSuccess("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Please log in again to continue.");
      return;
    }

    const { error: updateError } = await supabase
      .from("testimonials")
      .update({
        is_visible: !item.is_visible,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess(
      item.is_visible
        ? "Testimonial hidden from the public website."
        : "Testimonial published.",
    );

    await loadTestimonials();
  }

  async function deleteTestimonial(item: Testimonial) {
    const confirmed = window.confirm(
      `Delete the testimonial from ${item.client_name}? This cannot be undone.`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Please log in again to continue.");
      return;
    }

    const { error: deleteError } = await supabase
      .from("testimonials")
      .delete()
      .eq("id", item.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setSuccess("Testimonial deleted.");
    await loadTestimonials();
  }

  return (
    <section className={styles.manager}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>CONTENT MANAGEMENT</span>
          <h1>Testimonials</h1>
          <p>Manage client feedback displayed on the portfolio website.</p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Add Testimonial
        </button>
      </header>

      <div className={styles.summary}>
        <div className={styles.summaryCard}>
          <span>Total testimonials</span>
          <strong>{testimonials.length}</strong>
        </div>
        <div className={styles.summaryCard}>
          <span>Published</span>
          <strong>
            {testimonials.filter((item) => item.is_visible).length}
          </strong>
        </div>
        <div className={styles.summaryCard}>
          <span>Hidden</span>
          <strong>
            {testimonials.filter((item) => !item.is_visible).length}
          </strong>
        </div>
      </div>

      {error && !isModalOpen && (
        <div className={styles.errorMessage}>{error}</div>
      )}

      {success && <div className={styles.successMessage}>{success}</div>}

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search testimonials..."
            aria-label="Search testimonials"
          />
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => void loadTestimonials()}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading testimonials...</div>
      ) : filteredTestimonials.length === 0 ? (
        <div className={styles.emptyState}>
          <MessageSquareQuote size={34} />
          <h2>{search ? "No matching testimonials" : "No testimonials yet"}</h2>
          <p>
            {search
              ? "Try another search term."
              : "Add your first client testimonial to get started."}
          </p>
          {!search && (
            <button
              type="button"
              className={styles.primaryButton}
              onClick={openCreateModal}
            >
              <Plus size={17} />
              Add First Testimonial
            </button>
          )}
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>CLIENT</th>
                <th>TESTIMONIAL</th>
                <th>RATING</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredTestimonials.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className={styles.clientCell}>
                      {item.avatar_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.avatar_url}
                          alt=""
                          className={styles.avatar}
                        />
                      ) : (
                        <div className={styles.avatarFallback}>
                          {item.client_name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <strong>{item.client_name}</strong>
                        <span>
                          {[item.client_role, item.company]
                            .filter(Boolean)
                            .join(" · ") || "Client"}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <p className={styles.messagePreview}>{item.message}</p>
                  </td>

                  <td>
                    <div className={styles.rating}>
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          size={14}
                          fill={index < item.rating ? "currentColor" : "none"}
                        />
                      ))}
                    </div>
                  </td>

                  <td>
                    <span
                      className={
                        item.is_visible ? styles.visible : styles.hidden
                      }
                    >
                      {item.is_visible ? "Published" : "Hidden"}
                    </span>
                  </td>

                  <td>
                    <div className={styles.actions}>
                      <button
                        type="button"
                        title={item.is_visible ? "Hide" : "Publish"}
                        aria-label={
                          item.is_visible
                            ? "Hide testimonial"
                            : "Publish testimonial"
                        }
                        onClick={() => void toggleVisibility(item)}
                      >
                        {item.is_visible ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                      <button
                        type="button"
                        title="Edit"
                        aria-label="Edit testimonial"
                        onClick={() => openEditModal(item)}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        aria-label="Delete testimonial"
                        className={styles.deleteAction}
                        onClick={() => void deleteTestimonial(item)}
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

      {isModalOpen && (
        <div
          className={styles.modalBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="testimonial-modal-title"
          >
            <header className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>CLIENT FEEDBACK</span>
                <h2 id="testimonial-modal-title">
                  {editingId ? "Edit Testimonial" : "Add Testimonial"}
                </h2>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </header>

            <form onSubmit={handleSubmit} className={styles.form}>
              {error && <div className={styles.errorMessage}>{error}</div>}

              <div className={styles.formGrid}>
                <label>
                  Client name *
                  <input
                    value={form.client_name}
                    onChange={(event) =>
                      updateField("client_name", event.target.value)
                    }
                    placeholder="e.g. Rahul Sharma"
                    required
                    maxLength={120}
                  />
                </label>

                <label>
                  Client role
                  <input
                    value={form.client_role}
                    onChange={(event) =>
                      updateField("client_role", event.target.value)
                    }
                    placeholder="e.g. Founder"
                    maxLength={120}
                  />
                </label>

                <label>
                  Company
                  <input
                    value={form.company}
                    onChange={(event) =>
                      updateField("company", event.target.value)
                    }
                    placeholder="e.g. Creative Studio"
                    maxLength={120}
                  />
                </label>

                <label>
                  Avatar image URL
                  <input
                    type="url"
                    value={form.avatar_url}
                    onChange={(event) =>
                      updateField("avatar_url", event.target.value)
                    }
                    placeholder="https://example.com/avatar.jpg"
                  />
                </label>

                <label>
                  Rating
                  <select
                    value={form.rating}
                    onChange={(event) =>
                      updateField("rating", Number(event.target.value))
                    }
                  >
                    {[5, 4, 3, 2, 1].map((rating) => (
                      <option key={rating} value={rating}>
                        {rating} / 5
                      </option>
                    ))}
                  </select>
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
              </div>

              <label>
                Testimonial message *
                <textarea
                  value={form.message}
                  onChange={(event) =>
                    updateField("message", event.target.value)
                  }
                  placeholder="Write the client's feedback..."
                  rows={5}
                  required
                  maxLength={2000}
                />
              </label>

              <label className={styles.visibilityCheck}>
                <input
                  type="checkbox"
                  checked={form.is_visible}
                  onChange={(event) =>
                    updateField("is_visible", event.target.checked)
                  }
                />
                <span>Publish this testimonial on the website</span>
              </label>

              <footer className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Testimonial"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
