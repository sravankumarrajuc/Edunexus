import mongoose, { Schema, Document, Model } from "mongoose";

// Interface for Grade document
export interface IGrade extends Document {
    student: mongoose.Types.ObjectId;
    class: mongoose.Types.ObjectId;
    subject: mongoose.Types.ObjectId;
    academicYear: mongoose.Types.ObjectId;
    exam?: mongoose.Types.ObjectId;
    assessmentType: "quiz" | "test" | "exam" | "assignment" | "project" | "participation" | "homework";
    title: string;
    maxScore: number;
    score: number;
    weight: number; // Weight in overall grade calculation (percentage)
    grade?: string; // Letter grade (A, B, C, etc.)
    remarks?: string;
    gradedBy: mongoose.Types.ObjectId;
    gradedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

// Grade Schema
const GradeSchema = new Schema<IGrade>(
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
        subject: {
            type: Schema.Types.ObjectId,
            ref: "Subject",
            required: true,
        },
        academicYear: {
            type: Schema.Types.ObjectId,
            ref: "AcademicYear",
            required: true,
        },
        exam: {
            type: Schema.Types.ObjectId,
            ref: "Exam",
        },
        assessmentType: {
            type: String,
            enum: ["quiz", "test", "exam", "assignment", "project", "participation", "homework"],
            required: true,
        },
        title: {
            type: String,
            required: true,
            maxlength: 100,
        },
        maxScore: {
            type: Number,
            required: true,
            min: 0,
        },
        score: {
            type: Number,
            required: true,
            min: 0,
        },
        weight: {
            type: Number,
            default: 1,
            min: 0,
            max: 100,
        },
        grade: {
            type: String,
            maxlength: 5,
        },
        remarks: {
            type: String,
            maxlength: 500,
        },
        gradedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        gradedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes for efficient queries
GradeSchema.index({ student: 1, academicYear: 1 });
GradeSchema.index({ student: 1, subject: 1, academicYear: 1 });
GradeSchema.index({ class: 1, subject: 1, academicYear: 1 });
GradeSchema.index({ assessmentType: 1, academicYear: 1 });

// Method to calculate percentage
GradeSchema.methods.getPercentage = function (): number {
    return (this.score / this.maxScore) * 100;
};

// Pre-save hook to calculate letter grade
GradeSchema.pre("save", function (next) {
    const percentage = this.getPercentage();
    if (percentage >= 90) this.grade = "A";
    else if (percentage >= 80) this.grade = "B";
    else if (percentage >= 70) this.grade = "C";
    else if (percentage >= 60) this.grade = "D";
    else this.grade = "F";
    next();
});

const Grade: Model<IGrade> =
    mongoose.models.Grade || mongoose.model<IGrade>("Grade", GradeSchema);

export default Grade;
