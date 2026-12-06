import Link from "next/link";
import {
  BriefcaseBusiness,
  Video,
  Brain,
  MessageSquare,
  ArrowUpRight,
  Clock3,
  FolderKanban,
  Settings,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import styles from "./dashboard.module.css";

export const dynamic = "force-dynamic";

type RecentMessage = {
  id: string;
  name?: string | null;
  email?: string | null;
  message?: string | null;
  created_at?: string | null;
  [key: string]: unknown;
};

function formatDate(value?: string | null) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    projectsResult,
    videosResult,
    skillsResult,
    messagesResult,
    recentMessagesResult,
  ] = await Promise.all([
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase.from("videos").select("*", { count: "exact", head: true }),
    supabase.from("skills").select("*", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const stats = [
    {
      label: "Total Projects",
      value: projectsResult.count ?? 0,
      icon: BriefcaseBusiness,
      description: "Portfolio projects",
      href: "/admin/portfolio",
    },
    {
      label: "Total Videos",
      value: videosResult.count ?? 0,
      icon: Video,
      description: "Video content",
      href: "/admin/videos",
    },
    {
      label: "Total Skills",
      value: skillsResult.count ?? 0,
      icon: Brain,
      description: "Listed skills",
      href: "/admin/skills",
    },
    {
      label: "Total Messages",
      value: messagesResult.count ?? 0,
      icon: MessageSquare,
      description: "Contact enquiries",
      href: "/admin/messages",
    },
  ];

  const queryErrors = [
    projectsResult.error,
    videosResult.error,
    skillsResult.error,
    messagesResult.error,
    recentMessagesResult.error,
  ].filter(Boolean);

  const recentMessages = (recentMessagesResult.data ?? []) as RecentMessage[];

  const quickActions = [
    {
      label: "Manage Portfolio",
      description: "Create and update projects",
      icon: FolderKanban,
      href: "/admin/portfolio",
    },
    {
      label: "Manage Videos",
      description: "Update showreels and videos",
      icon: Video,
      href: "/admin/videos",
    },
    {
      label: "Manage Skills",
      description: "Update creative capabilities",
      icon: Brain,
      href: "/admin/skills",
    },
    {
      label: "Website Settings",
      description: "Configure portfolio details",
      icon: Settings,
      href: "/admin/settings",
    },
  ];

  return (
    <div className={styles.dashboard}>
      <section className={styles.welcome}>
        <div>
          <span className={styles.eyebrow}>STUDIO CONTROL CENTER</span>
          <h1>Dashboard Overview</h1>
          <p>
            Welcome back,{" "}
            {user?.user_metadata?.full_name || user?.email || "Admin"}. Here&#39;s
            what&#39;s happening with your portfolio.
          </p>
        </div>

        <Link href="/" target="_blank" className={styles.viewSite}>
          View Website <ArrowUpRight size={17} />
        </Link>
      </section>

      {queryErrors.length > 0 && (
        <div className={styles.errorNotice}>
          Some dashboard information could not be loaded. Check your Supabase
          table permissions and column configuration.
        </div>
      )}

      <section className={styles.statsGrid}>
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Link href={item.href} key={item.label} className={styles.statCard}>
              <div className={styles.statTop}>
                <span className={styles.statIcon}>
                  <Icon size={21} />
                </span>
                <ArrowUpRight size={17} className={styles.statArrow} />
              </div>

              <div className={styles.statValue}>{item.value}</div>
              <div className={styles.statLabel}>{item.label}</div>
              <div className={styles.statDescription}>{item.description}</div>
            </Link>
          );
        })}
      </section>

      <section className={styles.contentGrid}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <span className={styles.eyebrow}>INBOX</span>
              <h2>Recent Messages</h2>
            </div>

            <Link href="/admin/messages" className={styles.textLink}>
              View all <ArrowUpRight size={15} />
            </Link>
          </div>

          {recentMessagesResult.error ? (
            <div className={styles.emptyState}>
              Unable to load messages. Check the contact_messages table.
            </div>
          ) : recentMessages.length === 0 ? (
            <div className={styles.emptyState}>
              <MessageSquare size={27} />
              <strong>No messages yet</strong>
              <span>New contact enquiries will appear here.</span>
            </div>
          ) : (
            <div className={styles.messageList}>
              {recentMessages.map((message, index) => (
                <div className={styles.messageItem} key={message.id || index}>
                  <div className={styles.messageAvatar}>
                    {(message.name || message.email || "U")
                      .toString()
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className={styles.messageDetails}>
                    <strong>{message.name || "Unknown sender"}</strong>
                    <span>{message.email || "No email provided"}</span>
                    <p>{message.message || "No message content"}</p>
                  </div>

                  <span className={styles.messageDate}>
                    {formatDate(message.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <span className={styles.eyebrow}>SHORTCUTS</span>
              <h2>Quick Actions</h2>
            </div>
          </div>

          <div className={styles.actionList}>
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <Link
                  href={action.href}
                  key={action.label}
                  className={styles.actionItem}
                >
                  <span className={styles.actionIcon}>
                    <Icon size={19} />
                  </span>

                  <span className={styles.actionText}>
                    <strong>{action.label}</strong>
                    <small>{action.description}</small>
                  </span>

                  <ArrowUpRight size={17} className={styles.actionArrow} />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className={styles.bottomNote}>
        <div className={styles.bottomIcon}>
          <Clock3 size={20} />
        </div>
        <div>
          <strong>Your studio, one workspace.</strong>
          <p>
            Manage your creative work, showcase projects and keep track of
            incoming enquiries from here.
          </p>
        </div>
      </section>
    </div>
  );
}
