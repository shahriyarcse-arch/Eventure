const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Technology",
        "Music",
        "Business",
        "Sports",
        "Workshop",
        "Arts",
        "Other",
      ],
      index: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    time: {
      type: String,
      required: true, // e.g. "18:30"
    },
    location: {
      venue: { type: String, required: true },
      city: { type: String, required: true, index: true },
      address: { type: String, required: true },
      coordinates: {
        lat: { type: Number, default: 0 },
        lng: { type: Number, default: 0 },
      },
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "active", "cancelled", "completed"],
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual to auto-check if event is sold out
eventSchema.virtual("isSoldOut").get(function () {
  return this.availableSeats <= 0;
});

module.exports = mongoose.model("Event", eventSchema);

