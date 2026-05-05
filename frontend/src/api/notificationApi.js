import api from "./axios";

const BASE = import.meta.env.VITE_API_BASE_URL;

// remove /api for SignalR
const HUB_BASE = BASE.replace("/api", "");

export const notificationApi = {
  hubUrl: `${HUB_BASE}/hubs/notifications`, // ✅ CORRECT

  async getNotifications() {
    const response = await api.get("/notifications");
    return response.data;
  },

  async getUnreadCount() {
    const response = await api.get("/notifications/unread-count");
    return response.data.count ?? 0;
  },

  async markAsRead(id) {
    const response = await api.post(`/notifications/${id}/read`);
    return response.data;
  },

  async markAllAsRead() {
    const response = await api.post("/notifications/read-all");
    return response.data;
  },
};