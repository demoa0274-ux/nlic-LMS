import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NL_BLUE = "#0B5CAB";
const NL_RED = "#C8202E";

const Logout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    logout();
    const timer = setTimeout(() => {
      navigate("/", { replace: true });
    }, 1800);
    return () => clearTimeout(timer);
  }, [logout, navigate]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-4">
      {/* Card */}
      <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-100 shadow-xl p-10 text-center">

        {/* Animated icon */}
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 relative"
          style={{ background: `${NL_BLUE}10` }}>
          <svg className="w-8 h-8" style={{ color: NL_BLUE }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {/* Spinner ring */}
          <div className="absolute inset-0 rounded-2xl border-2 border-t-transparent animate-spin" style={{ borderColor: `${NL_BLUE}30`, borderTopColor: NL_BLUE }} />
        </div>

        {/* Brand */}
        <div className="flex items-center justify-center gap-1.5 mb-5">
          <span className="font-black text-base" style={{ color: NL_BLUE }}>NEPAL</span>
          <span className="font-black text-base" style={{ color: NL_RED }}>LIFE</span>
        </div>

        <h1 className="text-xl font-bold text-slate-900 mb-2">Signing you out…</h1>
        <p className="text-sm text-slate-500 mb-8 leading-relaxed">
          You're being securely logged out. You'll be redirected to the home page shortly.
        </p>

        {/* Progress bar */}
        <div className="h-1 bg-slate-100 rounded-full overflow-hidden mb-8">
          <div
            className="h-full rounded-full"
            style={{
              background: NL_BLUE,
              animation: "progress 1.8s ease-in-out forwards",
            }}
          />
        </div>

        <p className="text-xs text-slate-400 mb-5">
          Not redirected automatically?
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95 shadow-md"
          style={{ background: NL_BLUE }}
        >
          Return to Home
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </Link>
      </div>

      {/* Tagline */}
      <p className="text-xs text-slate-400 mt-6 italic">"किनकी जीवन अमूल्य छ" — Nepal Life Insurance Co. Ltd.</p>

      <style>{`
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default Logout;