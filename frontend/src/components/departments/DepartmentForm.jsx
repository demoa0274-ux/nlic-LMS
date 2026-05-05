import { useState } from "react";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=Outfit:wght@400;500;600;700;800;900&display=swap');`;

const DF_STYLES = `
  @keyframes df-fade { from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);} }
  @keyframes df-spin { to{transform:rotate(360deg);} }

  .df-form {
    animation: df-fade .4s ease both;
    font-family: Outfit, system-ui, sans-serif;
  }

  .df-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .df-label {
    font-size: 11.5px;
    font-weight: 800;
    letter-spacing: .06em;
    text-transform: uppercase;
    color: rgba(15,23,42,.50);
    font-family: Outfit, sans-serif;
  }

  .df-input {
    width: 100%;
    border-radius: 12px;
    border: 1.5px solid rgba(11,92,171,0.14);
    padding: 11px 14px;
    font-size: 13.5px;
    font-family: Outfit, sans-serif;
    color: #0f172a;
    outline: none;
    background: rgba(248,250,252,1);
    transition: border-color .18s ease, box-shadow .18s ease, background .18s ease;
    box-sizing: border-box;
  }

  .df-input:focus {
    border-color: #1474F3;
    box-shadow: 0 0 0 3px rgba(20,116,243,0.10);
    background: #fff;
  }

  .df-input::placeholder {
    color: rgba(15,23,42,.28);
  }

  .df-hint {
    font-size: 11px;
    color: rgba(15,23,42,.35);
    font-family: Outfit, sans-serif;
    margin-top: 2px;
  }

  .df-btn-primary {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    background: linear-gradient(135deg, #0B5CAB, #1474F3);
    color: #fff;
    border: none;
    border-radius: 12px;
    padding: 11px 22px;
    font-size: 13.5px;
    font-weight: 700;
    font-family: Outfit, sans-serif;
    cursor: pointer;
    letter-spacing: .01em;
    box-shadow: 0 6px 20px rgba(20,116,243,0.24);
    transition: all .2s ease;
    width: 100%;
  }

  .df-btn-primary:hover {
    opacity: .92;
    transform: translateY(-1px);
    box-shadow: 0 10px 28px rgba(20,116,243,0.32);
  }

  .df-btn-primary:disabled {
    opacity: .55;
    cursor: not-allowed;
    transform: none;
  }

  .df-btn-reset {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: transparent;
    border: 1.5px solid rgba(11,92,171,.16);
    color: rgba(15,23,42,.50);
    border-radius: 12px;
    padding: 11px 18px;
    font-size: 13px;
    font-weight: 700;
    font-family: Outfit, sans-serif;
    cursor: pointer;
    transition: all .18s ease;
    flex: 1;
  }

  .df-btn-reset:hover {
    border-color: rgba(11,92,171,.28);
    color: #0B5CAB;
    background: rgba(11,92,171,.04);
  }

  .df-char-count {
    font-size: 10.5px;
    color: rgba(15,23,42,.30);
    font-family: Outfit, sans-serif;
    margin-top: 2px;
    text-align: right;
  }

  .df-spin {
    animation: df-spin 1s linear infinite;
    width: 14px;
    height: 14px;
  }
`;

const DepartmentForm = ({ onSubmit, loading = false }) => {
  const [form, setForm] = useState({ name: "", code: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]:
        name === "code"
          ? value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6)
          : value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    const payload = {
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
    };

    if (!payload.name || !payload.code) return;

    await onSubmit(payload);
    setForm({ name: "", code: "" });
  };

  const reset = () => setForm({ name: "", code: "" });

  return (
    <>
      <style>{FONTS}{DF_STYLES}</style>

      <form onSubmit={submit} className="df-form" style={{ display: "grid", gap: 16 }}>
        <div className="df-field">
          <label className="df-label">Department Name</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Finance & Accounts"
            className="df-input"
            required
            maxLength={80}
          />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="df-hint">Full official name of the department</span>
            <span className="df-char-count">{form.name.length}/80</span>
          </div>
        </div>

        <div className="df-field">
          <label className="df-label">Department Code</label>
          <input
            type="text"
            name="code"
            value={form.code}
            onChange={handleChange}
            placeholder="e.g. FIN"
            className="df-input"
            required
            maxLength={6}
          />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="df-hint">Short identifier (letters & numbers, max 6)</span>
            <span className="df-char-count">{form.code.length}/6</span>
          </div>
        </div>

        {(form.name || form.code) && (
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              background: "rgba(11,92,171,.05)",
              border: "1.5px solid rgba(11,92,171,.12)",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background:
                  "linear-gradient(135deg,rgba(11,92,171,.14),rgba(124,58,237,.14))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "Syne,sans-serif",
                fontWeight: 900,
                fontSize: 12,
                color: "#7C3AED",
                border: "1.5px solid rgba(124,58,237,.16)",
                flexShrink: 0,
              }}
            >
              {(form.code || form.name).slice(0, 2).toUpperCase()}
            </div>

            <div>
              <div
                style={{
                  fontFamily: "Outfit,sans-serif",
                  fontWeight: 700,
                  fontSize: 13,
                  color: "#0f172a",
                }}
              >
                {form.name || "Department name…"}
              </div>

              {form.code && (
                <div
                  style={{
                    fontSize: 10.5,
                    color: "#7C3AED",
                    fontWeight: 800,
                    fontFamily: "Outfit,sans-serif",
                    marginTop: 2,
                  }}
                >
                  Code: {form.code}
                </div>
              )}
            </div>

            <div
              style={{
                marginLeft: "auto",
                fontSize: 10,
                color: "rgba(15,23,42,.35)",
                fontFamily: "Outfit,sans-serif",
              }}
            >
              Preview
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 10 }}>
          <button
            type="submit"
            disabled={loading}
            className="df-btn-primary"
            style={{ flex: 2 }}
          >
            {loading ? (
              <>
                <svg className="df-spin" fill="none" viewBox="0 0 24 24">
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="rgba(255,255,255,.3)"
                    strokeWidth="3"
                  />
                  <path
                    d="M12 2a10 10 0 0110 10"
                    stroke="#fff"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                Saving…
              </>
            ) : (
              <>✚ Add Department</>
            )}
          </button>

          <button type="button" className="df-btn-reset" onClick={reset}>
            Reset
          </button>
        </div>
      </form>
    </>
  );
};

export default DepartmentForm;