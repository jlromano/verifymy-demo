#!/bin/bash

echo "🚀 Starting VerifyMyAge Demo Application..."

# Kill any existing ngrok processes
pkill -f "ngrok http" 2>/dev/null

# Start ngrok in background with fixed domain
echo "📡 Starting ngrok tunnel with fixed domain..."
ngrok http 3000 --domain=vma-julio.ngrok.io > /dev/null 2>&1 &
NGROK_PID=$!

# Wait for ngrok to start
sleep 3

# Use fixed URL
NGROK_URL="https://vma-julio.ngrok.io"

# Verify ngrok is running
curl -s http://localhost:4040/api/tunnels > /dev/null 2>&1
if [ $? -ne 0 ]; then
    echo "❌ Failed to start ngrok tunnel"
    exit 1
fi

echo "✅ Ngrok URL: $NGROK_URL"

# Update .env file with new URL
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s|NGROK_URL=.*|NGROK_URL=$NGROK_URL|" .env
else
    # Linux
    sed -i "s|NGROK_URL=.*|NGROK_URL=$NGROK_URL|" .env
fi

echo "📝 Updated .env file with new URL"

# Register the callback URLs with VerifyMyAge
echo "🔗 Registering callback URLs with VerifyMyAge..."
CALLBACK_URL="$NGROK_URL/callback"
AGE_ASSURANCE_CALLBACK_URL="$NGROK_URL/age-assurance-callback"

# Register standard callback
node manage-redirects.js "$CALLBACK_URL"
STANDARD_RESULT=$?

# Register Age Assurance callback
node manage-redirects.js "$AGE_ASSURANCE_CALLBACK_URL"
AGE_ASSURANCE_RESULT=$?

if [ $STANDARD_RESULT -eq 0 ] && [ $AGE_ASSURANCE_RESULT -eq 0 ]; then
    echo "✅ Both callback URLs registered successfully"
else
    echo "⚠️  Warning: Failed to register some callback URLs automatically"
    [ $STANDARD_RESULT -ne 0 ] && echo "   Standard callback: $CALLBACK_URL"
    [ $AGE_ASSURANCE_RESULT -ne 0 ] && echo "   Age Assurance callback: $AGE_ASSURANCE_CALLBACK_URL"
fi

# Kill existing node server if running
pkill -f "node server.js" 2>/dev/null

# Start the server
echo "🖥️  Starting Node.js server..."
node server.js &
NODE_PID=$!

sleep 2

echo ""
echo "=========================================="
echo "🎉 Application is running!"
echo "=========================================="
echo "🌐 Public URL: $NGROK_URL"
echo "📋 Callback URL: $CALLBACK_URL"
if [ $? -eq 0 ]; then
    echo "✅ Callback automatically registered in VerifyMyAge"
fi
echo "=========================================="
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    kill $NGROK_PID 2>/dev/null
    kill $NODE_PID 2>/dev/null
    echo "✅ All services stopped"
    exit 0
}

# Set up signal handlers
trap cleanup INT TERM

# Keep script running
wait $NODE_PID