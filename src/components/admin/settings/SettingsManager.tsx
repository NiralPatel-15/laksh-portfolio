"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Save,
  RefreshCw,
  Globe,
  Search,
  Image as ImageIcon,
  Palette,
  Settings2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./SettingsManager.module.css";

type SiteSettings = {
  id?: string;
  site_title: string;
  site_description: string;
  site_keywords: string[];
  logo: string;
  favicon: string;
  og_image: string;
  primary_color: string;
  secondary_color: string;
  footer_text: string;
  copyright_text: string;
  google_analytics_id: string;
  maintenance_mode: boolean;
};

const initialSettings: SiteSettings = {
  site_title: "",
  site_description: "",
  site_keywords: [],
  logo: "",
  favicon: "",
  og_image: "",
  primary_color: "#FF0000",
  secondary_color: "#282828",
  footer_text: "",
  copyright_text: "",
  google_analytics_id: "",
  maintenance_mode: false,
};

export default function SettingsManager() {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [keywordsText, setKeywordsText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recordExists, setRecordExists] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success",
  );

  
  const fetchSettings = useCallback(async (): Promise<SiteSettings | null> => {
    const supabase = createClient();

    const { data, error } = await supabase
      .from("site_settings")
      .select(
        "id,site_title,site_description,site_keywords,logo,favicon,og_image,primary_color,secondary_color,footer_text,copyright_text,google_analytics_id,maintenance_mode",
      )
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) throw error;

    if (!data) return null;

    return {
      id: data.id,
      site_title: data.site_title ?? "",
      site_description: data.site_description ?? "",
      site_keywords: data.site_keywords ?? [],
      logo: data.logo ?? "",
      favicon: data.favicon ?? "",
      og_image: data.og_image ?? "",
      primary_color: data.primary_color ?? "#FF0000",
      secondary_color: data.secondary_color ?? "#282828",
      footer_text: data.footer_text ?? "",
      copyright_text: data.copyright_text ?? "",
      google_analytics_id: data.google_analytics_id ?? "",
      maintenance_mode: data.maintenance_mode ?? false,
    };
  }, []);

  const applySettings = (loaded: SiteSettings | null) => {
    if (loaded) {
      setSettings(loaded);
      setKeywordsText(loaded.site_keywords.join(", "));
      setRecordExists(true);
    } else {
      setSettings(initialSettings);
      setKeywordsText("");
      setRecordExists(false);
    }
  };

  const loadSettings = async () => {
    setLoading(true);
    setMessage("");

    try {
      const loaded = await fetchSettings();
      applySettings(loaded);
    } catch (error) {
      console.error("Settings load error:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not load website settings.",
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    fetchSettings()
      .then((loaded) => {
        if (cancelled) return;
        applySettings(loaded);
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        console.error("Settings load error:", error);
        setMessage(
          error instanceof Error
            ? error.message
            : "Could not load website settings.",
        );
        setMessageType("error");
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetchSettings]);


  const updateField = <K extends keyof SiteSettings>(
    field: K,
    value: SiteSettings[K],
  ) => {
    setSettings((current) => ({ ...current, [field]: value }));
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const supabase = createClient();

      const payload = {
        site_title: settings.site_title.trim(),
        site_description: settings.site_description.trim(),
        site_keywords: keywordsText
          .split(",")
          .map((keyword) => keyword.trim())
          .filter(Boolean),
        logo: settings.logo.trim(),
        favicon: settings.favicon.trim(),
        og_image: settings.og_image.trim(),
        primary_color: settings.primary_color,
        secondary_color: settings.secondary_color,
        footer_text: settings.footer_text.trim(),
        copyright_text: settings.copyright_text.trim(),
        google_analytics_id: settings.google_analytics_id.trim(),
        maintenance_mode: settings.maintenance_mode,
        updated_at: new Date().toISOString(),
      };

      const result =
        recordExists && settings.id
          ? await supabase
              .from("site_settings")
              .update(payload)
              .eq("id", settings.id)
              .select("id")
              .single()
          : await supabase
              .from("site_settings")
              .insert(payload)
              .select("id")
              .single();

      if (result.error) throw result.error;

      setSettings((current) => ({ ...current, id: result.data.id }));
      setRecordExists(true);
      setMessage("Website settings saved successfully.");
      setMessageType("success");
    } catch (error) {
      console.error("Settings save error:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not save website settings.",
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <RefreshCw size={22} className={styles.spin} />
        <p>Loading website settings...</p>
      </div>
    );
  }

  return (
    <div className={styles.manager}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>CONFIGURATION / WEBSITE</span>
          <h1>Website Settings</h1>
          <p>Manage your portfolio identity, appearance and SEO information.</p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          onClick={() => void loadSettings()}
          disabled={saving}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {message && (
        <div
          className={`${styles.notice} ${
            messageType === "success" ? styles.success : styles.error
          }`}
          role="status"
        >
          {messageType === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSave} className={styles.form}>
        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <div className={styles.panelIcon}>
              <Globe size={19} />
            </div>
            <div>
              <h2>Website Identity</h2>
              <p>Basic information displayed across your website.</p>
            </div>
          </div>

          <div className={styles.fields}>
            <label className={styles.field}>
              <span>Website title</span>
              <input
                value={settings.site_title}
                onChange={(e) => updateField("site_title", e.target.value)}
                placeholder="Laksh Yadav — Video Editor"
                maxLength={150}
              />
            </label>

            <label className={styles.field}>
              <span>Website description</span>
              <textarea
                value={settings.site_description}
                onChange={(e) =>
                  updateField("site_description", e.target.value)
                }
                placeholder="A short introduction to the portfolio..."
                rows={4}
                maxLength={500}
              />
            </label>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <div className={styles.panelIcon}>
              <ImageIcon size={19} />
            </div>
            <div>
              <h2>Brand Assets</h2>
              <p>Provide publicly accessible image URLs for your brand.</p>
            </div>
          </div>

          <div className={styles.fields}>
            <label className={styles.field}>
              <span>Logo URL</span>
              <input
                type="url"
                value={settings.logo}
                onChange={(e) => updateField("logo", e.target.value)}
                placeholder="https://..."
              />
            </label>

            <label className={styles.field}>
              <span>Favicon URL</span>
              <input
                type="url"
                value={settings.favicon}
                onChange={(e) => updateField("favicon", e.target.value)}
                placeholder="https://..."
              />
            </label>

            <label className={styles.field}>
              <span>Social sharing image (OG image) URL</span>
              <input
                type="url"
                value={settings.og_image}
                onChange={(e) => updateField("og_image", e.target.value)}
                placeholder="https://..."
              />
            </label>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <div className={styles.panelIcon}>
              <Search size={19} />
            </div>
            <div>
              <h2>SEO Settings</h2>
              <p>Help search engines understand your portfolio.</p>
            </div>
          </div>

          <div className={styles.fields}>
            <label className={styles.field}>
              <span>SEO keywords</span>
              <textarea
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="Video editor, filmmaker, motion graphics..."
                rows={3}
              />
              <small>Separate keywords with commas.</small>
            </label>

            <label className={styles.field}>
              <span>Google Analytics Measurement ID</span>
              <input
                value={settings.google_analytics_id}
                onChange={(e) =>
                  updateField("google_analytics_id", e.target.value)
                }
                placeholder="G-XXXXXXXXXX"
              />
            </label>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <div className={styles.panelIcon}>
              <Palette size={19} />
            </div>
            <div>
              <h2>Appearance</h2>
              <p>Configure the brand colors used by your website.</p>
            </div>
          </div>

          <div className={styles.colorGrid}>
            <label className={styles.colorField}>
              <span>Primary color</span>
              <div className={styles.colorControl}>
                <input
                  type="color"
                  value={settings.primary_color}
                  onChange={(e) => updateField("primary_color", e.target.value)}
                />
                <input
                  value={settings.primary_color}
                  onChange={(e) => updateField("primary_color", e.target.value)}
                  pattern="^#[0-9A-Fa-f]{6}$"
                  aria-label="Primary color hex value"
                />
              </div>
            </label>

            <label className={styles.colorField}>
              <span>Secondary color</span>
              <div className={styles.colorControl}>
                <input
                  type="color"
                  value={settings.secondary_color}
                  onChange={(e) =>
                    updateField("secondary_color", e.target.value)
                  }
                />
                <input
                  value={settings.secondary_color}
                  onChange={(e) =>
                    updateField("secondary_color", e.target.value)
                  }
                  pattern="^#[0-9A-Fa-f]{6}$"
                  aria-label="Secondary color hex value"
                />
              </div>
            </label>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeading}>
            <div className={styles.panelIcon}>
              <Settings2 size={19} />
            </div>
            <div>
              <h2>Footer & Site Controls</h2>
              <p>Manage footer content and maintenance availability.</p>
            </div>
          </div>

          <div className={styles.fields}>
            <label className={styles.field}>
              <span>Footer text</span>
              <textarea
                value={settings.footer_text}
                onChange={(e) => updateField("footer_text", e.target.value)}
                placeholder="A short footer message..."
                rows={3}
              />
            </label>

            <label className={styles.field}>
              <span>Copyright text</span>
              <input
                value={settings.copyright_text}
                onChange={(e) => updateField("copyright_text", e.target.value)}
                placeholder="© 2026 Laksh Yadav. All rights reserved."
              />
            </label>
          </div>

          <label className={styles.maintenance}>
            <span>
              <strong>Maintenance mode</strong>
              <small>
                Enable this to mark the website as under maintenance. This
                setting does not automatically block public visitors yet.
              </small>
            </span>
            <input
              type="checkbox"
              checked={settings.maintenance_mode}
              onChange={(e) =>
                updateField("maintenance_mode", e.target.checked)
              }
            />
          </label>
        </section>

        <div className={styles.actions}>
          <span className={styles.saveHint}>
            Changes are saved to your Supabase database.
          </span>
          <button type="submit" className={styles.saveButton} disabled={saving}>
            {saving ? (
              <RefreshCw size={17} className={styles.spin} />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
