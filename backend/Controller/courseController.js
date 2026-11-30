
const mongoose = require("mongoose");
const Course = require("../models/Course");

// 1. GET ALL COURSES
exports.getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find();

        return res.status(200).json({
            message: "All courses",
            courses
        });

    } catch (error) {
        console.error("GET COURSES ERROR:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// 2. GET COURSE BY ID
exports.getCourseById = async (req, res) => {
    try {
        const { id } = req.params;

        // Check whether ID is valid
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findById(id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        return res.status(200).json({
            message: "Course fetched successfully",
            course
        });

    } catch (error) {
        console.error("GET COURSE BY ID ERROR:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// 3. CREATE COURSE
exports.createCourse = async (req, res) => {
    try {
        const {
            courseName,
            courseCode,
            description,
            department,
            semester
        } = req.body;

        // Check required fields
        if (
            !courseName?.trim() ||
            !courseCode?.trim() ||
            !description?.trim() ||
            !department?.trim() ||
            semester === undefined ||
            semester === null ||
            semester === ""
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Check duplicate course code
        const existingCourse = await Course.findOne({
            courseCode: courseCode.trim()
        });

        if (existingCourse) {
            return res.status(409).json({
                message: "Course code already exists"
            });
        }

        // Create course
        const course = await Course.create({
            courseName: courseName.trim(),
            courseCode: courseCode.trim(),
            description: description.trim(),
            department: department.trim(),
            semester
        });

        return res.status(201).json({
            message: "Course created successfully",
            course
        });

    } catch (error) {
        console.error("CREATE COURSE ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Course with this unique value already exists"
            });
        }

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// 4. UPDATE COURSE
exports.updateCourse = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            courseName,
            courseCode,
            description,
            department,
            semester
        } = req.body;

        // Validate ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        // Check required fields
        if (
            !courseName?.trim() ||
            !courseCode?.trim() ||
            !description?.trim() ||
            !department?.trim() ||
            semester === undefined ||
            semester === null ||
            semester === ""
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Check whether another course uses this code
        const existingCourse = await Course.findOne({
            courseCode: courseCode.trim(),
            _id: { $ne: id }
        });

        if (existingCourse) {
            return res.status(409).json({
                message: "Course code already exists"
            });
        }

        const course = await Course.findByIdAndUpdate(
            id,
            {
                courseName: courseName.trim(),
                courseCode: courseCode.trim(),
                description: description.trim(),
                department: department.trim(),
                semester
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        return res.status(200).json({
            message: "Course updated successfully",
            course
        });

    } catch (error) {
        console.error("UPDATE COURSE ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Course code already exists"
            });
        }

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};


// 5. DELETE COURSE
exports.deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        const course = await Course.findByIdAndDelete(id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        return res.status(200).json({
            message: "Course deleted successfully",
            course
        });

    } catch (error) {
        console.error("DELETE COURSE ERROR:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
