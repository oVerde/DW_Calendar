const { getBody, sendResponse } = require('../helperFunctions');
const { ObjectId } = require('mongodb');


const registerUser = async (req, res, db) => {
    try {
        const body = await getBody(req);
        const { name, email, password } = body;

        if (!name || !email || !password) {
            return sendResponse(res, 400, { message: "Missing required fields" });
        }

        const existingUser = await db.collection('users').findOne({ email: email });
        if (existingUser) {
            return sendResponse(res, 409, { message: "User already exists" });
        }

        const newUser = {
            name,
            email,
            password,
            createdAt: new Date()
        };

        const result = await db.collection('users').insertOne(newUser);

        return sendResponse(res, 201, {
            success: true,
            message: "User registered successfully",
            userId: result.insertedId
        });

    } catch (error) {
        console.error("Error in registerUser:", error);
        return sendResponse(res, 500, { message: "Internal Server Error" });
    }
};


const loginUser = async (req, res, db) => {
    try {
        const body = await getBody(req);
        const { email, password } = body;

        const user = await db.collection('users').findOne({
            email: email,
            password: password
        });

        if (user) {
            return sendResponse(res, 200, {
                success: true,
                userId: user._id,
                name: user.name
            });
        } else {
            return sendResponse(res, 401, {
                success: false,
                message: "Invalid email or password"
            });
        }

    } catch (error) {
        console.error("Error in loginUser:", error);
        return sendResponse(res, 500, { message: "Internal Server Error" });
    }
};

const deleteUser = async (req, res, db) => {
    try {
        const body = await getBody(req);
        const { userId } = body;

        if (!userId) {
            return sendResponse(res, 400, { message: "Missing User ID" });
        }

        const query = { _id: new ObjectId(userId) };

        const result = await db.collection('users').deleteOne(query);

        if (result.deletedCount === 1) {
            return sendResponse(res, 200, { success: true, message: "User deleted" });
        } else {
            return sendResponse(res, 404, { success: false, message: "User not found" });
        }

    } catch (error) {
        console.error("Error in deleteUser:", error);
        return sendResponse(res, 500, { message: "Internal Server Error" });
    }
};

module.exports = { registerUser, loginUser, deleteUser};