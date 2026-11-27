require("dotenv").config({ path: __dirname + "/.env" });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("./models/user.js");
const Event = require("./models/event.js");
const Booking = require("./models/booking.js");
const OTP = require("./models/otp.js");

async function seedDatabase() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB successfully.");

    // Clean existing data
    console.log("Cleaning up existing collections...");
    await User.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});
    await OTP.deleteMany({});

    // 1. Create Users
    console.log("Creating seed users...");
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash("Admin@123", salt);
    const userPassword = await bcrypt.hash("User@123", salt);

    const admin = await User.create({
      name: "Eventure Admin",
      email: "admin@eventure.com",
      password: adminPassword,
      role: "admin",
      isVerified: true,
      phone: "+1-800-555-0199",
    });

    const attendee = await User.create({
      name: "Alex Johnson",
      email: "demo@eventure.com",
      password: userPassword,
      role: "user",
      isVerified: true,
      phone: "+1-800-555-0122",
    });

    console.log("Admin & Attendee created.");

    // 2. Create Events
    console.log("Creating seed events...");
    const eventsData = [
      {
        title: "NextGen AI & Cloud Summit 2026",
        description:
          "Join top engineers, researchers, and founders exploring deep learning architectures, multimodal AI, and high-scale cloud distributed systems.",
        category: "Technology",
        date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days ahead
        time: "09:30 AM",
        location: {
          venue: "Moscone Center West",
          city: "San Francisco",
          address: "747 Howard St, San Francisco, CA 94103",
        },
        price: 149,
        totalSeats: 300,
        availableSeats: 295,
        imageUrl:
          "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&auto=format&fit=crop&q=80",
        organizer: admin._id,
        status: "active",
      },
      {
        title: "Neon Pulse Music Festival",
        description:
          "An electrifying night of live electronic music, synth-wave performances, and immersive audiovisual art installations under the stars.",
        category: "Music",
        date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
        time: "07:00 PM",
        location: {
          venue: "Zilker Park Outdoor Amphitheater",
          city: "Austin",
          address: "2100 Barton Springs Rd, Austin, TX 78704",
        },
        price: 85,
        totalSeats: 500,
        availableSeats: 490,
        imageUrl:
          "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200&auto=format&fit=crop&q=80",
        organizer: admin._id,
        status: "active",
      },
      {
        title: "Global Venture & Startup Expo",
        description:
          "Pitch competitions, angel investor keynotes, and breakout networking for tech entrepreneurs seeking seed and Series A funding.",
        category: "Business",
        date: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
        time: "10:00 AM",
        location: {
          venue: "Javits Center Grand Ballroom",
          city: "New York",
          address: "429 11th Ave, New York, NY 10001",
        },
        price: 199,
        totalSeats: 250,
        availableSeats: 245,
        imageUrl:
          "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200&auto=format&fit=crop&q=80",
        organizer: admin._id,
        status: "active",
      },
      {
        title: "Mastering React 19 & FullStack Node",
        description:
          "Hands-on architectural masterclass building high-performance server components, TanStack query pipelines, and micro-services.",
        category: "Workshop",
        date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        time: "01:00 PM",
        location: {
          venue: "Merchandise Mart Tech Hub",
          city: "Chicago",
          address: "222 W Merchandise Mart Plaza, Chicago, IL 60654",
        },
        price: 49,
        totalSeats: 80,
        availableSeats: 78,
        imageUrl:
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&auto=format&fit=crop&q=80",
        organizer: admin._id,
        status: "active",
      },
      {
        title: "Urban Half-Marathon & 10K Run",
        description:
          "Scenic waterfront race through historical downtown landmarks. Finisher medals, timing chips, and celebratory post-race festival.",
        category: "Sports",
        date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        time: "06:30 AM",
        location: {
          venue: "Boston Common Park",
          city: "Boston",
          address: "139 Tremont St, Boston, MA 02111",
        },
        price: 35,
        totalSeats: 1000,
        availableSeats: 990,
        imageUrl:
          "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=1200&auto=format&fit=crop&q=80",
        organizer: admin._id,
        status: "active",
      },
      {
        title: "Contemporary Digital Art Gallery Night",
        description:
          "Interactive gallery showcasing generative AI artwork, 3D projections, and mixed-reality installations by international artists.",
        category: "Arts",
        date: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
        time: "06:00 PM",
        location: {
          venue: "Seattle Art Museum Pavilion",
          city: "Seattle",
          address: "1300 1st Ave, Seattle, WA 98101",
        },
        price: 0, // Free event
        totalSeats: 150,
        availableSeats: 140,
        imageUrl:
          "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200&auto=format&fit=crop&q=80",
        organizer: admin._id,
        status: "active",
      },
    ];

    const createdEvents = await Event.insertMany(eventsData);
    console.log(`Created ${createdEvents.length} events.`);

    // 3. Create Seed Bookings
    console.log("Creating seed bookings...");
    await Booking.create({
      bookingRef: "EVT-INIT01",
      user: attendee._id,
      event: createdEvents[0]._id,
      ticketCount: 2,
      totalAmount: 298,
      bookingStatus: "confirmed",
      paymentStatus: "paid",
      isOtpVerified: true,
      adminRemarks: "Pre-paid corporate attendee",
    });

    await Booking.create({
      bookingRef: "EVT-INIT02",
      user: attendee._id,
      event: createdEvents[1]._id,
      ticketCount: 1,
      totalAmount: 85,
      bookingStatus: "confirmed",
      paymentStatus: "paid",
      isOtpVerified: true,
      adminRemarks: "Early bird attendee",
    });

    console.log("Seed bookings created successfully.");

    console.log("\n==============================================");
    console.log("🎉 DATABASE SEEDED SUCCESSFULLY!");
    console.log("==============================================");
    console.log("Admin Credentials:");
    console.log("  Email:    admin@eventure.com");
    console.log("  Password: Admin@123");
    console.log("\nDemo Attendee Credentials:");
    console.log("  Email:    demo@eventure.com");
    console.log("  Password: User@123");
    console.log("==============================================\n");

    process.exit(0);
  } catch (err) {
    console.error("❌ Seed Error:", err);
    process.exit(1);
  }
}

seedDatabase();
