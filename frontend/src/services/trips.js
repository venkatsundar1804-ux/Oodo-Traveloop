import api from "./api.js";

export const tripApi = {
  async list(token) {
    const { data } = await api.get("/trips", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  },
  async create(token, payload) {
    const isFormData = payload instanceof FormData;
    const { data } = await api.post("/trips", payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        ...(isFormData ? { "Content-Type": "multipart/form-data" } : {})
      }
    });
    return data;
  },
  async update(token, tripId, payload) {
    const isFormData = payload instanceof FormData;
    const { data } = await api.put(`/trips/${tripId}`, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        ...(isFormData ? { "Content-Type": "multipart/form-data" } : {})
      }
    });
    return data;
  },
  async remove(token, tripId) {
    const { data } = await api.delete(`/trips/${tripId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  },
  async getById(token, tripId) {
    const { data } = await api.get(`/trips/${tripId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  },
  async getItinerary(token, tripId) {
    const { data } = await api.get(`/trips/${tripId}/itinerary`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  },
  async updateItinerary(token, tripId, cities) {
    const { data } = await api.put(
      `/trips/${tripId}/itinerary`,
      { cities },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    return data;
  },
  async getBudget(token, tripId) {
    const { data } = await api.get(`/trips/${tripId}/budget`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  },
  async updateBudget(token, tripId, payload) {
    const { data } = await api.put(`/trips/${tripId}/budget`, payload, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  },
  async addExpense(token, tripId, payload) {
    const { data } = await api.post(`/trips/${tripId}/expenses`, payload, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  },
  async getShareUrl(token, tripId) {
    const { data } = await api.get(`/trips/${tripId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return `${window.location.origin}/shared/${data.shareToken}`;
  }
};
