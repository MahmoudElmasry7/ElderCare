import { Router } from "express";
import * as deviceController from "../controllers/device_controller.js";

const router = Router();

router
  .route("/")
  .post(deviceController.createDevice)
  .get(deviceController.getAllDevices);

router
  .route("/:id")
  .get(deviceController.getDevice)
  .patch(deviceController.updateDevice)
  .delete(deviceController.deleteDevice);

export default router;