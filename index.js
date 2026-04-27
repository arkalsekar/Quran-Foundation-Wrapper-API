import dotenv from "dotenv";
import express from "express";

dotenv.config();

// console.log(process.env.QF_CLIENT_ID);
// console.log(process.env.QF_CLIENT_SECRET);

// API URLS
// const auth_base_url = "https://prelive-oauth2.quran.foundation";
// const api_base_url = "https://apis-prelive.quran.foundation/content/api/v4";

const auth_base_url = " https://oauth2.quran.foundation";
const api_base_url = "https://apis.quran.foundation/content/api/v4";

// Token Management
let cachedToken = null;
let expiresAt = 0;
let inflightTokenPromise = null;

// Express related
const app = express();
const port = 3000;

// Example route
app.get("/", (req, res) => {
    res.send("Server Running Fine !!");
});

// Fetch Token Logic
async function fetchToken() {
    try {
        const basicAuth = Buffer.from(
            `${process.env.QF_CLIENT_ID}:${process.env.QF_CLIENT_SECRET}`,
        ).toString("base64");

        const response = await fetch(`${auth_base_url}/oauth2/token`, {
            method: "POST",
            headers: {
                Authorization: `Basic ${basicAuth}`,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                grant_type: "client_credentials",
                scope: "content",
            }),
        });

        const token = await response.json();
        cachedToken = token.access_token;
        expiresAt = Date.now() + token.expires_in * 1000;
        console.log("Fetched new token that expires in", expiresAt, Date.now());
        return cachedToken;

    } catch (error) {
        console.error(error);
        return error;
        // return { 'status': 500, 'error': error.message };
    }
}

async function getAccessToken() {
    if (cachedToken && Date.now() < expiresAt - 30_000) {
        return cachedToken;
    }

    if (!inflightTokenPromise) {
        inflightTokenPromise = fetchToken().finally(() => {
            inflightTokenPromise = null;
        });
    }
    return inflightTokenPromise;
}

function clearToken() {
    cachedToken = null;
    expiresAt = 0;
}


app.get("/reqToken", async (req, res) => {
    try {
        const token = await getAccessToken();
        res.json({ 'status': 200, 'accessToken': token });
    } catch (error) {
        console.error(error);
        res.status(500).json({ 'status': 500, 'error': error.message });
    }
});


// Get chapters list
app.use("/api", async (req, res) => {
    try {
        const path = req.originalUrl.slice(4); // remove "/api"
        console.log(`${api_base_url}${path}`);

        let token = await getAccessToken();
        let response = await fetch(`${api_base_url}${path}`, {
            headers: {
                "x-auth-token": token,
                "x-client-id": process.env.QF_CLIENT_ID,
            },
        });

        if (response.status === 401) {
            clearToken();
            token = await getAccessToken();
            response = await fetch(`${api_base_url}${path}`, {
                headers: {
                    "x-auth-token": token,
                    "x-client-id": process.env.QF_CLIENT_ID,
                },
            });
        }

        if (!response.ok) {
            res.json({ 'status': response.status, 'error': `Content API request failed: ${response.status}` });
        }

        res.json(await response.json());

    } catch (error) {
        console.error(error);
        res.status(500).json({ 'status': 500, 'error': error.message });
    }
});


app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});