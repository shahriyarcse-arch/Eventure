import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { AdminLayout } from "../components/layout/AdminLayout.jsx";
import { analyticsService } from "../services/analyticsService.js";
import { useToast } from "../context/ToastContext.jsx";
import { Spinner } from "../components/common/Loader.jsx";
import {
  DollarSign,
  Ticket,
  Clock,
  CalendarCheck,
  TrendingUp,
  Users,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

export const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [overviewRes, chartRes] = await Promise.all([
        analyticsService.getAdminOverview(),
        analyticsService.getRevenueChart(),
      ]);

      if (overviewRes?.success) setData(overviewRes.data);
      if (chartRes?.success) setCharts(chartRes.data);
    } catch (error) {
      toast.error("Failed to load analytics data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="py-24 flex justify-center">
          <Spinner size="lg" />
        </div>
      </AdminLayout>
    );
  }

  const kpis = [
    {
      title: "Total Revenue",
      value: `$${data?.totalRevenue || 0}`,
      desc: "From paid and confirmed reservations",
      icon: DollarSign,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      title: "Tickets Sold",
      value: data?.totalTicketsSold || 0,
      desc: `Across ${data?.totalBookings || 0} total bookings`,
      icon: Ticket,
      color: "text-brand-600 bg-brand-50",
    },
    {
      title: "Pending Approvals",
      value: data?.pendingApprovals || 0,
      desc: "Action required to confirm attendance",
      icon: Clock,
      color: "text-amber-600 bg-amber-50",
      highlight: data?.pendingApprovals > 0,
    },
    {
      title: "Seat Occupancy",
      value: `${data?.occupancyRate || 0}%`,
      desc: `In ${data?.totalActiveEvents || 0} currently active events`,
      icon: TrendingUp,
      color: "text-indigo-600 bg-indigo-50",
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-12">
        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <div
                key={idx}
                className={`bg-white rounded-3xl p-8 border  flex flex-col justify-between ${
                  kpi.highlight
                    ? "border-amber-300 ring-2 ring-amber-200"
                    : "border-slate-100"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                    {kpi.title}
                  </span>
                  <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${kpi.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight">
                    {kpi.value}
                  </h3>
                  <p className="text-sm text-slate-400 mt-1">{kpi.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Callouts */}
        {data?.pendingApprovals > 0 && (
          <div className="p-6 rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <ShieldAlert className="w-6 h-6 text-amber-600 flex-shrink-0" />
              <div>
                <p className="text-base font-bold text-amber-900">
                  {data.pendingApprovals} ticket booking request(s) awaiting approval
                </p>
                <p className="text-sm text-amber-700">
                  Review customer booking requests to confirm seats and trigger voucher emails.
                </p>
              </div>
            </div>
            <Link
              to="/admin/bookings?status=pending"
              className="px-5 py-3 bg-amber-600 text-white rounded-2xl text-sm font-bold hover:bg-amber-700 transition-colors flex-shrink-0"
            >
              Review Now
            </Link>
          </div>
        )}

        {/* Analytics Breakdown Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Category Revenue Distribution */}
          <div className="bg-white rounded-3xl border border-slate-100 p-8  space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              Sales by Event Category
            </h3>
            {charts?.byCategory?.length > 0 ? (
              <div className="space-y-3">
                {charts.byCategory.map((cat, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-sm font-semibold">
                      <span className="text-slate-700">{cat.category}</span>
                      <span className="text-slate-900 font-bold">
                        ${cat.totalRevenue}{" "}
                        <span className="text-slate-400 font-normal">
                          ({cat.ticketCount} tickets)
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full"
                        style={{
                          width: `${Math.min(
                            100,
                            (cat.totalRevenue / (data?.totalRevenue || 1)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 py-6 text-center">
                No categorical sales recorded yet.
              </p>
            )}
          </div>

          {/* Quick Management Shortcuts */}
          <div className="bg-white rounded-3xl border border-slate-100 p-8  space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              Quick Management Shortcuts
            </h3>
            <div className="space-y-3">
              <Link
                to="/admin/events"
                className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 hover:bg-slate-100 border border-slate-100 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-2xl bg-brand-100 text-brand-600 flex items-center justify-center font-bold">
                    <CalendarCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-800">
                      Manage Events
                    </h4>
                    <p className="text-sm text-slate-400">
                      Create, reschedule, or adjust ticket quotas
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                to="/admin/bookings"
                className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 hover:bg-slate-100 border border-slate-100 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                    <Ticket className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-800">
                      Manage Bookings
                    </h4>
                    <p className="text-sm text-slate-400">
                      Confirm reservations & mark payment status
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

