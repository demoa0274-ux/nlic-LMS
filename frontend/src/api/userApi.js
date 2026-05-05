import api from "./axios";

export const getMyProfile = async () => {
  const res = await api.get("/users/me");
  return res.data;
};

export const getUsers = async () => {
  const res = await api.get("/users");
  return res.data;
};

export const createUser = async (payload) => {
  const res = await api.post("/auth/register", payload);
  return res.data;
};

export const updateUser = async (id, payload) => {
  const res = await api.put(`/users/${id}`, payload);
  return res.data;
};

export const deleteUser = async (id) => {
  const res = await api.delete(`/users/${id}`);
  return res.data;
};

export const resetUserPassword = async (id, newPassword) => {
  const res = await api.put(`/users/${id}/reset-password`, {
    newPassword,
  });

  return res.data;
};