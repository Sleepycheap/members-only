import { pool } from "./pool.js";

export async function getFullName() {
  const {fname, lname} = await pool.query('SELECT fname,lname FROM users WHERE username = $1', [username]);
  const fullName = fname + lname;
  return fullName;
}