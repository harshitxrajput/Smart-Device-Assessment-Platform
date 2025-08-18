import mongoose from "mongoose";
import { counterModel } from "./userModel.js";

const deviceSchema = new mongoose.Schema({
    id: {
        type: String,
        unique: true
    },

    name: {
        type: String,
        required: [true, "Name is required"],
        unique: true,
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

deviceSchema.pre("save", async function (next) {
    if (this.isNew) {
        try {
            const deviceCount = await mongoose.model("devices").countDocuments();

            let counter;
            if (deviceCount === 0) {
                counter = await counterModel.findByIdAndUpdate(
                    { _id: "device" },
                    { $set: { seq: 1 } },
                    { new: true, upsert: true }
                );
            } else {
                counter = await counterModel.findByIdAndUpdate(
                    { _id: "device" },
                    { $inc: { seq: 1 } },
                    { new: true, upsert: true }
                );
            }

            this.id = "d" + counter.seq;
        } catch (err) {
            return next(err);
        }
    }
    next();
});

const deviceModel = mongoose.model('devices', deviceSchema);

export default deviceModel;