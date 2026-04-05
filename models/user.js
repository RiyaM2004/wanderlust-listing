const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose").default;

const userSchema = new Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    }, 

    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Listing"
      }
    ]
});

// IMPORTANT: plugin must be called on schema
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);