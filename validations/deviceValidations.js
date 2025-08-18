import { body, param, query } from "express-validator";

export const registerDeviceValidation = [
    body("name").notEmpty().withMessage("Device name is required"),
    body("type").notEmpty().withMessage("Device type is required"),
    body("status")
        .optional()
        .isIn(["active", "inactive"])
        .withMessage("Status must be 'active' or 'inactive'")
];

export const getDevicesValidation = [
    query("type").optional().isString().withMessage("Type must be a string"),
    query("status")
        .optional()
        .isIn(["active", "inactive"])
        .withMessage("Status must be 'active' or 'inactive'")
];

export const updateDeviceValidation = [
    param("id").notEmpty().withMessage("Device ID is required"),
    body("name").optional().isString().withMessage("Name must be a string"),
    body("type").optional().isString().withMessage("Type must be a string"),
    body("status")
        .optional()
        .isIn(["active", "inactive"])
        .withMessage("Status must be 'active' or 'inactive'")
];

export const deleteDeviceValidation = [
    param("id").notEmpty().withMessage("Device ID is required")
];

export const updateHeartbeatValidation = [
    param("id").notEmpty().withMessage("Device ID is required"),
    body("status")
        .optional()
        .isIn(["active", "inactive"])
        .withMessage("Status must be 'active' or 'inactive'")
];

export const createLogEntryValidation = [
    param("id").notEmpty().withMessage("Device ID is required"),
    body("event").notEmpty().withMessage("Event is required"),
    body("value").isFloat({ min: 0 }).withMessage("Value must be a positive number")
];

export const fetchLogsValidation = [
    param("id").notEmpty().withMessage("Device ID is required"),
    query("limit")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Limit must be a positive integer")
];

export const aggregateUsageValidation = [
    param("id").notEmpty().withMessage("Device ID is required"),
    query("range")
        .optional()
        .matches(/^\d+[hd]$/)
        .withMessage("Range must be in format '24h' or '7d'")
];