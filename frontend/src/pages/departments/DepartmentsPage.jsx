// import { useEffect, useMemo, useState } from "react";
// import { createDepartment, getDepartments } from "../../api/departmentApi";
// import DepartmentForm from "../../components/departments/DepartmentForm";
// import DepartmentTable from "../../components/departments/DepartmentTable";
// import { useAuth } from "../../context/AuthContext";
// import SplitSidebarLayout from "../../components/layout/SplitSidebarLayout";

// const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800;900&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Outfit:wght@400;500;600;700;800;900&display=swap');`;

// const DEPT_STYLES = `
//   @keyframes fadeUp { from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);} }
//   @keyframes spin    { to{transform:rotate(360deg);} }

//   .dept-fade    { animation: fadeUp .5s ease both; }
//   .dept-fade-d1 { animation: fadeUp .5s .08s ease both; }
//   .dept-fade-d2 { animation: fadeUp .5s .16s ease both; }

//   /* HERO */
//   .dept-hero {
//     background: linear-gradient(135deg, rgba(124,58,237,.08) 0%, rgba(255,255,255,.95) 50%, rgba(11,92,171,.07) 100%);
//     border: 1.5px solid rgba(124,58,237,.14); border-radius: 22px;
//     padding: 24px 28px; box-shadow: 0 4px 28px rgba(2,32,53,.08);
//     position: relative; overflow: hidden;
//     margin-bottom: 20px;
//   }
//   .dept-hero::before { content:''; position:absolute; top:0; left:0; right:0; height:3px; background:linear-gradient(90deg,#7C3AED,#0B5CAB,#1474F3); }

//   /* STATS */
//   .dept-stats { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%,140px),1fr)); gap: 12px; margin-bottom: 20px; }
//   .dept-stat {
//     background: #fff; border: 1.5px solid rgba(124,58,237,.09);
//     border-radius: 16px; padding: 16px;
//     box-shadow: 0 2px 12px rgba(2,32,53,.05);
//     display: flex; align-items: center; gap: 12px;
//     position: relative; overflow: hidden;
//     animation: fadeUp .5s ease both;
//     transition: transform .25s cubic-bezier(.34,1.56,.64,1), box-shadow .25s ease;
//   }
//   .dept-stat::before { content:''; position:absolute; left:0; top:0; bottom:0; width:3px; background: var(--ds-color,#7C3AED); border-radius: 0 2px 2px 0; }
//   .dept-stat:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(2,32,53,.10); }

//   /* PANEL */
//   .dept-panel {
//     background: #fff; border: 1.5px solid rgba(124,58,237,.09);
//     border-radius: 20px; overflow: hidden;
//     box-shadow: 0 2px 16px rgba(2,32,53,.07);
//     animation: fadeUp .5s ease both;
//   }
//   .dept-panel-header {
//     padding: 18px 22px; border-bottom: 1px solid rgba(124,58,237,.07);
//     display: flex; align-items: center; gap: 14px;
//     background: linear-gradient(135deg, rgba(124,58,237,.04) 0%, rgba(255,255,255,.8) 100%);
//   }
//   .dept-panel-title   { font-family: Syne,sans-serif; font-weight: 800; font-size: 14.5px; color: #0f172a; }
//   .dept-panel-subtitle{ font-size: 11.5px; color: rgba(15,23,42,.40); margin-top: 2px; font-family: Outfit,sans-serif; }
//   .dept-panel-body    { padding: 22px; }

//   /* ICON */
//   .dept-panel-icon {
//     width: 44px; height: 44px; border-radius: 13px; flex-shrink: 0;
//     background: linear-gradient(135deg, #7C3AED, #5B21B6);
//     display: flex; align-items: center; justify-content: center; font-size: 18px;
//     box-shadow: 0 6px 18px rgba(124,58,237,.26);
//   }

//   /* ALERT */
//   .dept-alert {
//     border-radius: 14px; padding: 12px 16px; font-size: 13px;
//     font-family: DM Sans,sans-serif; display: flex; align-items: center; gap: 10px;
//     margin-bottom: 16px; animation: fadeUp .4s ease both;
//   }
//   .dept-alert-error { background: rgba(200,32,46,.06); border: 1px solid rgba(200,32,46,.16); color: #b91c1c; }

//   /* BADGE */
//   .dept-badge {
//     display: inline-flex; align-items: center; gap: 5px;
//     padding: 4px 11px; border-radius: 999px;
//     font-family: Outfit,sans-serif; font-size: 11px; font-weight: 800; letter-spacing: .04em;
//   }

//   /* DEPT CARD GRID */
//   .dept-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%,240px),1fr)); gap: 12px; }
//   .dept-card {
//     background: rgba(248,250,252,1); border: 1.5px solid rgba(124,58,237,.10);
//     border-radius: 16px; padding: 16px 18px;
//     display: flex; align-items: center; gap: 13px;
//     transition: all .22s ease; position: relative; overflow: hidden;
//   }
//   .dept-card::before { content:''; position:absolute; top:0; left:0; right:0; height:2px; background: linear-gradient(90deg,#7C3AED,#0B5CAB); transform:scaleX(0); transform-origin:left; transition: transform .22s ease; }
//   .dept-card:hover { border-color: rgba(124,58,237,.22); background: #fff; transform: translateY(-2px); box-shadow: 0 8px 24px rgba(2,32,53,.09); }
//   .dept-card:hover::before { transform: scaleX(1); }
//   .dept-card-initials {
//     width: 42px; height: 42px; border-radius: 12px; flex-shrink: 0;
//     background: linear-gradient(135deg, rgba(124,58,237,.14), rgba(11,92,171,.14));
//     display: flex; align-items: center; justify-content: center;
//     font-family: Syne,sans-serif; font-weight: 900; font-size: 14px; color: #7C3AED;
//     border: 1.5px solid rgba(124,58,237,.18);
//   }

//   @media (max-width: 600px) {
//     .dept-hero { padding: 16px 18px; }
//     .dept-panel-body { padding: 14px; }
//   }
// `;

// const ADMIN_NAV = [
//   { path: "/admin", label: "Dashboard" },
//   { path: "/users", label: "Manage Users" },
//   { path: "/departments", label: "Departments" },
//   { path: "/documents", label: "Documents" },
// ];

// const STAFF_NAV = [
//   { path: "/dashboard", label: "Dashboard" },
//   { path: "/documents", label: "Documents" },
// ];

// const BRAND = { initials: "NL", name: "Nepal Life", subtext: "Admin Portal" };

// const getRoleName = (value) =>
//   String(value?.name || value || "user").toLowerCase();

// const DepartmentsPage = () => {
//   const { user, role } = useAuth();
//   const resolvedRole = getRoleName(role || user?.role);
//   const isAdmin = resolvedRole === "admin";

//   const [departments, setDepartments] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [pageLoading, setPageLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const navItems = isAdmin ? ADMIN_NAV : STAFF_NAV;
//   const brand = isAdmin
//     ? BRAND
//     : { initials: "NL", name: "Nepal Life", subtext: "Staff Portal" };

//   const loadDepartments = async () => {
//     try {
//       setError("");
//       const data = await getDepartments();
//       setDepartments(Array.isArray(data) ? data : []);
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to load departments");
//     } finally {
//       setPageLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadDepartments();
//   }, []);

//   const handleCreate = async (payload) => {
//     if (!isAdmin) {
//       setError("Only admin can create departments.");
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");
//       setSuccess("");
//       await createDepartment(payload);
//       setSuccess("Department created successfully.");
//       await loadDepartments();
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to create department");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const totalStaff = useMemo(
//     () =>
//       departments.reduce(
//         (acc, d) => acc + (d.userCount || d.users?.length || 0),
//         0
//       ),
//     [departments]
//   );

//   return (
//     <>
//       <style>{FONTS}{DEPT_STYLES}</style>
//       <SplitSidebarLayout
//         title="Departments"
//         subtitle={
//           isAdmin
//             ? "Create and manage department records across all Nepal Life branches."
//             : "View department records in read-only mode."
//         }
//         badge="Department Management"
//         navItems={navItems}
//         user={user}
//         brand={brand}
//       >
//         {/* Hero Banner */}
//         <div className="dept-hero dept-fade">
//           <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
//             <div>
//               <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
//                 <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#7C3AED", boxShadow: "0 0 8px rgba(124,58,237,.5)" }} />
//                 <span style={{ fontFamily: "Outfit,sans-serif", fontSize: 10, fontWeight: 800, letterSpacing: ".12em", textTransform: "uppercase", color: "#7C3AED" }}>
//                   Department Registry
//                 </span>
//               </div>
//               <h2 style={{ fontFamily: "Syne,sans-serif", fontWeight: 900, fontSize: "clamp(16px,2.5vw,24px)", color: "#0f172a", margin: 0 }}>
//                 Manage All Departments
//               </h2>
//               <p style={{ fontSize: 13, color: "rgba(15,23,42,.48)", margin: "6px 0 0", fontFamily: "DM Sans,sans-serif" }}>
//                 {departments.length} department{departments.length !== 1 ? "s" : ""} registered across Nepal Life's branch network
//               </p>
//             </div>
//             <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
//               <span className="dept-badge" style={{ background: "rgba(124,58,237,.09)", color: "#7C3AED" }}>
//                 🏢 {departments.length} Departments
//               </span>
//               <span className="dept-badge" style={{ background: "rgba(11,92,171,.09)", color: "#0B5CAB" }}>
//                 👥 {totalStaff} Staff
//               </span>
//               {!isAdmin && (
//                 <span className="dept-badge" style={{ background: "rgba(217,119,6,.09)", color: "#D97706" }}>
//                   Read Only
//                 </span>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Stats */}
//         <div className="dept-stats">
//           {[
//             { label: "Total Departments", value: departments.length, icon: "🏢", color: "#7C3AED", delay: 0 },
//             { label: "Total Staff", value: totalStaff, icon: "👥", color: "#0B5CAB", delay: 55 },
//             { label: "Active Branches", value: departments.filter((d) => d.is_active !== false).length, icon: "✅", color: "#16A34A", delay: 110 },
//             { label: "Regions Covered", value: Math.min(departments.length, 7), icon: "🗺️", color: "#D97706", delay: 165 },
//           ].map(({ label, value, icon, color, delay }) => (
//             <div key={label} className="dept-stat" style={{ "--ds-color": color, animationDelay: `${delay}ms` }}>
//               <div style={{ width: 38, height: 38, borderRadius: 10, background: `${color}11`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
//                 {icon}
//               </div>
//               <div>
//                 <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 900, fontSize: "clamp(18px,2.5vw,24px)", color: "#0f172a", lineHeight: 1 }}>
//                   {value}
//                 </div>
//                 <div style={{ fontSize: 11, color: "rgba(15,23,42,.40)", marginTop: 3, fontFamily: "Outfit,sans-serif", fontWeight: 600 }}>
//                   {label}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Alert */}
//         {error && <div className="dept-alert dept-alert-error">⚠️ {error}</div>}
//         {success && (
//           <div
//             className="dept-alert"
//             style={{
//               background: "rgba(22,163,74,.06)",
//               border: "1px solid rgba(22,163,74,.16)",
//               color: "#15803d",
//             }}
//           >
//             ✅ {success}
//           </div>
//         )}

//         {/* 2-col: Form + Department Cards */}
//         <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%,340px),1fr))", gap: 18 }}>
//           {/* Create Department Form */}
//           <div className="dept-panel dept-fade-d1">
//             <div className="dept-panel-header">
//               <div className="dept-panel-icon">🏢</div>
//               <div>
//                 <div className="dept-panel-title">
//                   {isAdmin ? "Create Department" : "Department Access"}
//                 </div>
//                 <div className="dept-panel-subtitle">
//                   {isAdmin
//                     ? "Add a new department to the registry"
//                     : "Only admin can create new departments"}
//                 </div>
//               </div>
//             </div>
//             <div className="dept-panel-body">
//               {isAdmin ? (
//                 <DepartmentForm onSubmit={handleCreate} loading={loading} />
//               ) : (
//                 <div
//                   style={{
//                     padding: 16,
//                     borderRadius: 14,
//                     background: "rgba(217,119,6,.06)",
//                     border: "1px solid rgba(217,119,6,.16)",
//                     color: "#b45309",
//                     fontFamily: "DM Sans,sans-serif",
//                     fontSize: 13,
//                     fontWeight: 600,
//                   }}
//                 >
//                   Read-only access. Only admin can create departments.
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Department preview cards */}
//           <div className="dept-panel dept-fade-d2">
//             <div className="dept-panel-header">
//               <div style={{ width: 44, height: 44, borderRadius: 13, flexShrink: 0, background: "linear-gradient(135deg, rgba(11,92,171,.14), rgba(124,58,237,.14))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
//                 📋
//               </div>
//               <div style={{ flex: 1, minWidth: 0 }}>
//                 <div className="dept-panel-title">Quick Overview</div>
//                 <div className="dept-panel-subtitle">Recently added departments</div>
//               </div>
//               <span className="dept-badge" style={{ background: "rgba(124,58,237,.09)", color: "#7C3AED" }}>
//                 {departments.length}
//               </span>
//             </div>
//             <div className="dept-panel-body">
//               {pageLoading ? (
//                 <div style={{ padding: 32, textAlign: "center" }}>
//                   <div style={{ width: 32, height: 32, border: "3px solid rgba(124,58,237,.15)", borderTopColor: "#7C3AED", borderRadius: "50%", margin: "0 auto 12px", animation: "spin 1s linear infinite" }} />
//                   <div style={{ fontSize: 12.5, color: "rgba(15,23,42,.38)", fontFamily: "Outfit,sans-serif" }}>
//                     Loading departments...
//                   </div>
//                 </div>
//               ) : departments.length === 0 ? (
//                 <div style={{ padding: 32, textAlign: "center" }}>
//                   <div style={{ fontSize: 36, marginBottom: 10 }}>🏢</div>
//                   <div style={{ fontFamily: "Syne,sans-serif", fontWeight: 800, fontSize: 15, color: "#0f172a", marginBottom: 5 }}>
//                     No departments yet
//                   </div>
//                   <div style={{ fontSize: 12.5, color: "rgba(15,23,42,.40)", fontFamily: "Outfit,sans-serif" }}>
//                     {isAdmin
//                       ? "Create your first department using the form"
//                       : "No departments available yet"}
//                   </div>
//                 </div>
//               ) : (
//                 <div className="dept-grid">
//                   {departments.slice(0, 6).map((dept) => {
//                     const initials = (dept.name || dept.code || "D").slice(0, 2).toUpperCase();
//                     const staffCount = dept.userCount || dept.users?.length || 0;
//                     return (
//                       <div key={dept.id} className="dept-card">
//                         <div className="dept-card-initials">{initials}</div>
//                         <div style={{ flex: 1, minWidth: 0 }}>
//                           <div style={{ fontFamily: "Outfit,sans-serif", fontWeight: 700, fontSize: 13, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
//                             {dept.name}
//                           </div>
//                           <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
//                             {dept.code && (
//                               <span style={{ fontSize: 10, fontWeight: 800, padding: "1px 6px", borderRadius: 999, background: "rgba(124,58,237,.09)", color: "#7C3AED", fontFamily: "Outfit,sans-serif" }}>
//                                 {dept.code}
//                               </span>
//                             )}
//                             <span style={{ fontSize: 10.5, color: "rgba(15,23,42,.38)", fontFamily: "Outfit,sans-serif" }}>
//                               {staffCount} staff
//                             </span>
//                           </div>
//                         </div>
//                       </div>
//                     );
//                   })}
//                   {departments.length > 6 && (
//                     <div style={{ padding: "14px 18px", textAlign: "center", fontSize: 12, color: "rgba(15,23,42,.40)", fontFamily: "Outfit,sans-serif", fontWeight: 600 }}>
//                       +{departments.length - 6} more below
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Full Table */}
//         {!pageLoading && departments.length > 0 && (
//           <div className="dept-panel dept-fade-d2" style={{ marginTop: 18 }}>
//             <div className="dept-panel-header">
//               <div style={{ width: 44, height: 44, borderRadius: 13, flexShrink: 0, background: "linear-gradient(135deg,#7C3AED,#5B21B6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, boxShadow: "0 6px 18px rgba(124,58,237,.24)" }}>
//                 📊
//               </div>
//               <div style={{ flex: 1, minWidth: 0 }}>
//                 <div className="dept-panel-title">All Departments</div>
//                 <div className="dept-panel-subtitle">{departments.length} records in the system</div>
//               </div>
//             </div>
//             <DepartmentTable departments={departments} />
//           </div>
//         )}
//       </SplitSidebarLayout>
//     </>
//   );
// };

// export default DepartmentsPage;