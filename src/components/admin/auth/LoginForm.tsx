"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  Film,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import styles from "./LoginForm.module.css";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setMessage("");

    if (!email.trim() || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data, error: authError } = await supabase.auth.signInWithPassword(
        {
          email: email.trim().toLowerCase(),
          password,
        },
      );

      if (authError || !data.user) {
        setError("Invalid email or password. Please try again.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (
        profileError ||
        !profile ||
        !["admin", "super_admin"].includes(profile.role)
      ) {
        await supabase.auth.signOut();
        setError("This account does not have administrator access.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch (err) {
      console.error("Admin login error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setError("");
    setMessage("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Enter your email address first to reset your password.");
      return;
    }

    try {
      const supabase = createClient();

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        normalizedEmail,
        {
          redirectTo: `${window.location.origin}/admin/reset-password`,
        },
      );

      if (resetError) {
        setError(resetError.message);
        return;
      }

      setMessage(
        "If this email belongs to an account, a password reset link will be sent.",
      );
    } catch (err) {
      console.error("Password reset error:", err);
      setError("Unable to request a password reset. Please try again.");
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.noise} aria-hidden="true" />

      <div className={styles.topbar}>
        <Link
          href="/"
          className={styles.wordmark}
          aria-label="Laksh Portfolio home"
        >
          LAKSH<span>.</span>
        </Link>

        <Link href="/" className={styles.backLink}>
          VIEW PORTFOLIO <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className={styles.layout}>
        <motion.section
          className={styles.intro}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
        >
          <div className={styles.eyebrow}>
            <span className={styles.eyebrowLine} />
            PRIVATE WORKSPACE / 01
          </div>

          <div className={styles.introHeading}>
            <span>BEHIND</span>
            <span>
              THE <em>FRAME.</em>
            </span>
          </div>

          <p className={styles.introText}>
            Every great visual has a story behind it. Manage the projects, films
            and creative work that bring the Laksh portfolio to life.
          </p>

          <div className={styles.introBottom}>
            <div className={styles.frameMark}>
              <Film size={22} strokeWidth={1.5} />
            </div>
            <div>
              <span className={styles.smallLabel}>LAKSH PORTFOLIO</span>
              <p className={styles.smallDescription}>CREATIVE CONTROL ROOM</p>
            </div>
          </div>

          <div className={styles.verticalText}>VIDEO / EDIT / CREATE</div>
          <div className={styles.redAccent} />
        </motion.section>

        <motion.section
          className={styles.loginSection}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12 }}
        >
          <div className={styles.loginCard}>
            <div className={styles.cardTopline}>
              <span>ADMIN ACCESS</span>
              <span className={styles.liveIndicator}>
                <i /> SECURE AREA
              </span>
            </div>

            <div className={styles.loginIcon}>
              <Film size={25} strokeWidth={1.7} />
            </div>

            <p className={styles.cardEyebrow}>WELCOME BACK</p>
            <h1 className={styles.cardTitle}>
              SIGN <span>IN.</span>
            </h1>
            <p className={styles.cardDescription}>
              Enter your credentials to access the portfolio workspace.
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="admin-email">EMAIL ADDRESS</label>
                <div className={styles.inputWrap}>
                  <Mail size={18} />
                  <input
                    id="admin-email"
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                      setMessage("");
                    }}
                    autoComplete="username"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="admin-password">PASSWORD</label>
                <div className={styles.inputWrap}>
                  <LockKeyhole size={18} />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                      setMessage("");
                    }}
                    autoComplete="current-password"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className={styles.visibilityButton}
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className={styles.formMeta}>
                <span className={styles.sessionNote}>
                  <ShieldCheck size={15} /> Protected session
                </span>

                <button
                  type="button"
                  className={styles.forgotButton}
                  onClick={handleForgotPassword}
                  disabled={loading}
                >
                  FORGOT PASSWORD?
                </button>
              </div>

              {error && (
                <p className={styles.errorMessage} role="alert">
                  {error}
                </p>
              )}

              {message && (
                <p className={styles.successMessage} role="status">
                  {message}
                </p>
              )}

              <button
                type="submit"
                className={styles.submitButton}
                disabled={loading}
              >
                <span>{loading ? "AUTHENTICATING..." : "ENTER WORKSPACE"}</span>
                <span className={styles.submitIcon}>
                  {loading ? (
                    <span className={styles.spinner} />
                  ) : (
                    <ArrowUpRight size={20} />
                  )}
                </span>
              </button>
            </form>

            <div className={styles.cardFooter}>
              <span>AUTHENTICATED BY SUPABASE</span>
              <span>ENCRYPTED ACCESS</span>
            </div>
          </div>

          <p className={styles.copyright}>
            © {new Date().getFullYear()} LAKSH PORTFOLIO. ALL RIGHTS RESERVED.
          </p>
        </motion.section>
      </div>
    </main>
  );
}
