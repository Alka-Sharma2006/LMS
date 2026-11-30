
const Student = require("../models/Student");
const Faculty = require("../models/Faculty");

const { comparePassword } = require("../middleware/bcryptMiddleware");
const { generateToken } = require("../middleware/generateToken");

const COOKIE_NAME = "lms_token";
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

// ======================================
// COOKIE CONFIGURATION
// ======================================

const getCookieOptions = () => {
    const isProduction = process.env.NODE_ENV === "production";

    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: COOKIE_MAX_AGE,
        path: "/"
    };
};

// SET COOKIE
const setAuthCookie = (res, token) => {
    res.cookie(COOKIE_NAME, token, getCookieOptions());
};

// CLEAR COOKIE
const clearAuthCookie = (res) => {
    const options = { ...getCookieOptions() };

    delete options.maxAge;

    res.clearCookie(COOKIE_NAME, options);
};


// ======================================
// STUDENT LOGIN
// ======================================

exports.loginStudent = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const student = await Student.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!student) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (student.role !== "student") {
            return res.status(403).json({
                message: "This account cannot use the student portal"
            });
        }

        const isMatch = await comparePassword(
            password,
            student.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = generateToken(student);

        setAuthCookie(res, token);

        return res.status(200).json({
            message: "Student login successful",
            user: {
                id: student._id,
                name: student.name,
                email: student.email,
                role: student.role
            }
        });

    } catch (error) {
        console.error("STUDENT LOGIN ERROR:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// ======================================
// FACULTY AND ADMIN LOGIN
// ======================================

exports.loginFaculty = async (req, res) => {
    try {
        const { email, password, role: requestedRole } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        if (
            !["faculty", "admin"].includes(requestedRole)
        ) {
            return res.status(400).json({
                message: "Invalid portal role"
            });
        }

        const faculty = await Faculty.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!faculty) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await comparePassword(
            password,
            faculty.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (faculty.role !== requestedRole) {
            return res.status(403).json({
                message: `This account cannot use the ${requestedRole} portal`
            });
        }

        const token = generateToken(faculty);

        setAuthCookie(res, token);

        return res.status(200).json({
            message: "Login successful",
            user: {
                id: faculty._id,
                name: faculty.name,
                email: faculty.email,
                employeeId: faculty.employeeId,
                specialization: faculty.specialization,
                department: faculty.department,
                experience: faculty.experience,
                role: faculty.role
            }
        });

    } catch (error) {
        console.error("FACULTY / ADMIN LOGIN ERROR:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// ======================================
// GET CURRENT USER
// ======================================

exports.getCurrentUser = async (req, res) => {
    try {
        if (!req.user || !req.user.id || !req.user.role) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        let user = null;

        if (req.user.role === "student") {
            user = await Student.findById(req.user.id)
                .select("-password");
        }

        else if (
            req.user.role === "faculty" ||
            req.user.role === "admin"
        ) {
            user = await Faculty.findById(req.user.id)
                .select("-password");
        }

        else {
            return res.status(403).json({
                message: "Invalid user role"
            });
        }

        if (!user) {
            return res.status(404).json({
                message: "Account not found"
            });
        }

        return res.status(200).json({
            message: "Current user fetched successfully",
            user
        });

    } catch (error) {
        console.error("GET CURRENT USER ERROR:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// ======================================
// LOGOUT
// ======================================

exports.logout = async (req, res) => {
    try {
        clearAuthCookie(res);

        return res.status(200).json({
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("LOGOUT ERROR:", error);

        return res.status(500).json({
            message: "Logout failed"
        });
    }
};
