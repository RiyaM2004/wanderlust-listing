const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/users.js");
const { isLoggedIn } = require("../middleware.js");


router
.route("/signup")
.get(userController.renderSignupForm)
.post(wrapAsync(userController.signup));

router
.route("/login")
.get(userController.renderLoginForm)
.post(
    saveRedirectUrl, 
    passport.authenticate("local", {
        failureRedirect : '/login', 
        failureFlash : true
    }), 
    userController.login
);

router.get("/profile",(req,res)=>{
  res.render("users/profile.ejs");
});

// show wishlist page
router.get("/wishlist", isLoggedIn, wrapAsync(async(req,res)=>{
    const user = await User.findById(req.user._id).populate("wishlist");
    res.render("users/wishlist.ejs",{wishlist:user.wishlist});
}));


// add or remove wishlist

router.post("/wishlist/:id", isLoggedIn, async (req, res) => {
  let user = await User.findById(req.user._id);
  let listingId = req.params.id;

  if (user.wishlist.includes(listingId)) {
    user.wishlist.pull(listingId);
    await user.save();
    return res.json({ status: "removed" });
  } else {
    user.wishlist.push(listingId);
    await user.save();
    return res.json({ status: "added" });
  }
});

router.get("/logout", userController.logout);
module.exports = router;