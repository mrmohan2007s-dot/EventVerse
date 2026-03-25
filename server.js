require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const passport = require("passport");
const path = require("path");

require("./auth/passport");

const app = express();

/* =====================================================
DATABASE CONNECTION
===================================================== */

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.log("❌ MongoDB Error:", err));


/* =====================================================
MIDDLEWARE
===================================================== */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "eventverse_secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24
    }
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use(express.static(path.join(__dirname, "public")));


/* =====================================================
AUTH MIDDLEWARE
===================================================== */

function isAuth(req, res, next) {
  if (req.isAuthenticated() || req.session.user) {
    return next();
  }
  res.redirect("/");
}


/* =====================================================
PAGE ROUTES
===================================================== */

// Login Page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public/index.html"));
});

// Welcome Page
app.get("/welcome", isAuth, (req, res) => {
  res.sendFile(path.join(__dirname, "public/welcome.html"));
});

// Dashboard Page
app.get("/dashboard", isAuth, (req, res) => {
  res.sendFile(path.join(__dirname, "public/dashboard.html"));
});

// Logout Success Page
app.get("/logout-success", (req, res) => {
  res.sendFile(path.join(__dirname, "public/logout.html"));
});

// Admin Page
app.get("/admin-spreadsheet.html", isAuth, (req, res) => {

  if (!req.user || req.user.role !== "admin") {
    return res.status(403).send("Access Denied");
  }

  res.sendFile(path.join(__dirname, "public/admin-spreadsheet.html"));
});


/* =====================================================
CURRENT USER API
===================================================== */

app.get("/api/current-user", (req, res) => {

  if (!req.user && !req.session.user) {
    return res.status(401).json({ message: "Not logged in" });
  }

  const user = req.user || req.session.user;

  res.json({
    name: user.name,
    email: user.email,
    photo: user.photo || null,
    role: user.role || "user"
  });

});


/* =====================================================
LOGOUT
===================================================== */

app.get("/logout", (req, res) => {

  req.logout(() => {

    req.session.destroy(() => {
      res.redirect("/logout-success");
    });

  });

});


/* =====================================================
GOOGLE AUTH
===================================================== */

app.get(
  "/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    prompt: "select_account"
  })
);

app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/" }),
  (req, res) => {
    res.redirect("/welcome");
  }
);


/* =====================================================
API ROUTES
===================================================== */

app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/participants", require("./routes/participantRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/registrations", require("./routes/registrations"));


/* =====================================================
SERVER START
===================================================== */

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});