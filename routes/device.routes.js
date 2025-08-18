import express from "express";

//Middlewares for the routes security and validations
import { isLoggedIn } from "../middlewares/isLoggedIn.js";
import { handleValidationErrors } from "../middlewares/handleValidations.js";

//Device Controllers
import {
    registerDeviceController,
    getDevicesController,
    updateDeviceController,
    deleteDeviceController,
    updateHeartbeatController
} from "../controllers/device.controller.js";

//Data & Analytics Controllers
import {
    aggregateUsageController,
    createLogEntryController,
    fetchLogsController
} from "../controllers/device.log.controller.js";

//Validations for every route
import {
    aggregateUsageValidation,
    createLogEntryValidation,
    deleteDeviceValidation,
    fetchLogsValidation,
    getDevicesValidation,
    registerDeviceValidation,
    updateDeviceValidation,
    updateHeartbeatValidation
} from "../validations/deviceValidations.js";

const router = express.Router();

router.post("/", isLoggedIn, registerDeviceValidation, handleValidationErrors, registerDeviceController);

router.get("/", isLoggedIn, getDevicesValidation, handleValidationErrors, getDevicesController);

router.patch("/:id", isLoggedIn, updateDeviceValidation, handleValidationErrors, updateDeviceController);

router.delete("/:id", isLoggedIn, deleteDeviceValidation, handleValidationErrors, deleteDeviceController);

router.post("/:id/heartbeat", isLoggedIn, updateHeartbeatValidation, handleValidationErrors, updateHeartbeatController);

router.post("/:id/logs", isLoggedIn, createLogEntryValidation, handleValidationErrors, createLogEntryController);

router.get("/:id/logs", isLoggedIn, fetchLogsValidation, handleValidationErrors, fetchLogsController);

router.get("/:id/usage", isLoggedIn, aggregateUsageValidation, handleValidationErrors, aggregateUsageController);

export default router;
