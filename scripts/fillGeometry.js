const mongoose = require("mongoose");
const Listing = require("../models/listing");

mongoose.connect("mongodb://127.0.0.1:27017/wanderlust")
  .then(() => console.log("Connected to DB"))
  .catch(err => console.log(err));

async function geocodeLocation(location) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": "wanderlust-app/1.0 (riyakushwaha@gmail.com)"
    }
  });
  const data = await res.json();
  if (!data.length) return null;
  return {
    type: "Point",
    coordinates: [parseFloat(data[0].lon), parseFloat(data[0].lat)],
  };
}

async function fillAllListings() {
  const listings = await Listing.find();
  for (let listing of listings) {
    if (!listing.geometry || !listing.geometry.coordinates || listing.geometry.coordinates.length === 0) {
      const geometry = await geocodeLocation(listing.location);
      if (geometry) {
        listing.geometry = geometry;
        await listing.save();
        console.log("Updated geometry for:", listing.title);
      } else {
        console.log("Could not geocode:", listing.title);
      }
    } else {
      console.log("Already has geometry:", listing.title);
    }
  }
  console.log("All done!");
  process.exit();
}

fillAllListings();
