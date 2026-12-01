import { Router } from "express";
import * as activityController from "../controllers/device_activity_controller.js";
import * as deviceEventController from "../controllers/device_event_controller.js";

const router = Router();

router.post("/activity", activityController.reportActivity);

router.post("/event", deviceEventController.reportEvent);

export default router;
