import Link from "next/link";
import { logout } from "@/server/auth-actions";
import type { SessionUser } from "@/lib/types";
import { ThemeToggle } from "@/components/theme-toggle";

const DESK_LINKS = [
  ["Today", "/today"],
  ["Words", "/words"],
  ["Cards", "/cards"],
  ["Week", "/week"],
  ["Calendar", "/calendar"],
  ["Kept lines", "/kept"],
  ["Refused", "/refused"],
  ["Export", "/export"],
  ["Guide", "/guide"],
  ["Notices", "/notices"],
  ["Profile", "/profile"],
  ["Settings", "/settings"],
] as const;

const ADMIN_LINKS = [
  ["Overview", "/admin"],
  ["Words", "/admin/words"],
  ["Cards", "/admin/cards"],
  ["Accounts", "/admin/users"],
  ["Roles", "/admin/roles"],
  ["Permissions", "/admin/permissions"],
  ["Jobs", "/admin/jobs"],
  ["Audit", "/admin/audit"],
  ["Settings", "/admin/settings"],
  ["Journal", "/admin/blog"],
  ["Notices", "/admin/notices"],
  ["Messages", "/admin/contacts"],
  ["Quotes", "/admin/testimonials"],
  ["Pricing", "/admin/pricing"],
  ["Papers", "/admin/papers"],
  ["Charts", "/admin/charts"],
] as const;

export function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="grove-header">
      <div className="grove-inner">
        <Link href="/" className="brand">
          Trusted Word
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link href="/how-it-works">How it works</Link>
          <Link href="/the-card">The card</Link>
          <Link href="/blog">Journal</Link>
          <Link href="/pricing">Pricing</Link>
          {user ? <Link href="/today">Today</Link> : null}
          {user && (user.role === "ADMIN" || user.role === "STAFF") ? <Link href="/admin">Admin</Link> : null}
          {user ? (
            <form action={logout}>
              <button className="btn btn-ghost" type="submit">
                Sign out
              </button>
            </form>
          ) : (
            <Link href="/login">Sign in</Link>
          )}
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap-wide footer-grid">
        <div>
          <p className="brand">Trusted Word</p>
          <p className="muted">A private one-word log. The name on the card is stored text. It is never emailed or notified.</p>
        </div>
        <div>
          <p><Link href="/about">About</Link></p>
          <p><Link href="/features">Features</Link></p>
          <p><Link href="/choosing-a-word">Choosing a word</Link></p>
          <p><Link href="/faq">FAQ</Link></p>
          <p><Link href="/contact">Contact</Link></p>
        </div>
        <div>
          <p><Link href="/privacy">Privacy</Link></p>
          <p><Link href="/terms">Terms</Link></p>
          <p><Link href="/disclaimer">Disclaimer</Link></p>
          <p><Link href="/accessibility">Accessibility</Link></p>
          <p><a href="https://github.com/imranbru99">GitHub</a></p>
          <p className="muted">Imran Ahmed · me@imrandev.bd</p>
        </div>
      </div>
    </footer>
  );
}

export function DeskNav() {
  return (
    <nav className="desk-nav" aria-label="Desk">
      {DESK_LINKS.map(([label, href]) => (
        <Link key={href} href={href}>
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function AdminNav() {
  return (
    <nav className="desk-nav" aria-label="Admin">
      {ADMIN_LINKS.map(([label, href]) => (
        <Link key={href} href={href}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
