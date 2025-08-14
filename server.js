const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

const API_KEY = process.env.VERIFYMYAGE_API_KEY;
const API_SECRET = process.env.VERIFYMYAGE_API_SECRET;
const BASE_URL = process.env.VERIFYMYAGE_BASE_URL;
const NGROK_URL = process.env.NGROK_URL;

let verificationSessions = {};

function generateModernCallbackPage(title, status, message, data, badgeText = null) {
    const isSuccess = status === 'approved';
    const statusIcon = isSuccess ? '✅' : '❌';
    const statusColor = isSuccess ? '#14b8a6' : '#ef4444';
    
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${title}</title>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }

                body {
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                    background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
                    color: #1a202c;
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                    margin: 0;
                    line-height: 1.6;
                }

                .header {
                    width: 100%;
                    padding: 24px 32px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(10px);
                    border-bottom: 1px solid rgba(0, 0, 0, 0.05);
                }

                .logo-container {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .brand-logo {
                    height: 32px;
                    width: auto;
                }

                .demo-badge {
                    background: linear-gradient(135deg, #14b8a6 0%, #0891b2 100%);
                    color: white;
                    padding: 6px 16px;
                    border-radius: 20px;
                    font-size: 12px;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    box-shadow: 0 2px 8px rgba(20, 184, 166, 0.3);
                }

                .main-container {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 40px 32px;
                }

                .content-wrapper {
                    max-width: 680px;
                    width: 100%;
                    text-align: center;
                }

                .result-card {
                    background: white;
                    border-radius: 20px;
                    padding: 48px 32px;
                    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.06);
                    border: 1px solid rgba(0, 0, 0, 0.04);
                }

                .status-badge {
                    display: inline-block;
                    background: ${statusColor};
                    color: white;
                    padding: 8px 20px;
                    border-radius: 25px;
                    font-size: 14px;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin-bottom: 24px;
                }

                .status-icon {
                    font-size: 64px;
                    margin-bottom: 24px;
                    display: block;
                }

                .result-title {
                    font-size: 28px;
                    font-weight: 700;
                    color: #1a202c;
                    margin-bottom: 12px;
                }

                .result-message {
                    font-size: 18px;
                    color: #64748b;
                    margin-bottom: 32px;
                }

                .data-section {
                    background: #f8fafc;
                    border: 2px solid #e2e8f0;
                    border-radius: 16px;
                    padding: 24px;
                    margin: 32px 0;
                    text-align: left;
                }

                .data-title {
                    font-size: 18px;
                    font-weight: 600;
                    color: #1a202c;
                    margin-bottom: 16px;
                }

                .data-grid {
                    display: grid;
                    gap: 12px;
                }

                .data-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 8px 0;
                    border-bottom: 1px solid #e2e8f0;
                }

                .data-item:last-child {
                    border-bottom: none;
                }

                .data-key {
                    font-weight: 500;
                    color: #475569;
                }

                .data-value {
                    font-weight: 600;
                    color: #1a202c;
                }

                .data-value.success {
                    color: #059669;
                }

                .data-value.error {
                    color: #dc2626;
                }

                .back-button {
                    display: inline-block;
                    background: linear-gradient(135deg, #14b8a6 0%, #0891b2 100%);
                    color: white;
                    padding: 14px 28px;
                    border-radius: 12px;
                    text-decoration: none;
                    font-weight: 600;
                    font-size: 16px;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 16px rgba(20, 184, 166, 0.3);
                }

                .back-button:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 24px rgba(20, 184, 166, 0.4);
                    text-decoration: none;
                    color: white;
                }

                @media (max-width: 768px) {
                    .header {
                        padding: 16px 20px;
                    }

                    .main-container {
                        padding: 24px 20px;
                    }

                    .result-card {
                        padding: 32px 24px;
                    }

                    .result-title {
                        font-size: 24px;
                    }

                    .result-message {
                        font-size: 16px;
                    }

                    .data-section {
                        padding: 20px;
                    }
                }
            </style>
        </head>
        <body>
            <header class="header">
                <div class="logo-container">
                    <img src="https://verifymy.io/wp-content/uploads/2024/09/logo.svg" alt="VerifyMyAge" class="brand-logo">
                    <span class="demo-badge">Demo Platform</span>
                </div>
            </header>

            <main class="main-container">
                <div class="content-wrapper">
                    <div class="result-card">
                        ${badgeText ? `<div class="status-badge">${badgeText}</div>` : ''}
                        <div class="status-icon">${statusIcon}</div>
                        <h1 class="result-title">${title}</h1>
                        <p class="result-message">${message}</p>
                        
                        <div class="data-section">
                            <h3 class="data-title">Verification Details</h3>
                            <div class="data-grid">
                                ${Object.entries(data).map(([key, value]) => `
                                    <div class="data-item">
                                        <span class="data-key">${key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}:</span>
                                        <span class="data-value ${typeof value === 'boolean' ? (value ? 'success' : 'error') : ''}">${
                                            typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value
                                        }</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <a href="/" class="back-button">← Test Another Verification</a>
                    </div>
                </div>
            </main>
        </body>
        </html>
    `;
}

function generateHmacSignature(payload) {
    const hmac = crypto.createHmac('sha256', API_SECRET);
    if (typeof payload === 'string') {
        hmac.update(payload);
    } else {
        hmac.update(JSON.stringify(payload));
    }
    return hmac.digest('hex');
}

function generateHmacForUri(uri) {
    const hmac = crypto.createHmac('sha256', API_SECRET);
    hmac.update(uri);
    return hmac.digest('hex');
}

function encryptData(data) {
    // AES-256-CFB encryption as per VerifyMyAge documentation
    const hash = crypto.createHash('sha256');
    hash.update(API_SECRET);
    const keyBytes = hash.digest();
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cfb', keyBytes, iv);
    let enc = [iv, cipher.update(data, 'utf8')];
    enc.push(cipher.final());
    return Buffer.concat(enc).toString('base64');
}

// Age Assurance Endpoint
app.post('/api/start-age-assurance', async (req, res) => {
    try {
        const { email, phone } = req.body;
        
        console.log('Received from frontend (Age Assurance):', { 
            email: `"${email}"`, 
            phone: `"${phone}"`,
            emailType: typeof email,
            phoneType: typeof phone
        });
        
        const payload = {
            redirect_url: `${NGROK_URL}/age-assurance-callback`,
            country: 'demo',
            business_settings_id: 'a1bde0ef-126c-406c-8f78-78fed2c70105',
            external_user_id: `age_assurance_${Date.now()}`
        };
        
        // Add stealth check data if provided for Age Assurance
        let stealthMode = false;
        const cleanEmail = email && typeof email === 'string' ? email.trim() : '';
        const cleanPhone = phone && typeof phone === 'string' ? phone.trim() : '';
        
        if (cleanEmail || cleanPhone) {
            stealthMode = true;
            payload.user_info = {};
            
            if (cleanEmail) {
                payload.user_info.email = encryptData(cleanEmail);
                console.log('Email for Age Assurance stealth check (encrypted):', payload.user_info.email);
            }
            
            if (cleanPhone) {
                payload.user_info.phone = encryptData(cleanPhone);
                console.log('Phone for Age Assurance stealth check (encrypted):', payload.user_info.phone);
            }
        }

        const signature = generateHmacSignature(payload);
        const authHeader = `hmac ${API_KEY}:${signature}`;

        console.log('Final Age Assurance payload before sending:', JSON.stringify(payload, null, 2));
        console.log('Stealth mode:', stealthMode);
        console.log('Clean email:', cleanEmail);
        console.log('Clean phone:', cleanPhone);
        
        // Ensure we don't have empty fields
        if (payload.user_info) {
            Object.keys(payload.user_info).forEach(key => {
                if (!payload.user_info[key] || payload.user_info[key] === '') {
                    delete payload.user_info[key];
                    console.log(`Removed empty field from Age Assurance: ${key}`);
                }
            });
            console.log('Cleaned Age Assurance payload:', JSON.stringify(payload, null, 2));
        }
        console.log('Using Age Assurance endpoint: /assurance/v1/auth/start');

        // Build URL with stealth parameter if needed for Age Assurance
        let url = `${BASE_URL}/assurance/v1/auth/start`;
        if (stealthMode) {
            url += '?stealth=true';
            console.log('🕵️ Using Age Assurance stealth mode - URL:', url);
        }

        const response = await axios.post(
            url,
            payload,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': authHeader
                }
            }
        );

        console.log('Age Assurance response:', response.data);
        
        // Store verification_id if available
        if (response.data.verification_id) {
            verificationSessions[response.data.verification_id] = {
                started: new Date(),
                type: 'age_assurance',
                external_user_id: payload.external_user_id,
                threshold: 18
            };
            console.log('Stored Age Assurance session:', response.data.verification_id, verificationSessions[response.data.verification_id]);
        }

        // Check if stealth verification was successful for Age Assurance
        if (response.data.verification_status === 'approved' || response.data.status === 'approved') {
            console.log('🎉 Age Assurance stealth check APPROVED! Redirecting directly to callback.');
            
            // Store the verification session as approved
            if (response.data.verification_id) {
                verificationSessions[response.data.verification_id].status = 'approved';
                verificationSessions[response.data.verification_id].stealth_approved = true;
            }
            
            // Redirect directly to Age Assurance callback with success
            const callbackUrl = `${NGROK_URL}/age-assurance-callback?stealth_success=true&external_user_id=${payload.external_user_id}&verification_id=${response.data.verification_id}&status=approved`;
            
            res.json({
                success: true,
                stealthApproved: true,
                callbackUrl: callbackUrl,
                message: 'Background Age Assurance approved! Redirecting to success page.'
            });
        } else {
            console.log('📋 Age Assurance stealth check not approved or not performed. Proceeding with interactive flow.');
            
            res.json({
                success: true,
                verificationUrl: response.data.start_verification_url || response.data.url || response.data.verification_url,
                sessionId: payload.external_user_id,
                verificationId: response.data.verification_id
            });
        }
    } catch (error) {
        console.error('Error starting Age Assurance:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: error.response?.data || error.message
        });
    }
});

// Standard Verification Endpoint
app.post('/api/start-verification', async (req, res) => {
    try {
        const { email, phone } = req.body;
        
        console.log('Received from frontend:', { 
            email: `"${email}"`, 
            phone: `"${phone}"`,
            emailType: typeof email,
            phoneType: typeof phone
        });
        
        const payload = {
            redirect_url: `${NGROK_URL}/callback`,
            country: 'demo',
            business_settings_id: 'a1bde0ef-126c-406c-8f78-78fed2c70105',
            external_user_id: `user_${Date.now()}`
        };
        
        // Add stealth check data if provided
        let stealthMode = false;
        const cleanEmail = email && typeof email === 'string' ? email.trim() : '';
        const cleanPhone = phone && typeof phone === 'string' ? phone.trim() : '';
        
        if (cleanEmail || cleanPhone) {
            stealthMode = true;
            payload.user_info = {};
            
            if (cleanEmail) {
                payload.user_info.email = encryptData(cleanEmail);
                console.log('Email for stealth check (encrypted):', payload.user_info.email);
            }
            
            if (cleanPhone) {
                payload.user_info.phone = encryptData(cleanPhone);
                console.log('Phone for stealth check (encrypted):', payload.user_info.phone);
            }
        }

        const signature = generateHmacSignature(payload);
        const authHeader = `hmac ${API_KEY}:${signature}`;

        console.log('Final payload before sending:', JSON.stringify(payload, null, 2));
        console.log('Stealth mode:', stealthMode);
        console.log('Clean email:', cleanEmail);
        console.log('Clean phone:', cleanPhone);
        
        // Ensure we don't have empty fields
        if (payload.user_info) {
            Object.keys(payload.user_info).forEach(key => {
                if (!payload.user_info[key] || payload.user_info[key] === '') {
                    delete payload.user_info[key];
                    console.log(`Removed empty field: ${key}`);
                }
            });
            console.log('Cleaned payload:', JSON.stringify(payload, null, 2));
        }
        console.log('Auth header:', authHeader);

        // Build URL with stealth parameter if needed
        let url = `${BASE_URL}/v2/auth/start`;
        if (stealthMode) {
            url += '?stealth=true';
            console.log('🕵️ Using stealth mode - URL:', url);
        }

        const response = await axios.post(
            url,
            payload,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': authHeader
                }
            }
        );

        console.log('VerifyMyAge response:', response.data);

        const sessionId = payload.external_user_id;
        verificationSessions[sessionId] = {
            started: new Date(),
            status: 'pending',
            threshold: 18,
            external_user_id: payload.external_user_id
        };

        // Check if stealth verification was successful
        if (response.data.verification_status === 'approved' || response.data.status === 'approved') {
            console.log('🎉 Stealth check APPROVED! Redirecting directly to callback.');
            
            // Store the verification session as approved
            verificationSessions[sessionId].status = 'approved';
            verificationSessions[sessionId].stealth_approved = true;
            
            // Redirect directly to callback with success
            const callbackUrl = `${NGROK_URL}/callback?stealth_success=true&external_user_id=${payload.external_user_id}&verification_id=${response.data.verification_id || 'stealth'}`;
            
            res.json({
                success: true,
                stealthApproved: true,
                callbackUrl: callbackUrl,
                message: 'Background verification approved! Redirecting to success page.'
            });
        } else {
            console.log('📋 Stealth check not approved or not performed. Proceeding with interactive flow.');
            
            res.json({
                success: true,
                verificationUrl: response.data.start_verification_url || response.data.url || response.data.verification_url,
                sessionId: sessionId
            });
        }
    } catch (error) {
        console.error('Error starting verification:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: error.response?.data || error.message
        });
    }
});

// Adult Verification Callback
app.get('/callback', async (req, res) => {
    try {
        const { code, state, stealth_success, external_user_id, verification_id } = req.query;
        
        // Handle stealth success callback
        if (stealth_success === 'true') {
            console.log('Processing stealth success callback');
            const sessionData = Object.values(verificationSessions).find(s => s.external_user_id === external_user_id) || {};
            
            const verificationData = {
                verification_id: verification_id,
                status: 'approved',
                age_verified: true,
                source: 'stealth_check',
                external_user_id: external_user_id,
                threshold: sessionData.threshold || 18
            };

            res.send(generateModernCallbackPage(
                'Age Verified Instantly!',
                'approved', 
                'Your age was confirmed through our background verification system.',
                verificationData,
                '🚀 INSTANT VERIFICATION'
            ));
            return;
        }
        
        // Continue with OAuth flow
        console.log('Continuing with OAuth flow for code:', code);
        console.log('Callback received with code:', code);
        console.log('State:', state);

        if (!code) {
            return res.send(generateModernCallbackPage(
                'Verification Cancelled',
                'failed',
                'The verification process has been cancelled.',
                {}
            ));
        }

        const tokenPayload = {
            grant_type: 'authorization_code',
            code: code,
            redirect_uri: `${NGROK_URL}/callback`
        };

        const auth = Buffer.from(`${API_KEY}:${API_SECRET}`).toString('base64');

        const tokenResponse = await axios.post(
            `${BASE_URL}/oauth/token`,
            new URLSearchParams(tokenPayload),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Authorization': `Basic ${auth}`
                }
            }
        );

        console.log('Token response:', tokenResponse.data);
        const accessToken = tokenResponse.data.access_token;

        const userResponse = await axios.get(
            `${BASE_URL}/users/me`,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            }
        );

        console.log('User verification status:', userResponse.data);
        const userData = userResponse.data;
        const isVerified = userData.age_verified === true;

        // Format the verification data for display - show all fields received
        const verificationData = {};
        
        // Add all fields from the response
        Object.keys(userData).forEach(key => {
            if (userData[key] !== undefined && userData[key] !== null) {
                verificationData[key] = userData[key];
            }
        });
        
        // Add session data to verification data
        const sessionData = Object.values(verificationSessions).find(s => s.external_user_id && userData.external_user_id && s.external_user_id === userData.external_user_id) || {};
        
        // Ensure key fields are present
        if (!verificationData.hasOwnProperty('age_verified')) {
            verificationData.age_verified = false;
        }
        if (!verificationData.hasOwnProperty('id') && !verificationData.hasOwnProperty('verification_id')) {
            verificationData.id = 'N/A';
        }
        if (!verificationData.hasOwnProperty('threshold')) {
            verificationData.threshold = sessionData.threshold || userData.threshold || 18;
        }
        if (!verificationData.hasOwnProperty('external_user_id')) {
            verificationData.external_user_id = sessionData.external_user_id || userData.external_user_id || 'N/A';
        }

        res.send(generateModernCallbackPage(
            isVerified ? 'Age Successfully Verified' : 'Verification Not Completed',
            isVerified ? 'approved' : 'failed',
            isVerified 
                ? 'Your age has been confirmed and you may access the content.'
                : 'We were unable to confirm your age.',
            verificationData
        ));
    } catch (error) {
        console.error('Error in callback:', error.response?.data || error.message);
        res.status(500).send(generateModernCallbackPage(
            'Process Error',
            'failed',
            `An error occurred during verification: ${error.message}`,
            { error: error.message }
        ));
    }
});

// Age Assurance Callback
app.get('/age-assurance-callback', async (req, res) => {
    try {
        // Log all query parameters to debug
        console.log('Age Assurance callback received with params:', req.query);
        
        const { code, scope, verification_id, status, stealth_success, external_user_id } = req.query;
        
        console.log('Parameters received:');
        console.log('- code:', code);
        console.log('- verification_id:', verification_id);
        console.log('- status:', status);
        console.log('- scope:', scope);
        
        // Handle stealth success callback for Age Assurance
        if (stealth_success === 'true') {
            console.log('Processing Age Assurance stealth success callback');
            const sessionData = verificationSessions[verification_id] || {};
            
            const verificationData = {
                verification_id: verification_id,
                status: 'approved',
                age_verified: true,
                source: 'stealth_age_assurance',
                external_user_id: external_user_id || sessionData.external_user_id || 'N/A',
                threshold: sessionData.threshold || 18
            };

            res.send(generateModernCallbackPage(
                'Age Assurance Passed Instantly!',
                'approved',
                'Your age was confirmed through our background verification system.',
                verificationData,
                '🚀 INSTANT VERIFICATION'
            ));
            return;
        }
        
        // Check if this is a direct status response (no OAuth)
        if (verification_id && status && !code) {
            console.log('Direct Age Assurance callback - verification_id:', verification_id);
            console.log('Status received:', status);
            
            const isVerified = status === 'approved';
            
            // Get stored session data
            console.log('Looking for verification_id:', verification_id);
            console.log('Available sessions:', Object.keys(verificationSessions));
            const sessionData = verificationSessions[verification_id] || {};
            console.log('Found session data:', sessionData);
            
            const verificationData = {
                verification_id: verification_id,
                status: status,
                age_verified: isVerified,
                source: 'age_assurance_direct',
                external_user_id: sessionData.external_user_id || 'N/A',
                threshold: sessionData.threshold || 18
            };
            
            console.log('Final verification data:', verificationData);
            console.log('Age Assurance result:', verificationData);

            res.send(generateModernCallbackPage(
                isVerified ? 'Age Assurance Successful' : 'Age Assurance Not Completed',
                isVerified ? 'approved' : 'failed',
                isVerified 
                    ? 'Age assurance verification completed successfully.'
                    : 'Age assurance could not be verified at this time.',
                verificationData
            ));
            return;
        }
        
        // If we reach here, it's an unexpected callback format
        console.log('Unexpected Age Assurance callback format');
        res.send(generateModernCallbackPage(
            'Unexpected Callback',
            'failed',
            'An unexpected callback format was received.',
            req.query
        ));
        
    } catch (error) {
        console.error('Error in Age Assurance callback:', error.message);
        res.status(500).send(generateModernCallbackPage(
            'Age Assurance Error',
            'failed',
            `An error occurred during Age Assurance: ${error.message}`,
            { error: error.message }
        ));
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Frontend: http://localhost:${PORT}`);
    console.log(`Callback URL configured: ${NGROK_URL}/callback`);
});