import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import Sidebar, { NAV_ITEMS } from "./Sidebar";
import Header from "./Header";

export default function Layout({ title = "Dashboard", subtitle = "", children }) {
  const router = useRouter();
  const active = router.pathname;
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <Head>
        <title>{`${title} — APEX AI Fitness`}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="app-shell">
        <Sidebar
          active={active}
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
        />

        <div className="content-area">
          <Header
            title={title}
            subtitle={subtitle}
            onMenuClick={() => setDrawerOpen(true)}
          />
          <main className="main">{children}</main>
        </div>

        <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`bottom-nav-item ${active === item.href ? "active" : ""}`}
            >
              <span className="bottom-nav-icon">{item.icon}</span>
              <span className="bottom-nav-label">
                {item.label.split(" ")[0]}
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
