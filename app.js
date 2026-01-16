import path from 'node:path';
// import {Pool} from 'pg';
import express from 'express';
import 'dotenv/config';
import session from 'express-session';
import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { disconnect } from 'node:process';
import bcrypt from 'bcryptjs';
import { pool } from './db/pool.js';
import { body, check } from 'express-validator';
import indexRouter from './routers/indexRouter.js';
import loginRouter from './routers/loginRouter.js';
import signupRouter from './routers/signupRouter.js';
import { error } from 'node:console';
const dirname = fileURLToPath(new URL('.', import.meta.url));
const filepath = join(dirname, 'views');


const app = express();
app.set('views', filepath);
app.set('view engine', 'ejs');

app.use(session({ secret: process.env.SECRET, resave: false, saveUninitialized: false}));
app.use(passport.session());
app.use(express.urlencoded({ extended: false}));

passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const {rows} = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
      const user = rows[0];

      if (!user) {
        return done(null, false, {message: 'Incorrect Username'});
      }
      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        return done(null, false, {message: 'Incorrect Password'})
      }
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  })
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const {rows} = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    const user = rows[0];

    done (null, user);
  } catch (err) {
    done(err);
  }
});



app.get("/", (req, res) => res.render("index", { user: req.user}));
app.get('/log-in', (req, res) => res.redirect('/'));
app.get('/sign-up', (req, res) => res.render('sign-up-form'));
app.post('/sign-up', body('passwordConfirmation').notEmpty(), async (req, res, next) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    await pool.query("INSERT INTO users (fname, lname, username, password) VALUES ($1, $2, $3, $4)", [
      req.body.fname,
      req.body.lname,
      req.body.username,
      hashedPassword,
    ]);
    res.redirect('/');
  } catch (err) {
    return next(err);
  }
});


app.post('/log-in', passport.authenticate('local', {
  successRedirect: '/',
  failureRedirect: '/error'
})
);

app.get('/error', (req, res) => {
  res.render('error')
  // console.log(`Req ${Object.entries(req)}`);
});

app.get('/log-out', (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect('/');
  })
});



const port = 8080;

app.listen(port, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Message Board running on port ${port}!`);
})