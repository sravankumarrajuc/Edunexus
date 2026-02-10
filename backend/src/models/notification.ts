import mongoose, { Schema, Document, Model } from "mongoose";

// Interface for Notification document
export interface INotification extends Document {
    title: string;
    message: string;
    type: "info" | "warning" | "success" | "error" | "exam" | "fee" | "attendance" | "grade" | "general";
    recipient: mongoose.Types.ObjectId; // User ID
    recipientRole?: "admin" | "teacher" | "student" | "parent" | "all";
    sender?: mongoose.Types.ObjectId;
    link?: string;
    isRead: boolean;
    readAt?: Date;
    priority: "low" | "medium" | "high";
    expiresAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

// Notification Schema
const NotificationSchema = new Schema<INotification>(
    {
        title: {
            type: String,
            required: true,
            maxlength: 200,
        },
        message: {
            type: String,
            required: true,
            maxlength: 1000,
        },
        type: {
            type: String,
            enum: ["info", "warning", "success", "error", "exam", "fee", "attendance", "grade", "general"],
            default: "general",
        },
        recipient: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        recipientRole: {
            type: String,
            enum: ["admin", "teacher", "student", "parent", "all"],
        },
        sender: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        link: {
            type: String,
        },
        isRead: {
            type: Boolean,
            default: false,
        },
        readAt: {
            type: Date,
        },
        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium",
        },
        expiresAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

// Compound indexes
NotificationSchema.index({ recipient: 1, isRead: 1 });
NotificationSchema.index({ recipient: 1, createdAt: -1 });
NotificationSchema.index({ recipientRole: 1, createdAt: -1 });

// Pre-save hook to set readAt
NotificationSchema.pre("save", function (next) {
    if (this.isModified("isRead") && this.isRead && !this.readAt) {
        this.readAt = new Date();
    }
    next();
});

const Notification: Model<INotification> =
    mongoose.models.Notification ||
    mongoose.model<INotification>("Notification", NotificationSchema);

export default Notification;
