const crypto = require('crypto');
const axios = require('axios');
require('dotenv').config();

const API_KEY = process.env.VERIFYMYAGE_API_KEY;
const API_SECRET = process.env.VERIFYMYAGE_API_SECRET;
const BASE_URL = process.env.VERIFYMYAGE_BASE_URL;

// Generate HMAC signature for GET requests (using URI)
function generateHmacForUri(uri) {
    const hmac = crypto.createHmac('sha256', API_SECRET);
    hmac.update(uri);
    return hmac.digest('hex');
}

// Generate HMAC signature for requests with body
function generateHmacForBody(body) {
    const hmac = crypto.createHmac('sha256', API_SECRET);
    const bodyString = typeof body === 'string' ? body : JSON.stringify(body);
    hmac.update(bodyString);
    return hmac.digest('hex');
}

// Get current allowed redirect URLs
async function getAllowedRedirectUrls() {
    try {
        const uri = '/v1/business/allowed-redirects';
        const signature = generateHmacForUri(uri);
        const authHeader = `hmac ${API_KEY}:${signature}`;

        console.log('Getting allowed redirect URLs...');
        
        const response = await axios.get(
            `${BASE_URL}${uri}`,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': authHeader
                }
            }
        );

        console.log('Response data:', JSON.stringify(response.data, null, 2));
        
        // Handle different response formats
        if (Array.isArray(response.data)) {
            return response.data;
        } else if (response.data.body) {
            return response.data.body;
        } else if (response.data.data) {
            return response.data.data;
        }
        
        return [];
    } catch (error) {
        console.error('Error getting allowed URLs:', error.response?.data || error.message);
        return [];
    }
}

// Add new redirect URL
async function addRedirectUrl(url) {
    try {
        const body = [url];
        const signature = generateHmacForBody(body);
        const authHeader = `hmac ${API_KEY}:${signature}`;

        console.log(`Adding redirect URL: ${url}`);
        
        const response = await axios.patch(
            `${BASE_URL}/v1/business/allowed-redirects`,
            body,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': authHeader
                }
            }
        );

        console.log('✅ Redirect URL added successfully');
        return true;
    } catch (error) {
        console.error('Error adding redirect URL:', error.response?.data || error.message);
        return false;
    }
}

// Main function to manage redirect URLs
async function manageRedirectUrls(newUrl) {
    try {
        // Get current allowed URLs
        const currentUrls = await getAllowedRedirectUrls();
        console.log('Current allowed URLs:', currentUrls);

        // Check if URL already exists
        if (currentUrls.includes(newUrl)) {
            console.log('✅ URL already registered:', newUrl);
            return true;
        }

        // Add new URL
        const success = await addRedirectUrl(newUrl);
        
        if (success) {
            // Verify it was added
            const updatedUrls = await getAllowedRedirectUrls();
            console.log('Updated allowed URLs:', updatedUrls);
            return updatedUrls.includes(newUrl);
        }
        
        return false;
    } catch (error) {
        console.error('Error managing redirect URLs:', error);
        return false;
    }
}

// Function to manage multiple redirect URLs
async function manageMultipleRedirectUrls(urls) {
    let allSuccess = true;
    
    for (const url of urls) {
        const success = await manageRedirectUrls(url);
        if (!success) {
            allSuccess = false;
            console.error(`Failed to add URL: ${url}`);
        }
    }
    
    return allSuccess;
}

// If called directly from command line
if (require.main === module) {
    const url = process.argv[2];
    
    if (!url) {
        console.error('Usage: node manage-redirects.js <redirect-url>');
        process.exit(1);
    }

    manageRedirectUrls(url).then(success => {
        if (success) {
            console.log('✅ Redirect URL management completed successfully');
            process.exit(0);
        } else {
            console.error('❌ Failed to manage redirect URL');
            process.exit(1);
        }
    });
}

module.exports = {
    getAllowedRedirectUrls,
    addRedirectUrl,
    manageRedirectUrls
};