import { type Request, type Response } from "express";
import mongoose from "mongoose";
import Grade from "../models/grade.ts";
import { logActivity } from "../utils/activitieslog.ts";

// @desc    Create a grade entry
// @route   POST /api/grades
// @access  Private/Teacher/Admin
export const createGrade = async (req: Request, res: Response) => {
    try {
        const {
            student,
            class: classId,
            subject,
            academicYear,
            assessmentType,
            title,
            maxScore,
            score,
            weight,
            remarks,
        } = req.body;

        const gradedBy = (req as any).user._id;

        const grade = await Grade.create({
            student,
            class: classId,
            subject,
            academicYear,
            assessmentType,
            title,
            maxScore,
            score,
            weight,
            gradedBy,
            remarks,
        });

        await logActivity({
            userId: gradedBy,
            action: `Created grade entry for student ${student}`,
        });

        res.status(201).json(grade);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Bulk create grade entries
// @route   POST /api/grades/bulk
// @access  Private/Teacher/Admin
export const bulkCreateGrades = async (req: Request, res: Response) => {
    try {
        const { classId, subject, academicYear, assessmentType, title, maxScore, records } = req.body;
        const gradedBy = (req as any).user._id;

        const gradeRecords = records.map((record: any) => ({
            student: record.studentId,
            class: classId,
            subject,
            academicYear,
            assessmentType,
            title,
            maxScore,
            score: record.score,
            weight: 1,
            gradedBy,
            remarks: record.remarks,
        }));

        await Grade.insertMany(gradeRecords);

        await logActivity({
            userId: gradedBy,
            action: `Bulk created grades for class ${classId}`,
        });

        res.status(201).json({ message: "Grades created successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get grades for a student
// @route   GET /api/grades/student/:studentId
// @access  Private/Parent/Admin/Teacher
export const getStudentGrades = async (req: Request, res: Response) => {
    try {
        const { studentId } = req.params;
        const { academicYear, subject } = req.query;

        const query: any = { student: studentId };
        if (academicYear) query.academicYear = academicYear;
        if (subject) query.subject = subject;

        const grades = await Grade.find(query)
            .populate("subject", "name code")
            .populate("gradedBy", "name")
            .sort({ gradedAt: -1 });

        res.json(grades);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get grades for a class
// @route   GET /api/grades/class/:classId
// @access  Private/Teacher/Admin
export const getClassGrades = async (req: Request, res: Response) => {
    try {
        const { classId } = req.params;
        const { academicYear, subject, assessmentType } = req.query;

        const query: any = { class: classId };
        if (academicYear) query.academicYear = academicYear;
        if (subject) query.subject = subject;
        if (assessmentType) query.assessmentType = assessmentType;

        const grades = await Grade.find(query)
            .populate("student", "name email")
            .populate("subject", "name code")
            .sort({ gradedAt: -1 });

        res.json(grades);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Update grade
// @route   PATCH /api/grades/:id
// @access  Private/Teacher/Admin
export const updateGrade = async (req: Request, res: Response) => {
    try {
        const { score, remarks } = req.body;
        const updated = await Grade.findByIdAndUpdate(
            req.params.id,
            { score, remarks, gradedAt: new Date() },
            { new: true }
        );

        if (!updated) {
            res.status(404).json({ message: "Grade not found" });
            return;
        }

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get student grade report
// @route   GET /api/grades/report/student/:studentId
// @access  Private/Parent/Admin
export const getStudentGradeReport = async (req: Request, res: Response) => {
    try {
        const { studentId } = req.params;
        const { academicYear } = req.query;

        const matchStage: any = { student: new mongoose.Types.ObjectId(studentId as string) };
        if (academicYear) matchStage.academicYear = new mongoose.Types.ObjectId(academicYear as string);

        const report = await Grade.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$subject",
                    grades: { $push: "$$ROOT" },
                    averageScore: { $avg: { $multiply: [{ $divide: ["$score", "$maxScore"] }, 100] } },
                    totalAssessments: { $sum: 1 },
                },
            },
            {
                $lookup: {
                    from: "subjects",
                    localField: "_id",
                    foreignField: "_id",
                    as: "subject",
                },
            },
            { $unwind: "$subject" },
            {
                $project: {
                    subjectName: "$subject.name",
                    subjectCode: "$subject.code",
                    averageScore: { $round: ["$averageScore", 2] },
                    totalAssessments: 1,
                    grades: { $slice: ["$grades", 5] },
                },
            },
        ]);

        const overallStats = await Grade.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: null,
                    overallAverage: { $avg: { $multiply: [{ $divide: ["$score", "$maxScore"] }, 100] } },
                    totalGrades: { $sum: 1 },
                },
            },
        ]);

        res.json({
            subjectReports: report,
            overall: overallStats[0] || { overallAverage: 0, totalGrades: 0 },
        });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Delete grade
// @route   DELETE /api/grades/:id
// @access  Private/Admin
export const deleteGrade = async (req: Request, res: Response) => {
    try {
        const deleted = await Grade.findByIdAndDelete(req.params.id);
        if (!deleted) {
            res.status(404).json({ message: "Grade not found" });
            return;
        }
        res.json({ message: "Grade deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};
