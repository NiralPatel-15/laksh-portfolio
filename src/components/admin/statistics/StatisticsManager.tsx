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
  RefreshCw,
  ChartNoAxesColumnIncreasing,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./StatisticsManager.module.css";

type Statistic = {
  id: string;
  label: string;
  value: string;
  suffix: string | null;
  description: string | null;
  is_visible: boolean;
  sort_order: number;
  updated_at: string;
};

type StatisticForm = {
  label: string;
  value: string;
  suffix: string;
  description: string;
  is_visible: boolean;
  sort_order: number;
};

const emptyForm: StatisticForm = {
  label: "",
  value: "",
  suffix: "+",
  description: "",
  is_visible: true,
  sort_order: 0,
};

const supabase = createClient();

export default function StatisticsManager() {
  const [statistics, setStatistics] = useState<Statistic[]>([]);
  const [form, setForm] = useState<StatisticForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadStatistics = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("statistics")
      .select(
        "id,label,value,suffix,description,is_visible,sort_order,updated_at",
      )
      .order("sort_order", { ascending: true })
      .order("updated_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setStatistics([]);
    } else {
      setStatistics((data ?? []) as Statistic[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error: fetchError } = await supabase
        .from("statistics")
        .select(
          "id,label,value,suffix,description,is_visible,sort_order,updated_at",
        )
        .order("sort_order", { ascending: true })
        .order("updated_at", { ascending: false });

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
        setStatistics([]);
      } else {
        setStatistics((data ?? []) as Statistic[]);
      }

      setLoading(false);
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  const filteredStatistics = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return statistics;

    return statistics.filter((item) =>
      [item.label, item.value, item.suffix ?? "", item.description ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [statistics, search]);

  function updateField<K extends keyof StatisticForm>(
    field: K,
    value: StatisticForm[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function openCreateModal() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setIsModalOpen(true);
  }

  function openEditModal(item: Statistic) {
    setEditingId(item.id);
    setForm({
      label: item.label ?? "",
      value: item.value ?? "",
      suffix: item.suffix ?? "",
      description: item.description ?? "",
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const label = form.label.trim();
    const value = form.value.trim();

    if (!label || !value) {
      setError("Statistic label and value are required.");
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
      label,
      value,
      suffix: form.suffix.trim() || null,
      description: form.description.trim() || null,
      is_visible: form.is_visible,
      sort_order: Number(form.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase.from("statistics").update(payload).eq("id", editingId)
      : await supabase.from("statistics").insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setSuccess(editingId ? "Statistic updated." : "Statistic added.");
    setSaving(false);
    setIsModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);

    await loadStatistics();
  }

  async function toggleVisibility(item: Statistic) {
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
      .from("statistics")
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
        ? "Statistic hidden from the public website."
        : "Statistic published.",
    );

    await loadStatistics();
  }

  async function deleteStatistic(item: Statistic) {
    const confirmed = window.confirm(
      `Delete "${item.label}"? This cannot be undone.`,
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
      .from("statistics")
      .delete()
      .eq("id", item.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setSuccess("Statistic deleted.");
    await loadStatistics();
  }

  return (
    <section className={styles.manager}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>CONTENT MANAGEMENT</span>
          <h1>Statistics</h1>
          <p>Manage the numbers and achievements displayed on the portfolio.</p>
        </div>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Add Statistic
        </button>
      </header>

      <div className={styles.summary}>
        <div className={styles.summaryCard}>
          <span>Total statistics</span>
          <strong>{statistics.length}</strong>
        </div>
        <div className={styles.summaryCard}>
          <span>Published</span>
          <strong>{statistics.filter((item) => item.is_visible).length}</strong>
        </div>
        <div className={styles.summaryCard}>
          <span>Hidden</span>
          <strong>
            {statistics.filter((item) => !item.is_visible).length}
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
            placeholder="Search statistics..."
            aria-label="Search statistics"
          />
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => void loadStatistics()}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading statistics...</div>
      ) : filteredStatistics.length === 0 ? (
        <div className={styles.emptyState}>
          <ChartNoAxesColumnIncreasing size={36} />
          <h2>{search ? "No matching statistics" : "No statistics yet"}</h2>
          <p>
            {search
              ? "Try another search term."
              : "Add your first statistic to get started."}
          </p>
          {!search && (
            <button
              type="button"
              className={styles.primaryButton}
              onClick={openCreateModal}
            >
              <Plus size={17} />
              Add First Statistic
            </button>
          )}
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredStatistics.map((item) => (
            <article className={styles.statCard} key={item.id}>
              <div className={styles.cardTop}>
                <span className={styles.statLabel}>{item.label}</span>
                <span
                  className={item.is_visible ? styles.visible : styles.hidden}
                >
                  {item.is_visible ? "Published" : "Hidden"}
                </span>
              </div>

              <div className={styles.statValue}>
                {item.value}
                <span>{item.suffix}</span>
              </div>

              <p className={styles.description}>
                {item.description || "No description provided."}
              </p>

              <div className={styles.cardFooter}>
                <span>Order: {item.sort_order}</span>
                <div className={styles.actions}>
                  <button
                    type="button"
                    title={item.is_visible ? "Hide" : "Publish"}
                    aria-label={
                      item.is_visible ? "Hide statistic" : "Publish statistic"
                    }
                    onClick={() => void toggleVisibility(item)}
                  >
                    {item.is_visible ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                  <button
                    type="button"
                    title="Edit"
                    aria-label="Edit statistic"
                    onClick={() => openEditModal(item)}
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    aria-label="Delete statistic"
                    className={styles.deleteAction}
                    onClick={() => void deleteStatistic(item)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </article>
          ))}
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
            aria-labelledby="statistic-modal-title"
          >
            <header className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>PORTFOLIO METRICS</span>
                <h2 id="statistic-modal-title">
                  {editingId ? "Edit Statistic" : "Add Statistic"}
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

            <form className={styles.form} onSubmit={handleSubmit}>
              {error && <div className={styles.errorMessage}>{error}</div>}

              <label>
                Statistic label *
                <input
                  value={form.label}
                  onChange={(event) => updateField("label", event.target.value)}
                  placeholder="e.g. Projects Completed"
                  maxLength={120}
                  required
                />
              </label>

              <div className={styles.formGrid}>
                <label>
                  Value *
                  <input
                    value={form.value}
                    onChange={(event) =>
                      updateField("value", event.target.value)
                    }
                    placeholder="e.g. 50"
                    maxLength={40}
                    required
                  />
                </label>

                <label>
                  Suffix
                  <input
                    value={form.suffix}
                    onChange={(event) =>
                      updateField("suffix", event.target.value)
                    }
                    placeholder="e.g. + or %"
                    maxLength={20}
                  />
                </label>
              </div>

              <label>
                Description
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="Briefly describe this achievement..."
                  rows={3}
                  maxLength={300}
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

              <label className={styles.visibilityCheck}>
                <input
                  type="checkbox"
                  checked={form.is_visible}
                  onChange={(event) =>
                    updateField("is_visible", event.target.checked)
                  }
                />
                <span>Display this statistic on the website</span>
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
                      : "Add Statistic"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
