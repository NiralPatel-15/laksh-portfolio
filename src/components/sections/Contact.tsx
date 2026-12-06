"use client";

import React, { FormEvent, useState } from "react";
import emailjs from "@emailjs/browser";
import { createClient } from "@/lib/supabase/client";

type Feedback = {
  type: "success" | "error" | "warning";
  message: string;
};

// Name: letters with spaces, hyphens and apostrophes allowed.
const NAME_REGEX = /^\p{L}+(?:[ '\u2019-]\p{L}+)*$/u;

// Standard email format with a dotted domain.
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

// Count actual letters in a message.
const LETTER_REGEX = /\p{L}/gu;

const Contact = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();
    const projectType = String(formData.get("project_type") || "").trim();
    const budget = String(formData.get("budget") || "").trim();

    // Normalize multiple spaces and line breaks in the message.
    const message = String(formData.get("message") || "")
      .trim()
      .replace(/\s+/g, " ");

    // 1. Required fields.
    if (!name || !email || !projectType || !budget || !message) {
      setFeedback({
        type: "error",
        message: "Please complete all fields before submitting.",
      });
      return;
    }

    // 2. Name validation.
    if (name.length < 2 || name.length > 100) {
      setFeedback({
        type: "error",
        message: "Name must contain between 2 and 100 characters.",
      });
      return;
    }

    if (!NAME_REGEX.test(name)) {
      setFeedback({
        type: "error",
        message:
          "Please enter a valid name using letters only. Numbers and special characters are not allowed.",
      });
      return;
    }

    // 3. Email validation.
    if (email.length > 254 || !EMAIL_REGEX.test(email)) {
      setFeedback({
        type: "error",
        message: "Please enter a valid email address, such as name@gmail.com.",
      });
      return;
    }

    // 4. Message length validation.
    if (message.length < 30) {
      setFeedback({
        type: "error",
        message: "Please write at least 30 characters describing your project.",
      });
      return;
    }

    if (message.length > 2000) {
      setFeedback({
        type: "error",
        message: "Your message cannot exceed 2000 characters.",
      });
      return;
    }

    // 5. Basic message-quality checks.
    // These reject short keyboard-smash messages such as "nkin..."
    // but cannot prove that a message is genuinely meaningful.
    const words = message.match(/[\p{L}\p{N}]+/gu) || [];
    const letters = message.match(LETTER_REGEX) || [];
    const letterCount = letters.length;
    const vowelCount = (message.match(/[aeiouy]/gi) || []).length;
    const uniqueLetters = new Set(
      letters.map((letter) => letter.toLowerCase()),
    );

    if (words.length < 3 || letterCount < 20) {
      setFeedback({
        type: "error",
        message:
          "Please describe your project in at least 3 words and 20 letters.",
      });
      return;
    }

    if (vowelCount < 4 || vowelCount / Math.max(letterCount, 1) < 0.15) {
      setFeedback({
        type: "error",
        message:
          "Your message doesn't look like a readable sentence. Please describe what you need.",
      });
      return;
    }

    if (uniqueLetters.size < 5 || /(.)\1{3,}/iu.test(message)) {
      setFeedback({
        type: "error",
        message:
          "Please enter a genuine project message, not repeated characters.",
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      // 6. Save the message in Supabase.
      const supabase = createClient();

      const { error: databaseError } = await supabase
        .from("contact_messages")
        .insert({
          name,
          email,
          subject: `Project inquiry - ${projectType}`,
          project_type: projectType,
          budget,
          message,
          status: "new",
          is_read: false,
        });

      if (databaseError) {
        console.error("Supabase contact submission error:", databaseError);

        setFeedback({
          type: "error",
          message:
            "We couldn't save your message. Please try again in a moment.",
        });
        return;
      }

      // Message has been saved successfully.
      form.reset();

      // 7. Send admin notification using EmailJS.
      const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
      const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

      if (!serviceId || !templateId || !publicKey) {
        console.error("EmailJS environment variables are missing.");

        setFeedback({
          type: "warning",
          message:
            "Your message was saved successfully, but the email notification is not configured. Laksh can still view your message in the admin dashboard.",
        });
        return;
      }

      try {
        await emailjs.send(
          serviceId,
          templateId,
          {
            name,
            email,
            project_type: projectType,
            budget,
            message,
            time: new Date().toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "Asia/Kolkata",
            }),
          },
          {
            publicKey,
          },
        );

        setFeedback({
          type: "success",
          message:
            "Thank you! Your message has been sent successfully. Laksh will get back to you soon.",
        });
      } catch (emailError) {
        console.error("EmailJS notification error:", emailError);

        setFeedback({
          type: "warning",
          message:
            "Your message was saved successfully, but the email notification could not be sent. Laksh can still view your message in the admin dashboard.",
        });
      }
    } catch (error) {
      console.error("Contact form error:", error);

      setFeedback({
        type: "error",
        message:
          "Something went wrong while submitting your message. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section id="contact">
      <div className="section-inner">
        <div className="section-label reveal">Contact</div>

        <h2 className="section-heading reveal">
          LET&apos;S
          <br />
          <span style={{ color: "var(--red)" }}>WORK</span>
          <br />
          TOGETHER
        </h2>

        <div className="contact-grid">
          {/* LEFT */}
          <div className="reveal">
            <h3>Get In Touch</h3>

            <p>
              Have a project in mind? Whether it&apos;s a YouTube video, a
              thumbnail design, or a complete channel rebrand — I&apos;m here to
              make it happen.
            </p>

            <div className="social-links">
              {[
                {
                  name: "Instagram",
                  href: "https://www.instagram.com/l4ksh.edits/",
                  path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
                },
                {
                  name: "YouTube",
                  href: "https://youtube.com/@l4k5h718",
                  path: "M23.495 6.205a3.007 3.007 0 00-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 00.527 6.205a31.247 31.247 0 00-.522 5.805 31.247 31.247 0 00.522 5.783 3.007 3.007 0 002.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 002.088-2.088 31.247 31.247 0 00.5-5.783 31.247 31.247 0 00-.5-5.805zM9.609 15.601V8.408l6.264 3.602z",
                },
              ].map((s) => (
                <a
                  href={s.href}
                  className="social-link"
                  key={s.name}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit Laksh on ${s.name}`}
                >
                  <div className="social-icon">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={s.path} />
                    </svg>
                  </div>
                  {s.name}
                </a>
              ))}
            </div>
          </div>

          {/* FORM */}
          <form className="contact-form reveal" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="contact-name">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  className="form-input"
                  placeholder="Your name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-email">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  className="form-input"
                  placeholder="your@email.com"
                  autoComplete="email"
                  maxLength={254}
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="contact-project">
                  Project Type
                </label>
                <select
                  id="contact-project"
                  name="project_type"
                  className="form-select"
                  required
                  defaultValue=""
                  disabled={isSubmitting}
                >
                  <option value="" disabled>
                    Select type...
                  </option>
                  <option value="Reel Editing">Reel Editing</option>
                  <option value="Video Editing">Video Editing</option>
                  <option value="Thumbnail Design">Thumbnail Design</option>
                  <option value="Logo Design">Logo Design</option>
                  <option value="Full Package">Full Package</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-budget">
                  Budget
                </label>
                <select
                  id="contact-budget"
                  name="budget"
                  className="form-select"
                  required
                  defaultValue=""
                  disabled={isSubmitting}
                >
                  <option value="" disabled>
                    Select budget...
                  </option>

                  <option value="Under ₹1,000">Under ₹1,000</option>
                  <option value="₹1,000 – ₹3,000">₹1,000 – ₹3,000</option>
                  <option value="₹3,000 – ₹7,000">₹3,000 – ₹7,000</option>
                  <option value="₹7,000 – ₹15,000">₹7,000 – ₹15,000</option>
                  <option value="₹15,000 – ₹30,000">₹15,000 – ₹30,000</option>
                  <option value="₹30,000+">₹30,000+</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="contact-message">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                className="form-textarea"
                placeholder="Tell me about your project..."
                minLength={20}
                maxLength={5000}
                required
                disabled={isSubmitting}
              />
            </div>

            {feedback && (
              <div
                role={feedback.type === "error" ? "alert" : "status"}
                aria-live="polite"
                style={{
                  marginTop: "12px",
                  marginBottom: "16px",
                  padding: "12px 15px",
                  borderRadius: "6px",
                  fontSize: "14px",
                  lineHeight: 1.6,
                  color:
                    feedback.type === "success"
                      ? "#166534"
                      : feedback.type === "warning"
                        ? "#92400e"
                        : "#b91c1c",
                  background:
                    feedback.type === "success"
                      ? "#dcfce7"
                      : feedback.type === "warning"
                        ? "#fef3c7"
                        : "#fee2e2",
                }}
              >
                {feedback.message}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              style={{ alignSelf: "flex-start" }}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? "Sending..." : "Send Message →"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
