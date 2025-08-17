import mongoose from "mongoose";

const deviceLogSchema = new mongoose.Schema({
    device_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "devices",
        required: true
    },

    event: {
        type: "String",
        required: [true, "Event type is required"],
        default: "units_consumed"
    },

    value: {
        type: Number,
        required: [true, "Event value is required"],
        min: [0, "Value cannot be negative"]
    },

    timeStamp: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

const deviceLogModel = mongoose.model('deviceLogs', deviceLogSchema);