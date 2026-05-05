import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import api from "../../api/axios";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800;900&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=Outfit:wght@400;500;600;700;800&display=swap');`;

const REG_STYLES = `
  :root {
    --nl-blue:#0B5CAB;
    --nl-blue-2:#1474F3;
    --nl-red:#C8202E;
    --nl-green:#16A34A;
    --nl-bg:#F5F8FF;
    --nl-ink:#0F172A;
    --t-xs:clamp(10px,.9vw,12px);
    --t-sm:clamp(12px,1.1vw,14px);
  }

  @keyframes fadeInUp { from{opacity:0;transform:translateY(24px);}to{opacity:1;transform:translateY(0);} }
  @keyframes spin { to{transform:rotate(360deg);} }
  @keyframes checkPop { 0%{opacity:0;transform:scale(.5);}80%{transform:scale(1.15);}100%{opacity:1;transform:scale(1);} }

  .reg-card-wrap { animation:fadeInUp .65s ease both; }
  .check-anim { animation:checkPop .5s cubic-bezier(.34,1.56,.64,1) both; }
  .spin { animation:spin .8s linear infinite; }

  .grid-bg {
    background-image:
      linear-gradient(rgba(11,92,171,0.030) 1px,transparent 1px),
      linear-gradient(90deg,rgba(11,92,171,0.030) 1px,transparent 1px);
    background-size:44px 44px;
  }

  .nl-input {
    width:100%;
    padding:clamp(10px,1.2vw,13px) clamp(12px,1.5vw,16px);
    border-radius:clamp(10px,1.2vw,13px);
    border:1.5px solid rgba(11,92,171,0.15);
    background:rgba(245,248,255,0.8);
    font-size:var(--t-sm);
    color:var(--nl-ink);
    font-family:'DM Sans',sans-serif;
    outline:none;
    transition:all .2s ease;
    box-sizing:border-box;
  }

  .nl-input::placeholder { color:rgba(15,23,42,.35); }

  .nl-input:focus {
    background:#fff;
    border-color:var(--nl-blue-2);
    box-shadow:0 0 0 4px rgba(20,116,243,.10);
  }

  .nl-input.has-icon { padding-left:38px; }
  .nl-input.has-right { padding-right:42px; }

  .nl-input-wrap { position:relative; }

  .nl-input-icon {
    position:absolute;
    left:13px;
    top:50%;
    transform:translateY(-50%);
    pointer-events:none;
    color:rgba(15,23,42,.30);
  }

  .cta-btn {
    width:100%;
    padding:clamp(11px,1.3vw,14px);
    border-radius:clamp(10px,1.2vw,13px);
    border:none;
    cursor:pointer;
    font-family:Outfit,sans-serif;
    font-size:var(--t-sm);
    font-weight:800;
    letter-spacing:.02em;
    color:#fff;
    transition:all .2s ease;
    display:flex;
    align-items:center;
    justify-content:center;
    gap:8px;
  }

  .cta-btn:hover:not(:disabled) { opacity:.92; transform:translateY(-2px); }
  .cta-btn:active:not(:disabled) { transform:scale(.99); }
  .cta-btn:disabled { opacity:.6; cursor:not-allowed; }

  .error-box {
    display:flex;
    align-items:flex-start;
    gap:10px;
    padding:clamp(10px,1.2vw,13px) clamp(12px,1.5vw,16px);
    border-radius:clamp(10px,1.2vw,13px);
    background:rgba(200,32,46,.07);
    border:1.5px solid rgba(200,32,46,.22);
    color:var(--nl-red);
    font-size:var(--t-sm);
    animation:fadeInUp .3s ease both;
  }

  .success-box {
    display:flex;
    flex-direction:column;
    align-items:center;
    gap:14px;
    padding:clamp(22px,3vw,32px);
    text-align:center;
    animation:fadeInUp .5s ease both;
  }
`;

const Register = () => {
  const navigate = useNavigate();
  const { register, loading } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "staff",
    departmentId: "",
  });

  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const res = await api.get("/departments");
        setDepartments(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Failed to load departments", err);
      }
    };

    loadDepartments();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => {
      const updated = {
        ...prev,
        [name]: value,
      };

      if (name === "role" && value === "executive") {
        updated.departmentId = "";
      }

      return updated;
    });

    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      role: form.role,
      departmentId:
        form.role !== "executive" && form.departmentId
          ? Number(form.departmentId)
          : null,
    };

    const result = await register(payload);

    if (!result.success) {
      setError(result.message);
      return;
    }

    setSuccess(true);

    setTimeout(() => {
      navigate("/login");
    }, 1500);
  };

  const strengthLevel =
    form.password.length >= 12 ? 4
      : form.password.length >= 8 ? 3
      : form.password.length >= 5 ? 2
      : form.password.length > 0 ? 1
      : 0;

  const strengthColor = ["#e2e8f0", "#ef4444", "#f59e0b", "#16A34A", "#0B5CAB"][strengthLevel];

  return (
    <>
      <style>{FONTS}{REG_STYLES}</style>

      <div
        style={{
          minHeight: "100vh",
          background: "var(--nl-bg)",
          color: "var(--nl-ink)",
          fontFamily: "'DM Sans',sans-serif",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          overflowX: "hidden",
        }}
      >
        <div
          className="grid-bg"
          style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}
        />

        <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
          <div
            style={{
              position: "absolute",
              top: "-15%",
              left: "50%",
              transform: "translateX(-50%)",
              width: "min(700px,80vw)",
              height: "min(500px,50vh)",
              background: "radial-gradient(ellipse,rgba(22,163,74,.12) 0%,transparent 66%)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "-5%",
              right: "-8%",
              width: "min(500px,55vw)",
              height: "min(500px,55vw)",
              background: "radial-gradient(ellipse,rgba(11,92,171,.08) 0%,transparent 68%)",
            }}
          />
        </div>

        <Navbar />

        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "clamp(28px,4vw,56px) clamp(12px,2.5vw,24px)",
            position: "relative",
            zIndex: 10,
          }}
        >
          <div className="reg-card-wrap" style={{ width: "100%", maxWidth: 480 }}>
            <div
              style={{
                background: "rgba(255,255,255,0.92)",
                border: "1.5px solid rgba(11,92,171,0.13)",
                borderRadius: "clamp(18px,2.5vw,26px)",
                boxShadow:
                  "0 20px 70px rgba(2,32,53,0.12), 0 1px 0 rgba(255,255,255,0.7) inset",
                overflow: "hidden",
                backdropFilter: "blur(16px)",
                position: "relative",
              }}
            >
              <div style={{ height: 3, background: "linear-gradient(90deg,#0B5CAB,#16A34A)" }} />

              <div style={{ padding: "clamp(28px,3.5vw,40px)" }}>
                {success ? (
                  <div className="success-box">
                    <div
                      className="check-anim"
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: "50%",
                        background: "rgba(22,163,74,.12)",
                        border: "2px solid rgba(22,163,74,.25)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <svg width="30" height="30" fill="none" viewBox="0 0 24 24" stroke="#16A34A" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    </div>

                    <div>
                      <h2
                        style={{
                          fontFamily: "Syne,sans-serif",
                          fontWeight: 900,
                          fontSize: "clamp(18px,2.2vw,22px)",
                          color: "var(--nl-ink)",
                          margin: "0 0 6px",
                        }}
                      >
                        Account Created!
                      </h2>

                      <p style={{ fontSize: "var(--t-sm)", color: "rgba(15,23,42,.50)", margin: 0 }}>
                        Redirecting you to login...
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ marginBottom: "clamp(20px,2.5vw,28px)", textAlign: "center" }}>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
                        <span
                          style={{
                            fontFamily: "Syne,sans-serif",
                            fontWeight: 900,
                            fontSize: "clamp(20px,2.5vw,26px)",
                            color: "#0B5CAB",
                            letterSpacing: "-0.02em",
                          }}
                        >
                          NEPAL
                        </span>
                        <span
                          style={{
                            fontFamily: "Syne,sans-serif",
                            fontWeight: 900,
                            fontSize: "clamp(20px,2.5vw,26px)",
                            color: "#C8202E",
                            letterSpacing: "-0.02em",
                          }}
                        >
                          LIFE
                        </span>
                      </div>

                      <p
                        style={{
                          fontFamily: "Outfit,sans-serif",
                          fontSize: 10,
                          fontWeight: 800,
                          letterSpacing: ".12em",
                          textTransform: "uppercase",
                          color: "rgba(15,23,42,.35)",
                          margin: "0 0 12px",
                        }}
                      >
                        Staff Portal · New Account
                      </p>

                      <h1
                        style={{
                          fontFamily: "Syne,sans-serif",
                          fontWeight: 900,
                          fontSize: "clamp(18px,2.2vw,24px)",
                          color: "var(--nl-ink)",
                          margin: 0,
                        }}
                      >
                        Create account
                      </h1>

                      <p
                        style={{
                          fontSize: "var(--t-sm)",
                          color: "rgba(15,23,42,.48)",
                          margin: "6px 0 0",
                        }}
                      >
                        Register with the same fields your backend expects
                      </p>
                    </div>

                    {error && (
                      <div className="error-box" style={{ marginBottom: 16 }}>
                        <svg
                          width="15"
                          height="15"
                          style={{ flexShrink: 0, marginTop: 1 }}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        {error}
                      </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                      <div>
                        <label
                          style={{
                            display: "block",
                            fontFamily: "Outfit,sans-serif",
                            fontWeight: 700,
                            fontSize: "var(--t-xs)",
                            color: "rgba(15,23,42,.65)",
                            marginBottom: 5,
                            letterSpacing: ".04em",
                          }}
                        >
                          FULL NAME
                        </label>

                        <div className="nl-input-wrap">
                          <span className="nl-input-icon">
                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                              />
                            </svg>
                          </span>

                          <input
                            type="text"
                            name="fullName"
                            placeholder="Jane Doe"
                            value={form.fullName}
                            onChange={handleChange}
                            required
                            className="nl-input has-icon"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          style={{
                            display: "block",
                            fontFamily: "Outfit,sans-serif",
                            fontWeight: 700,
                            fontSize: "var(--t-xs)",
                            color: "rgba(15,23,42,.65)",
                            marginBottom: 5,
                            letterSpacing: ".04em",
                          }}
                        >
                          EMAIL
                        </label>

                        <div className="nl-input-wrap">
                          <span className="nl-input-icon">
                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                              />
                            </svg>
                          </span>

                          <input
                            type="email"
                            name="email"
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={handleChange}
                            required
                            className="nl-input has-icon"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          style={{
                            display: "block",
                            fontFamily: "Outfit,sans-serif",
                            fontWeight: 700,
                            fontSize: "var(--t-xs)",
                            color: "rgba(15,23,42,.65)",
                            marginBottom: 5,
                            letterSpacing: ".04em",
                          }}
                        >
                          PASSWORD
                        </label>

                        <div className="nl-input-wrap">
                          <span className="nl-input-icon">
                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                              />
                            </svg>
                          </span>

                          <input
                            type={showPass ? "text" : "password"}
                            name="password"
                            placeholder="Create a strong password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            className="nl-input has-icon has-right"
                          />

                          <button
                            type="button"
                            onClick={() => setShowPass(!showPass)}
                            style={{
                              position: "absolute",
                              right: 12,
                              top: "50%",
                              transform: "translateY(-50%)",
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              color: "rgba(15,23,42,.35)",
                              display: "flex",
                              padding: 2,
                            }}
                          >
                            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              {showPass ? (
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                                />
                              ) : (
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              )}
                            </svg>
                          </button>
                        </div>

                        {form.password && (
                          <div style={{ display: "flex", gap: 4, marginTop: 7 }}>
                            {[1, 2, 3, 4].map((i) => (
                              <div
                                key={i}
                                style={{
                                  height: 3,
                                  flex: 1,
                                  borderRadius: 999,
                                  background: i <= strengthLevel ? strengthColor : "rgba(11,92,171,0.10)",
                                  transition: "background .2s ease",
                                }}
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <label
                          style={{
                            display: "block",
                            fontFamily: "Outfit,sans-serif",
                            fontWeight: 700,
                            fontSize: "var(--t-xs)",
                            color: "rgba(15,23,42,.65)",
                            marginBottom: 5,
                            letterSpacing: ".04em",
                          }}
                        >
                          ROLE
                        </label>

                        <div className="nl-input-wrap">
                          <span className="nl-input-icon">
                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M5.121 17.804A11.953 11.953 0 0112 15c2.66 0 5.116.868 7.121 2.336M15 11a3 3 0 11-6 0 3 3 0 016 0zM19.5 8.25a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0z"
                              />
                            </svg>
                          </span>

                          <select
                            name="role"
                            value={form.role}
                            onChange={handleChange}
                            className="nl-input has-icon"
                            style={{ appearance: "none", paddingRight: 36 }}
                          >
                            <option value="staff">Staff</option>
                            <option value="unit_head">Unit Head</option>
                            <option value="dept_head">Dept Head</option>
                            <option value="executive">Executive</option>
                          </select>

                          <span
                            style={{
                              position: "absolute",
                              right: 12,
                              top: "50%",
                              transform: "translateY(-50%)",
                              pointerEvents: "none",
                              color: "rgba(15,23,42,.30)",
                            }}
                          >
                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </span>
                        </div>
                      </div>

                      {form.role !== "executive" && (
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontFamily: "Outfit,sans-serif",
                              fontWeight: 700,
                              fontSize: "var(--t-xs)",
                              color: "rgba(15,23,42,.65)",
                              marginBottom: 5,
                              letterSpacing: ".04em",
                            }}
                          >
                            DEPARTMENT
                          </label>

                          <div className="nl-input-wrap">
                            <span className="nl-input-icon">
                              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 21h18M4 18h16M5 18V7l7-4 7 4v11M9 10h.01M15 10h.01M9 14h.01M15 14h.01"
                                />
                              </svg>
                            </span>

                            <select
                              name="departmentId"
                              value={form.departmentId}
                              onChange={handleChange}
                              className="nl-input has-icon"
                              style={{ appearance: "none", paddingRight: 36 }}
                              required={form.role !== "executive"}
                            >
                              <option value="">Select department</option>
                              {departments.map((dept) => (
                                <option key={dept.id} value={dept.id}>
                                  {dept.name}
                                </option>
                              ))}
                            </select>

                            <span
                              style={{
                                position: "absolute",
                                right: 12,
                                top: "50%",
                                transform: "translateY(-50%)",
                                pointerEvents: "none",
                                color: "rgba(15,23,42,.30)",
                              }}
                            >
                              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </span>
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className="cta-btn"
                        style={{
                          marginTop: 4,
                          background: "linear-gradient(135deg,#16A34A,#15803d)",
                          boxShadow: "0 8px 28px rgba(22,163,74,.28)",
                        }}
                      >
                        {loading ? (
                          <>
                            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" className="spin">
                              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="4" strokeOpacity=".25" />
                              <path fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Creating account...
                          </>
                        ) : (
                          <>
                            Create Account
                            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                            </svg>
                          </>
                        )}
                      </button>
                    </form>

                    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "clamp(14px,1.8vw,20px) 0" }}>
                      <div style={{ flex: 1, height: 1, background: "rgba(11,92,171,0.09)" }} />
                      <span style={{ fontFamily: "Outfit,sans-serif", fontSize: 11, fontWeight: 600, color: "rgba(15,23,42,.30)" }}>
                        or
                      </span>
                      <div style={{ flex: 1, height: 1, background: "rgba(11,92,171,0.09)" }} />
                    </div>

                    <p style={{ textAlign: "center", fontSize: "var(--t-sm)", color: "rgba(15,23,42,.48)", margin: 0 }}>
                      Already have an account?{" "}
                      <Link
                        to="/login"
                        style={{
                          fontFamily: "Outfit,sans-serif",
                          fontWeight: 700,
                          color: "#0B5CAB",
                          textDecoration: "none",
                        }}
                      >
                        Login here
                      </Link>
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
};

export default Register;