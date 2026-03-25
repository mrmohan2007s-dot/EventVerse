const express = require("express");
const router = express.Router();
const PDFDocument = require("pdfkit");
const Participant = require("../models/Participant");
const Event = require("../models/Event");

/* =====================================================
   REGISTER FOR EVENT
===================================================== */

router.post("/register", async (req, res) => {
  try {
    const { name, email, eventId } = req.body;

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const receiptNo = "EV-" + Math.floor(100000 + Math.random() * 900000);

    const participant = new Participant({
      name,
      email,
      eventId,
      eventTitle: event.title,
      eventDate: event.date,
      eventTime: event.time,
      eventLocation: event.location,
      amountPaid: event.price,
      receiptNumber: receiptNo,
      registeredAt: new Date()
    });

    await participant.save();

    event.registered_count += 1;
    await event.save();

    res.json({
      message: "Registered Successfully",
      participantId: participant._id
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


/* =====================================================
   DOWNLOAD BEAUTIFUL RECEIPT PDF
===================================================== */

router.get("/receipt/:id", async (req, res) => {
  try {
    const participant = await Participant.findById(req.params.id);

    if (!participant) {
      return res.status(404).send("Participant not found");
    }

    const doc = new PDFDocument({
      size: "A4",
      margin: 50
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=EventVerse_Receipt.pdf"
    );

    doc.pipe(res);

    doc.rect(0, 0, doc.page.width, doc.page.height)
       .fill("#0f172a");

    doc.fillColor("white");

    doc.fontSize(30)
       .fillColor("#38bdf8")
       .text("EVENTVERSE", { align: "center" });

    doc.moveDown(0.5);

    doc.fontSize(18)
       .fillColor("white")
       .text("Event Registration Receipt", { align: "center" });

    doc.moveDown(2);

    const boxTop = doc.y;

    doc.roundedRect(50, boxTop, 500, 320, 15)
       .fill("#1e293b");

    doc.fillColor("white");
    doc.moveDown(1.5);

    const left = 80;

    doc.fontSize(14);

    doc.text(`Receipt No: ${participant.receiptNumber}`, left);
    doc.moveDown();

    doc.text(`Participant Name: ${participant.name}`, left);
    doc.moveDown();

    doc.text(`Email: ${participant.email}`, left);
    doc.moveDown();

    doc.text(`Event Title: ${participant.eventTitle}`, left);
    doc.moveDown();

    doc.text(`Date: ${new Date(participant.eventDate).toDateString()}`, left);
    doc.moveDown();

    doc.text(`Time: ${participant.eventTime}`, left);
    doc.moveDown();

    doc.text(`Location: ${participant.eventLocation}`, left);
    doc.moveDown();

    doc.text(`Amount Paid: ₹ ${participant.amountPaid}`, left);

    doc.moveDown(3);

    doc.fontSize(12)
       .fillColor("#94a3b8")
       .text("Thank you for registering with EventVerse.", {
         align: "center"
       });

    doc.moveDown();

    doc.text("This is a system generated receipt.", {
      align: "center"
    });

    doc.end();

  } catch (err) {
    res.status(500).send("Error generating receipt");
  }
});


/* =====================================================
   GET ALL REGISTERED USERS (ADMIN)
===================================================== */

router.get("/all", async (req, res) => {
  try {
    const participants = await Participant.find()
      .sort({ registeredAt: -1 });

    res.json(participants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


/* =====================================================
   GET SINGLE PARTICIPANT
===================================================== */

router.get("/:id", async (req, res) => {
  try {
    const participant = await Participant.findById(req.params.id);
    res.json(participant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


/* =====================================================
   DELETE PARTICIPANT (Optional Admin)
===================================================== */

router.delete("/:id", async (req, res) => {
  try {
    await Participant.findByIdAndDelete(req.params.id);
    res.json({ message: "Participant deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;