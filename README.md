# VerifyMyAge Demo Platform

A demonstration platform for VerifyMyAge age verification services, featuring both Adult Verification and Age Assurance flows with optional stealth/background checks.

## Features

- 🔐 **Adult Verification** - Standard OAuth-based age verification flow
- 🎯 **Age Assurance** - Direct age verification for specific age thresholds
- 🕵️ **Stealth Verification** - Background checks using encrypted email/phone
- 🎨 **Modern UI** - Clean, responsive interface with VerifyMyAge branding
- 🔄 **Auto Registration** - Automatic callback URL registration with VerifyMyAge API

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Ngrok account with authtoken
- VerifyMyAge API credentials

## Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/verifymyage-demo.git
cd verifymyage-demo
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Configure your `.env` file with your credentials:
```env
VERIFYMYAGE_API_KEY=your_api_key_here
VERIFYMYAGE_API_SECRET=your_api_secret_here
VERIFYMYAGE_BASE_URL=https://oauth.verifymyage.com
NGROK_URL=https://your-domain.ngrok.io
PORT=3000
```

5. Configure ngrok with your authtoken:
```bash
ngrok config add-authtoken YOUR_AUTHTOKEN
```

## Usage

### Quick Start

Run the application with the provided start script:

```bash
./start.sh
```

This script will:
- Start ngrok tunnel with your configured domain
- Update the `.env` file with the public URL
- Register callback URLs with VerifyMyAge
- Start the Node.js server

### Manual Start

1. Start ngrok:
```bash
ngrok http 3000 --domain=your-domain.ngrok.io
```

2. Start the server:
```bash
node server.js
```

3. Open your browser and navigate to your ngrok URL

## Project Structure

```
├── index.html              # Frontend interface
├── server.js               # Express server with API endpoints
├── manage-redirects.js     # Utility for managing VerifyMyAge redirect URLs
├── start.sh               # Automated startup script
├── package.json           # Node.js dependencies
├── .env.example           # Environment variables template
└── README.md              # Documentation
```

## API Endpoints

### POST `/api/start-verification`
Initiates adult verification flow with optional stealth check.

**Body:**
```json
{
  "email": "user@example.com",  // Optional - for stealth check
  "phone": "+44123456789"       // Optional - for stealth check
}
```

### POST `/api/start-age-assurance`
Initiates age assurance flow with optional stealth check.

**Body:**
```json
{
  "email": "user@example.com",  // Optional - for stealth check
  "phone": "+44123456789"       // Optional - for stealth check
}
```

### GET `/callback`
OAuth callback endpoint for adult verification completion.

### GET `/age-assurance-callback`
Direct callback endpoint for age assurance completion.

## Stealth Verification

The platform supports background verification using encrypted user data. When an email or phone is provided:

1. Data is encrypted using AES-256-CFB with your API secret
2. Encrypted data is sent to VerifyMyAge for background check
3. If the user is pre-verified, the flow completes instantly
4. Otherwise, the standard interactive flow continues

## Configuration

### VerifyMyAge Dashboard

Ensure your callback URLs are whitelisted in the VerifyMyAge dashboard:
- `https://your-domain.ngrok.io/callback`
- `https://your-domain.ngrok.io/age-assurance-callback`

### Business Settings

The demo uses a default business settings ID. Update this in the server.js file if needed:
```javascript
business_settings_id: 'your-business-settings-id'
```

## Security Notes

- Never commit `.env` files or API credentials
- Keep your API secret secure
- Use HTTPS in production
- Validate and sanitize all user inputs
- Implement rate limiting for production use

## Troubleshooting

### Ngrok Issues
- Ensure your authtoken is configured: `ngrok config add-authtoken TOKEN`
- Check if the domain is available and properly configured

### Callback URL Errors
- Verify URLs are whitelisted in VerifyMyAge dashboard
- Check that ngrok is running and accessible
- Ensure the `.env` file has the correct NGROK_URL

### Stealth Verification Not Working
- Verify the email/phone is in the VerifyMyAge test database
- Check that encryption is working correctly
- Ensure mobile verification is configured in your business settings

## License

MIT

## Support

For VerifyMyAge API support, visit: https://verifymy.io/

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request