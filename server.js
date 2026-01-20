/* Filename: server.js
  Best Practice: Use Environment variables for ports, handle text/json bodies safely.
*/

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 10000; // Render usually uses port 10000

// --- MOCK DATABASE ---
// In a real app, this would come from MongoDB or MySQL
const VALID_IDs = [
    "EMP_001_SANYAM",
    "ADMIN_KEY_99",
    "STUDENT_DTU_2025",
    "123456" // Simple test case
];

// --- MIDDLEWARE ---
app.use(cors()); // Allow requests from anywhere
// Handle requests even if ESP32 sends headers incorrectly
app.use(bodyParser.json()); 
app.use(bodyParser.text({ type: '*/*' })); 

// --- ROUTES ---

// 1. Health Check (Keep-alive endpoint)
app.get('/', (req, res) => {
    res.status(200).send("Access Control Server is Running securely.");
});

// 2. Verification Endpoint
app.post('/verify', (req, res) => {
    try {
        let scannedData = req.body;

        // Clean up the input (ESP32 might send extra whitespace or quotes)
        if (typeof scannedData === 'object') {
            scannedData = JSON.stringify(scannedData);
        }
        scannedData = String(scannedData).trim().replace(/^"|"$/g, ''); // Remove surrounding quotes

        console.log(`[LOG] Received scan: ${scannedData}`);

        // VALIDATION LOGIC
        if (VALID_IDs.includes(scannedData)) {
            console.log(" -> ACCESS GRANTED");
            return res.json({ 
                status: "ALLOW", 
                message: "Access Granted", 
                user: scannedData 
            });
        } else {
            console.log(" -> ACCESS DENIED");
            return res.json({ 
                status: "DENY", 
                message: "Unknown ID" 
            });
        }

    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ status: "ERROR", message: "Internal Server Error" });
    }
});

// --- START SERVER ---
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});