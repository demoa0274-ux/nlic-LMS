import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { profileApi } from "../../api/profileApi";
import { useAuth } from "../../context/AuthContext";

const normalizeRole = (value) =>
  String(value?.name || value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]/g, "_");

const getRoleLabel = (role) => {
  if (role === "executive" || role === "admin") return "Executive";
  if (role === "dept_head") return "Department Head";
  if (role === "unit_head") return "Unit Head";
  return "Staff";
};

/* ─── Ambient glow orb ─────────────────────────────────────── */
const GlowOrb = ({ style }) => (
  <div
    style={{
      position: "absolute",
      borderRadius: "50%",
      filter: "blur(80px)",
      pointerEvents: "none",
      ...style,
    }}
  />
);

/* ─── Subtle grid overlay ──────────────────────────────────── */
const GridLines = () => (
  <svg
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      opacity: 0.04,
      pointerEvents: "none",
    }}
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern id="pg" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#88AAFF" strokeWidth="0.5" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#pg)" />
  </svg>
);

/* ─── Animated status pill ─────────────────────────────────── */
const StatPill = ({ label, value, color, delay }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "5px 13px",
        borderRadius: 999,
        border: `1px solid ${color}40`,
        background: `${color}15`,
        backdropFilter: "blur(8px)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0) scale(1)" : "translateY(10px) scale(0.94)",
        transition: "all 0.5s cubic-bezier(0.34,1.56,0.64,1)",
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: color,
          boxShadow: `0 0 6px ${color}`,
          display: "inline-block",
          flexShrink: 0,
        }}
      />
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          color,
        }}
      >
        {label}
      </span>
      <span style={{ fontSize: 12, fontWeight: 600, color: "#E2E8F0" }}>
        {value}
      </span>
    </div>
  );
};

/* ─── Info row card ─────────────────────────────────────────── */
const InfoRow = ({ icon: Icon, label, value, accentColor = "#63B3FF", delay, contentReady }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!contentReady) { setVisible(false); return; }
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [contentReady, delay]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 16px",
        borderRadius: 13,
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(10px)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0)" : "translateX(-20px)",
        transition: "all 0.5s cubic-bezier(0.22,1,0.36,1)",
        cursor: "default",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = `${accentColor}40`;
        e.currentTarget.style.background = `${accentColor}09`;
        e.currentTarget.style.boxShadow = `0 0 18px ${accentColor}12`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
        e.currentTarget.style.background = "rgba(255,255,255,0.03)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `${accentColor}18`,
          border: `1px solid ${accentColor}30`,
          flexShrink: 0,
          color: accentColor,
        }}
      >
        <Icon style={{ width: 17, height: 17 }} />
      </div>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: "0.18em",
            color: "#475569",
            textTransform: "uppercase",
            marginBottom: 3,
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#E2E8F0",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {value || "Not set"}
        </div>
      </div>
    </div>
  );
};

/* ─── Skeleton loader card ─────────────────────────────────── */
const SkeletonCard = () => (
  <div
    style={{
      height: 62,
      borderRadius: 13,
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.06)",
      animation: "sk-pulse 1.6s ease-in-out infinite",
    }}
  />
);

/* ══════════════════════════════════════════════════════════════
   PROFILE PAGE — uses original profileApi + useAuth data
══════════════════════════════════════════════════════════════ */
const ProfilePage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const effectiveUser = user?.user ?? user;

  const [profile, setProfile]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [closing, setClosing]       = useState(false);
  const [contentReady, setContentReady] = useState(false);

  /* ── Fallback from auth context (same as original) ─────────── */
  const fallbackProfile = useMemo(
    () => ({
      id:         effectiveUser?.id || "",
      fullName:   effectiveUser?.fullName || effectiveUser?.full_name || "User",
      email:      effectiveUser?.email || "",
      role:       normalizeRole(effectiveUser?.role),
      department: effectiveUser?.department || null,
      position:   effectiveUser?.position || null,
      status:     "Active",
    }),
    [effectiveUser]
  );

  /* ── Load real profile from API (same as original) ─────────── */
  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const data = await profileApi.getMyProfile();
        if (!isMounted) return;
        setProfile({
          ...data,
          position: data?.position || null,
          status:   data?.isActive === false ? "Inactive" : "Active",
        });
      } catch {
        if (!isMounted) return;
        setProfile(fallbackProfile);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProfile();
    return () => { isMounted = false; };
  }, [fallbackProfile]);

  /* ── Modal entrance ─────────────────────────────────────────── */
  useEffect(() => {
    const t = setTimeout(() => setModalVisible(true), 60);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!loading && modalVisible) {
      const t = setTimeout(() => setContentReady(true), 200);
      return () => clearTimeout(t);
    }
  }, [loading, modalVisible]);

  /* ── Close with exit animation then navigate back ───────────── */
  const handleClose = () => {
    setContentReady(false);
    setClosing(true);
    setTimeout(() => navigate(-1), 550);
  };

  /* ── Derived display values — identical to original ─────────── */
  const currentProfile  = profile || fallbackProfile;
  const displayName     = currentProfile?.fullName || currentProfile?.full_name || "User";
  const displayEmail    = currentProfile?.email || "Not set";
  const displayRole     = getRoleLabel(normalizeRole(currentProfile?.role));
  const displayDept     =
    currentProfile?.department?.name ||
    currentProfile?.department ||
    "Not assigned";
  const displayPosition = currentProfile?.position || "Not set";
  const displayStatus   = currentProfile?.status || "Active";
  const displayId       = currentProfile?.id || "—";
  const isActive        = displayStatus === "Active";

  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  /* ─────────────────────────────────────────────────────────── */
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=DM+Mono:wght@400;500&display=swap');

        @keyframes nl-pulse-ring {
          0%   { transform: scale(1);    opacity: 0.5; }
          100% { transform: scale(1.65); opacity: 0;   }
        }
        @keyframes nl-float {
          0%, 100% { transform: translateY(0px);  }
          50%       { transform: translateY(-7px); }
        }
        @keyframes nl-shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes nl-glow-dot {
          0%, 100% { box-shadow: 0 0 6px #34D399;  }
          50%       { box-shadow: 0 0 14px #34D399; }
        }
        @keyframes sk-pulse {
          0%, 100% { opacity: 0.4; }
          50%       { opacity: 0.7; }
        }

        .nl-avatar-float { animation: nl-float 4s ease-in-out infinite; }
        .nl-ring-pulse   { animation: nl-pulse-ring 2.6s ease-out infinite; }
        .nl-shimmer-text {
          background: linear-gradient(90deg, #63B3FF, #A78BFA, #34D399, #63B3FF);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: nl-shimmer 3.5s linear infinite;
        }
        .nl-close-btn:hover {
          background: rgba(239,68,68,0.15) !important;
          border-color: rgba(239,68,68,0.45) !important;
          color: #F87171 !important;
        }
        .nl-action-sec:hover { background: rgba(255,255,255,0.07) !important; }
        .nl-action-pri:hover {
          box-shadow: 0 0 32px rgba(37,99,235,0.5) !important;
          border-color: rgba(99,179,255,0.75) !important;
        }
      `}</style>

      {/* ── Backdrop ─────────────────────────────────────────────── */}
      <div
        onClick={handleClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1500,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px 16px",
          background: "rgba(0,0,0,0.82)",
          backdropFilter: `blur(${modalVisible && !closing ? 14 : 0}px)`,
          opacity: modalVisible && !closing ? 1 : 0,
          transition: "opacity 0.55s ease, backdrop-filter 0.55s ease",
          fontFamily: "'Sora', system-ui, sans-serif",
        }}
      >
        {/* ── Modal card ─────────────────────────────────────────── */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: "relative",
            width: "100%",
            maxWidth: 700,
            borderRadius: 26,
            background: "linear-gradient(145deg, #0A0F1E 0%, #0D1526 55%, #080C1A 100%)",
            border: "1px solid rgba(99,179,255,0.18)",
            boxShadow:
              "0 0 0 1px rgba(99,179,255,0.05), 0 40px 120px rgba(0,0,0,0.85), 0 0 80px rgba(99,179,255,0.08)",
            overflow: "hidden",
            opacity: modalVisible && !closing ? 1 : 0,
            transform:
              modalVisible && !closing
                ? "scale(1) translateY(0)"
                : closing
                ? "scale(0.91) translateY(28px)"
                : "scale(0.86) translateY(40px)",
            transition: closing
              ? "all 0.5s cubic-bezier(0.4,0,0.2,1)"
              : "all 0.7s cubic-bezier(0.34,1.56,0.64,1)",
          }}
        >
          <GridLines />
          <GlowOrb style={{ top: -90,  right: -50,  width: 280, height: 280, background: "rgba(37,99,235,0.2)"   }} />
          <GlowOrb style={{ bottom: -70, left: -35, width: 240, height: 240, background: "rgba(124,58,237,0.15)" }} />
          <GlowOrb style={{ top: "45%", right: "18%", width: 160, height: 160, background: "rgba(52,211,153,0.08)" }} />

          {/* ════ HEADER ════════════════════════════════════════════ */}
          <div
            style={{
              position: "relative",
              padding: "28px 30px 22px",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>

              {/* Avatar */}
              <div style={{ position: "relative", flexShrink: 0 }}>
                <div
                  className="nl-ring-pulse"
                  style={{
                    position: "absolute",
                    inset: -7,
                    borderRadius: "50%",
                    border: "2px solid rgba(99,179,255,0.45)",
                    pointerEvents: "none",
                  }}
                />
                <div
                  className="nl-avatar-float"
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, #1E3A5F 0%, #2563EB 52%, #7C3AED 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 24,
                    fontWeight: 800,
                    color: "#fff",
                    border: "2px solid rgba(99,179,255,0.4)",
                    boxShadow:
                      "0 0 28px rgba(37,99,235,0.55), inset 0 1px 1px rgba(255,255,255,0.2)",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {initials}
                </div>
                {/* Online/offline indicator */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 3,
                    right: 3,
                    width: 13,
                    height: 13,
                    borderRadius: "50%",
                    background: isActive ? "#34D399" : "#94A3B8",
                    border: "2px solid #0A0F1E",
                    animation: isActive ? "nl-glow-dot 2s ease-in-out infinite" : "none",
                  }}
                />
              </div>

              {/* Name block */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "3px 10px",
                    borderRadius: 999,
                    background: "rgba(99,179,255,0.1)",
                    border: "1px solid rgba(99,179,255,0.25)",
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: "0.2em",
                      color: "#63B3FF",
                      textTransform: "uppercase",
                    }}
                  >
                    ✦ My Profile
                  </span>
                </div>

                <h1
                  className="nl-shimmer-text"
                  style={{
                    margin: 0,
                    fontSize: "clamp(20px, 3.5vw, 26px)",
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                    lineHeight: 1.15,
                  }}
                >
                  {displayName}
                </h1>

                <p
                  style={{
                    margin: "5px 0 0",
                    fontSize: 12,
                    color: "#64748B",
                    fontFamily: "'DM Mono', monospace",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {displayEmail}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: 13, fontWeight: 600, color: "#94A3B8" }}>
                  {displayRole} · {displayDept}
                </p>
              </div>

              {/* Close button */}
              <button
                className="nl-close-btn"
                onClick={handleClose}
                aria-label="Close profile"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  border: "1px solid rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.05)",
                  color: "#94A3B8",
                  fontSize: 15,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s",
                  flexShrink: 0,
                }}
              >
                ✕
              </button>
            </div>

            {/* Status pills */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
              <StatPill
                label="Status"
                value={displayStatus}
                color={isActive ? "#34D399" : "#94A3B8"}
                delay={300}
              />
              <StatPill label="Role"       value={displayRole} color="#63B3FF" delay={420} />
              <StatPill label="Department" value={displayDept} color="#A78BFA" delay={540} />
            </div>
          </div>

          {/* ════ BODY ══════════════════════════════════════════════ */}
          <div style={{ padding: "20px 30px 26px", position: "relative" }}>

            {loading ? (
              /* Skeleton grid while API loads */
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : (
              <>
                {/* Info grid */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: 9,
                  }}
                >
                  <InfoRow
                    icon={() => (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    )}
                    label="Full Name"
                    value={displayName}
                    accentColor="#63B3FF"
                    delay={0}
                    contentReady={contentReady}
                  />
                  <InfoRow
                    icon={() => (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    )}
                    label="Email Address"
                    value={displayEmail}
                    accentColor="#A78BFA"
                    delay={80}
                    contentReady={contentReady}
                  />
                  <InfoRow
                    icon={() => (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      </svg>
                    )}
                    label="Role"
                    value={displayRole}
                    accentColor="#34D399"
                    delay={160}
                    contentReady={contentReady}
                  />
                  <InfoRow
                    icon={() => (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <polyline points="9 22 9 12 15 12 15 22" />
                      </svg>
                    )}
                    label="Department"
                    value={displayDept}
                    accentColor="#F59E0B"
                    delay={240}
                    contentReady={contentReady}
                  />
                  <InfoRow
                    icon={() => (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                        <circle cx="12" cy="8" r="6" />
                        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
                      </svg>
                    )}
                    label="Position"
                    value={displayPosition}
                    accentColor="#FB7185"
                    delay={320}
                    contentReady={contentReady}
                  />
                  <InfoRow
                    icon={() => (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                        <rect x="2" y="5" width="20" height="14" rx="2" />
                        <line x1="2" y1="10" x2="22" y2="10" />
                      </svg>
                    )}
                    label="User ID"
                    value={displayId}
                    accentColor="#94A3B8"
                    delay={400}
                    contentReady={contentReady}
                  />
                </div>

                {/* Account summary strip */}
                <div
                  style={{
                    marginTop: 16,
                    padding: "16px 18px",
                    borderRadius: 16,
                    background: "rgba(255,255,255,0.025)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    opacity: contentReady ? 1 : 0,
                    transform: contentReady ? "translateY(0)" : "translateY(14px)",
                    transition: "all 0.55s cubic-bezier(0.22,1,0.36,1) 0.5s",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 6px",
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.16em",
                      color: "#475569",
                      textTransform: "uppercase",
                    }}
                  >
                    Account Summary
                  </p>
                  <p style={{ margin: 0, fontSize: 13, color: "#64748B", lineHeight: 1.7 }}>
                    This profile card gives you a quick overview of your current account information
                    inside the Nepal Life internal portal. You can use it to verify your identity,
                    role, department, and account details.
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                    {[
                      { label: displayRole,   bg: "rgba(99,179,255,0.12)",  color: "#93C5FD" },
                      {
                        label: displayStatus,
                        bg: isActive ? "rgba(52,211,153,0.12)" : "rgba(148,163,184,0.12)",
                        color: isActive ? "#6EE7B7" : "#94A3B8",
                      },
                      { label: displayDept,   bg: "rgba(167,139,250,0.12)", color: "#C4B5FD" },
                    ].map(({ label, bg, color }) => (
                      <span
                        key={label}
                        style={{
                          padding: "4px 12px",
                          borderRadius: 999,
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: "0.14em",
                          textTransform: "uppercase",
                          background: bg,
                          color,
                        }}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Bottom glow edge */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: "18%",
                    right: "18%",
                    height: 1,
                    background:
                      "linear-gradient(90deg, transparent, rgba(99,179,255,0.5), transparent)",
                    pointerEvents: "none",
                  }}
                />

                {/* Action buttons */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 10,
                    marginTop: 18,
                    opacity: contentReady ? 1 : 0,
                    transform: contentReady ? "translateY(0)" : "translateY(10px)",
                    transition: "all 0.5s ease 0.65s",
                  }}
                >
                  <button
                    className="nl-action-sec"
                    onClick={handleClose}
                    style={{
                      padding: "9px 20px",
                      borderRadius: 11,
                      border: "1px solid rgba(255,255,255,0.12)",
                      background: "transparent",
                      color: "#94A3B8",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      transition: "all 0.2s",
                    }}
                  >
                    Close
                  </button>
                  <button
                    className="nl-action-pri"
                    onClick={() => window.location.reload()}
                    style={{
                      padding: "9px 20px",
                      borderRadius: 11,
                      border: "1px solid rgba(99,179,255,0.4)",
                      background:
                        "linear-gradient(135deg, rgba(37,99,235,0.3) 0%, rgba(124,58,237,0.3) 100%)",
                      color: "#93C5FD",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      letterSpacing: "0.02em",
                      boxShadow: "0 0 20px rgba(37,99,235,0.2)",
                      transition: "all 0.2s",
                    }}
                  >
                    ⟳ Refresh Profile
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;