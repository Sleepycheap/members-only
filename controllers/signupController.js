import bcrypt from "bcryptjs";
import { pool } from "../db/pool.js";
import { getFullName } from "../db/queries.js";

export function signupGet(req, res) {
  res.render('sign-up-form');
}

export async function signupPost(req, res, next) {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    await pool.query('INSERT INTO users (fname, lname, username, password) VALUES ($1, $2, $3, $4', [req.body.fname, req.body.lname, req.body.username, hashedPassword]);
    res.redirect('/');
  } catch (err) {
    return next(err);
  }
};