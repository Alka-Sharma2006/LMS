
require("dotenv").config();

const dns = require("node:dns");

// DNS configuration
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");

const Faculty = require("./models/Faculty");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Reusable function for terminal input
const ask = (question) => {
    return new Promise((resolve) => {
        rl.question(question, resolve);
    });
};

async function createAdmin() {
    try {

        // 1. Check MongoDB URI
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI missing in .env");
        }

        // 2. Connect to MongoDB
        console.log("Connecting to MongoDB...");

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected successfully!");

        // 3. Get Admin details from terminal
        console.log("\n========== CREATE LMS ADMIN ==========\n");

        const name = (await ask("Admin Name: ")).trim();

        const email = (await ask("Admin Email: "))
            .trim()
            .toLowerCase();

        const password = await ask("Admin Password: ");

        const employeeId = (await ask("Employee ID: "))
            .trim()
            .toLowerCase();

        const specialization = (await ask("Specialization: "))
            .trim();

        const department = (await ask("Department: "))
            .trim();

        const experienceInput = await ask("Experience (years): ");

        const experience = Number(experienceInput);

        // 4. Validate input
        if (
            !name ||
            !email ||
            !password ||
            !employeeId ||
            !specialization ||
            !department ||
            experienceInput.trim() === "" ||
            !Number.isFinite(experience) ||
            experience < 0
        ) {
            throw new Error("Please enter valid details.");
        }

        if (password.length < 8) {
            throw new Error("Password must contain at least 8 characters.");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new Error("Please enter a valid email address.");
        }

        // 5. Check duplicate email
        const existingEmail = await Faculty.findOne({ email });

        if (existingEmail) {
            throw new Error("This email is already registered.");
        }

        // 6. Check duplicate Employee ID
        const existingEmployee = await Faculty.findOne({
            employeeId
        });

        if (existingEmployee) {
            throw new Error("This Employee ID already exists.");
        }

        // 7. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 8. Create Admin account
        const admin = await Faculty.create({

            name,

            email,

            password: hashedPassword,

            employeeId,

            specialization,

            department,

            experience,

            role: "admin"

        });

        // 9. Success message
        console.log("\n==================================");
        console.log("ADMIN CREATED SUCCESSFULLY!");
        console.log("==================================");

        console.log("Name:", admin.name);
        console.log("Email:", admin.email);
        console.log("Employee ID:", admin.employeeId);
        console.log("Department:", admin.department);
        console.log("Role:", admin.role);

        console.log("==================================");

    } catch (error) {

        console.error("\nADMIN CREATION ERROR:", error.message);

        if (error.code === 11000) {
            console.error("Duplicate email or Employee ID.");
        }

        process.exitCode = 1;

    } finally {

        // 10. Close database connection
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log("\nMongoDB connection closed.");
        }

        // 11. Close terminal input
        rl.close();
    }
}

createAdmin();
