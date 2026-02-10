import mongoose, { Schema, Document, Model } from "mongoose";

// Interface for Material document
export interface IMaterial extends Document {
    title: string;
    description: string;
    subject: mongoose.Types.ObjectId;
    class: mongoose.Types.ObjectId;
    academicYear: mongoose.Types.ObjectId;
    type: "pdf" | "doc" | "docx" | "ppt" | "pptx" | "video" | "image" | "link" | "other";
    fileUrl?: string;
    fileSize?: number;
    externalLink?: string;
    uploadedBy: mongoose.Types.ObjectId;
    isPublic: boolean; // Available to all classes or specific only
    tags: string[];
    downloadCount: number;
    viewCount: number;
    status: "draft" | "published" | "archived";
    createdAt: Date;
    updatedAt: Date;
}

// Material Schema
const MaterialSchema = new Schema<IMaterial>(
    {
        title: {
            type: String,
            required: true,
            maxlength: 200,
        },
        description: {
            type: String,
            maxlength: 1000,
        },
        subject: {
            type: Schema.Types.ObjectId,
            ref: "Subject",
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
        type: {
            type: String,
            enum: ["pdf", "doc", "docx", "ppt", "pptx", "video", "image", "link", "other"],
            required: true,
        },
        fileUrl: {
            type: String,
        },
        fileSize: {
            type: Number,
            // in bytes
        },
        externalLink: {
            type: String,
        },
        uploadedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        isPublic: {
            type: Boolean,
            default: false,
        },
        tags: [
            {
                type: String,
                maxlength: 50,
            },
        ],
        downloadCount: {
            type: Number,
            default: 0,
        },
        viewCount: {
            type: Number,
            default: 0,
        },
        status: {
            type: String,
            enum: ["draft", "published", "archived"],
            default: "draft",
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes
MaterialSchema.index({ subject: 1, status: 1 });
MaterialSchema.index({ class: 1, status: 1 });
MaterialSchema.index({ uploadedBy: 1, status: 1 });
MaterialSchema.index({ tags: 1 });
MaterialSchema.index({ title: "text", description: "text" });

const Material: Model<IMaterial> =
    mongoose.models.Material || mongoose.model<IMaterial>("Material", MaterialSchema);

export default Material;
