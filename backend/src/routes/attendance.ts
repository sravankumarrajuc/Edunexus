import { Router } from "express";
import { protect, authorize } from "../middleware/auth.ts";
import {
    markAttendance,
    getClassAttendance,
    getStudentAttendance,
    updateAttendance,
    getAttendanceReport,
} from "../controllers/attendance.ts";

const router = Router();

// All routes require authentication
router.use(protect);

// Mark attendance (Teacher/Admin only)
router.post("/mark", authorize(["admin", "teacher"]), markAttendance);

// Get class attendance
router.get("/class/:classId", authorize(["admin", "teacher"]), getClassAttendance);

// Get student attendance
router.get("/student/:studentId", authorize(["admin", "teacher", "parent"]), getStudentAttendance);

// Update attendance record
router.patch("/:id", authorize(["admin", "teacher"]), updateAttendance);

// Get attendance report
router.get("/report", authorize(["admin"]), getAttendanceReport);

export default router;
