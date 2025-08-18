import deviceModel from "../models/deviceModel.js";
import userModel from "../models/userModel.js";

export const registerDeviceController = async (req, res) => {
    try{
        const userId = req.user?._id;
        const { name, type, status } = req.body;

        const existingDevice = await deviceModel.findOne({ name: name });
        if(existingDevice){
            return res.status(400).json({
                success: false,
                message: "Device with same name already exists. Please use any other name"
            });
        }

        const user = await userModel.findById(userId);
        const newDevice = await deviceModel.create({
            name: name,
            type: type,
            status: status,
            owner_id: user.id,
        });

        res.status(201).json({
            success: true,
            device: {
                id: newDevice.id,
                name: newDevice.name,
                type: newDevice.type,
                status: newDevice.status,
                last_active_at: newDevice.last_active_at,
                owner_id: newDevice.owner_id
            }
        })
    }
    catch(err){
        console.log("Error in registerDeviceController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

export const getDevicesController = async (req, res) => {
    try{
        const { type, status } = req.query;

        const filter = {};
        if(type) filter.type = type;
        if(status) filter.status = status;

        const devices = await deviceModel.find(filter);
        if(!devices){
            return res.status(200).json({
                success: true,
                message: "No devices avaliable with given filters"
            })
        }

        res.status(200).json({
            success: true,
            devices: devices
        });
    }
    catch(err){
        console.log("Error in getDevicesController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

export const updateDeviceController = async (req, res) => {
    try{
        const { id } = req.params;
        const { name, status, type } = req.body;
        
        const device = await deviceModel.findOne({ id: id });
        if(!device){
            return res.status(404).json({ message: "Device not found" });
        }

        if(name) device.name = name;
        if(type) device.type = type;
        if(status) device.status = status;
        await device.save();

        res.status(200).json({
            success: true,
            device: {
                id: device.id,
                name: device.name,
                type: device.type,
                status: device.status,
                last_active_at: device.last_active_at,
                owner_id: device.owner_id,
            }
        });
    }
    catch(err){
        console.log("Error in updateDeviceController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

export const deleteDeviceController = async (req, res) => {
    try{
        const { id } = req.params;

        const device = await deviceModel.findOne({ id: id });
        if(!device){
            return res.status(404).json({
                success: false,
                message: "Device not found"
            });
        }

        await device.deleteOne();

        res.status(200).json({
            success: true,
            message: "Device deleted successfully",
            deletedDevice: {
                id: device.id,
                name: device.name,
                type: device.type,
                status: device.status,
                last_active_at: device.last_active_at,
                owner_id: device.owner_id,
            },
        });
    }
    catch(err){
        console.log("Error in deleteDeviceController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

export const updateHeartbeatController = async (req, res) => {
    try{
        const { id } = req.params;
        const { status } = req.body;

        const device = await deviceModel.findOne({ id: id });
        if(!device){
            return res.status(404).json({
                success: false,
                message: "Device not found"
            });
        }

        device.status = status || "active";
        device.last_active_at = new Date();

        await device.save();

        res.status(200).json({
            success: true,
            message: "Device heartbeat recorded",
            last_active_at: device.last_active_at
        });
    }
    catch(err){
        console.log("Error in updateHeartbeatController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Sever Error" });
    }
}