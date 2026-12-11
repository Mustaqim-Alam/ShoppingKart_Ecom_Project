// Gives (or takes away) admin rights. There is deliberately no API route for this:
// only someone with access to the server's .env and database can change roles.
//
//   npm run make-admin -- you@gmail.com            make this account an admin
//   npm run make-admin -- you@gmail.com --remove   turn it back into a normal user
//   npm run make-admin -- --list                   show the current admins
//
// The account must exist first: sign in once on the site with Google.
// No restart needed: the API reads the role from the database on every request.
// In the browser, reload the page so the "Admin" link appears.
import { config } from "dotenv";
import mongoose from "mongoose";
import { User } from "../Models/user.js";

config();

const args = process.argv.slice(2);
const list = args.includes("--list");
const remove = args.includes("--remove");
const email = args.find((a) => !a.startsWith("--"))?.trim().toLowerCase();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set in Server/.env");
  process.exit(1);
}
if (!list && !email) {
  console.error("Usage: npm run make-admin -- <email> [--remove]   or   npm run make-admin -- --list");
  process.exit(1);
}

await mongoose.connect(uri, { dbName: "ECommerce_MERN" });
try {
  if (list) {
    const admins = await User.find({ role: "admin" }).select("name email").lean();
    console.log(admins.length ? admins.map((a) => `${a.name} <${a.email}>`).join("\n") : "No admins yet.");
  } else {
    const escaped = email!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const user = await User.findOne({ email: new RegExp(`^${escaped}$`, "i") });
    if (!user) {
      console.error(`No account with email ${email}. Sign in once on the site with Google, then run this again.`);
      process.exitCode = 1;
    } else {
      const role = remove ? "user" : "admin";
      if (user.role === role) {
        console.log(`${user.name} is already ${role === "admin" ? "an admin" : "a normal user"}.`);
      } else {
        await User.updateOne({ _id: user._id }, { role });
        console.log(`${user.name} <${user.email}> is now ${role === "admin" ? "an admin" : "a normal user"}.`);
      }
    }
  }
} finally {
  await mongoose.disconnect();
}
