const { getBody, sendResponse } = require('../helperFunctions');
const { ObjectId } = require('mongodb');


const getGroups = async (req, res, db) => {
    try {
        const urlParams = new URL(req.url, `http://${req.headers.host}`);
        const userId = urlParams.searchParams.get('userId');

        if (!userId) {
            return sendResponse(res, 400, { message: "Missing userId" });
        }

        const query = { userId: new ObjectId(userId) };
        const groups = await db.collection('groups').find(query).toArray();

        return sendResponse(res, 200, groups);
    } catch (error) {
        console.error("Error in getGroups:", error);
        return sendResponse(res, 500, { message: "Internal Server Error" });
    }
};


const createGroup = async (req, res, db) => {
    try {
        const body = await getBody(req);
        const { name, color, userId } = body;

        if (!name || !userId) {
            return sendResponse(res, 400, { message: "Missing name or userId" });
        }

        const newGroup = {
            name,
            color: color || "#000000",
            userId: new ObjectId(userId),
            createdAt: new Date()
        };

        const result = await db.collection('groups').insertOne(newGroup);

        return sendResponse(res, 201, { success: true, groupId: result.insertedId });
    } catch (error) {
        console.error("Error in createGroup:", error);
        return sendResponse(res, 500, { message: "Internal Server Error" });
    }
};


const deleteGroup = async (req, res, db) => {
    try {
        const body = await getBody(req);
        const { groupId } = body;

        if (!groupId) return sendResponse(res, 400, { message: "Missing Group ID" });

        await db.collection('groups').deleteOne({ _id: new ObjectId(groupId) });

        return sendResponse(res, 200, { success: true, message: "Group deleted" });
    } catch (error) {
        return sendResponse(res, 500, { message: "Internal Server Error" });
    }
};

module.exports = { getGroups, createGroup, deleteGroup};