import { Router } from "express";
import * as elderlyController from "../controllers/elderly_controller.js";
import * as activityController from "../controllers/activity_controller.js";
import * as alertController from "../controllers/alert_controller.js";
import * as incidentController from "../controllers/incident_controller.js";
const router = Router();

router
  .route("/")
  .post(elderlyController.createElderly)
  .get(elderlyController.getAllElderly);

router
  .route("/:id")
  .get(elderlyController.getElderly)
  .patch(elderlyController.updateElderly)
  .delete(elderlyController.deleteElderly);

router.post("/:id/caregivers", elderlyController.addCaregiver);
router.delete("/:id/caregivers/:caregiverId", elderlyController.removeCaregiver);

router.get("/:id/current-activity", activityController.getCurrentActivity);
router.get("/:id/activities", activityController.getActivities);


router.get("/:id/alerts", alertController.getAlerts);
router.get("/:id/incidents", incidentController.getElderlyIncidents);
export default router;