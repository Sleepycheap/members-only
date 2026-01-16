import passport from "passport";

export function loginUser() {
  passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/'
  })
};

export function logoutUser(req, res, next) {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect('/');
  })
};
