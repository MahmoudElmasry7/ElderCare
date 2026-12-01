import { Router } from "express";
import * as incidentController from "../controllers/incident_controller.js";

const router = Router();

router.patch("/:id/close", incidentController.closeIncident);

export default router;