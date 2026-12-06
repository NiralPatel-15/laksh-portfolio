"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Mail,
  MailOpen,
  Trash2,
  Eye,
  X,
  MessageSquare,
  Send,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import styles from "./MessagesManager.module.css";

type MessageStatus = "new" | "read" | "replied" | "archived";

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: MessageStatus;
  is_read: boolean;
  admin_notes: string | null;
  replied_at: string | null;
  created_at: string;
  updated_at: string;
};

type FilterType = "all" | MessageStatus | "unread";

const supabase = createClient();

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MessagesManager() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(
    null,
  );
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("contact_messages")
      .select(
        "id,name,email,subject,message,status,is_read,admin_notes,replied_at,created_at,updated_at",
      )
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setMessages([]);
    } else {
      setMessages((data ?? []) as ContactMessage[]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data, error: fetchError } = await supabase
        .from("contact_messages")
        .select(
          "id,name,email,subject,message,status,is_read,admin_notes,replied_at,created_at,updated_at",
        )
        .order("created_at", { ascending: false });

      if (!active) return;

      if (fetchError) {
        setError(fetchError.message);
        setMessages([]);
      } else {
        setMessages((data ?? []) as ContactMessage[]);
      }

      setLoading(false);
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  const unreadCount = messages.filter((item) => !item.is_read).length;
  const newCount = messages.filter((item) => item.status === "new").length;
  const repliedCount = messages.filter(
    (item) => item.status === "replied",
  ).length;

  const filteredMessages = useMemo(() => {
    const term = search.trim().toLowerCase();

    return messages.filter((item) => {
      const matchesSearch =
        !term ||
        [item.name, item.email, item.subject ?? "", item.message]
          .join(" ")
          .toLowerCase()
          .includes(term);

      const matchesFilter =
        filter === "all" ||
        (filter === "unread" && !item.is_read) ||
        item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [messages, search, filter]);

  async function updateMessage(
    id: string,
    updates: Partial<ContactMessage>,
    successText: string,
  ) {
    setError("");
    setSuccess("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setError("Your session has expired. Please log in again.");
      return false;
    }

    const { error: updateError } = await supabase
      .from("contact_messages")
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
      return false;
    }

    setSuccess(successText);
    await loadMessages();

    return true;
  }

  async function openMessage(item: ContactMessage) {
    setSelectedMessage(item);
    setNotes(item.admin_notes ?? "");
    setError("");
    setSuccess("");

    if (!item.is_read) {
      const updated = await updateMessage(
        item.id,
        { is_read: true, status: item.status === "new" ? "read" : item.status },
        "Message marked as read.",
      );

      if (updated) {
        setSelectedMessage((current) =>
          current?.id === item.id
            ? {
                ...current,
                is_read: true,
                status: current.status === "new" ? "read" : current.status,
              }
            : current,
        );
      }
    }
  }

  async function changeStatus(item: ContactMessage, status: MessageStatus) {
    const updated = await updateMessage(
      item.id,
      {
        status,
        is_read: status === "new" ? false : true,
        ...(status === "replied"
          ? { replied_at: new Date().toISOString() }
          : {}),
      },
      `Message status changed to ${status}.`,
    );

    if (updated && selectedMessage?.id === item.id) {
      setSelectedMessage((current) =>
        current
          ? {
              ...current,
              status,
              is_read: status !== "new",
              ...(status === "replied"
                ? { replied_at: new Date().toISOString() }
                : {}),
            }
          : current,
      );
    }
  }

  async function saveNotes() {
    if (!selectedMessage) return;

    const updated = await updateMessage(
      selectedMessage.id,
      { admin_notes: notes.trim() || null },
      "Internal notes saved.",
    );

    if (updated) {
      setSelectedMessage((current) =>
        current ? { ...current, admin_notes: notes.trim() || null } : current,
      );
    }
  }

  async function deleteMessage(item: ContactMessage) {
    const confirmed = window.confirm(
      `Permanently delete the message from ${item.name}?`,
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
      .from("contact_messages")
      .delete()
      .eq("id", item.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    if (selectedMessage?.id === item.id) {
      setSelectedMessage(null);
    }

    setSuccess("Message deleted.");
    await loadMessages();
  }

  function replyToMessage(item: ContactMessage) {
    const subject = encodeURIComponent(
      item.subject ? `Re: ${item.subject}` : "Re: Your message",
    );
    const body = encodeURIComponent(
      `Hi ${item.name},\n\nThank you for contacting me.\n\n`,
    );

    window.location.href = `mailto:${item.email}?subject=${subject}&body=${body}`;

    void changeStatus(item, "replied");
  }

  return (
    <section className={styles.manager}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>COMMUNICATION MANAGEMENT</span>
          <h1>Messages</h1>
          <p>Manage enquiries received through the portfolio contact form.</p>
        </div>

        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => void loadMessages()}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {error && <div className={styles.errorMessage}>{error}</div>}
      {success && <div className={styles.successMessage}>{success}</div>}

      <div className={styles.summary}>
        <article className={styles.summaryCard}>
          <span>Total messages</span>
          <strong>{messages.length}</strong>
        </article>
        <article className={styles.summaryCard}>
          <span>Unread</span>
          <strong>{unreadCount}</strong>
        </article>
        <article className={styles.summaryCard}>
          <span>New</span>
          <strong>{newCount}</strong>
        </article>
        <article className={styles.summaryCard}>
          <span>Replied</span>
          <strong>{repliedCount}</strong>
        </article>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email or message..."
            aria-label="Search messages"
          />
        </div>

        <select
          className={styles.filterSelect}
          value={filter}
          onChange={(event) => setFilter(event.target.value as FilterType)}
          aria-label="Filter messages"
        >
          <option value="all">All messages</option>
          <option value="unread">Unread</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading messages...</div>
      ) : filteredMessages.length === 0 ? (
        <div className={styles.emptyState}>
          <MessageSquare size={36} />
          <h2>No messages found</h2>
          <p>
            {search || filter !== "all"
              ? "Try changing your search or filter."
              : "Messages submitted through your contact form will appear here."}
          </p>
        </div>
      ) : (
        <div className={styles.messageList}>
          {filteredMessages.map((item) => (
            <article
              className={`${styles.messageCard} ${
                !item.is_read ? styles.unreadCard : ""
              }`}
              key={item.id}
            >
              <div className={styles.messageIcon}>
                {item.is_read ? <MailOpen size={19} /> : <Mail size={19} />}
              </div>

              <div className={styles.messageContent}>
                <div className={styles.messageTop}>
                  <strong>{item.name}</strong>
                  <span className={styles.date}>
                    {formatDate(item.created_at)}
                  </span>
                </div>

                <a className={styles.email} href={`mailto:${item.email}`}>
                  {item.email}
                </a>

                <h3>{item.subject || "New portfolio enquiry"}</h3>
                <p>{item.message}</p>

                <div className={styles.messageFooter}>
                  <span className={`${styles.status} ${styles[item.status]}`}>
                    {item.status}
                  </span>

                  {!item.is_read && (
                    <span className={styles.unreadLabel}>Unread</span>
                  )}

                  <div className={styles.actions}>
                    <button
                      type="button"
                      onClick={() => void openMessage(item)}
                      title="View message"
                      aria-label="View message"
                    >
                      <Eye size={16} />
                      View
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void changeStatus(item, item.is_read ? "new" : "read")
                      }
                      title={item.is_read ? "Mark unread" : "Mark read"}
                      aria-label={item.is_read ? "Mark unread" : "Mark read"}
                    >
                      {item.is_read ? (
                        <Mail size={16} />
                      ) : (
                        <MailOpen size={16} />
                      )}
                    </button>

                    <button
                      type="button"
                      className={styles.deleteAction}
                      onClick={() => void deleteMessage(item)}
                      title="Delete message"
                      aria-label="Delete message"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedMessage && (
        <div
          className={styles.modalBackdrop}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedMessage(null);
            }
          }}
        >
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-modal-title"
          >
            <header className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>INCOMING ENQUIRY</span>
                <h2 id="message-modal-title">Message Details</h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedMessage(null)}
                aria-label="Close message"
              >
                <X size={20} />
              </button>
            </header>

            <div className={styles.detail}>
              <div className={styles.detailRow}>
                <span>From</span>
                <strong>{selectedMessage.name}</strong>
              </div>
              <div className={styles.detailRow}>
                <span>Email</span>
                <a href={`mailto:${selectedMessage.email}`}>
                  {selectedMessage.email}
                </a>
              </div>
              <div className={styles.detailRow}>
                <span>Subject</span>
                <strong>
                  {selectedMessage.subject || "No subject provided"}
                </strong>
              </div>
              <div className={styles.detailRow}>
                <span>Received</span>
                <strong>{formatDate(selectedMessage.created_at)}</strong>
              </div>

              <div className={styles.fullMessage}>
                <span>Message</span>
                <p>{selectedMessage.message}</p>
              </div>

              <label className={styles.notesField}>
                Internal notes
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={3}
                  placeholder="Add private notes about this enquiry..."
                />
              </label>

              <label className={styles.statusField}>
                Message status
                <select
                  value={selectedMessage.status}
                  onChange={(event) =>
                    void changeStatus(
                      selectedMessage,
                      event.target.value as MessageStatus,
                    )
                  }
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                  <option value="archived">Archived</option>
                </select>
              </label>

              <footer className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => void saveNotes()}
                >
                  Save Notes
                </button>

                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={() => replyToMessage(selectedMessage)}
                >
                  <Send size={16} />
                  Reply by Email
                </button>
              </footer>

              <p className={styles.replyNote}>
                Reply by Email opens your default email application. Actual
                email sending through EmailJS will be connected in the next
                step.
              </p>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
