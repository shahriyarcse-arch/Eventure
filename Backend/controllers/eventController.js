const Event = require("../models/event.js");
const Booking = require("../models/booking.js");

// @desc    Get all active events with search, filters & pagination
// @route   GET /api/events
// @access  Public
const getAllEvents = async (req, res) => {
  try {
    const {
      search,
      category,
      city,
      minPrice,
      maxPrice,
      page = 1,
      limit = 9,
      sort = "date",
    } = req.query;

    const query = { status: "active" };

    // Full-text / title search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    // Category filter
    if (category && category !== "All") {
      query.category = category;
    }

    // City filter
    if (city) {
      query["location.city"] = { $regex: city, $options: "i" };
    }

    // Price range filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) query.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
    }

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const skip = (pageNum - 1) * limitNum;

    // Sorting
    let sortOptions = { date: 1 };
    if (sort === "price_asc") sortOptions = { price: 1 };
    if (sort === "price_desc") sortOptions = { price: -1 };
    if (sort === "newest") sortOptions = { createdAt: -1 };

    const totalEvents = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate("organizer", "name email")
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      totalEvents,
      currentPage: pageNum,
      totalPages: Math.ceil(totalEvents / limitNum),
      events,
    });
  } catch (error) {
    console.error("Get All Events Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch events.",
      error: error.message,
    });
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      "organizer",
      "name email avatarUrl"
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    res.status(200).json({
      success: true,
      event,
    });
  } catch (error) {
    console.error("Get Event By ID Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch event details.",
      error: error.message,
    });
  }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Admin Protected
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      date,
      time,
      location,
      price,
      totalSeats,
      imageUrl,
    } = req.body;

    // Basic validation
    if (
      !title ||
      !description ||
      !category ||
      !date ||
      !time ||
      !location ||
      !totalSeats ||
      !imageUrl
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required event details.",
      });
    }

    const seats = Number(totalSeats);
    const ticketPrice = Number(price) || 0;

    const newEvent = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category,
      date: new Date(date),
      time,
      location: {
        venue: location.venue || "Main Auditorium",
        city: location.city || "Dhaka",
        address: location.address || "",
        coordinates: location.coordinates || { lat: 0, lng: 0 },
      },
      price: ticketPrice,
      totalSeats: seats,
      availableSeats: seats, // Initially all seats are available
      imageUrl: imageUrl.trim(),
      organizer: req.user._id,
      status: "active",
    });

    res.status(201).json({
      success: true,
      message: "Event created successfully.",
      event: newEvent,
    });
  } catch (error) {
    console.error("Create Event Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create event.",
      error: error.message,
    });
  }
};

// @desc    Update an existing event
// @route   PUT /api/events/:id
// @access  Admin Protected
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    const {
      title,
      description,
      category,
      date,
      time,
      location,
      price,
      totalSeats,
      imageUrl,
      status,
    } = req.body;

    if (title) event.title = title.trim();
    if (description) event.description = description.trim();
    if (category) event.category = category;
    if (date) event.date = new Date(date);
    if (time) event.time = time;
    if (location) event.location = { ...event.location.toObject(), ...location };
    if (price !== undefined) event.price = Number(price);
    if (imageUrl) event.imageUrl = imageUrl.trim();
    if (status) event.status = status;

    // Handle seat adjustments safely
    if (totalSeats !== undefined) {
      const newTotal = Number(totalSeats);
      const bookedSeats = event.totalSeats - event.availableSeats;
      if (newTotal < bookedSeats) {
        return res.status(400).json({
          success: false,
          message: `Cannot reduce total seats below already booked capacity (${bookedSeats} seats booked).`,
        });
      }
      event.totalSeats = newTotal;
      event.availableSeats = newTotal - bookedSeats;
    }

    const updatedEvent = await event.save();

    res.status(200).json({
      success: true,
      message: "Event updated successfully.",
      event: updatedEvent,
    });
  } catch (error) {
    console.error("Update Event Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update event.",
      error: error.message,
    });
  }
};

// @desc    Cancel or delete an event
// @route   DELETE /api/events/:id
// @access  Admin Protected
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    // Soft delete by setting status to cancelled
    event.status = "cancelled";
    await event.save();

    res.status(200).json({
      success: true,
      message: "Event cancelled successfully.",
    });
  } catch (error) {
    console.error("Delete Event Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to cancel event.",
      error: error.message,
    });
  }
};

module.exports = {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};

