// cron.js
import cron from "node-cron";
import pool from "./db.js";

// Gmail forbids mass promotional cron-based sending.
// This job is DISABLED unless provider changes.
export function startCron() {
  console.log("⏳ Cron loaded but disabled (Gmail does not allow promotional email blasts).");
}
