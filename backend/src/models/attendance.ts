import mongoose, { Schema, Document, Model } from "mongoose";

// Interface for Attendance document
export interface IAttendance extends Document {
    student: mongoose.Types.ObjectId;
    class: mongoose.Types.ObjectId;
    academicYear: mongoose.Types.ObjectId;
    date: Date;
    status: "present" | "absent" | "late" | "excused";
    period?: number;
    subject?: mongoose.Types.ObjectId;
    markedBy: mongoose.Types.ObjectId;
    remarks?: string;
    createdAt: Date;
    updatedAt: Date;
}

// Attendance Schema
const AttendanceSchema = new Schema<IAttendance>(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        class: {
            type: Schema.Types.ObjectId,
            ref: "Class",
            required: true,
        },
        academicYear: {
            type: Schema.Types.ObjectId,
            ref: "AcademicYear",
            required: true,
        },
        date: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: ["present", "absent", "late", "excused"],
            default: "present",
        },
        period: {
            type: Number,
            // If period is defined, it's subject-specific attendance
        },
        subject: {
            type: Schema.Types.ObjectId,
            ref: "Subject",
        },
        markedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        remarks: {
            type: String,
            maxlength: 500,
        },
    },
    {
        timestamps: true,
    }
);

// Compound index for efficient queries
AttendanceSchema.index({ student: 1, date: 1 });
AttendanceSchema.index({ class: 1, date: 1 });
AttendanceSchema.index({ academicYear: 1, class: 1, date: 1 });
AttendanceSchema.index({ subject: 1, date: 1 });

const Attendance: Model<IAttendance> =
    mongoose.models.Attendance ||
    mongoose.model<IAttendance>("Attendance", AttendanceSchema);

export default Attendance;
