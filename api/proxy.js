// api/proxy.js - Vercel Serverless Function

// NOTE: This function's URL is what you will use in your Chrome Extension.

export default async function handler(request, response) {

    // 1. Extract the query parameters (e.g., 'minimal=true' and 'url=steam://...')
    // Vercel/Node.js gives us the query string directly.
    const queryString = request.url.split('?')[1];

    // 2. Construct the full target URL for the CSFloat API
    const targetUrl = `https://api.csfloat.com/?${queryString}`;

    // 3. Extract the Authorization header (Bearer Token) sent by your extension
    const authorizationHeader = request.headers.authorization;

    if (!authorizationHeader) {
        return response.status(401).json({ error: "Missing Authorization header" });
    }

    try {
        // 4. Forward the request to CSFloat API
        const csfloatResponse = await fetch(targetUrl, {
            method: 'GET',
            headers: {
                // Send the Authorization header received from your extension
                'Authorization': authorizationHeader,
                'Origin': 'https://steamcommunity.com',
                // Optional: Helps ensure connection is established
                'User-Agent': 'CSFloat-Extension-Proxy' 
            }
        });

        // 5. Check for API errors (e.g., 401 Unauthorized from CSFloat)
        if (!csfloatResponse.ok) {
            // Return the error code directly from CSFloat
            const errorBody = await csfloatResponse.json();
            return response.status(csfloatResponse.status).json(errorBody);
        }

        // 6. Send the successful response back to your extension
        const data = await csfloatResponse.json();
        response.setHeader('Access-Control-Allow-Origin', '*'); // Important for CORS/Extension access
        response.status(200).json(data);

    } catch (error) {
        response.status(500).json({ error: 'Proxy fetch failed', details: error.message });
    }
}
