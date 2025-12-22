// collects data chunks and turns them into a usable JSON object
const getBody = (req) => {
    return new Promise((resolve, reject) => {
        let body = '';

        req.on('data', (chunk) => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {

                if (!body) {
                    resolve({});
                } else {
                    resolve(JSON.parse(body));
                }
            } catch (error) {
                console.error("❌ Error parsing JSON:", error.message);
                reject(new Error("Invalid JSON format"));
            }
        });

        req.on('error', (err) => {
            reject(err);
        });
    });
};

// standardizes how we reply to the requests
const sendResponse = (res, statusCode, data) => {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
};

module.exports = { getBody, sendResponse };