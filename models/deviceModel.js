import mongoose from "mongoose";
import { counterModel } from "./userModel.js";

const deviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        maxlength: [100, "Device name cannot exceed 100 characters"]
    },

    type: {
        type: String,
        required: [true, "Device type is required"],
        enum: ["light", "meter", "thermostat", "tv", "other"]
    },

    status: {
        type: String,
        enum: ["active", "inactive", "faulty"],
        default: "inactive"
    },

    last_active_at: {
        type: Date,
        default: null
    },

    owner_id: {
        type: String,
        required: true
    }
}, { timestamps: true });

const deviceModel = mongoose.model('devices', deviceSchema);

deviceSchema.pre("save", async function(next){
    if(this.isNew){
        const counter = await counterModel.findByIdAndUpdate(
            { _id: "device" },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        );
        this.id = "l" + counter.seq;

        next();
    }
})

export default deviceModel;