import mongoose from "mongoose";

import deviceLogModel from "../models/deviceLogModel.js";
import deviceModel from "../models/deviceModel.js";

export const createLogEntryController = async (req, res) => {
    try{
        const { id } = req.params;
        const { event, value } = req.body;

        const device = await deviceModel.findOne({ id: id });
        if(!device){
            return res.status(404).json({
                success: false,
                message: "Device not found"
            });
        }

        const newLog = await deviceLogModel.create({
            device_id: device._id,
            event: event,
            value: value
        });

        res.status(201).json({
            success: true,
            message: "Log successfully created",
            log: newLog
        });
    }
    catch(err){
        console.log("Error in createLogEntryController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

export const fetchLogsController = async (req, res) => {
    try{
        const { id } = req.params;
        const { limit } = req.query;
        
        const device = await deviceModel.findOne({ id: id });
        if(!device){
            return res.status(404).json({
                success: false,
                message: "Device not found"
            });
        }

        const logs = await deviceLogModel.find({ device_id: device._id }).select("-device_id -createdAt -updatedAt -__v")
        .sort({ Timestamp: -1 })
        .limit(limit ? parseInt(limit) : 10);

        res.status(200).json({
            success: true,
            logs: logs
        });
    }
    catch(err){
        console.log("Error in fetchLogsController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

export const aggregateUsageController = async (req, res) => {
    try{
        const { id } = req.params;
        const { range = "24h" } = req.query;

        const device = await deviceModel.findOne({ id: id });
        if(!device){
            return res.status(404).json({
                success: false,
                message: "Device not found"
            });
        }

        let startTime = new Date();
        if(range.endsWith("h")){
            const hours = parseInt(range.replace("h", ""));
            startTime.setHours(startTime.getHours() - hours);
        }
        else if(range.endsWith("d")){
            const days = parseInt(range.replace("d", ""));
            startTime.setDate(startTime.getDate() - days);
        }
        else{
            return res.status(400).json({ success: false, message: "Invalid range format. Use '24h' or '7d'." });
        }

        const usage = await deviceLogModel.aggregate([
            {
                $match: {
                    device_id: new mongoose.Types.ObjectId(device._id),
                    timeStamp: { $gte: startTime }
                }
            },
            {
                $group: {
                    _id: "$device._id",
                    totalUsage: { $sum: "$value" },
                    count: { $sum: 1 }
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            device_id: id,
            total_units_last_24h: usage.length > 0 ? usage[0].totalUsage : 0 
        })
    }
    catch(err){
        console.log("Error in aggregateUsageController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Sever Error" });
    }
}