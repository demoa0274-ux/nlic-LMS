import api from "./axios";

export const profileApi = {
  async getMyProfile() {
    const response = await api.get("/users/me");
    return response.data;
  },
};