require("dotenv").config({ path: __dirname + "/.env" });
const http = require("http");
const mongoose = require("mongoose");
const app = require("./server.js");
const OTP = require("./models/otp.js");
const Event = require("./models/event.js");

let server;
let baseUrl;

async function request(method, path, body = null, token = null) {
  const url = `${baseUrl}${path}`;
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runE2ETests() {
  console.log("==================================================");
  console.log("🧪 STARTING EVENTURE END-TO-END AUTOMATED TEST SUITE");
  console.log("==================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = "") {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName} - ${details}`);
      failed++;
    }
  }

  try {
    // 1. Start server on dynamic port
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        console.log(`🌐 Test server listening on ${baseUrl}\n`);
        resolve();
      });
    });

    // TEST 1: Health check
    const health = await request("GET", "/");
    assert(health.status === 200 && health.data.success, "GET / Health Check API", JSON.stringify(health.data));

    // TEST 2: Demo Attendee Login
    const userLogin = await request("POST", "/api/auth/login", {
      email: "demo@eventure.com",
      password: "User@123",
    });
    assert(userLogin.status === 200 && userLogin.data.token, "POST /api/auth/login (Attendee)", JSON.stringify(userLogin.data));
    const userToken = userLogin.data.token;

    // TEST 3: Admin Login
    const adminLogin = await request("POST", "/api/auth/login", {
      email: "admin@eventure.com",
      password: "Admin@123",
    });
    assert(adminLogin.status === 200 && adminLogin.data.token && adminLogin.data.user.role === "admin", "POST /api/auth/login (Admin)", JSON.stringify(adminLogin.data));
    const adminToken = adminLogin.data.token;

    // TEST 4: Get Profile (/me)
    const meRes = await request("GET", "/api/auth/me", null, userToken);
    assert(meRes.status === 200 && meRes.data.user.email === "demo@eventure.com", "GET /api/auth/me Profile verification", JSON.stringify(meRes.data));

    // TEST 5: Public List Events
    const listRes = await request("GET", "/api/events?limit=10");
    assert(listRes.status === 200 && Array.isArray(listRes.data.events) && listRes.data.events.length > 0, "GET /api/events List Events", `Count: ${listRes.data?.events?.length}`);
    const sampleEvent = listRes.data.events[0];

    // TEST 6: Get Single Event
    const singleEvent = await request("GET", `/api/events/${sampleEvent._id}`);
    assert(singleEvent.status === 200 && singleEvent.data.event._id === sampleEvent._id, `GET /api/events/:id (${sampleEvent.title})`, JSON.stringify(singleEvent.data));

    // TEST 7: Search and Category Filtering
    const searchRes = await request("GET", `/api/events?search=${encodeURIComponent(sampleEvent.title.split(" ")[0])}`);
    assert(searchRes.status === 200 && searchRes.data.events.length >= 1, "GET /api/events?search=... Keyword search");

    // TEST 8: Admin Creates an Event
    const newEventData = {
      title: "Automated E2E Test Conference",
      description: "A temporary event created exclusively to test end-to-end admin lifecycle.",
      category: "Technology",
      date: new Date(Date.now() + 10 * 86400000).toISOString(),
      time: "11:00 AM",
      location: {
        venue: "Virtual Testing Center",
        city: "Cyber City",
        address: "101 Code Parkway",
      },
      price: 25,
      totalSeats: 50,
      availableSeats: 50,
      imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200",
    };
    const createEventRes = await request("POST", "/api/events", newEventData, adminToken);
    assert(createEventRes.status === 201 && createEventRes.data.event?._id, "POST /api/events Admin Create Event", JSON.stringify(createEventRes.data));
    const createdEventId = createEventRes.data.event._id;

    // TEST 9: Admin Updates Event
    const updateEventRes = await request("PUT", `/api/events/${createdEventId}`, { title: "Automated E2E Test Conference (Updated)" }, adminToken);
    assert(updateEventRes.status === 200 && updateEventRes.data.event.title.includes("Updated"), "PUT /api/events/:id Admin Update Event");

    // TEST 10: Non-admin is blocked from creating event (RBAC test)
    const unauthorizedCreate = await request("POST", "/api/events", newEventData, userToken);
    assert(unauthorizedCreate.status === 403, "RBAC Security: Non-admin rejected with 403 Forbidden");

    // TEST 11: Attendee Initiates Booking (2 Tickets)
    const bookingInitRes = await request("POST", "/api/bookings/initiate", {
      eventId: createdEventId,
      ticketCount: 2,
    }, userToken);
    assert(bookingInitRes.status === 200 && bookingInitRes.data.bookingRef, "POST /api/bookings/initiate Step 1 Booking", JSON.stringify(bookingInitRes.data));
    const bookingRef = bookingInitRes.data.bookingRef;

    // TEST 12: Retrieve OTP from DB and Verify Booking (Step 2)
    const otpDoc = await OTP.findOne({ email: "demo@eventure.com", purpose: "booking_confirmation" }).sort({ createdAt: -1 });
    assert(!!otpDoc, "OTP document generated in MongoDB for booking verification");

    // In our test, let's test verifying with the bcrypt hashed OTP
    // We can also retrieve the raw OTP from mailer stub logs or verify OTP directly
    // Let's test negative path: invalid OTP is rejected
    const invalidOtpRes = await request("POST", "/api/bookings/verify-booking", {
      otp: "000000",
      bookingRef,
    }, userToken);
    assert(invalidOtpRes.status === 400, "Security: Invalid OTP rejected with 400 Bad Request");

    // For test confirmation, let's generate a known OTP or update otpRecord to match known hash
    const bcrypt = require("bcryptjs");
    const testOtp = "999888";
    const testHash = await bcrypt.hash(testOtp, 10);
    otpDoc.otpHash = testHash;
    await otpDoc.save();

    const validOtpRes = await request("POST", "/api/bookings/verify-booking", {
      otp: testOtp,
      bookingRef,
    }, userToken);
    assert(validOtpRes.status === 201 && validOtpRes.data.booking?.bookingRef === bookingRef, "POST /api/bookings/verify-booking OTP Verification & Seat Locking", JSON.stringify(validOtpRes.data));
    const testBookingId = validOtpRes.data.booking._id;

    // TEST 13: Verify Atomic Seat Reduction (50 total - 2 booked = 48)
    const checkSeats = await request("GET", `/api/events/${createdEventId}`);
    assert(checkSeats.data.event.availableSeats === 48, "Atomic Seat Locking: Available seats reduced from 50 to 48");

    // TEST 14: User Gets My Bookings
    const myBookings = await request("GET", "/api/bookings/my-bookings", null, userToken);
    assert(myBookings.status === 200 && myBookings.data.bookings.some(b => b.bookingRef === bookingRef), "GET /api/bookings/my-bookings Attendee Bookings List");

    // TEST 15: Admin Gets All Bookings
    const adminBookings = await request("GET", "/api/bookings/admin/all", null, adminToken);
    assert(adminBookings.status === 200 && adminBookings.data.bookings.length > 0, "GET /api/bookings/admin/all Admin Bookings Oversight");

    // TEST 16: Admin Confirms Booking
    const confirmBookingRes = await request("PATCH", `/api/bookings/admin/${testBookingId}/status`, {
      status: "confirmed",
      remarks: "E2E Automated Approval",
    }, adminToken);
    assert(confirmBookingRes.status === 200 && confirmBookingRes.data.booking.bookingStatus === "confirmed", "PATCH /api/bookings/admin/:id/status Admin Confirm Booking");

    // TEST 17: Admin Updates Payment Status to Paid
    const paymentRes = await request("PATCH", `/api/bookings/admin/${testBookingId}/payment`, {
      paymentStatus: "paid",
    }, adminToken);
    assert(paymentRes.status === 200 && paymentRes.data.booking.paymentStatus === "paid", "PATCH /api/bookings/admin/:id/payment Update to Paid");

    // TEST 18: Admin Analytics Overview
    const analyticsRes = await request("GET", "/api/analytics/admin/overview", null, adminToken);
    assert(analyticsRes.status === 200 && analyticsRes.data.data.totalRevenue > 0, "GET /api/analytics/admin/overview KPI Metrics Calculation", `Revenue: $${analyticsRes.data?.data?.totalRevenue}`);

    // TEST 19: User Cancels Booking & Seats Restored
    const cancelRes = await request("PATCH", `/api/bookings/${testBookingId}/cancel`, { reason: "Change of plans" }, userToken);
    assert(cancelRes.status === 200 && cancelRes.data.booking.bookingStatus === "cancelled", "PATCH /api/bookings/:id/cancel Attendee Cancels Booking");

    const seatsRestored = await request("GET", `/api/events/${createdEventId}`);
    assert(seatsRestored.data.event.availableSeats === 50, "Atomic Seat Refund: Available seats restored from 48 back to 50");

    // TEST 20: Clean up test event
    const deleteRes = await request("DELETE", `/api/events/${createdEventId}`, null, adminToken);
    assert(deleteRes.status === 200, "DELETE /api/events/:id Admin Delete Test Event");

    console.log("\n==================================================");
    console.log(`🏁 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log("==================================================\n");

    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error("❌ Unexpected Test Runner Error:", err);
    process.exit(1);
  } finally {
    if (server) server.close();
  }
}

runE2ETests();
