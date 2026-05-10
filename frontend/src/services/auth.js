import api from "./api.js";

export const authApi = {
  async register(payload) {
    const { data } = await api.post("/auth/register", payload);
    return data;
  },
  async login(payload) {
    const { data } = await api.post("/auth/login", payload);
    return data;
  },
  async getMe(token) {
    const { data } = await api.get("/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  }
};

