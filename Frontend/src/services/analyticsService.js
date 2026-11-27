import apiClient from "./apiClient.js";

export const analyticsService = {
  // Admin overview KPI metrics
  getAdminOverview: () => {
    return apiClient.get("/analytics/admin/overview");
  },

  // Revenue & category chart data
  getRevenueChart: () => {
    return apiClient.get("/analytics/admin/revenue-chart");
  },
};

