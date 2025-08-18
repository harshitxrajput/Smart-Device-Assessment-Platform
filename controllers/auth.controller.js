import userModel from "../models/userModel.js";

export const signupController = async (req, res) => {
    try{
        const { name, email, password } = req.body;
        
        const existingUser = await userModel.findOne({ email: email });
        if(existingUser){
            return res.status(409).json({ message: "User already exists" });
        }

        const hashedPassword = await userModel.hashPassword(password);
        const newUser = await userModel.create({
            name: name,
            email: email,
            password: hashedPassword
        });

        const token = newUser.generateAuthToken();
        res.cookie("jwt", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict"
        });

        req.user = newUser;
        res.status(201).json({
            success: true,
            message: "User registered successfully"
        });
    }
    catch(err){
        console.log("Error in signupController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

export const loginController = async (req, res) => {
    try{
        const { email, password } = req.body;

        const existingUser = await userModel.findOne({ email: email });
        if(!existingUser){
            return res.status(404).json({ message: "User not found" });
        }

        const comparePassword = existingUser.comparePassword(password);
        if(!comparePassword){
            return res.status(400).json({ message: "Email or password is not correct" });
        }

        const token = existingUser.generateAuthToken();
        res.cookie("jwt", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict"
        });

        req.user = existingUser;
        res.status(200).json({
            success: true,
            token: token,
            user: {
                id: existingUser.id,
                name: existingUser.name,
                email: existingUser.email,
                role: existingUser.role
            }
        });
    }
    catch(err){
        console.log("Error in loginController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}

export const logoutController = async (req, res) => {
    try{
        res.clearCookie("jwt", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict",
            path: "/"
        });
        return res.status(200).json({
            success: true,
            message: "User logged out successfully"
        });
    }
    catch(err){
        console.log("Error in logoutController: ", err.message);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}