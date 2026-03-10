const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const {isLoggedIn, isOwner, validateListing} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer');
const {storage} = require("../cloudConfig.js")
const upload = multer({ storage })
const Listing = require("../models/listing");


//Search suggestion
router.get("/search/suggestions", async (req, res) => {
    const { q } = req.query;

    if (!q) return res.json([]);

    const listings = await Listing.find({
        $or: [
            { location: { $regex: q, $options: "i" } },
            { country: { $regex: q, $options: "i" } }
        ]
    })
    .select("location country")
    .limit(5);

    res.json(listings);
});

router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn, 
    upload.single('listing[image]'),
    validateListing, 
    wrapAsync(listingController.createListing)
);


//New Route
router.get("/new", isLoggedIn, listingController.renderNewForm);

// Single listing routes
router
.route("/:id") 
.get(wrapAsync(listingController.showListing))
.put(
    isLoggedIn, 
    isOwner,
    upload.single('listing[image]'), 
    validateListing, 
    wrapAsync(listingController.updateListing))
.delete(
    isLoggedIn, 
    isOwner,
    wrapAsync(listingController.destroyListing));    


//Edit route
router.get("/:id/edit", 
    isLoggedIn,
    isOwner, 
    wrapAsync(listingController.renderEditForm));

// Category filter
router.get("/category/:category", wrapAsync(listingController.filterByCategory));

module.exports = router;