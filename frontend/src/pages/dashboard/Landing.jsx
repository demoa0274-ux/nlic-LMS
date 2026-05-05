import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { normaliseRole, canAccessAdmin } from "../../constants/roles";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";

/* ─────────────────────────────────────────
   STATIC DATA
───────────────────────────────────────── */
const MATRIX_ROWS = [
  ["View department docs",    true,  true,  true,  true ],
  ["Upload documents",        true,  true,  true,  true ],
  ["Create memo workflow",    true,  true,  true,  true ],
  ["Check / approve memos",   true,  true,  true,  true ],
  ["Manage users",            false, true,  true,  true ],
  ["Control departments",     false, false, true,  true ],
  ["View all org documents",  false, false, false, true ],
  ["Access admin panel",      false, false, false, true ],
];

const ROLE_PILLS_GUEST = [
  { label: "Executive", bg: "rgba(225,29,46,.15)",  color: "#f87171", border: "rgba(225,29,46,.30)" },
  { label: "Dept Head", bg: "rgba(124,58,237,.15)", color: "#a78bfa", border: "rgba(124,58,237,.30)" },
  { label: "Unit Head", bg: "rgba(245,158,11,.15)", color: "#fbbf24", border: "rgba(245,158,11,.30)" },
  { label: "Staff",     bg: "rgba(20,116,243,.15)", color: "#60a5fa", border: "rgba(20,116,243,.30)" },
];

const FEATURES_GUEST = [
  ["🔐", "Role-Based Access",      "Four distinct access levels — Staff, Unit Head, Dept Head, Executive — each with precisely scoped permissions.",          "#38bdf8"],
  ["📄", "Document Control",       "Every document is organized within department context for secure publishing, sharing, and access control.",                "#f87171"],
  ["📝", "Memo Workflow",          "Create memos, assign checkers and approvers, and track approval history end-to-end from one workspace.",                   "#4ade80"],
  ["🔔", "Smart Notifications",    "Automatic alerts keep everyone informed when documents are uploaded or memos require action.",                             "#fbbf24"],
  ["📊", "Audit Trail",            "A comprehensive log records every document and workflow action for full accountability and compliance.",                    "#a78bfa"],
  ["🔭", "Executive Oversight",    "Executives gain organization-wide visibility with cross-department access and complete audit trails.",                      "#38bdf8"],
  ["👥", "User Management",        "Create users, assign roles, configure departments, and manage permissions from one central control panel.",                "#f87171"],
  ["🔍", "Fast Internal Search",   "Find any document instantly by department, type, date, author, or approval status.",                                      "#4ade80"],
];

const FEATURES_AUTH = [
  ["🏠", "Personalized Home",      "Your landing page adapts to your current role, department, and real permissions.",                                        "#38bdf8"],
  ["📄", "My Documents",           "Jump directly into department files, uploads, previews, and document history.",                                            "#f87171"],
  ["📝", "Memo Workspace",         "Create memos, check assigned items, approve, revert, or veto from the memo module.",                                      "#4ade80"],
  ["👥", "User Management",        "Unit heads, department heads, and admins can move directly into user workflows.",                                          "#fbbf24"],
  ["🛡️", "Admin Access",          "Admin tools appear only for users with admin-level permission.",                                                            "#a78bfa"],
  ["🏢", "Department Workspace",   "Department context is pulled from the signed-in user instead of static text.",                                             "#38bdf8"],
  ["🔐", "Secure by Role",         "Buttons and shortcuts are generated from the authenticated user role.",                                                    "#f87171"],
  ["📊", "Operational View",       "The hero dashboard reflects role, department, access mode, and session state.",                                            "#4ade80"],
];

const STEPS_GUEST = [
  ["01", "Sign In Securely",     "Authenticate with your NLIC credentials and enter your role-specific portal with scoped, secure access."],
  ["02", "Land on Dashboard",    "A focused workspace shows documents, memos, actions, and metrics relevant to your role."],
  ["03", "Manage Your Scope",    "Upload files, create memos, manage staff, and coordinate workflows within your access level."],
  ["04", "Track & Review",       "View history, activity logs, approval trails, and document records for accountability."],
];

const STEPS_AUTH = [
  ["01", "Open Your Workspace",  "Use this page as your first stop after login for quick role-aware navigation."],
  ["02", "Jump to Core Actions", "Move into documents, memos, users, departments, or admin tools based on your permissions."],
  ["03", "Daily Operations",     "Continue your work inside the modules relevant to your department and role."],
  ["04", "Return Home Anytime",  "Come back here as your authenticated home page instead of a separate landing screen."],
];

const ROLE_CARDS = [
  {
    cls: "staff", name: "Staff", tag: "Department Member",
    icon: "👤", hue: "#1474F3",
    perms: ["Upload documents to department", "Browse and preview files", "Create and track memos", "Receive upload notifications", "View personal activity history"],
  },
  {
    cls: "unit", name: "Unit Head", tag: "Unit Supervisor",
    icon: "👥", hue: "#7c3aed",
    perms: ["All Staff permissions", "Supervise unit document access", "Manage users within scope", "Review unit member activity", "Coordinate with department head"],
  },
  {
    cls: "dept", name: "Dept Head", tag: "Department Manager",
    icon: "🏢", hue: "#0891b2",
    perms: ["Full department document control", "Approve and publish documents", "Manage departments & users", "Access dept. analytics & reports", "Cross-unit visibility within dept."],
  },
  {
    cls: "exec", name: "Executive", tag: "Full Authority",
    icon: "⭐", hue: "#E11D2E",
    perms: ["Organization-wide visibility", "Full user & dept. management", "Access complete audit trails", "Configure system & admin panel", "View all org documents"],
  },
];

/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */
const ArrowRight = () => (
  <svg width="13" height="13" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
  </svg>
);

const CheckIcon = () => (
  <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor">
    <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z"/>
  </svg>
);

const getEffectiveUser = (user) => user?.user ?? user;
const getRoleLabel = (role) => ({ executive: "Executive", dept_head: "Department Head", unit_head: "Unit Head", staff: "Staff" }[role] ?? "User");

const getDepartmentName = (user) => {
  const d = user?.department;
  if (!d) return "Nepal Life";
  if (typeof d === "string") return d;
  return d?.name || user?.departmentName || "Nepal Life";
};

const getHomeLinks = (role, isAdmin) => {
  const links = [{ to: "/documents", label: "Documents", primary: true }, { to: "/memos", label: "Memos" }];
  if (isAdmin) { links.push({ to: "/admin", label: "Admin Panel" }, { to: "/users", label: "Users" }); return links; }
  if (role === "unit_head" || role === "dept_head") links.push({ to: "/users", label: "Users" });
  if (role === "dept_head") links.push({ to: "/departments", label: "Departments" });
  links.push({ to: "/dashboard", label: "Dashboard" });
  return links;
};

/* ─────────────────────────────────────────
   FONTS & CSS
───────────────────────────────────────── */
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800;900&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=Outfit:wght@400;500;600;700;800;900&display=swap');`;

const CSS = `
/* ═══════════════════════════════════════
   ROOT TOKENS
═══════════════════════════════════════ */
.nl-lp, .nl-lp * { box-sizing: border-box; }

.nl-lp {
  --c-bg:      #04091E;
  --c-bg2:     #060D26;
  --c-surface: rgba(255,255,255,.045);
  --c-surf2:   rgba(255,255,255,.065);
  --c-border:  rgba(255,255,255,.09);
  --c-border2: rgba(255,255,255,.14);

  --c-blue:    #0B5CAB;
  --c-blue2:   #1474F3;
  --c-red:     #E11D2E;
  --c-cyan:    #38BDF8;
  --c-white:   #FFFFFF;
  --c-muted:   rgba(180,200,240,.55);
  --c-muted2:  rgba(180,200,240,.75);

  --grad-brand: linear-gradient(135deg,#0B5CAB 0%,#1474F3 55%,#E11D2E 100%);
  --grad-blue:  linear-gradient(135deg,#0B5CAB,#1474F3);
  --grad-card:  linear-gradient(145deg,rgba(255,255,255,.07) 0%,rgba(255,255,255,.02) 100%);

  --r-sm:  10px;
  --r-md:  16px;
  --r-lg:  22px;
  --r-xl:  28px;

  --sh-sm: 0 2px 14px rgba(0,0,0,.25);
  --sh-md: 0 8px 32px rgba(0,0,0,.35);
  --sh-lg: 0 20px 64px rgba(0,0,0,.45);
  --sh-blue: 0 8px 28px rgba(20,116,243,.28);
  --sh-red:  0 8px 28px rgba(225,29,46,.28);

  --t-xs:   clamp(10px,0.85vw,12px);
  --t-sm:   clamp(12px,1.05vw,14px);
  --t-base: clamp(13px,1.15vw,15px);
  --t-lg:   clamp(15px,1.4vw,18px);
  --t-xl:   clamp(18px,1.9vw,22px);
  --t-2xl:  clamp(22px,2.8vw,32px);
  --t-3xl:  clamp(28px,4.2vw,52px);

  --sp-xs: clamp(4px,0.5vw,8px);
  --sp-sm: clamp(8px,1vw,14px);
  --sp-md: clamp(14px,1.6vw,22px);
  --sp-lg: clamp(22px,2.8vw,36px);
  --sp-xl: clamp(32px,4vw,56px);

  font-family: 'DM Sans', sans-serif;
  background: var(--c-bg);
  color: var(--c-white);
  min-height: 100vh;
  overflow-x: hidden;
  position: relative;
}

/* ═══════════════════════════════════════
   BACKGROUND LAYERS
═══════════════════════════════════════ */
.nl-bg-fixed {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(ellipse 130% 70% at 70% -8%, rgba(11,92,171,.32) 0%, transparent 55%),
    radial-gradient(ellipse 90% 60% at -15% 55%, rgba(11,92,171,.18) 0%, transparent 52%),
    radial-gradient(ellipse 70% 55% at 105% 85%, rgba(225,29,46,.15) 0%, transparent 52%),
    linear-gradient(175deg, #0A1535 0%, #04091E 45%, #060310 100%);
}

.nl-grid-fixed {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background-image:
    linear-gradient(rgba(20,116,243,.04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(20,116,243,.04) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: linear-gradient(to bottom, rgba(0,0,0,.6) 0%, transparent 85%);
}

.nl-noise-fixed {
  position: fixed; inset: 0; z-index: 0; pointer-events: none; opacity: .22;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.80' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.08'/%3E%3C/svg%3E");
}

/* ═══════════════════════════════════════
   KEYFRAMES
═══════════════════════════════════════ */
@keyframes fadeUp   { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
@keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
@keyframes floaty   { 0%,100%{ transform:translateY(0) rotate(-1deg); } 50%{ transform:translateY(-12px) rotate(1deg); } }
@keyframes blinkCur { 50%{ opacity:0; } }
@keyframes pulseGlow{ 0%,100%{ opacity:1; box-shadow:0 0 8px currentColor; } 50%{ opacity:.4; box-shadow:0 0 3px currentColor; } }
@keyframes shimmer  { from{ background-position:-200% 0; } to{ background-position:200% 0; } }
@keyframes slideIn  { from{ opacity:0; transform:translateX(-16px); } to{ opacity:1; transform:translateX(0); } }
@keyframes scaleIn  { from{ opacity:0; transform:scale(.95); } to{ opacity:1; transform:scale(1); } }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {  transition-duration: .01ms !important; }
}

.aup    { animation: fadeUp  .65s ease both; }
.aup-1  { animation: fadeUp  .65s .08s ease both; }
.aup-2  { animation: fadeUp  .65s .16s ease both; }
.aup-3  { animation: fadeUp  .65s .24s ease both; }
.aup-4  { animation: fadeUp  .65s .32s ease both; }
.asl    { animation: slideIn .5s ease both; }
.asc    { animation: scaleIn .55s .1s ease both; }

/* ═══════════════════════════════════════
   LAYOUT SHELL
═══════════════════════════════════════ */
.nl-main { position: relative; z-index: 10; }
.nl-wrap {
  max-width: clamp(320px, 94vw, 1300px);
  margin: 0 auto;
  padding: 0 clamp(14px, 2.5vw, 32px);
}

/* ═══════════════════════════════════════
   NL2 HERO CARD
═══════════════════════════════════════ */
.nl2-hero-outer {
  padding: clamp(18px,3vw,40px) clamp(14px,2.5vw,32px) 0;
  max-width: clamp(320px, 94vw, 1300px);
  margin: 0 auto;
}

.nl2-hero-card {
  border-radius: var(--r-xl);
  border: 1px solid rgba(20,116,243,.22);
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 8% 20%, rgba(20,116,243,.22) 0%, transparent 48%),
    radial-gradient(ellipse at 90% 15%, rgba(225,29,46,.16) 0%, transparent 46%),
    linear-gradient(145deg, rgba(11,24,70,.95) 0%, rgba(5,10,35,.98) 100%);
  box-shadow: var(--sh-lg), 0 0 0 1px rgba(20,116,243,.08) inset;
}

/* top accent bar */
.nl2-accent-bar {
  height: 3px;
  background: var(--grad-brand);
  background-size: 200% 100%;
  animation: shimmer 10s linear infinite;
}

.nl2-hero-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: clamp(24px,3.5vw,52px);
  padding: clamp(28px,4.5vw,56px) clamp(24px,4vw,52px);
  position: relative; z-index: 2;
}

/* corner decoration */
.nl2-hero-card::after {
  content: '';
  position: absolute; top: -1px; right: -1px;
  width: clamp(100px,14vw,180px); height: clamp(100px,14vw,180px);
  background: radial-gradient(ellipse at top right, rgba(225,29,46,.14) 0%, transparent 65%);
  border-radius: 0 var(--r-xl) 0 0;
  pointer-events: none;
}

/* ── Eyebrow ── */
.nl2-eyebrow {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 5px clamp(11px,1.4vw,16px);
  border-radius: 999px;
  background: rgba(20,116,243,.12);
  border: 1px solid rgba(20,116,243,.28);
  font-family: Outfit, sans-serif;
  font-size: var(--t-xs); font-weight: 900;
  letter-spacing: .10em; text-transform: uppercase;
  color: #93c5fd;
  margin-bottom: var(--sp-sm);
}
.nl2-eyebrow-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: #38bdf8;
  color: #38bdf8;
  animation: pulseGlow 2s ease infinite;
}

/* ── Title ── */
.nl2-title {
  font-family: Syne, sans-serif;
  font-weight: 900;
  font-size: var(--t-3xl);
  letter-spacing: -0.032em;
  line-height: 1.04;
  color: #fff;
  margin: 0 0 var(--sp-xs);
}
.nl2-title .tc-blue { color: #60a5fa; }
.nl2-title .tc-red  { color: #f87171; }

.nl2-system-tag {
  display: block;
  font-family: Outfit, sans-serif;
  font-size: clamp(11px,1.2vw,14px);
  font-weight: 800;
  color: #38bdf8;
  margin-top: 8px;
  letter-spacing: .04em;
}
.nl2-nepali {
  display: block;
  font-size: clamp(11px,1.4vw,16px);
  color: rgba(180,200,255,.38);
  font-weight: 700;
  margin-top: 5px;
  letter-spacing: .01em;
}

/* ── Divider ── */
.nl2-divider {
  width: clamp(36px,5vw,52px); height: 3px;
  border-radius: 999px;
  background: var(--grad-brand);
  margin: clamp(10px,1.4vw,18px) 0;
}

/* ── Sub ── */
.nl2-sub {
  font-size: var(--t-base);
  line-height: 1.72;
  color: var(--c-muted);
  max-width: 580px;
  margin: 0 0 var(--sp-md);
  font-weight: 500;
}

/* ── Pills ── */
.nl2-pills { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: var(--sp-md); }
.nl2-pill {
  padding: 4px 12px; border-radius: 999px;
  font-family: Outfit, sans-serif;
  font-size: var(--t-xs); font-weight: 800; border: 1.5px solid;
}

/* ── CTA Row ── */
.nl2-cta-row { display: flex; gap: clamp(8px,1vw,12px); flex-wrap: wrap; margin-bottom: var(--sp-md); }

/* ── Typing ── */
.nl2-typing {
  display: flex; align-items: center; gap: 5px;
  min-height: 22px; font-size: var(--t-sm);
  color: rgba(180,200,255,.45);
}
.nl2-typed { font-weight: 700; color: rgba(180,200,255,.75); }
.nl2-cursor { animation: blinkCur 1s step-end infinite; color: #f87171; }

/* ── Logo Box ── */
.nl2-logo-col {
  flex-shrink: 0;
  display: flex; flex-direction: column; align-items: center;
  gap: clamp(12px,1.8vw,20px);
}
.nl2-logo-box {
  width: clamp(108px,13vw,165px);
  aspect-ratio: 1;
  border-radius: var(--r-lg);
  border: 1px solid rgba(20,116,243,.30);
  background: linear-gradient(145deg, rgba(11,30,80,.95), rgba(5,12,42,.98));
  box-shadow: 0 0 0 1px rgba(255,255,255,.06) inset, var(--sh-lg);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 4px;
  animation: floaty 5.5s ease-in-out infinite;
  position: relative; overflow: hidden;
}
.nl2-logo-box::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: var(--grad-brand);
}
.nl2-logo-box-brand {
  font-family: Syne, sans-serif; font-weight: 900;
  letter-spacing: -0.04em; line-height: .9;
}
.nl2-logo-box-brand .b { color: #60a5fa; font-size: clamp(12px,2.6vw,22px); display: block; }
.nl2-logo-box-brand .r { color: #f63a3a; font-size: clamp(12px,2.6vw,22px); display: block; }
.nl2-logo-box-sub {
  font-family: Outfit, sans-serif; font-size: 8px; font-weight: 900;
  letter-spacing: .08em; text-transform: uppercase;
  color: rgba(180,200,255,.42); margin-top: 6px;
}
.nl2-live-badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 5px 13px; border-radius: 999px;
  background: rgba(34,197,94,.12);
  border: 1px solid rgba(34,197,94,.28);
  font-family: Outfit, sans-serif;
  font-size: var(--t-xs); font-weight: 900;
  color: #4ade80; letter-spacing: .06em; white-space: nowrap;
}
.nl2-live-dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: #22c55e; color: #22c55e;
  animation: pulseGlow 1.6s ease infinite;
}

/* ── Info chips ── */
.nl2-chips {
  display: flex; gap: clamp(7px,1vw,12px); flex-wrap: wrap;
  padding: clamp(14px,1.8vw,20px) clamp(14px,2.5vw,32px);
  max-width: clamp(320px,94vw,1300px); margin: 0 auto;
}
.nl2-chip {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px clamp(12px,1.4vw,18px);
  border-radius: 999px;
  background: rgba(20,116,243,.10);
  border: 1px solid rgba(20,116,243,.22);
  font-family: Outfit, sans-serif;
  font-size: var(--t-xs); font-weight: 800; letter-spacing: .03em;
  color: #93c5fd; white-space: nowrap;
  transition: all .2s ease;
}
.nl2-chip:hover { background: rgba(20,116,243,.18); transform: translateY(-2px); }

/* ═══════════════════════════════════════
   BUTTONS
═══════════════════════════════════════ */
.btn-p, .btn-s, .btn-g, .btn-o {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  padding: clamp(10px,1.15vw,14px) clamp(16px,2vw,26px);
  border-radius: var(--r-sm);
  font-family: Outfit, sans-serif;
  font-size: var(--t-sm); font-weight: 800;
  text-decoration: none; white-space: nowrap;
  transition: all .22s cubic-bezier(.34,1.56,.64,1);
  cursor: pointer; border: none;
}
.btn-p {
  background: var(--grad-brand);
  color: #fff;
  box-shadow: var(--sh-blue);
}
.btn-p:hover { transform: translateY(-3px); box-shadow: 0 14px 40px rgba(20,116,243,.38); }

.btn-s {
  background: rgba(20,116,243,.14);
  color: #93c5fd;
  border: 1.5px solid rgba(20,116,243,.28);
}
.btn-s:hover { background: rgba(20,116,243,.22); transform: translateY(-2px); border-color: rgba(20,116,243,.44); }

.btn-g {
  background: rgba(255,255,255,.06);
  color: var(--c-muted2);
  border: 1.5px solid var(--c-border);
}
.btn-g:hover { background: rgba(255,255,255,.10); transform: translateY(-2px); }

.btn-o {
  background: rgba(225,29,46,.12);
  color: #f87171;
  border: 1.5px solid rgba(225,29,46,.28);
}
.btn-o:hover { background: rgba(225,29,46,.20); transform: translateY(-2px); }

/* ═══════════════════════════════════════
   STAT BAR
═══════════════════════════════════════ */
.stat-bar-wrap { padding: clamp(16px,2.5vw,28px) clamp(14px,2.5vw,32px); }
.stat-bar {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  border-radius: var(--r-lg);
  border: 1px solid var(--c-border);
  overflow: hidden;
  position: relative;
  background: var(--grad-card);
  backdrop-filter: blur(12px);
  box-shadow: var(--sh-md);
}
.stat-bar::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: var(--grad-brand);
}
.stat-item {
  padding: clamp(16px,2.2vw,28px) clamp(12px,1.5vw,20px);
  text-align: center; position: relative;
  transition: background .2s;
}
.stat-item:not(:last-child)::after {
  content: ''; position: absolute; right: 0; top: 15%; height: 70%;
  width: 1px; background: var(--c-border);
}
.stat-item:hover { background: rgba(20,116,243,.06); }
.stat-val {
  font-family: Syne, sans-serif; font-weight: 900;
  font-size: clamp(1.3rem,2.6vw,2rem);
  background: linear-gradient(135deg,#60a5fa 0%,#f87171 100%);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text; line-height: 1; display: block; word-break: break-word;
}
.stat-lbl {
  font-size: var(--t-xs); color: var(--c-muted);
  margin-top: 5px; font-family: Outfit, sans-serif;
  font-weight: 700; letter-spacing: .06em; text-transform: uppercase;
}

/* ═══════════════════════════════════════
   SECTION LABEL / HEADING
═══════════════════════════════════════ */
.s-label {
  display: inline-flex; align-items: center; gap: 8px;
  font-family: Outfit, sans-serif;
  font-size: var(--t-xs); font-weight: 900;
  letter-spacing: .14em; text-transform: uppercase;
  color: var(--c-cyan); margin-bottom: 8px;
}
.s-label::before {
  content: ''; width: clamp(16px,2.5vw,26px); height: 2px;
  background: linear-gradient(90deg,var(--c-cyan),var(--c-blue2));
  border-radius: 999px; display: inline-block;
}
.s-heading {
  font-family: Syne, sans-serif;
  font-size: var(--t-2xl); font-weight: 900;
  letter-spacing: -0.025em; color: #fff;
  margin: 0; line-height: 1.1;
}
.s-sub {
  font-size: var(--t-sm); line-height: 1.72;
  color: var(--c-muted); max-width: 560px; margin: 10px 0 0;
  font-weight: 500;
}

/* ═══════════════════════════════════════
   DASHBOARD PREVIEW (DARK HERO)
═══════════════════════════════════════ */
.dash-section {
  padding: clamp(40px,5.5vw,72px) 0;
}
.dash-inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(28px,4vw,56px);
  align-items: center;
}
.dash-text-col {}
.dash-preview-col { position: relative; }

.dash-frame {
  border-radius: var(--r-lg);
  border: 1px solid rgba(20,116,243,.22);
  overflow: hidden;
  box-shadow: var(--sh-lg), 0 0 80px rgba(11,92,171,.18);
  background: rgba(5,10,38,.95);
  backdrop-filter: blur(20px);
}
.dash-topbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 11px 16px;
  background: rgba(3,7,28,.92);
  border-bottom: 1px solid rgba(255,255,255,.06);
}
.dc-group { display: flex; gap: 6px; }
.dc { width: 10px; height: 10px; border-radius: 50%; }
.dc-r { background: #ff5f57; } .dc-y { background: #ffbd2e; } .dc-g { background: #28ca42; }
.dash-topbar-title { font-size: 11px; font-weight: 700; color: rgba(180,200,255,.42); }
.dash-topbar-av {
  width: 24px; height: 24px; border-radius: 50%;
  background: linear-gradient(135deg,#0B5CAB,#38bdf8);
  display: flex; align-items: center; justify-content: center;
  font-size: 8px; font-weight: 900; color: #fff;
}

.dash-body-grid {
  display: grid; grid-template-columns: 150px 1fr;
  min-height: 320px;
}
.d-sidebar {
  background: rgba(3,7,28,.7);
  border-right: 1px solid rgba(255,255,255,.05);
  padding: 14px 0;
}
.dsb-brand { padding: 0 12px 12px; border-bottom: 1px solid rgba(255,255,255,.05); margin-bottom: 4px; }
.dsb-brand-name { font-size: 11px; font-weight: 900; color: rgba(255,255,255,.84); }
.dsb-brand-sub  { font-size: 8px; color: #38bdf8; letter-spacing: .08em; text-transform: uppercase; }
.d-nav-item {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 12px; font-size: 10.5px; font-weight: 600;
  color: rgba(180,210,255,.45);
}
.d-nav-item.active {
  background: rgba(20,116,243,.20); color: #38bdf8;
  border-left: 2px solid #38bdf8;
}

.d-content { padding: 16px; }
.d-content-title { font-size: 10.5px; font-weight: 800; color: rgba(255,255,255,.65); margin-bottom: 12px; }
.d-stat-row { display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; margin-bottom: 14px; }
.d-stat-box {
  background: rgba(255,255,255,.04);
  border: 1px solid rgba(255,255,255,.06);
  border-radius: 9px; padding: 10px;
}
.d-stat-lbl { font-size: 8px; color: rgba(180,210,255,.44); text-transform: uppercase; letter-spacing: .06em; font-weight: 800; margin-bottom: 4px; }
.d-stat-val { font-size: 14px; font-weight: 900; color: #fff; line-height: 1; word-break: break-word; }
.d-stat-sub { font-size: 8px; color: #38bdf8; font-weight: 700; margin-top: 3px; }
.d-list-lbl { font-size: 9px; font-weight: 800; color: rgba(180,210,255,.38); text-transform: uppercase; letter-spacing: .07em; margin-bottom: 7px; }
.d-row {
  display: grid; grid-template-columns: minmax(0,1fr) 60px 54px;
  gap: 7px; align-items: center; padding: 7px 9px;
  border-radius: 8px; margin-bottom: 5px;
  background: rgba(255,255,255,.03);
  border: 1px solid rgba(255,255,255,.04);
}
.d-row-name { font-size: 10px; font-weight: 700; color: rgba(255,255,255,.72); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.d-row-dept { font-size: 8.5px; color: rgba(100,170,255,.65); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.d-row-time { font-size: 8.5px; color: rgba(180,210,255,.32); }
.d-badge { font-size: 8.5px; font-weight: 800; padding: 2px 6px; border-radius: 99px; display: inline-block; text-align: center; }
.db-green  { background: rgba(34,197,94,.15); color: #4ade80; }
.db-yellow { background: rgba(234,179,8,.15); color: #facc15; }
.db-blue   { background: rgba(59,130,246,.15); color: #60a5fa; }
.db-red    { background: rgba(248,113,113,.15); color: #f87171; }

.dash-float {
  position: absolute;
  background: rgba(8,14,54,.90);
  backdrop-filter: blur(14px);
  border: 1px solid rgba(100,150,255,.22);
  border-radius: var(--r-md);
  padding: 11px 15px;
  box-shadow: var(--sh-md);
}
.df-top { top: -22px; right: -22px; }
.df-bot { bottom: -22px; left: -22px; }
.df-lbl { font-size: 8.5px; font-weight: 900; color: rgba(180,200,255,.46); text-transform: uppercase; letter-spacing: .08em; margin-bottom: 4px; }
.df-val { font-size: 13px; font-weight: 900; color: #fff; line-height: 1.25; }
.df-sub { font-size: 8.5px; font-weight: 700; color: #38bdf8; margin-top: 3px; }

/* ── Dash text column ── */
.dash-text-label { margin-bottom: 14px; }
.dash-trust-row {
  display: grid; grid-template-columns: repeat(5,1fr);
  border-radius: var(--r-md);
  border: 1px solid var(--c-border);
  overflow: hidden; margin-top: var(--sp-lg);
  background: rgba(255,255,255,.04);
}
.dash-trust-item {
  padding: 14px 10px; text-align: center; position: relative;
}
.dash-trust-item:not(:last-child)::after {
  content: ''; position: absolute; right: 0; top: 15%; height: 70%;
  width: 1px; background: var(--c-border);
}
.dash-trust-val { font-weight: 900; font-size: 15px; color: #fff; line-height: 1.1; word-break: break-word; }
.dash-trust-lbl { font-size: 9px; font-weight: 700; color: var(--c-muted); letter-spacing: .07em; text-transform: uppercase; margin-top: 4px; }

/* ═══════════════════════════════════════
   RIBBON
═══════════════════════════════════════ */
.nl-ribbon {
  border-top: 1px solid var(--c-border);
  border-bottom: 1px solid var(--c-border);
  background: rgba(255,255,255,.03);
  padding: clamp(14px,1.8vw,20px) 0;
}
.nl-ribbon-inner {
  display: flex; align-items: center; gap: clamp(10px,1.6vw,22px);
  flex-wrap: wrap; justify-content: center;
}
.nl-ribbon-lbl {
  font-family: Outfit, sans-serif;
  font-size: var(--t-xs); font-weight: 900;
  text-transform: uppercase; letter-spacing: .12em;
  color: rgba(180,200,255,.36); flex-shrink: 0;
}
.nl-ribbon-sep { width: 1px; height: 20px; background: var(--c-border); flex-shrink: 0; }
.nl-dept-chip {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: clamp(11px,1vw,13px); font-weight: 600;
  color: var(--c-muted);
  background: rgba(255,255,255,.05);
  border: 1px solid var(--c-border);
  border-radius: 999px; padding: 4px 13px;
  transition: all .18s ease;
}
.nl-dept-chip:hover { background: rgba(20,116,243,.10); border-color: rgba(20,116,243,.24); color: #93c5fd; }
.nl-dept-dot { width: 5px; height: 5px; border-radius: 50%; background: #38bdf8; flex-shrink: 0; }

/* ═══════════════════════════════════════
   FEATURE GRID
═══════════════════════════════════════ */
.feat-grid {
  display: grid;
  grid-template-columns: repeat(4,1fr);
  gap: clamp(10px,1.4vw,16px);
}
.feat-card {
  background: var(--grad-card);
  border: 1px solid var(--c-border);
  border-radius: var(--r-lg);
  padding: clamp(18px,2.4vw,26px);
  position: relative; overflow: hidden;
  transition: transform .3s cubic-bezier(.34,1.56,.64,1), box-shadow .3s ease, border-color .22s ease;
  box-shadow: var(--sh-sm);
}
.feat-card::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: var(--fc-accent, var(--c-blue2));
  transform: scaleX(0); transform-origin: left; transition: transform .28s ease;
}
.feat-card:hover { transform: translateY(-7px); box-shadow: var(--sh-md); border-color: var(--c-border2); }
.feat-card:hover::before { transform: scaleX(1); }
.feat-icon-wrap {
  width: clamp(42px,5vw,52px); height: clamp(42px,5vw,52px);
  border-radius: var(--r-sm);
  display: flex; align-items: center; justify-content: center;
  font-size: clamp(18px,2.2vw,24px);
  margin-bottom: clamp(12px,1.6vw,18px);
  transition: transform .28s ease;
}
.feat-card:hover .feat-icon-wrap { transform: scale(1.1) rotate(-4deg); }
.feat-card h3 { font-family: Outfit, sans-serif; font-weight: 800; font-size: var(--t-sm); color: #e2e8f0; margin: 0 0 7px; }
.feat-card p  { font-size: var(--t-xs); line-height: 1.65; color: var(--c-muted); margin: 0; font-weight: 500; }

/* ═══════════════════════════════════════
   STEPS
═══════════════════════════════════════ */
.steps-grid {
  display: grid;
  grid-template-columns: repeat(4,1fr);
  gap: clamp(10px,1.4vw,16px);
}
.step-card {
  background: var(--grad-card);
  border: 1px solid var(--c-border);
  border-radius: var(--r-lg);
  padding: clamp(18px,2.4vw,28px);
  transition: all .28s ease;
  position: relative;
}
.step-card:hover { transform: translateY(-5px); border-color: var(--c-border2); box-shadow: var(--sh-md); }
.step-num {
  width: clamp(36px,4.2vw,46px); height: clamp(36px,4.2vw,46px);
  border-radius: 999px; background: var(--grad-blue);
  display: flex; align-items: center; justify-content: center;
  font-family: Outfit, sans-serif; font-weight: 900; font-size: var(--t-sm);
  color: #fff; margin-bottom: clamp(14px,1.8vw,20px);
  box-shadow: 0 4px 16px rgba(11,92,171,.36);
}
.step-card h3 { font-family: Outfit, sans-serif; font-weight: 800; font-size: var(--t-sm); color: #e2e8f0; margin: 0 0 7px; }
.step-card p  { font-size: var(--t-xs); line-height: 1.65; color: var(--c-muted); margin: 0; font-weight: 500; }

/* ═══════════════════════════════════════
   ROLE CARDS
═══════════════════════════════════════ */
.roles-grid {
  display: grid;
  grid-template-columns: repeat(4,1fr);
  gap: clamp(10px,1.4vw,16px);
}
.role-card {
  border-radius: var(--r-lg); overflow: hidden;
  border: 1px solid var(--c-border);
  transition: transform .28s ease, box-shadow .28s ease, border-color .22s ease;
  box-shadow: var(--sh-sm);
}
.role-card:hover { transform: translateY(-7px); box-shadow: var(--sh-md); border-color: var(--c-border2); }

.role-hd {
  padding: clamp(20px,2.8vw,30px) clamp(18px,2.4vw,26px) clamp(16px,2.2vw,22px);
  position: relative; overflow: hidden;
}
.role-hd::after {
  content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 1px;
  background: linear-gradient(90deg,transparent,rgba(255,255,255,.12),transparent);
}
.role-hd.r-staff { background: linear-gradient(145deg,#082258,#0d3a8e); }
.role-hd.r-unit  { background: linear-gradient(145deg,#1e0a60,#3d22a8); }
.role-hd.r-dept  { background: linear-gradient(145deg,#05223a,#0a5c8a); }
.role-hd.r-exec  { background: linear-gradient(145deg,#380812,#b01020); }

.role-icon-box {
  width: clamp(42px,5vw,52px); height: clamp(42px,5vw,52px);
  border-radius: var(--r-sm);
  background: rgba(255,255,255,.12);
  border: 1px solid rgba(255,255,255,.14);
  display: flex; align-items: center; justify-content: center;
  font-size: clamp(18px,2.2vw,22px); margin-bottom: clamp(12px,1.6vw,16px);
}
.role-hd-name { font-family: Syne, sans-serif; font-weight: 900; font-size: clamp(15px,1.6vw,19px); color: #fff; margin: 0 0 6px; }
.role-hd-tag {
  font-family: Outfit, sans-serif; font-size: var(--t-xs); font-weight: 800;
  letter-spacing: .07em; text-transform: uppercase;
  background: rgba(255,255,255,.14); color: rgba(255,255,255,.80);
  padding: 3px 10px; border-radius: 999px; display: inline-block;
}
.role-body { padding: clamp(16px,2.2vw,22px) clamp(18px,2.4vw,26px); background: rgba(5,10,38,.90); }
.perm-item {
  display: flex; align-items: flex-start; gap: 9px;
  font-size: var(--t-xs); color: var(--c-muted); margin-bottom: 9px; font-weight: 500;
}
.perm-dot {
  width: 5px; height: 5px; border-radius: 50%; background: #38bdf8;
  margin-top: 5px; flex-shrink: 0;
}

/* ═══════════════════════════════════════
   PERMISSION MATRIX
═══════════════════════════════════════ */
.matrix-card {
  border-radius: var(--r-lg); overflow: hidden;
  border: 1px solid var(--c-border);
  margin-top: clamp(24px,3vw,36px);
  box-shadow: var(--sh-md);
}
.matrix-hd {
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px; flex-wrap: wrap;
  padding: clamp(14px,2vw,20px) clamp(18px,2.5vw,28px);
  background: rgba(3,7,28,.72);
  border-bottom: 1px solid var(--c-border);
}
.matrix-hd h3 { font-family: Syne, sans-serif; font-weight: 900; font-size: var(--t-lg); color: #fff; margin: 0; }
.matrix-hd p  { font-size: var(--t-xs); color: var(--c-muted); margin: 0; font-weight: 500; }
.matrix-badge {
  font-family: Outfit, sans-serif; font-size: 11px; font-weight: 900;
  color: #38bdf8; background: rgba(56,189,248,.10);
  border: 1px solid rgba(56,189,248,.22);
  padding: 4px 12px; border-radius: 999px; flex-shrink: 0;
}
.mtbl { width: 100%; border-collapse: collapse; font-size: var(--t-sm); }
.mtbl thead th {
  padding: clamp(9px,1.2vw,14px) clamp(10px,1.4vw,18px);
  background: rgba(3,7,28,.52);
  font-family: Outfit, sans-serif; font-weight: 900; font-size: var(--t-xs);
  letter-spacing: .08em; text-transform: uppercase; color: var(--c-muted);
  border-bottom: 1px solid rgba(255,255,255,.06); text-align: center;
}
.mtbl thead th:first-child { text-align: left; min-width: 220px; }
.mtbl tbody td {
  padding: clamp(9px,1.2vw,13px) clamp(10px,1.4vw,18px);
  border-bottom: 1px solid rgba(255,255,255,.04); vertical-align: middle;
}
.mtbl tbody tr:last-child td { border-bottom: none; }
.mtbl tbody tr:hover td { background: rgba(20,116,243,.04); }
.mtbl tbody td:first-child { font-weight: 600; color: rgba(200,220,255,.75); }
.tc { text-align: center; }
.m-yes {
  display: inline-flex; width: 22px; height: 22px;
  align-items: center; justify-content: center;
  border-radius: 6px; background: rgba(56,189,248,.14); color: #38bdf8;
}
.m-no {
  display: inline-flex; width: 22px; height: 22px;
  align-items: center; justify-content: center;
  border-radius: 6px; background: rgba(255,255,255,.04); color: rgba(180,200,255,.22); font-size: 12px;
}

/* ═══════════════════════════════════════
   CTA BANNER
═══════════════════════════════════════ */
.cta-banner {
  border-radius: var(--r-xl);
  border: 1px solid rgba(20,116,243,.22);
  position: relative; overflow: hidden;
  padding: clamp(32px,4.5vw,56px) clamp(24px,4vw,52px);
  display: flex; flex-wrap: wrap; align-items: center;
  justify-content: space-between;
  gap: clamp(20px,2.5vw,32px);
  background:
    radial-gradient(ellipse at 0% 50%, rgba(11,92,171,.30) 0%, transparent 60%),
    radial-gradient(ellipse at 100% 50%, rgba(225,29,46,.18) 0%, transparent 58%),
    linear-gradient(145deg,rgba(8,18,58,.96),rgba(5,10,38,.98));
  box-shadow: var(--sh-lg);
}
.cta-banner::before {
  content: ''; position: absolute; top: 0; left: 0; right: 0; height: 3px;
  background: var(--grad-brand);
  background-size: 200% 100%; animation: shimmer 4s linear infinite;
}
.cta-banner-text { position: relative; z-index: 1; flex: 1; min-width: 0; }
.cta-banner-btns { display: flex; gap: clamp(8px,1vw,12px); flex-wrap: wrap; position: relative; z-index: 1; flex-shrink: 0; }
.cta-tag {
  display: inline-flex; align-items: center; gap: 7px;
  font-family: Outfit, sans-serif;
  font-size: 10px; font-weight: 900; letter-spacing: .14em; text-transform: uppercase;
  color: #38bdf8;
  background: rgba(56,189,248,.10); border: 1px solid rgba(56,189,248,.22);
  padding: 4px 14px; border-radius: 999px; margin-bottom: 14px; display: inline-flex;
}
.cta-tag-dot { width: 6px; height: 6px; border-radius: 50%; background: #38bdf8; }
.cta-banner h2 {
  font-family: Syne, sans-serif;
  font-size: var(--t-2xl); font-weight: 900;
  letter-spacing: -0.025em; color: #fff;
  margin: 0 0 10px; line-height: 1.1;
}
.cta-banner p { font-size: var(--t-sm); color: var(--c-muted); margin: 0 0 18px; font-weight: 500; max-width: 500px; }
.cta-feats {
  display: flex; gap: clamp(12px,1.8vw,24px); flex-wrap: wrap;
}
.cta-feat { font-size: var(--t-xs); font-weight: 700; color: var(--c-muted); display: flex; align-items: center; gap: 5px; }

/* ═══════════════════════════════════════
   SECTION SPACING
═══════════════════════════════════════ */
.nl-section { padding: clamp(40px,5.5vw,72px) 0; }
.nl-section-hd {
  display: flex; align-items: flex-end; justify-content: space-between;
  flex-wrap: wrap; gap: clamp(12px,1.8vw,20px);
  margin-bottom: clamp(22px,3vw,36px);
}
.nl-section-hd-center { text-align: center; justify-content: center; flex-direction: column; }

/* ═══════════════════════════════════════
   RESPONSIVE
═══════════════════════════════════════ */
@media (max-width: 1100px) {
  .feat-grid  { grid-template-columns: repeat(2,1fr); }
  .roles-grid { grid-template-columns: repeat(2,1fr); }
  .steps-grid { grid-template-columns: repeat(2,1fr); }
  .stat-bar   { grid-template-columns: repeat(3,1fr); }
  .stat-item:nth-child(4),
  .stat-item:nth-child(5) { grid-column: span 1; }
  .dash-inner { grid-template-columns: 1fr; }
  .dash-preview-col { order: -1; }
  .df-top, .df-bot { display: none; }
  .dash-trust-row { grid-template-columns: repeat(3,1fr); }
  .dash-trust-item:nth-child(4),
  .dash-trust-item:nth-child(5) { border-left: 0; }
}

@media (max-width: 900px) {
  .nl2-hero-inner { flex-direction: column; }
  .nl2-logo-col { flex-direction: row; justify-content: flex-start; }
  .nl2-sub { max-width: 100%; }
}

@media (max-width: 768px) {
  .dash-body-grid { grid-template-columns: 1fr; }
  .d-sidebar { display: none; }
  .stat-bar   { grid-template-columns: 1fr 1fr; }
  .dash-trust-row { grid-template-columns: 1fr 1fr; }
}

@media (max-width: 640px) {
  .feat-grid, .roles-grid, .steps-grid { grid-template-columns: 1fr; }
  .stat-bar   { grid-template-columns: 1fr 1fr; }
  .cta-banner { flex-direction: column; }
  .cta-banner-btns { width: 100%; }
  .cta-banner-btns a { flex: 1; text-align: center; justify-content: center; }
  .nl2-cta-row { flex-direction: column; }
  .nl2-cta-row a { width: 100%; justify-content: center; }
  .dash-trust-row { grid-template-columns: 1fr 1fr; }
  .dash-trust-item:not(:last-child)::after { display: none; }
}

@media (max-width: 480px) {
  .nl2-hero-inner { padding: 20px 16px; }
  .nl-section-hd { flex-direction: column; align-items: flex-start; }
  .matrix-hd { flex-direction: column; align-items: flex-start; }
}
`;

/* ─────────────────────────────────────────
   COMPONENT
───────────────────────────────────────── */
const Landing = () => {
  const { user } = useAuth();
  const effectiveUser = getEffectiveUser(user);

  const isLoggedIn = !!effectiveUser;
  const role    = normaliseRole(effectiveUser?.role);
  const isAdmin = canAccessAdmin(role);

  const fullName  = effectiveUser?.fullName || effectiveUser?.full_name || effectiveUser?.name || "User";
  const firstName = fullName.split(" ")[0];
  const deptName  = getDepartmentName(effectiveUser);
  const roleLabel = getRoleLabel(role);

  const homeLinks = isLoggedIn
    ? getHomeLinks(role, isAdmin)
    : [{ to: "/login", label: "Sign In", primary: true }, { to: "/register", label: "Register" }];

  const stats = isLoggedIn
    ? [[roleLabel,"Current Role"],[deptName,"Department"],[isAdmin?"Full":"Scoped","Access Mode"],["Active","Session"],[homeLinks.length,"Shortcuts"]]
    : [["77","Districts"],["185+","Branches"],["500+","Portal Users"],["4","Role Tiers"],["24/7","Availability"]];

  const rolePills = isLoggedIn
    ? [
        { label: roleLabel, bg: "rgba(20,116,243,.15)", color: "#60a5fa", border: "rgba(20,116,243,.30)" },
        { label: deptName,  bg: "rgba(56,189,248,.12)", color: "#38bdf8", border: "rgba(56,189,248,.26)" },
        { label: isAdmin ? "Admin Access" : "Scoped Access", bg: isAdmin ? "rgba(225,29,46,.15)" : "rgba(124,58,237,.15)", color: isAdmin ? "#f87171" : "#a78bfa", border: isAdmin ? "rgba(225,29,46,.30)" : "rgba(124,58,237,.30)" },
      ]
    : ROLE_PILLS_GUEST;

  const features = isLoggedIn ? FEATURES_AUTH  : FEATURES_GUEST;
  const steps    = isLoggedIn ? STEPS_AUTH     : STEPS_GUEST;

  const typedText = isLoggedIn
    ? `Welcome ${firstName}. Documents, memos, and shortcuts are ready.`
    : "Secure documents. Memo approvals. Role-based access. Audit-ready.";

  /* ── Scroll-reveal ── */
  const observerRef = useRef(null);
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.style.opacity = "1";
          e.target.style.transform = "translateY(0)";
          observerRef.current.unobserve(e.target);
        }
      }),
      { threshold: 0.07, rootMargin: "0px 0px -44px 0px" }
    );

    const els = document.querySelectorAll(".feat-card,.step-card,.role-card,.mtbl tbody tr,.stat-item");
    els.forEach((el, i) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(20px)";
      el.style.transition = `opacity .5s cubic-bezier(.16,1,.3,1) ${(i % 5) * 0.07}s, transform .5s cubic-bezier(.16,1,.3,1) ${(i % 5) * 0.07}s`;
      observerRef.current.observe(el);
    });
    return () => observerRef.current?.disconnect();
  }, [isLoggedIn]);

  /* ── Preview rows ── */
  const previewRows = isLoggedIn
    ? homeLinks.map((item, i) => [item.label, item.to, i === 0 ? "Primary" : "Shortcut", i === 0 ? "db-green" : item.label === "Admin Panel" ? "db-red" : "db-blue", i === 0 ? "Open" : "Go"])
    : [
        ["Q2 Policy Guidelines 2025.pdf",  "Underwriting",   "2h ago",  "db-green",  "Active"],
        ["HR Circular — Leave Policy.docx", "Human Resources","5h ago",  "db-blue",   "Review"],
        ["Memo Approval Workflow",          "Operations",     "1d ago",  "db-yellow", "Pending"],
        ["Claims SOP v3.pdf",               "Claims",         "2d ago",  "db-green",  "Active"],
      ];

  const deptChips = isLoggedIn
    ? homeLinks.map(l => l.label)
    : ["Underwriting","Human Resources","Claims","Compliance","Finance","IT Operations","Legal","Executive Office"];

  return (
    <div className="nl-lp">
      <style>{FONTS}{CSS}</style>

      {/* Fixed BGs */}
      <div className="nl-bg-fixed"    aria-hidden="true" />
      <div className="nl-grid-fixed"  aria-hidden="true" />
      <div className="nl-noise-fixed" aria-hidden="true" />

      <Navbar />

      <main className="nl-main">

        {/* ══════════════════════════════════════
            NL2 HERO CARD
        ══════════════════════════════════════ */}
        <div className="nl2-hero-outer aup">
          <div className="nl2-hero-card">
            <div className="nl2-accent-bar" />

            <div className="nl2-hero-inner">
              {/* Left */}
              <div style={{ flex: 1, minWidth: 0 }}>

                <div className="nl2-eyebrow asl">
                  <span className="nl2-eyebrow-dot" />
                  Nepal Life · {isLoggedIn ? "Your Workspace" : "Document & Memo System"} · v3.0
                </div>

                <h1 className="nl2-title aup-1">
                  <span className="tc-blue">NEPAL</span>
                  <span className="tc-red">LIFE</span>{" "}
                  <span style={{ color: "rgba(200,220,255,.55)", fontWeight: 800 }}>Insurance Co. Ltd.</span>
                  {isLoggedIn
                    ? <span className="nl2-system-tag">📁 {deptName} · {roleLabel} Workspace</span>
                    : <span className="nl2-system-tag">📁 Internal Library &amp; Memo Management System</span>}
                  <span className="nl2-nepali">"किनकी जीवन अमूल्य छ"</span>
                </h1>

                <div className="nl2-divider" />

                <p className="nl2-sub aup-2">
                  {isLoggedIn
                    ? `Access your modules directly from this page — tailored to your ${roleLabel.toLowerCase()} role in ${deptName}. Shortcuts and context reflect your live session.`
                    : "NLIC's centralized internal platform for document management, memo workflows, and role-based collaboration — purpose-built for secure, efficient operations across all branches."}
                </p>

                <div className="nl2-pills aup-2">
                  {rolePills.map(({ label, bg, color, border }) => (
                    <span className="nl2-pill" style={{ background: bg, color, borderColor: border }} key={label}>{label}</span>
                  ))}
                </div>

                <div className="nl2-cta-row aup-3">
                  {homeLinks.map((item, idx) => (
                    <Link key={`${item.to}-h`} to={item.to}
                      className={idx === 0 || item.primary ? "btn-p" : idx === 1 ? "btn-s" : "btn-g"}
                    >
                      {item.label}
                      {(idx === 0 || item.primary) && <ArrowRight />}
                    </Link>
                  ))}
                </div>

                <div className="nl2-typing aup-4">
                  <span className="nl2-typed">{typedText}</span>
                  <span className="nl2-cursor" aria-hidden="true">|</span>
                </div>
              </div>

              {/* Right — Logo box */}
              <div className="nl2-logo-col">
                <div className="nl2-logo-box" aria-label="Nepal Life Insurance Co. Ltd.">
                  <div className="nl2-logo-box-brand">
                    <span className="b">NEPAL</span>
                    <span className="r">LIFE</span>
                  </div>
                  <div className="nl2-logo-box-sub">Insurance Co. Ltd.</div>
                </div>
                <div className="nl2-live-badge">
                  <span className="nl2-live-dot" />
                  {isLoggedIn ? "Authenticated" : "System Live"}
                </div>
              </div>
            </div>
          </div>

          {/* Info chips */}
          <div className="nl2-chips">
            {(isLoggedIn
              ? [["📋","Role-Aware Navigation"],["🔒","Secure Session"],["⚡","Live Shortcuts"],["📝","Memo Workspace"]]
              : [["🏢","185+ Branches"],["📄","1,000+ Documents"],["📝","Memo Workflows"],["🔒","Role-Secured"],["⚡","Audit-Ready"]]
            ).map(([icon, label]) => (
              <span className="nl2-chip" key={label}>{icon} {label}</span>
            ))}
          </div>
        </div>

        {/* ══════════════════════════════════════
            STAT BAR
        ══════════════════════════════════════ */}
        <div className="nl-wrap">
          <div className="stat-bar-wrap" style={{ padding: "clamp(14px,2vw,24px) 0" }}>
            <div className="stat-bar aup-2">
              {stats.map(([val, lbl]) => (
                <div className="stat-item" key={lbl}>
                  <span className="stat-val">{val}</span>
                  <div className="stat-lbl">{lbl}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════
            RIBBON
        ══════════════════════════════════════ */}
        <div className="nl-ribbon" style={{ marginTop: "clamp(16px,2vw,24px)" }}>
          <div className="nl-wrap">
            <div className="nl-ribbon-inner">
              <span className="nl-ribbon-lbl">{isLoggedIn ? "Your shortcuts" : "Used across departments"}</span>
              <span className="nl-ribbon-sep" />
              {deptChips.map(d => (
                <span className="nl-dept-chip" key={d}><span className="nl-dept-dot" />{d}</span>
              ))}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════
            DASHBOARD PREVIEW + CTA TEXT
        ══════════════════════════════════════ */}
        <div className="nl-wrap">
          <div className="dash-section">
            <div className="dash-inner">

              {/* Text column */}
              <div>
                <div className="dash-text-label">
                  <div className="s-label">{isLoggedIn ? "Your Workspace" : "Platform Overview"}</div>
                  <h2 className="s-heading">
                    {isLoggedIn ? `${roleLabel} Dashboard` : "Secure Document & Memo Hub"}
                  </h2>
                  <p className="s-sub">
                    {isLoggedIn
                      ? `Everything is scoped to your ${roleLabel.toLowerCase()} role in ${deptName}. Your modules, shortcuts, and context update in real time.`
                      : "The NLIC Library System centralizes your team's documents and memo workflows under one secure, role-gated platform built for Nepal Life's scale."}
                  </p>
                </div>

                <div style={{ display: "flex", gap: "clamp(8px,1vw,14px)", flexWrap: "wrap", marginTop: "clamp(20px,2.5vw,28px)" }}>
                  {homeLinks.slice(0, 3).map((item, idx) => (
                    <Link key={`${item.to}-dt`} to={item.to}
                      className={idx === 0 || item.primary ? "btn-p" : idx === 1 ? "btn-s" : "btn-g"}
                    >
                      {item.label}
                      {(idx === 0 || item.primary) && <ArrowRight />}
                    </Link>
                  ))}
                </div>

                <div className="dash-trust-row">
                  {stats.map(([val, lbl]) => (
                    <div className="dash-trust-item" key={lbl}>
                      <div className="dash-trust-val">{val}</div>
                      <div className="dash-trust-lbl">{lbl}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dashboard preview */}
              <div className="dash-preview-col asc">
                <div className="dash-frame">
                  <div className="dash-topbar">
                    <div className="dc-group">
                      <div className="dc dc-r" /><div className="dc dc-y" /><div className="dc dc-g" />
                    </div>
                    <span className="dash-topbar-title">
                      {isLoggedIn ? "NLIC — Your Workspace" : "NLIC Library System"}
                    </span>
                    <div className="dash-topbar-av">{isLoggedIn ? firstName.slice(0,2).toUpperCase() : "NL"}</div>
                  </div>

                  <div className="dash-body-grid">
                    <div className="d-sidebar">
                      <div className="dsb-brand">
                        <div className="dsb-brand-name">NLIC Library</div>
                        <div className="dsb-brand-sub">Nepal Life</div>
                      </div>
                      {["Home","Documents","Memos","Departments","Notifications","Users"].map((n, i) => (
                        <div key={n} className={`d-nav-item${i === 0 ? " active" : ""}`}>{n}</div>
                      ))}
                    </div>

                    <div className="d-content">
                      <div className="d-content-title">
                        {isLoggedIn ? `${roleLabel} Overview — ${deptName}` : "Live System Overview"}
                      </div>

                      <div className="d-stat-row">
                        <div className="d-stat-box">
                          <div className="d-stat-lbl">{isLoggedIn ? "Role" : "Total Docs"}</div>
                          <div className="d-stat-val">{isLoggedIn ? roleLabel : "1000+"}</div>
                          <div className="d-stat-sub">{isLoggedIn ? "Real context" : "+99 this month"}</div>
                        </div>
                        <div className="d-stat-box">
                          <div className="d-stat-lbl">{isLoggedIn ? "Department" : "Active Users"}</div>
                          <div className="d-stat-val">{isLoggedIn ? deptName : "218"}</div>
                          <div className="d-stat-sub">{isLoggedIn ? "From session" : "Across depts"}</div>
                        </div>
                        <div className="d-stat-box">
                          <div className="d-stat-lbl">{isLoggedIn ? "Access" : "Pending Memos"}</div>
                          <div className="d-stat-val">{isLoggedIn ? (isAdmin ? "Full" : "Scoped") : "10"}</div>
                          <div className="d-stat-sub">{isLoggedIn ? "Permission-based" : "Awaiting action"}</div>
                        </div>
                      </div>

                      <div className="d-list-lbl">{isLoggedIn ? "Available Shortcuts" : "Recent Documents"}</div>
                      {previewRows.map(([name, dept, time, badge, badgeText]) => (
                        <div className="d-row" key={`${name}-${dept}`}>
                          <div>
                            <div className="d-row-name">{name}</div>
                            <div className="d-row-dept">{dept}</div>
                          </div>
                          <div className="d-row-time">{time}</div>
                          <div><span className={`d-badge ${badge}`}>{badgeText}</span></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="dash-float df-top">
                  <div className="df-lbl">{isLoggedIn ? "Signed In As" : "New Workflow"}</div>
                  <div className="df-val">{isLoggedIn ? <>{firstName}<br />{roleLabel}</> : <>Memo Approval<br />Ready</>}</div>
                  <div className="df-sub">{isLoggedIn ? deptName : "Check · Approve · Track"}</div>
                </div>
                <div className="dash-float df-bot">
                  <div className="df-lbl">{isLoggedIn ? "Home Actions" : "Document Access"}</div>
                  <div className="df-val">{isLoggedIn ? `${homeLinks.length} Shortcuts` : "Audit Ready"}</div>
                  <div className="df-sub">{isLoggedIn ? "Role-aware nav" : "All logs tracked"}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════
            FEATURES
        ══════════════════════════════════════ */}
        <div className="nl-wrap">
          <div className="nl-section">
            <div className="nl-section-hd">
              <div>
                <div className="s-label">{isLoggedIn ? "Home Experience" : "Platform Capabilities"}</div>
                <h2 className="s-heading">{isLoggedIn ? "Your Authenticated Workspace" : "Everything Your Team Needs"}</h2>
              </div>
              <p className="s-sub" style={{ margin: 0 }}>
                {isLoggedIn
                  ? "Modules and shortcuts are powered by your actual login — role, department, and permission data."
                  : "Purpose-built for Nepal Life's scale — every feature serves a clear function for staff, managers, and executives."}
              </p>
            </div>

            <div className="feat-grid">
              {features.map(([icon, title, desc, accent]) => (
                <div className="feat-card" key={title} style={{ "--fc-accent": accent }}>
                  <div className="feat-icon-wrap" style={{ background: `${accent}18`, color: accent }}>{icon}</div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════
            HOW IT WORKS
        ══════════════════════════════════════ */}
        <div className="nl-wrap">
          <div className="nl-section">
            <div className="nl-section-hd nl-section-hd-center">
              <div className="s-label">{isLoggedIn ? "Using This Page" : "How It Works"}</div>
              <h2 className="s-heading">{isLoggedIn ? "Four Steps to Your Daily Work" : "Simple by Design, Powerful in Practice"}</h2>
              <p className="s-sub" style={{ textAlign: "center", margin: "10px auto 0" }}>
                {isLoggedIn
                  ? "The landing route adapts to your session while keeping the full Nepal Life experience."
                  : "From secure login to memo approvals and document tracking — four clear steps."}
              </p>
            </div>

            <div className="steps-grid">
              {steps.map(([num, title, text]) => (
                <div className="step-card" key={num}>
                  <div className="step-num">{num}</div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════
            ROLE CARDS
        ══════════════════════════════════════ */}
        <div className="nl-wrap">
          <div className="nl-section">
            <div className="nl-section-hd">
              <div>
                <div className="s-label">Access Levels</div>
                <h2 className="s-heading">Built for Every Role</h2>
              </div>
              <span style={{ fontFamily: "Outfit, sans-serif", fontSize: 12, fontWeight: 900, color: "#38bdf8", background: "rgba(56,189,248,.10)", border: "1px solid rgba(56,189,248,.22)", padding: "5px 14px", borderRadius: 999 }}>4 Role Tiers</span>
            </div>

            <div className="roles-grid">
              {ROLE_CARDS.map(({ cls, name, tag, icon, hue, perms }) => (
                <div className="role-card" key={name}>
                  <div className={`role-hd r-${cls}`}>
                    <div className="role-icon-box">{icon}</div>
                    <h3 className="role-hd-name">{name}</h3>
                    <span className="role-hd-tag">{tag}</span>
                  </div>
                  <div className="role-body">
                    {perms.map(p => (
                      <div className="perm-item" key={p}>
                        <span className="perm-dot" />
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Permission matrix */}
            <div className="matrix-card">
              <div className="matrix-hd">
                <div>
                  <h3>Permission Matrix</h3>
                  <p>Role access across the entire system</p>
                </div>
                <span className="matrix-badge">4 Role Tiers</span>
              </div>
              <div style={{ overflowX: "auto" }}>
                <table className="mtbl">
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left" }}>Capability</th>
                      <th><span style={{ color: "#60a5fa" }}>Staff</span></th>
                      <th><span style={{ color: "#fbbf24" }}>Unit Head</span></th>
                      <th><span style={{ color: "#a78bfa" }}>Dept Head</span></th>
                      <th><span style={{ color: "#f87171" }}>Executive</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {MATRIX_ROWS.map(([cap, a, b, c, d]) => (
                      <tr key={cap}>
                        <td>{cap}</td>
                        {[a, b, c, d].map((ok, i) => (
                          <td className="tc" key={i}>
                            <span className={ok ? "m-yes" : "m-no"}>
                              {ok ? <CheckIcon /> : "—"}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════
            CTA BANNER
        ══════════════════════════════════════ */}
        <div className="nl-wrap">
          <div style={{ paddingBottom: "clamp(40px,5.5vw,72px)" }}>
            <div className="cta-banner">
              {/* Decorative glows */}
              <div style={{ position: "absolute", top: "-40%", right: "-4%", width: "min(280px,36vw)", height: "min(280px,36vw)", background: "radial-gradient(ellipse, rgba(11,92,171,.22) 0%, transparent 70%)", pointerEvents: "none" }} />
              <div style={{ position: "absolute", bottom: "-30%", left: "8%", width: "min(220px,28vw)", height: "min(220px,28vw)", background: "radial-gradient(ellipse, rgba(225,29,46,.14) 0%, transparent 70%)", pointerEvents: "none" }} />

              <div className="cta-banner-text">
                <div className="cta-tag">
                  <span className="cta-tag-dot" />
                  {isLoggedIn ? "Authenticated Workspace" : "Internal Platform — Nepal Life Employees"}
                </div>

                <h2>
                  {isLoggedIn
                    ? "Continue Your Work — Fast, Secure & Role-Aware."
                    : "Your Documents. Memos. Approvals. Always Accessible."}
                </h2>
                <p>
                  {isLoggedIn
                    ? "Use the shortcuts below to move directly into your available modules. Everything is scoped to your role."
                    : "Join Nepal Life staff managing their work through a smarter, faster, and more secure internal platform."}
                </p>
                <div className="cta-feats">
                  {["🔒 Role-secured","⚡ Fast access","📊 Audit trails","📝 Memo workflows","✅ Dept. scoped"].map(f => (
                    <span className="cta-feat" key={f}>{f}</span>
                  ))}
                </div>
              </div>

              <div className="cta-banner-btns">
                {homeLinks.slice(0, 3).map((item, idx) => (
                  <Link key={`${item.to}-cta`} to={item.to}
                    className={idx === 0 || item.primary ? "btn-p" : idx === 1 ? "btn-s" : "btn-g"}
                  >
                    {item.label}
                    {(idx === 0 || item.primary) && <ArrowRight />}
                  </Link>
                ))}
              </div>
            </div>

            <p style={{ fontSize: "var(--t-xs)", color: "rgba(180,200,255,.28)", textAlign: "center", marginTop: "clamp(12px,1.5vw,18px)", fontFamily: "Outfit, sans-serif" }}>
              Internal use only — Nepal Life Insurance Co. Ltd. · Access requires valid employee credentials.
            </p>
          </div>
        </div>

      </main>
      <Footer />
    </div>
  );
};

export default Landing;
