const express = require("express");
const router = express.Router();
const Event = require("../models/Event");
const Participant = require("../models/Participant");

// =====================================
// 1️⃣ Get All Events
// =====================================
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// =====================================
// 2️⃣ Create New Event
// =====================================
router.post("/", async (req, res) => {
  try {
    const event = new Event(req.body);
    await event.save();
    res.status(201).json({
      message: "Event created successfully",
      event
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// =====================================
// 3️⃣ Get Single Event By ID
// =====================================
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// =====================================
// 4️⃣ Update Event
// =====================================
router.put("/:id", async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({
      message: "Event updated successfully",
      event
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// =====================================
// 5️⃣ Delete Event
// =====================================
router.delete("/:id", async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// =====================================
// 6️⃣ Admin Registration Summary
// =====================================
router.get("/admin/summary", async (req, res) => {
  try {
    const totalRegistrations = await Participant.countDocuments();
    res.json({
      totalRegistrations
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;