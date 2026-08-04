// require("dotenv").config();
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;

// Khởi tạo passport
function initPassport(app) {
    // Khởi tạo passport
    app.use(passport.initialize());
    app.use(passport.session());
}

// Cấu hình Passport Google OAuth
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL
}, (accessToken, refreshToken, profile, done) => {
    return done(null, profile);
}));

// Lưu user vào session
passport.serializeUser((user, done) => {
    done(null, user);
});

// Lấy user từ session
passport.deserializeUser((user, done) => {
    done(null, user);
});

module.exports = { initPassport, passport };