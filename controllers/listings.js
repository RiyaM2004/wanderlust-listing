const Listing = require("../models/listing.js");
const { getNames } = require("country-list");
async function geocodeLocation(location) {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${location}`;

    const res = await fetch(url);   
    const data = await res.json();

    if (!data.length) return null;

    return {
        type: "Point",
        coordinates: [
            parseFloat(data[0].lon),
            parseFloat(data[0].lat)
        ]
    };
}

// Show all listings
module.exports.index = async (req, res) => {
    const { search, category } = req.query;

    let query = {};

    if (category) {
        query.category = category;
    }

    if (search) {
        query.$or = [
            { title: { $regex: search, $options: "i" } },
            { location: { $regex: search, $options: "i" } },
            { country: { $regex: search, $options: "i" } }
        ];
    }

    const allListings = await Listing.find(query);

    res.render("listings/index.ejs", {
        allListings,
        activeCategory: category || null,
        search: search || ""
    });
};

// Show new listing form
module.exports.renderNewForm = (req, res) => {
    const countries = getNames();
    res.render("listings/new.ejs", { countries });
}

// Create new listing
module.exports.createListing = async (req, res) => {
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;

    // Category check
    if (!req.body.listing.category) {
        req.flash("error", "Please select a category");
        return res.redirect("/listings/new");
    }

    const geometry = await geocodeLocation(req.body.listing.location);

    if (!geometry) {
        req.flash("error", "Invalid location");
        return res.redirect("/listings/new");
    }

    newListing.geometry = geometry;

    if (req.file) {
        newListing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    } else {
        newListing.image = {
            url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=60",
            filename: "default-image"
        };
    }

    await newListing.save();
    req.flash("success", "New listing created!");
    res.redirect("/listings");
};

// Show single listing
module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", { listing });
}

// Edit form
module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist");
        return res.redirect("/listings");
    }

    const countries = getNames();

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl, countries });
}

// Update listing
module.exports.updateListing = async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id);
    if (req.body.listing.location) {
        const geometry = await geocodeLocation(req.body.listing.location);
        if (geometry) {
            listing.geometry = geometry;
        }
    }

    Object.assign(listing, req.body.listing);

    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
    }

    await listing.save();

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

// Delete listing
module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted!");
    res.redirect("/listings");
}

// Filter by category
module.exports.filterByCategory = async (req, res) => {
    const { category } = req.params;
    const allListings = await Listing.find({ category });
    res.render("listings/index.ejs", { allListings, activeCategory: category });
};