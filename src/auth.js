// auth.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import pool from "./db.js";
import { sendVerificationEmail } from "./email.js";

export async function registerUser(email, password) {
  const hashed = await bcrypt.hash(password, 10);

  const user = await pool.query(
    `INSERT INTO users (email, password_hash)
     VALUES ($1, $2)
     RETURNING id, email`,
    [email, hashed]
  );

  const userId = user.rows[0].id;

  // create verification token
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24);

  await pool.query(
    `INSERT INTO email_verification_tokens (user_id, token, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, token, expires]
  );

  await sendVerificationEmail(email, token);

  return userId;
}

export async function verifyEmail(token) {
  const res = await pool.query(
    `SELECT user_id FROM email_verification_tokens
     WHERE token = $1 AND expires_at > NOW()`,
    [token]
  );

  if (res.rowCount === 0) return false;

  const userId = res.rows[0].user_id;

  await pool.query(
    `UPDATE users SET is_verified = TRUE WHERE id = $1`,
    [userId]
  );

  await pool.query(
    `DELETE FROM email_verification_tokens WHERE user_id = $1`,
    [userId]
  );

  return true;
}

export async function loginUser(email, password) {
  const userRes = await pool.query(
    `SELECT * FROM users WHERE email = $1`,
    [email]
  );

  if (userRes.rowCount === 0) return null;

  const user = userRes.rows[0];

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) return null;

  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  return token;
}
