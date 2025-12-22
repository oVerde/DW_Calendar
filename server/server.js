const http = require('http');
const { MongoClient } = require('mongodb');
const { handleRequest } = require('./router');

const PORT = 3000;
const MONGO_URL = 'mongodb://127.0.0.1:27017';
const DB_NAME = 'DW_calendar';

async function startServer() {
    try {
        console.log("Connecting to Database...");
        const client = new MongoClient(MONGO_URL);
        await client.connect();
        const db = client.db(DB_NAME);
        console.log("MongoDB Connected!");

        const server = http.createServer((req, res) => {
            handleRequest(req, res, db);
        });

        server.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (err) {
        console.error("Failed to start:", err);
    }
}

startServer();