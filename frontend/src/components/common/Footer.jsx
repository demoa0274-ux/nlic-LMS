import { Link } from "react-router-dom";

const NL_BLUE = "#0B5CAB";
const NL_RED = "#C8202E";

const publicLinks = [
  { label: "Home", href: "https://nepallife.com.np/" },
  { label: "About Us", href: "https://www.nepallife.com.np/en/about-us" },
  { label: "Branches", href: "https://nepallife.com.np/en/branches" },
  { label: "Customer Service", href: "https://nepallife.com.np/en/customer-service" },
  { label: "Contact", href: "https://nepallife.com.np/en/contact" },
];

const portalLinks = [
  { label: "Login", to: "/login" },
  { label: "Register", to: "/register" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Documents", to: "/documents" },
  { label: "Users", to: "/users" },
  { label: "Departments", to: "/departments" },
  { label: "Admin Panel", to: "/admin" },
];

const bottomLinks = [
  { label: "Privacy Policy", href: "https://nepallife.com.np/en/terms-of-use" },
  { label: "Digital Portal", href: "https://webapp.nepallife.com.np/" },
  { label: "Customer Service", href: "https://nepallife.com.np/en/customer-service" },
];

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-red-400 to-blue-400 shadow-sm">
                <span className="text-sm font-black" style={{ color: NL_BLUE }}>
                  N<span style={{ color: NL_RED }}>L</span>
                </span>
              </div>

              <div>
                <p className="leading-none text-sm font-black tracking-tight">
                  <span className="text-blue-600">NEPAL</span>
                  <span style={{ color: NL_RED }}>LIFE</span>
                </p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Insurance Co. Ltd.
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-400">
              “किनकी जीवन अमूल्य छ”
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Protecting lives and securing futures across Nepal with trusted life
              insurance services and digital access.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Website Links
            </h3>
            <ul className="space-y-2.5">
              {publicLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Staff Portal
            </h3>
            <ul className="space-y-2.5">
              {portalLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5">
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span className="text-sm text-slate-400">
                  Kamaladi, Kathmandu, Nepal
                </span>
              </li>

              <li className="flex items-center gap-2.5">
                <svg
                  className="h-4 w-4 shrink-0 text-slate-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                <a
                  href="tel:+97715970971"
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  01-5970971
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <svg
                  className="h-4 w-4 shrink-0 text-slate-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 8h2a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8a2 2 0 012-2h2"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 3h-6a2 2 0 00-2 2v3h10V5a2 2 0 00-2-2z"
                  />
                </svg>
                <a
                  href="tel:+9779801170971"
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  9801170971
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <svg
                  className="h-4 w-4 shrink-0 text-slate-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <a
                  href="mailto:customer.service@nepallife.com.np"
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  customer.service@nepallife.com.np
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <svg
                  className="h-4 w-4 shrink-0 text-slate-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10m-11 9h12a2 2 0 002-2V7a2 2 0 00-2-2H6a2 2 0 00-2 2v11a2 2 0 002 2z"
                  />
                </svg>
                <span className="text-sm text-slate-400">
                  Sun–Sat | 7:00 AM – 6:00 PM
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-800 py-6 sm:flex-row">
          <p className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} Nepal Life Insurance Company Limited.
            All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            {bottomLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-slate-500 transition-colors hover:text-slate-300"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;