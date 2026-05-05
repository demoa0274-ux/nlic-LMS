import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext();

/* ───────────────── ROLE NORMALIZATION ───────────────── */
const normalizeRole = (role) => {
  if (!role) return "staff";

  const value = String(role).trim().toLowerCase().replace(/[\s-]/g, "_");

  if (["executive", "admin", "exec", "higher_layer"].includes(value)) {
    return "executive";
  }

  if (["dept_head", "department_head", "regional_mgr", "regional_manager"].includes(value)) {
    return "dept_head";
  }

  if (["unit_head", "branch_mgr", "branch_manager", "ops_incharge", "operations_incharge"].includes(value)) {
    return "unit_head";
  }

  return "staff";
};

/* ───────────────── PARSE USER ───────────────── */
const parseStoredUser = (storedUser) => {
  try {
    const parsed = JSON.parse(storedUser);

    return {
      id: parsed.id || null,
      fullName: parsed.fullName || "",
      email: parsed.email || "",
      role: normalizeRole(parsed.role),
      department: parsed.department || null,
      permissions: parsed.permissions || {},
    };
  } catch {
    return null;
  }
};

/* ───────────────── LOAD STORED AUTH ───────────────── */
const getStoredAuth = () => {
  const storage = localStorage.getItem("token")
    ? localStorage
    : sessionStorage;

  const token = storage.getItem("token");
  const user = storage.getItem("user");
  const expiry = storage.getItem("expiry");

  if (token && user && expiry) {
    if (Date.now() < Number(expiry)) {
      return {
        token,
        user: parseStoredUser(user),
      };
    } else {
      localStorage.clear();
      sessionStorage.clear();
    }
  }

  return { token: null, user: null };
};

/* ───────────────── PROVIDER ───────────────── */
export const AuthProvider = ({ children }) => {
  const storedAuth = getStoredAuth();

  const [user, setUser] = useState(storedAuth.user);
  const [loading, setLoading] = useState(false);

  /* 🔥 AUTO LOGIN ON REFRESH */
  useEffect(() => {
    const saved = getStoredAuth();
    if (saved.user) {
      setUser(saved.user);
    }
  }, []);

  /* ───────────────── LOGIN ───────────────── */
  const login = async (formData) => {
    setLoading(true);

    try {
      const res = await api.post("/auth/login", {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        rememberMe: formData.rememberMe,
      });

      const data = res.data;

      const currentUser = {
        id: data.id,
        fullName: data.fullName,
        email: data.email,
        role: normalizeRole(data.role),
        department: data.department,
        permissions: data.permissions || {},
      };

      const token = data.token;

      const storage = formData.rememberMe ? localStorage : sessionStorage;

      // ✅ SAVE AUTH
      storage.setItem("token", token);
      storage.setItem("user", JSON.stringify(currentUser));

      // ✅ 2 DAY EXPIRY
      const expiry = Date.now() + 2 * 24 * 60 * 60 * 1000;
      storage.setItem("expiry", expiry.toString());

      // ✅ CLEAR OTHER STORAGE
      if (formData.rememberMe) {
        sessionStorage.clear();
      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("expiry");
      }

      // ✅ REMEMBER EMAIL ALWAYS
      localStorage.setItem("rememberedEmail", formData.email);

      setUser(currentUser);

      return { success: true, user: currentUser };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    } finally {
      setLoading(false);
    }
  };

  /* ───────────────── REGISTER ───────────────── */
  const register = async (formData) => {
    setLoading(true);

    try {
      const normalizedRole = normalizeRole(formData.role);

      const payload = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role: normalizedRole,
        departmentId:
          normalizedRole !== "executive" && formData.departmentId
            ? Number(formData.departmentId)
            : null,
      };

      const res = await api.post("/auth/register", payload);

      return {
        success: true,
        message: res.data?.message || "Registration successful",
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Registration failed",
      };
    } finally {
      setLoading(false);
    }
  };

  /* ───────────────── LOGOUT ───────────────── */
  const logout = () => {
    const rememberedEmail = localStorage.getItem("rememberedEmail");

    localStorage.clear();
    sessionStorage.clear();

    if (rememberedEmail) {
      localStorage.setItem("rememberedEmail", rememberedEmail);
    }

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        register,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);