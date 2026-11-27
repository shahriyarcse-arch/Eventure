import React, { useState, useEffect } from "react";
import { AdminLayout } from "../components/layout/AdminLayout.jsx";
import { eventService } from "../services/eventService.js";
import { useToast } from "../context/ToastContext.jsx";
import { Button } from "../components/common/Button.jsx";
import { Input } from "../components/common/Input.jsx";
import { Modal } from "../components/common/Modal.jsx";
import { Badge } from "../components/common/Badge.jsx";
import { Spinner } from "../components/common/Loader.jsx";
import {
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Users,
  MapPin,
  DollarSign,
} from "lucide-react";

const CATEGORIES = [
  "Technology",
  "Music",
  "Business",
  "Sports",
  "Workshop",
  "Arts",
  "Other",
];

export const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Technology",
    date: "",
    time: "18:00",
    venue: "",
    city: "Dhaka",
    address: "",
    price: 0,
    totalSeats: 50,
    imageUrl:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000",
  });

  const toast = useToast();

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await eventService.getEvents({ limit: 50 });
      if (res?.success) {
        setEvents(res.events || []);
      }
    } catch (error) {
      toast.error("Failed to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleOpenCreate = () => {
    setEditingEvent(null);
    setFormData({
      title: "",
      description: "",
      category: "Technology",
      date: new Date().toISOString().split("T")[0],
      time: "18:00",
      venue: "",
      city: "Dhaka",
      address: "",
      price: 0,
      totalSeats: 50,
      imageUrl:
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000",
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (evt) => {
    setEditingEvent(evt);
    setFormData({
      title: evt.title,
      description: evt.description,
      category: evt.category,
      date: new Date(evt.date).toISOString().split("T")[0],
      time: evt.time,
      venue: evt.location?.venue || "",
      city: evt.location?.city || "",
      address: evt.location?.address || "",
      price: evt.price,
      totalSeats: evt.totalSeats,
      imageUrl: evt.imageUrl,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        date: formData.date,
        time: formData.time,
        location: {
          venue: formData.venue,
          city: formData.city,
          address: formData.address,
        },
        price: Number(formData.price),
        totalSeats: Number(formData.totalSeats),
        imageUrl: formData.imageUrl,
      };

      if (editingEvent) {
        const res = await eventService.updateEvent(editingEvent._id, payload);
        if (res?.success) toast.success("Event updated successfully!");
      } else {
        const res = await eventService.createEvent(payload);
        if (res?.success) toast.success("Event created successfully!");
      }

      setModalOpen(false);
      fetchEvents();
    } catch (error) {
      toast.error(error.message || "Failed to save event.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to cancel/delete this event?")) {
      return;
    }
    try {
      const res = await eventService.deleteEvent(id);
      if (res?.success) {
        toast.success("Event cancelled.");
        fetchEvents();
      }
    } catch (error) {
      toast.error(error.message || "Failed to delete event.");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Table Header Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Events Directory
            </h2>
            <p className="text-sm text-slate-500">
              Manage your upcoming events, adjust seat allocation, and create new programs.
            </p>
          </div>

          <Button onClick={handleOpenCreate} icon={Plus} size="sm">
            Create Event
          </Button>
        </div>

        {/* Events Table */}
        {loading ? (
          <div className="py-20 flex justify-center">
            <Spinner size="lg" />
          </div>
        ) : events.length > 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100  overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-base text-slate-700">
                <thead className="bg-slate-50/75 border-b border-slate-100 text-sm font-semibold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-5">Event</th>
                    <th className="py-3 px-5">Date & Time</th>
                    <th className="py-3 px-5">Seats</th>
                    <th className="py-3 px-5">Price</th>
                    <th className="py-3 px-5">Status</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((evt) => (
                    <tr key={evt._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-4">
                          <img
                            src={evt.imageUrl}
                            alt=""
                            className="w-10 h-10 rounded-2xl object-cover flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">
                              {evt.title}
                            </p>
                            <p className="text-sm text-slate-400">
                              {evt.category} • {evt.location?.city}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-5 text-sm font-medium whitespace-nowrap">
                        {new Date(evt.date).toLocaleDateString()} at {evt.time}
                      </td>

                      <td className="py-3.5 px-5 text-sm whitespace-nowrap">
                        <span className="font-bold text-slate-900">
                          {evt.availableSeats}
                        </span>{" "}
                        / {evt.totalSeats} left
                      </td>

                      <td className="py-3.5 px-5 font-bold text-slate-900 whitespace-nowrap">
                        {evt.price === 0 ? "Free" : `$${evt.price}`}
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <Badge status={evt.status}>{evt.status}</Badge>
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(evt)}
                            className="p-1.5 rounded-xl text-slate-600 hover:bg-slate-100 hover:text-brand-600 transition-colors"
                            title="Edit Event"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(evt._id)}
                            className="p-1.5 rounded-xl text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            title="Cancel Event"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center text-slate-500">
            No events found. Click "Create Event" to schedule your first event!
          </div>
        )}
      </div>

      {/* Create / Edit Event Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEvent ? "Edit Event Details" : "Create New Event"}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          <Input
            label="Event Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. AI Innovation Summit 2026"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-base font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full text-base py-3.5 px-4 border border-slate-300 rounded-2xl bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Ticket Price ($)"
              type="number"
              min="0"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
            <Input
              label="Time"
              type="time"
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Venue Name"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
              placeholder="Grand Hall / Online"
              required
            />
            <Input
              label="City"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              placeholder="Dhaka"
              required
            />
          </div>

          <Input
            label="Street Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            placeholder="House 12, Road 4, Banani"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Total Seat Capacity"
              type="number"
              min="1"
              value={formData.totalSeats}
              onChange={(e) =>
                setFormData({ ...formData, totalSeats: e.target.value })
              }
              required
            />
            <Input
              label="Banner Image URL"
              value={formData.imageUrl}
              onChange={(e) =>
                setFormData({ ...formData, imageUrl: e.target.value })
              }
              placeholder="https://..."
              required
            />
          </div>

          <div>
            <label className="block text-base font-medium text-slate-700 mb-1">
              Event Description
            </label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Write a compelling overview of what attendees will experience..."
              className="w-full text-base p-3 border border-slate-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={submitting}>
              {editingEvent ? "Save Changes" : "Publish Event"}
            </Button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
};

