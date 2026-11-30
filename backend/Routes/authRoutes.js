const router = require('express').Router();
const {loginStudent:login,loginFaculty:facultyLogin,getCurrentUser:me,logout}=require('../Controller/authController');
const {validateToken}=require("../middleware/validateToken");
const authorizeRoles=require("../middleware/authorizeFaculty");

const { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent } = require('../Controller/studentController');
const { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse } = require('../Controller/courseController');
const { getAllFaculty, getFacultyById, createFaculty, updateFaculty, deleteFaculty } = require('../Controller/facultyController');


//student CRUD
router.get("/students",validateToken,authorizeRoles("faculty","admin"),getAllStudents)
router.get("/student/:id",validateToken,authorizeRoles("student","faculty","admin"),getStudentById)
router.post("/students",validateToken,authorizeRoles("faculty","admin"),createStudent)
router.put("/me",validateToken,authorizeRoles("student"),updateStudent);
router.put("/student/:id",validateToken,authorizeRoles("faculty","admin"),updateStudent)
router.delete("/student/:id",validateToken,authorizeRoles("faculty","admin"),deleteStudent)

//course CRUD
router.get("/courses",validateToken,authorizeRoles("student","faculty","admin"),getAllCourses)
router.get("/course/:id",validateToken,authorizeRoles("student","faculty","admin"),getCourseById)
router.post("/course",validateToken,authorizeRoles("faculty","admin"),createCourse)
router.put("/course/:id",validateToken,authorizeRoles("faculty","admin"),updateCourse)
router.delete("/course/:id",validateToken,authorizeRoles("faculty","admin"),deleteCourse)


//faculty CRUD
router.get("/faculty",validateToken,authorizeRoles("faculty","admin"),getAllFaculty)
router.get("/faculty/:id",validateToken,authorizeRoles("faculty","admin"),getFacultyById)
router.post("/faculty",validateToken,authorizeRoles("admin"),createFaculty)
router.put("/faculty/:id",validateToken,authorizeRoles("faculty","admin"),updateFaculty)
router.delete("/faculty/:id",validateToken,authorizeRoles("admin"),deleteFaculty)

// Authentication routes
router.post('/login', login)
router.post("/faculty-login", facultyLogin);
router.post('/logout', logout);
router.get('/me',validateToken,me);
// router.put("/update",validateToken,updateProfile);

module.exports = router