#!/bin/bash

echo "🔧 Setting up local development environment..."

# Copy environment variables from import.env to .env.local
cp import.env .env.local

echo "✅ Environment variables copied to .env.local"
echo "📧 Email configuration added with Hostinger SMTP"
echo "🌐 App URL set to: https://solar-crm.mudrabase.in"
echo ""
echo "📋 Email Settings Configured:"
echo "   - SMTP Host: smtp.hostinger.com:465 (SSL)"
echo "   - Email: info@mudrabase.in"
echo "   - Welcome emails will be sent automatically when users are created"
echo ""
echo "⚠️  IMPORTANT: Make sure to add the correct SUPABASE_SERVICE_ROLE_KEY"
echo "   1. Go to Supabase Dashboard > Settings > API"
echo "   2. Copy the 'service_role' key"
echo "   3. Add it to your .env.local file"
echo ""
echo "🔄 Please restart your development server to apply changes:"
echo "   npm run dev"
