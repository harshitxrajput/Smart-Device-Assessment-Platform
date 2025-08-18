import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const counterSchema = new mongoose.Schema({
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 }
});
export const counterModel = mongoose.model('counter', counterSchema);

const userSchema = new mongoose.Schema({
    id: {
        type: String,
        unique: true
    },

    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        minlength: [2, "Name must be 2 characters long"],
        maxlength: [50, "Name cannot exceed 50 characters"]
    },

    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"]
    },

    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [6, "Password must be at least 6 characters long"]
    },

    role: {
        type: String,
        enum: ["admin", "user"],
        default: "user"
    }
}, { timestamps: true });

userSchema.pre("save", async function (next) {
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

            this.id = "u" + counter.seq;
        } catch (err) {
            return next(err);
        }
    }
    next();
});

userSchema.statics.hashPassword = async function(password){
    return await bcrypt.hash(password, 12);
}

userSchema.methods.comparePassword = async function(enterdPassword){
    return await bcrypt.compare(enterdPassword, this.password);
}

userSchema.methods.generateAuthToken = function(){
    return jwt.sign({ _id: this._id }, process.env.JWT_SECRET_KEY, { expiresIn: "24h" });
}

const userModel = mongoose.model('users', userSchema);

export default userModel;