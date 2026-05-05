const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=Outfit:wght@400;500;600;700;800;900&display=swap');`;

const DT_STYLES = `
  @keyframes dt-fade { from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);} }

  .dt-wrap {
    background: #fff;
    border: 1.5px solid rgba(124,58,237,0.10);
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 2px 18px rgba(2,32,53,0.07);
    animation: dt-fade .5s ease both;
    font-family: Outfit, system-ui, sans-serif;
  }

  .dt-header {
    padding: 18px 22px;
    border-bottom: 1px solid rgba(124,58,237,0.07);
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 10px;
    background: linear-gradient(135deg, rgba(124,58,237,0.04) 0%, rgba(255,255,255,0.8) 100%);
    position: relative;
  }

  .dt-header::before {
    content:'';
    position:absolute;
    top:0;
    left:0;
    right:0;
    height:3px;
    background: linear-gradient(90deg, #7C3AED, #0B5CAB, #1474F3);
  }

  .dt-title {
    font-family: Syne, sans-serif;
    font-weight: 800;
    font-size: 15px;
    color: #0f172a;
  }

  .dt-subtitle {
    font-size: 12px;
    color: rgba(15,23,42,.40);
    margin-top: 3px;
  }

  .dt-count {
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(124,58,237,.09);
    color: #7C3AED;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: .04em;
  }

  .dt-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-size: 13px;
  }

  .dt-table thead th {
    padding: 10px 16px;
    text-align: left;
    font-family: Outfit, sans-serif;
    font-weight: 800;
    font-size: 10.5px;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: rgba(15,23,42,.38);
    background: rgba(248,250,252,1);
    border-bottom: 1px solid rgba(124,58,237,0.07);
    white-space: nowrap;
  }

  .dt-table tbody tr {
    transition: background .14s ease;
  }

  .dt-table tbody tr:hover {
    background: rgba(124,58,237,0.025);
  }

  .dt-table tbody td {
    padding: 14px 16px;
    color: #0f172a;
    border-bottom: 1px solid rgba(124,58,237,0.05);
    font-family: Outfit, sans-serif;
    vertical-align: middle;
  }

  .dt-table tbody tr:last-child td {
    border-bottom: none;
  }

  .dt-initials {
    width: 38px;
    height: 38px;
    border-radius: 11px;
    background: linear-gradient(135deg, rgba(124,58,237,.14), rgba(11,92,171,.14));
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: Syne, sans-serif;
    font-weight: 900;
    font-size: 12px;
    color: #7C3AED;
    border: 1.5px solid rgba(124,58,237,.18);
    flex-shrink: 0;
  }

  .dt-code {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 999px;
    background: rgba(124,58,237,.09);
    color: #7C3AED;
    font-size: 11px;
    font-weight: 800;
    font-family: Outfit, sans-serif;
    letter-spacing: .06em;
  }

  .dt-id {
    font-size: 11px;
    color: rgba(15,23,42,.35);
    font-family: Outfit, sans-serif;
    font-weight: 700;
    background: rgba(15,23,42,.04);
    padding: 2px 8px;
    border-radius: 6px;
    border: 1px solid rgba(15,23,42,.07);
  }

  .dt-staff {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    color: rgba(15,23,42,.55);
    font-family: Outfit, sans-serif;
  }

  .dt-empty {
    padding: 56px 24px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  @media (max-width: 600px) {
    .dt-table-wrap { display: none; }
    .dt-cards { display: flex; flex-direction: column; gap: 10px; padding: 14px; }
    .dt-card {
      background: rgba(248,250,252,1);
      border: 1.5px solid rgba(124,58,237,.09);
      border-radius: 14px;
      padding: 14px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }

  @media (min-width: 601px) {
    .dt-table-wrap { display: block; overflow-x: auto; }
    .dt-cards { display: none; }
  }
`;

const getStaffCount = (dep) =>
  dep.computedUserCount ?? dep.userCount ?? dep.users?.length ?? 0;

const DepartmentTable = ({ departments = [] }) => {
  if (!departments.length) {
    return (
      <>
        <style>{FONTS}{DT_STYLES}</style>
        <div className="dt-wrap">
          <div className="dt-empty">
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 18,
                background: "rgba(124,58,237,.07)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                marginBottom: 16,
                border: "1.5px solid rgba(124,58,237,.10)",
              }}
            >
              🏢
            </div>
            <div
              style={{
                fontFamily: "Syne,sans-serif",
                fontWeight: 800,
                fontSize: 16,
                color: "#0f172a",
                marginBottom: 6,
              }}
            >
              No departments yet
            </div>
            <div
              style={{
                fontSize: 13,
                color: "rgba(15,23,42,.40)",
                fontFamily: "Outfit,sans-serif",
              }}
            >
              Create your first department using the form above.
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{FONTS}{DT_STYLES}</style>

      <div className="dt-wrap">
        <div className="dt-header">
          <div>
            <div className="dt-title">All Departments</div>
            <div className="dt-subtitle">
              {departments.length} department{departments.length !== 1 ? "s" : ""} registered
            </div>
          </div>
          <span className="dt-count">{departments.length} total</span>
        </div>

        <div className="dt-table-wrap">
          <table className="dt-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Department</th>
                <th>Code</th>
                <th>Staff</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((dep, idx) => {
                const initials = (dep.code || dep.name || "D").slice(0, 2).toUpperCase();
                const staffCount = getStaffCount(dep);
                const created = dep.created_at || dep.createdAt;

                return (
                  <tr key={dep.id}>
                    <td>
                      <span className="dt-id">#{idx + 1}</span>
                    </td>

                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                        <div className="dt-initials">{initials}</div>
                        <div>
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: 13.5,
                              color: "#0f172a",
                            }}
                          >
                            {dep.name}
                          </div>
                          <div
                            style={{
                              fontSize: 11,
                              color: "rgba(15,23,42,.38)",
                              marginTop: 2,
                              fontFamily: "Outfit,sans-serif",
                            }}
                          >
                            ID: {dep.id}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="dt-code">{dep.code || "—"}</span>
                    </td>

                    <td>
                      <span className="dt-staff">
                        <svg
                          width="13"
                          height="13"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197"
                          />
                        </svg>
                        {staffCount} staff
                      </span>
                    </td>

                    <td style={{ color: "rgba(15,23,42,.45)", fontSize: 12.5 }}>
                      {created
                        ? new Date(created).toLocaleDateString("en-NP", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="dt-cards">
          {departments.map((dep, idx) => {
            const initials = (dep.code || dep.name || "D").slice(0, 2).toUpperCase();
            const staffCount = getStaffCount(dep);

            return (
              <div key={dep.id} className="dt-card">
                <div
                  className="dt-initials"
                  style={{ width: 44, height: 44, borderRadius: 13, fontSize: 14 }}
                >
                  {initials}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: "Syne,sans-serif",
                      fontWeight: 800,
                      fontSize: 13.5,
                      color: "#0f172a",
                      marginBottom: 4,
                    }}
                  >
                    {dep.name}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: 6,
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
                    {dep.code && <span className="dt-code">{dep.code}</span>}

                    <span className="dt-staff">
                      <svg
                        width="11"
                        height="11"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197"
                        />
                      </svg>
                      {staffCount} staff
                    </span>
                  </div>
                </div>

                <span className="dt-id" style={{ alignSelf: "flex-start" }}>
                  #{idx + 1}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default DepartmentTable;