import { useEffect, useState } from "react";
import { getDepartments } from "../../api/departmentApi";

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const labelClass = "mb-1.5 block text-sm font-semibold text-slate-700";

const primaryButtonClass =
  "inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButtonClass =
  "inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50";

const ROLE_OPTIONS = [
  { value: "staff", label: "Staff" },
  { value: "unit_head", label: "Unit Head" },
  { value: "dept_head", label: "Dept Head" },
  { value: "executive", label: "Executive" },
];

const normalizeRole = (value) =>
  String(value?.name || value || "staff").trim().toLowerCase();

const UserForm = ({
  onSubmit,
  initialData = null,
  loading = false,
  onCancelEdit,
}) => {
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    role: "staff",
    departmentId: "",
    isActive: true,
  });

  useEffect(() => {
    getDepartments()
      .then((data) => setDepartments(Array.isArray(data) ? data : []))
      .catch(() => setDepartments([]));
  }, []);

  useEffect(() => {
    setForm({
      fullName: initialData?.full_name || initialData?.fullName || "",
      email: initialData?.email || "",
      password: "",
      role: normalizeRole(initialData?.role),
      departmentId: initialData?.department?.id || initialData?.departmentId || "",
      isActive: initialData?.is_active ?? initialData?.isActive ?? true,
    });
    setError("");
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => {
      const next = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };

      if (name === "role" && value === "executive") {
        next.departmentId = "";
      }

      return next;
    });
  };

  const resetForm = () => {
    setForm({
      fullName: "",
      email: "",
      password: "",
      role: "staff",
      departmentId: "",
      isActive: true,
    });
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.fullName.trim()) {
      setError("Full name is required.");
      return;
    }

    if (!form.email.trim()) {
      setError("Email is required.");
      return;
    }

    if (!initialData && !form.password.trim()) {
      setError("Password is required for new users.");
      return;
    }

    if (!form.role) {
      setError("Please select a role.");
      return;
    }

    if (form.role !== "executive" && !form.departmentId) {
      setError("Please select a department.");
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      role: form.role,
      departmentId: form.role === "executive" ? null : Number(form.departmentId),
      isActive: form.isActive,
    };

    if (form.password.trim()) {
      payload.password = form.password;
    }

    await onSubmit(payload);

    if (!initialData) {
      resetForm();
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {initialData ? "Update User" : "Create User"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage user accounts, roles, departments, and status.
          </p>
        </div>

        {initialData ? (
          <button
            type="button"
            onClick={onCancelEdit}
            className={secondaryButtonClass}
          >
            Cancel Edit
          </button>
        ) : null}
      </div>

      {error ? (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass}>Full Name</label>
          <input
            type="text"
            name="fullName"
            placeholder="Enter full name"
            value={form.fullName}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter email address"
            value={form.email}
            onChange={handleChange}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            Password {initialData ? "(leave blank to keep current password)" : ""}
          </label>
          <input
            type="password"
            name="password"
            placeholder={
              initialData ? "Leave blank to keep unchanged" : "Enter password"
            }
            value={form.password}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Role</label>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className={inputClass}
            required
          >
            {ROLE_OPTIONS.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </div>

        {form.role !== "executive" && (
          <div>
            <label className={labelClass}>Department</label>
            <select
              name="departmentId"
              value={form.departmentId}
              onChange={handleChange}
              className={inputClass}
              required
            >
              <option value="">Select Department</option>
              {departments.map((dep) => (
                <option key={dep.id} value={dep.id}>
                  {dep.name} ({dep.code})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex items-center pt-7">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
              className="h-4 w-4 rounded border-slate-300"
            />
            Active User
          </label>
        </div>

        <div className="md:col-span-2 flex flex-wrap gap-3 pt-1">
          <button
            type="submit"
            disabled={loading}
            className={primaryButtonClass}
          >
            {loading
              ? "Saving..."
              : initialData
              ? "Update User"
              : "Create User"}
          </button>

          {!initialData ? (
            <button
              type="button"
              className={secondaryButtonClass}
              onClick={resetForm}
            >
              Reset
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
};

export default UserForm;