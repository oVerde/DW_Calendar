const userController = require('./controllers/userController');
const eventController = require('./controllers/eventController');
const groupController = require('./controllers/groupController');

const handleRequest = async (req, res, db) => {
    try {
        const method = req.method;

        // Parse the url
        const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
        const path = parsedUrl.pathname;

        console.log(`➡️  Traffic: ${method} ${path}`);

        // user routes
        if (path === '/api/register' && method === 'POST') {
            return userController.registerUser(req, res, db);
        }
        if (path === '/api/login' && method === 'POST') {
            return userController.loginUser(req, res, db);
        }
        if (path === '/api/user' && method === 'DELETE') {
            return userController.deleteUser(req, res, db);
        }

        // event routes
        if (path === '/api/events') {
            if (method === 'GET') return eventController.getEvents(req, res, db);
            if (method === 'POST') return eventController.createEvent(req, res, db);
            if (method === 'PUT') return eventController.updateEvent(req, res, db);
            if (method === 'DELETE') return eventController.deleteEvent(req, res, db);
        }

        // group routes
        if (path === '/api/groups') {
            if (method === 'GET') return groupController.getGroups(req, res, db);
            if (method === 'POST') return groupController.createGroup(req, res, db);
            if (method === 'DELETE') return groupController.deleteGroup(req, res, db);
        }

        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "Route not found" }));

    } catch (error) {
        console.error("Router Error:", error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "Invalid URL or Server Error" }));
    }
};

module.exports = { handleRequest };