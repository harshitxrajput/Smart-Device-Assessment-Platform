import express from 'express';

import { isLoggedIn } from '../middlewares/isLoggedIn.js';
import {
    deleteDeviceController,
    getDevicesController,
    registerDeviceController,
    updateDeviceController,
    updateHeartbeatController
} from '../controllers/device.controller.js';
import { aggregateUsageController, createLogEntryController, fetchLogsController } from '../controllers/device.log.controller.js';

const router = express.Router();

router.post('/', isLoggedIn, registerDeviceController);

router.get('/', isLoggedIn, getDevicesController);

router.patch('/:id', isLoggedIn, updateDeviceController);

router.delete('/:id', isLoggedIn, deleteDeviceController);

router.post('/:id/heartbeat', isLoggedIn, updateHeartbeatController);

router.post('/:id/logs', isLoggedIn, createLogEntryController);

router.get('/:id/logs', isLoggedIn, fetchLogsController);

router.get('/:id/usage', isLoggedIn, aggregateUsageController);

export default router;