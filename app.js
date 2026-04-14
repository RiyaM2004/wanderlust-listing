if (process.env.NODE_ENV !== "production") {
    require('dotenv').config();
}

const methodOverride = require("method-override");
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const ExpressError = require("./utils/ExpressError");

// MongoDB Connection
const dbUrl = process.env.ATLASDB_URL;
mongoose.connect(dbUrl)
    .then(() => console.log("Connected to DB"))
    .catch(err => console.log(err));

// View engine & static files
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

// Session store
const store = MongoStore.create({
    mongoUrl: process.env.ATLASDB_URL,
    collectionName: 'sessions',
    touchAfter: 24 * 3600,
});
store.on("error", (err) => console.log("Mongo Store Error:", err));

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
    },
};
app.use(session(sessionOptions));
app.use(flash());

// Passport setup
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use(async (req, res, next) => {
    try {
        if (req.user) {
            const user = await User.findById(req.user._id);
            res.locals.currUser = user;
        } else {
            res.locals.currUser = null;
        }
        next();
    } catch (err) {
        next(err); 
    }
});

// Flash & locals middleware
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.search = req.query.search || "";
    next();
});

// Demo route 
app.get("/demouser", async (req, res, next) => {
    try {
        const fakeUser = new User({
            email: "student@gmail.com",
            username: "delts-student"
        });
        const registeredUser = await User.register(fakeUser, process.env.DEMO_USER_PASSWORD);
        res.send({
            email: registeredUser.email,
            username: registeredUser.username
        });
    } catch (err) {
        next(err);
    }
});

app.get("/", (req, res) => {
    res.redirect("/listings");
});

// Routers
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

// 404 handler
app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

// Global error handler
app.use((err, req, res, next) => {
    const { statusCode = 500, message = "Something went wrong!" } = err;
    if (res.headersSent) {
        return next(err);
    }
    res.status(statusCode).render("error.ejs", { message });
});

// Start server
const port = 8080;
app.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});