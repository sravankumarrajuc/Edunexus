import { type Request, type Response } from "express";
import Notification from "../models/notification.ts";
import { logActivity } from "../utils/activitieslog.ts";

// @desc    Create a notification
// @route   POST /api/notifications
// @access  Private/Admin
export const createNotification = async (req: Request, res: Response) => {
    try {
        const { title, message, type, recipient, recipientRole, sender, link, priority, expiresAt } = req.body;

        const notification = await Notification.create({
            title,
            message,
            type,
            recipient,
            recipientRole,
            sender,
            link,
            priority,
            expiresAt,
        });

        res.status(201).json(notification);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
export const getNotifications = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const { unreadOnly } = req.query;

        const query: any = {
            $or: [
                { recipient: user._id },
                { recipientRole: user.role },
                { recipientRole: "all" },
            ],
        };

        if (unreadOnly === "true") {
            query.isRead = false;
        }

        const notifications = await Notification.find(query)
            .populate("sender", "name")
            .sort({ createdAt: -1 })
            .limit(50);

        const unreadCount = await Notification.countDocuments({
            ...query,
            isRead: false,
        });

        res.json({ notifications, unreadCount });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Private
export const markAsRead = async (req: Request, res: Response) => {
    try {
        const updated = await Notification.findByIdAndUpdate(
            req.params.id,
            { isRead: true, readAt: new Date() },
            { new: true }
        );

        if (!updated) {
            res.status(404).json({ message: "Notification not found" });
            return;
        }

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Mark all notifications as read
// @route   PATCH /api/notifications/read-all
// @access  Private
export const markAllAsRead = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;

        await Notification.updateMany(
            {
                recipient: user._id,
                isRead: false,
            },
            { isRead: true, readAt: new Date() }
        );

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
export const deleteNotification = async (req: Request, res: Response) => {
    try {
        const deleted = await Notification.findByIdAndDelete(req.params.id);
        if (!deleted) {
            res.status(404).json({ message: "Notification not found" });
            return;
        }
        res.json({ message: "Notification deleted" });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};

// @desc    Send bulk notifications (e.g., to all parents)
// @route   POST /api/notifications/bulk
// @access  Private/Admin
export const sendBulkNotifications = async (req: Request, res: Response) => {
    try {
        const { title, message, type, recipientRole, link, priority } = req.body;
        const sender = (req as any).user._id;

        // This would typically query users by role and create notifications
        // For now, we'll just log the intent
        await logActivity({
            userId: sender,
            action: `Bulk notification sent: ${title}`,
        });

        res.status(201).json({
            message: "Bulk notification processing started",
            title,
            recipientRole,
        });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error });
    }
};
