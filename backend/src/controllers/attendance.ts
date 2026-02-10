import { type Request, type Response } from "express";
import mongoose from "mongoose";
import Attendance from "../models/attendance.ts";
import User from "../models/user.ts";
import { logActivity } from "../utils/activitieslog.ts";

// @desc    Mark attendance for multiple students
// @route   POST /api/attendance/mark
// @access  Private/Teacher/Admin
export const markAttendance = async (req: Request, res: Response) => {
    try {
        const { classId, date, period, subject, records } = req.body;
        const markedBy = (req as any).user._id;

        // records: [{ studentId, status, remarks? }]
        const attendanceRecords = records.map((record: any) => ({
            student: record.studentId,
            class: classId,
            academicYear: (req as any).user.academicYear,
            date: new Date(date),
            status: record.status,
            period,
            subject,
            markedBy,
            remarks: record.remarks,
        }));

        await Attendance.insertMany(attendanceRecords);

        await logActivity({
            userId: markedBy,
            action: `Marked attendance for class ${classId} on ${date}`,
        });

        res.status(201).json({ message: "Attendance marked successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get attendance records for a class
// @route   GET /api/attendance/class/:classId
// @access  Private/Teacher/Admin
export const getClassAttendance = async (req: Request, res: Response) => {
    try {
        const { classId } = req.params;
        const { date, startDate, endDate } = req.query;

        const query: any = { class: classId };

        if (date) {
            const attendanceDate = new Date(date as string);
            query.date = {
                $gte: attendanceDate,
                $lt: new Date(attendanceDate.getTime() + 24 * 60 * 60 * 1000),
            };
        } else if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate as string),
                $lte: new Date(endDate as string),
            };
        }

        const attendance = await Attendance.find(query)
            .populate("student", "name email")
            .sort({ date: -1 });

        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get attendance records for a student
// @route   GET /api/attendance/student/:studentId
// @access  Private/Parent/Admin/Teacher
export const getStudentAttendance = async (req: Request, res: Response) => {
    try {
        const { studentId } = req.params;
        const { month, year, startDate, endDate } = req.query;

        const query: any = { student: studentId };

        if (month && year) {
            const start = new Date(Number(year), Number(month) - 1, 1);
            const end = new Date(Number(year), Number(month), 0);
            query.date = { $gte: start, $lte: end };
        } else if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate as string),
                $lte: new Date(endDate as string),
            };
        }

        const attendance = await Attendance.find(query)
            .populate("markedBy", "name")
            .sort({ date: -1 });

        // Calculate statistics
        const total = attendance.length;
        const present = attendance.filter((a) => a.status === "present").length;
        const absent = attendance.filter((a) => a.status === "absent").length;
        const late = attendance.filter((a) => a.status === "late").length;

        res.json({
            records: attendance,
            stats: { total, present, absent, late, attendanceRate: total > 0 ? ((present / total) * 100).toFixed(2) : 0 },
        });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Update attendance record
// @route   PATCH /api/attendance/:id
// @access  Private/Teacher/Admin
export const updateAttendance = async (req: Request, res: Response) => {
    try {
        const { status, remarks } = req.body;
        const updated = await Attendance.findByIdAndUpdate(
            req.params.id,
            { status, remarks },
            { new: true }
        );

        if (!updated) {
            res.status(404).json({ message: "Attendance record not found" });
            return;
        }

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get attendance summary report
// @route   GET /api/attendance/report
// @access  Private/Admin
export const getAttendanceReport = async (req: Request, res: Response) => {
    try {
        const { classId, month, year } = req.query;

        const matchStage: any = {};
        if (classId) matchStage.class = new mongoose.Types.ObjectId(classId as string);
        if (month && year) {
            const start = new Date(Number(year), Number(month) - 1, 1);
            const end = new Date(Number(year), Number(month), 0);
            matchStage.date = { $gte: start, $lte: end };
        }

        const report = await Attendance.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: { student: "$student", status: "$status" },
                    count: { $sum: 1 },
                },
            },
            {
                $group: {
                    _id: "$_id.student",
                    statuses: {
                        $push: { status: "$_id.status", count: "$count" },
                    },
                },
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "student",
                },
            },
            { $unwind: "$student" },
            {
                $project: {
                    studentName: "$student.name",
                    studentEmail: "$student.email",
                    statuses: 1,
                },
            },
        ]);

        res.json(report);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};
