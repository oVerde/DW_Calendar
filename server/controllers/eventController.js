const { getBody, sendResponse } = require('../helperFunctions');
const { ObjectId } = require('mongodb');


const getEvents = async (req, res, db) => {
    try {
        const urlParams = new URL(req.url, `http://${req.headers.host}`);
        const userId = urlParams.searchParams.get('userId');

        if (!userId) return sendResponse(res, 400, { message: "Missing userId" });

        const query = { userId: new ObjectId(userId) };
        const events = await db.collection('events').find(query).toArray();

        return sendResponse(res, 200, events);
    } catch (error) {
        return sendResponse(res, 500, { message: "Error getting events" });
    }
};


const createEvent = async (req, res, db) => {
    try {
        const body = await getBody(req);
        const { title, date, time, description, userId, groupId, todos } = body; 

        if (!title || !date || !userId) {
            return sendResponse(res, 400, { message: "Missing required fields" });
        }

        const newEvent = {
            title,
            date,
            time: time || "",
            description: description || "",
            userId: new ObjectId(userId),
            groupId: groupId ? new ObjectId(groupId) : null,
            todos: todos || [], 
            createdAt: new Date()
        };

        const result = await db.collection('events').insertOne(newEvent);
        return sendResponse(res, 201, { success: true, eventId: result.insertedId });

    } catch (error) {
        console.error("Error creating event:", error);
        return sendResponse(res, 500, { message: "Internal Server Error" });
    }
};


const updateEvent = async (req, res, db) => {
    try {
        const body = await getBody(req);

        const { eventId, title, date, time, description, groupId, todos } = body;

        if (!eventId) return sendResponse(res, 400, { message: "Missing Event ID" });

        const updates = {};
        if (title) updates.title = title;
        if (date) updates.date = date;
        if (time) updates.time = time;
        if (description) updates.description = description;
        if (groupId) updates.groupId = new ObjectId(groupId);
        if (todos) updates.todos = todos; 

        const result = await db.collection('events').updateOne(
            { _id: new ObjectId(eventId) },
            { $set: updates }
        );

        if (result.matchedCount === 1) {
            return sendResponse(res, 200, { success: true, message: "Event updated" });
        } else {
            return sendResponse(res, 404, { success: false, message: "Event not found" });
        }
    } catch (error) {
        return sendResponse(res, 500, { message: "Internal Server Error" });
    }
};


const deleteEvent = async (req, res, db) => {
    try {
        const body = await getBody(req);
        const { eventId } = body;

        if (!eventId) return sendResponse(res, 400, { message: "Missing Event ID" });

        const result = await db.collection('events').deleteOne({ _id: new ObjectId(eventId) });

        if (result.deletedCount === 1) {
            return sendResponse(res, 200, { success: true, message: "Event deleted" });
        } else {
            return sendResponse(res, 404, { success: false, message: "Event not found" });
        }
    } catch (error) {
        return sendResponse(res, 500, { message: "Internal Server Error" });
    }
};

module.exports = { getEvents, createEvent, updateEvent, deleteEvent};