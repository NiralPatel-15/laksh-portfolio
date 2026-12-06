"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Video,
  Brain,
  ChartNoAxesCombined,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  UserRound,
  MessageSquareQuote,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import styles from "./AdminShell.module.css";

const navigation = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Thumbnail", href: "/admin/portfolio", icon: BriefcaseBusiness },
  { label: "Videos", href: "/admin/videos", icon: Video },
  { label: "Skills", href: "/admin/skills", icon: Brain },
  {
    label: "Testimonials",
    href: "/admin/testimonials",
    icon: MessageSquareQuote,
  },
  { label: "Statistics", href: "/admin/statistics", icon: ChartNoAxesCombined },
  { label: "Messages", href: "/admin/messages", icon: MessageSquare },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Keep the login page outside the dashboard layout.
  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    return <>{children}</>;
  }

  const currentPage =
    navigation.find((item) => item.href === pathname)?.label ?? "Dashboard";

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      setLoggingOut(false);
      return;
    }

    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className={styles.shell}>
      {sidebarOpen && (
        <button
          className={styles.overlay}
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ""}`}
      >
        <Link href="/admin" className={styles.brand}>
          <span className={styles.brandMark}>L.</span>
          <span className={styles.brandText}>
            LAKSH
            <small>STUDIO ADMIN</small>
          </span>
        </Link>

        <div className={styles.sidebarLabel}>WORKSPACE</div>

        <nav className={styles.navigation}>
          {navigation.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`${styles.navLink} ${
                  active ? styles.navActive : ""
                }`}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>
                {active && <span className={styles.activeIndicator} />}
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <Link href="/" target="_blank" className={styles.websiteLink}>
            <ExternalLink size={17} />
            <span>View Website</span>
          </Link>

          <button
            className={styles.logoutButton}
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={18} />
            <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.topbar}>
          <button
            className={styles.menuButton}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <div className={styles.breadcrumb}>
            <span>Workspace</span>
            <span className={styles.breadcrumbDivider}>/</span>
            <strong>{currentPage}</strong>
          </div>

          <div className={styles.topbarRight}>
            <span className={styles.adminLabel}>ADMINISTRATOR</span>
            <div className={styles.avatar}>
              <UserRound size={19} />
            </div>
          </div>
        </header>

        <main className={styles.content}>{children}</main>

        <footer className={styles.footer}>
          <span>© {new Date().getFullYear()} Laksh Portfolio</span>
          <span>ADMIN CONTROL PANEL</span>
        </footer>
      </div>

      <button
        className={`${styles.closeButton} ${
          sidebarOpen ? styles.closeButtonVisible : ""
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-label="Close navigation"
      >
        <X size={20} />
      </button>
    </div>
  );
}
