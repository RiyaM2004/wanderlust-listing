const Listing = require("../models/listing.js");
const { getNames } = require("country-list");
async function geocodeLocation(location) {
    try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${location}`;

        const res = await fetch(url, {
            headers: {
                "User-Agent": "wanderlust-app"
            }
        });

        if (!res.ok) return null;

        const text = await res.text();
        let data;
        try {
            data = JSON.parse(text);
        } catch {
            return null;
        }

        if (!data.length) return null;

        return {
            type: "Point",
            coordinates: [
                parseFloat(data[0].lon),
                parseFloat(data[0].lat)
            ]
        };

    } catch (err) {
        console.log("Geocoding Error:", err);
        return null;
    }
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

    try {
        const allListings = await Listing.find(query).lean();

        res.render("listings/index.ejs", {
            allListings,
            activeCategory: category || null,
            search: search || ""
        });
    } catch (err) {
        req.flash("error", "Something went wrong");
        res.redirect("/listings");
    }
};

// Show new listing form
module.exports.renderNewForm = (req, res) => {
    const countries = getNames();
    res.render("listings/new.ejs", { countries });
}

// Create new listing
module.exports.createListing = async (req, res) => {
    try {
        // Category check
        if (!req.body.listing) {
            req.flash("error", "Invalid data");
            return res.redirect("/listings");
        }
        const newListing = new Listing(req.body.listing);
        if (!req.user) {
            req.flash("error", "You must be logged in");
            return res.redirect("/login");
        }
        newListing.owner = req.user._id;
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
    } catch (err) {
        req.flash("error", "Error creating listing");
        res.redirect("/listings");
    }
};

// Show single listing
module.exports.showListing = async (req, res) => {
    try {
        let { id } = req.params;
        const listing = await Listing.findById(id)
            .populate({ path: "reviews", populate: { path: "author" } })
            .populate("owner");
        if (!listing) {
            req.flash("error", "Listing you requested for does not exist");
            return res.redirect("/listings");
        }
        res.render("listings/show.ejs", { listing });
    } catch (err) {
        req.flash("error", "Something went wrong");
        res.redirect("/listings");
    }
}

// Edit form
module.exports.renderEditForm = async (req, res) => {
    try {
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
    } catch (err) {
        req.flash("error", "Something went wrong");
        res.redirect("/listings");
    }
};

// Update listing
module.exports.updateListing = async (req, res) => {
    try {
        if (!req.body.listing) {
            req.flash("error", "Invalid data");
            return res.redirect("/listings");
        }
        let { id } = req.params;
        const listing = await Listing.findById(id);

        if (!listing) {
            req.flash("error", "Listing not found");
            return res.redirect("/listings");
        }
        if (req.body.listing.location) {
            const geometry = await geocodeLocation(req.body.listing.location);
            if (geometry) {
                listing.geometry = geometry;
            }
        }

        if (req.body.listing) {
            Object.assign(listing, req.body.listing);
        }

        if (req.file) {
            listing.image = {
                url: req.file.path,
                filename: req.file.filename
            };
        }

        await listing.save();

        req.flash("success", "Listing Updated!");
        res.redirect(`/listings/${id}`);
    } catch (err) {
        req.flash("error", "Error updating listing");
        res.redirect("/listings");
    }
};

// Delete listing
module.exports.destroyListing = async (req, res) => {
    try {
        let { id } = req.params;

        const deleted = await Listing.findByIdAndDelete(id);

        if (!deleted) {
            req.flash("error", "Listing not found");
            return res.redirect("/listings");
        }

        req.flash("success", "Listing deleted!");
        res.redirect("/listings");

    } catch (err) {
        req.flash("error", "Error deleting listing");
        res.redirect("/listings");
    }
};

// Filter by category
module.exports.filterByCategory = async (req, res) => {
    try {
        const { category } = req.params;
        const allListings = await Listing.find({ category }).lean();
        res.render("listings/index.ejs", { allListings, activeCategory: category });
    } catch (err) {
        req.flash("error", "Something went wrong");
        res.redirect("/listings");
    }
};