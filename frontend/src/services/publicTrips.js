import api from "./api.js";

export const publicTripApi = {
  async getByShareToken(shareToken) {
    const { data } = await api.get(`/public/trips/${shareToken}`);
    return data;
  },
  async copyToMyTrips(token, shareToken) {
    const { data } = await api.post(
      `/public/trips/${shareToken}/copy`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return data;
  }
};
