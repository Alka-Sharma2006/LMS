// From backend/: set MONGO_URI, ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, and
// ADMIN_EMPLOYEE_ID in the environment, then run `node seedAdmin.js`.
require("dotenv").config();
const mongoose = require("mongoose");
const Faculty = require("./models/Faculty");
const { hashPassword } = require("./middleware/bcryptMiddleware");

async function seedAdmin() {
    try {
        const name = process.env.ADMIN_NAME?.trim();
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;
        const employeeId = process.env.ADMIN_EMPLOYEE_ID?.trim().toLowerCase();

        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI must be set");
        }
        if (!name || !email || !password || !employeeId) {
            throw new Error(
                "ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_EMPLOYEE_ID must be set"
            );
        }
        if (password.length < 8) {
            throw new Error("ADMIN_PASSWORD must be at least 8 characters");
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new Error("ADMIN_EMAIL must be a valid email address");
        }

        await mongoose.connect(process.env.MONGO_URI);

        const existingEmail = await Faculty.findOne({ email });
        if (existingEmail) {
            if (existingEmail.role === "admin") {
                console.log(`Administrator already exists for ${email}; no changes made.`);
                return;
            }
            throw new Error(
                "This email belongs to an existing faculty account. No account was changed."
            );
        }

        const existingEmployeeId = await Faculty.findOne({ employeeId });
        if (existingEmployeeId) {
            throw new Error(
                "ADMIN_EMPLOYEE_ID is already assigned to another account. No account was created."
            );
        }

        const hashedPassword = await hashPassword(password);
        await Faculty.create({
            name,
            email,
            password: hashedPassword,
            employeeId,
            specialization: "Administration",
            department: "Administration",
            experience: 0,
            role: "admin"
        });

        console.log(`Administrator account created for ${email}.`);
    } catch (error) {
        console.error("Admin seed failed:", error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
}

seedAdmin();
