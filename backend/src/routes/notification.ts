import { Router } from "express";
import { protect, authorize } from "../middleware/auth.ts";
import {
    createNotification,
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    sendBulkNotifications,
} from "../controllers/notification.ts";

const router = Router();
router.use(protect);

router.post("/", authorize(["admin"]), createNotification);
router.get("/", getNotifications);
router.patch("/:id/read", markAsRead);
router.patch("/read-all", markAllAsRead);
router.delete("/:id", deleteNotification);
router.post("/bulk", authorize(["admin"]), sendBulkNotifications);

export default router;
