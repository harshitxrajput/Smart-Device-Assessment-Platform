import express from 'express';

const router = express.Router();

router.post('/', registerDeviceController);

export default router;