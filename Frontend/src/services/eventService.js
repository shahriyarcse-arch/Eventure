import apiClient from "./apiClient.js";

export const eventService = {
  // Get all active events with filters & pagination
  getEvents: (params = {}) => {
    return apiClient.get("/events", { params });
  },

  // Get single event details
  getEventById: (id) => {
    return apiClient.get(`/events/${id}`);
  },

  // Create new event (Admin)
  createEvent: (eventData) => {
    return apiClient.post("/events", eventData);
  },

  // Update event (Admin)
  updateEvent: (id, eventData) => {
    return apiClient.put(`/events/${id}`, eventData);
  },

  // Delete / cancel event (Admin)
  deleteEvent: (id) => {
    return apiClient.delete(`/events/${id}`);
  },
};

