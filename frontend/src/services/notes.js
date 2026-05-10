import api from "./api.js";

export const noteApi = {
  async list(token, tripId) {
    const { data } = await api.get(`/trips/${tripId}/notes`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  },
  async create(token, tripId, payload) {
    const { data } = await api.post(`/trips/${tripId}/notes`, payload, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  },
  async update(token, tripId, noteId, payload) {
    const { data } = await api.put(`/trips/${tripId}/notes/${noteId}`, payload, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  },
  async remove(token, tripId, noteId) {
    const { data } = await api.delete(`/trips/${tripId}/notes/${noteId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return data;
  }
};
