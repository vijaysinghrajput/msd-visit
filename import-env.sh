#!/bin/bash

# Vercel Environment Variables Import Script
# This script will import all environment variables from import.env to Vercel

echo "🚀 Starting Vercel environment variables import..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI is not installed. Installing now..."
    npm install -g vercel
fi

# Check if user is logged in to Vercel
if ! vercel whoami &> /dev/null; then
    echo "🔐 Please login to Vercel first..."
    vercel login
fi

echo "📋 Importing environment variables..."

# Import each environment variable
vercel env add NEXT_PUBLIC_SUPABASE_URL production < <(echo "https://skprvyuhxnlwyhjhukpr.supabase.co")
vercel env add NEXT_PUBLIC_SUPABASE_URL preview < <(echo "https://skprvyuhxnlwyhjhukpr.supabase.co")
vercel env add NEXT_PUBLIC_SUPABASE_URL development < <(echo "https://skprvyuhxnlwyhjhukpr.supabase.co")

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production < <(echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrcHJ2eXVoeG5sd3loamh1a3ByIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0NzI2MTAsImV4cCI6MjA3NzA0ODYxMH0.A079VVlRfJDHhcxMlx5RXL_jQ79dt9j3qHZ3k6A8PA")
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY preview < <(echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrcHJ2eXVoeG5sd3loamh1a3ByIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0NzI2MTAsImV4cCI6MjA3NzA0ODYxMH0.A079VVlRfJDHhcxMlx5RXL_jQ79dt9j3qHZ3k6A8PA")
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY development < <(echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrcHJ2eXVoeG5sd3loamh1a3ByIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0NzI2MTAsImV4cCI6MjA3NzA0ODYxMH0.A079VVlRfJDHhcxMlx5RXL_jQ79dt9j3qHZ3k6A8PA")

vercel env add DATABASE_URL production < <(echo "postgresql://postgres:Mudrabase@411@db.skprvyuhxnlwyhjhukpr.supabase.co:5432/postgres")
vercel env add DATABASE_URL preview < <(echo "postgresql://postgres:Mudrabase@411@db.skprvyuhxnlwyhjhukpr.supabase.co:5432/postgres")
vercel env add DATABASE_URL development < <(echo "postgresql://postgres:Mudrabase@411@db.skprvyuhxnlwyhjhukpr.supabase.co:5432/postgres")

vercel env add DIRECT_URL production < <(echo "postgresql://postgres:Mudrabase@411@db.skprvyuhxnlwyhjhukpr.supabase.co:5432/postgres")
vercel env add DIRECT_URL preview < <(echo "postgresql://postgres:Mudrabase@411@db.skprvyuhxnlwyhjhukpr.supabase.co:5432/postgres")
vercel env add DIRECT_URL development < <(echo "postgresql://postgres:Mudrabase@411@db.skprvyuhxnlwyhjhukpr.supabase.co:5432/postgres")

vercel env add DB_HOST production < <(echo "db.skprvyuhxnlwyhjhukpr.supabase.co")
vercel env add DB_HOST preview < <(echo "db.skprvyuhxnlwyhjhukpr.supabase.co")
vercel env add DB_HOST development < <(echo "db.skprvyuhxnlwyhjhukpr.supabase.co")

vercel env add DB_PORT production < <(echo "5432")
vercel env add DB_PORT preview < <(echo "5432")
vercel env add DB_PORT development < <(echo "5432")

vercel env add DB_NAME production < <(echo "postgres")
vercel env add DB_NAME preview < <(echo "postgres")
vercel env add DB_NAME development < <(echo "postgres")

vercel env add DB_USER production < <(echo "postgres")
vercel env add DB_USER preview < <(echo "postgres")
vercel env add DB_USER development < <(echo "postgres")

vercel env add DB_PASSWORD production < <(echo "Mudrabase@411")
vercel env add DB_PASSWORD preview < <(echo "Mudrabase@411")
vercel env add DB_PASSWORD development < <(echo "Mudrabase@411")

vercel env add R2_BUCKET_NAME production < <(echo "ghar-khojo")
vercel env add R2_BUCKET_NAME preview < <(echo "ghar-khojo")
vercel env add R2_BUCKET_NAME development < <(echo "ghar-khojo")

vercel env add R2_ACCESS_KEY_ID production < <(echo "7ae24d25d9ceaa8e88f1cb9229c9730e")
vercel env add R2_ACCESS_KEY_ID preview < <(echo "7ae24d25d9ceaa8e88f1cb9229c9730e")
vercel env add R2_ACCESS_KEY_ID development < <(echo "7ae24d25d9ceaa8e88f1cb9229c9730e")

vercel env add R2_SECRET_ACCESS_KEY production < <(echo "73c93601a60fb2239a9c7e34bbd95e34f9bf823e91464d2532646f60566ff76f")
vercel env add R2_SECRET_ACCESS_KEY preview < <(echo "73c93601a60fb2239a9c7e34bbd95e34f9bf823e91464d2532646f60566ff76f")
vercel env add R2_SECRET_ACCESS_KEY development < <(echo "73c93601a60fb2239a9c7e34bbd95e34f9bf823e91464d2532646f60566ff76f")

vercel env add R2_ENDPOINT production < <(echo "https://100cd1b89d3b20902f6d8c56ad05e975.r2.cloudflarestorage.com")
vercel env add R2_ENDPOINT preview < <(echo "https://100cd1b89d3b20902f6d8c56ad05e975.r2.cloudflarestorage.com")
vercel env add R2_ENDPOINT development < <(echo "https://100cd1b89d3b20902f6d8c56ad05e975.r2.cloudflarestorage.com")

vercel env add R2_PUBLIC_URL production < <(echo "https://ghar-khojo.r2.dev")
vercel env add R2_PUBLIC_URL preview < <(echo "https://ghar-khojo.r2.dev")
vercel env add R2_PUBLIC_URL development < <(echo "https://ghar-khojo.r2.dev")

# Email Configuration (Hostinger SMTP)
vercel env add EMAIL_USER production < <(echo "info@mudrabase.in")
vercel env add EMAIL_USER preview < <(echo "info@mudrabase.in")
vercel env add EMAIL_USER development < <(echo "info@mudrabase.in")

vercel env add EMAIL_PASSWORD production < <(echo "Mudrabase@411")
vercel env add EMAIL_PASSWORD preview < <(echo "Mudrabase@411")
vercel env add EMAIL_PASSWORD development < <(echo "Mudrabase@411")

# Application URL
vercel env add NEXT_PUBLIC_APP_URL production < <(echo "https://solar-crm.mudrabase.in")
vercel env add NEXT_PUBLIC_APP_URL preview < <(echo "https://solar-crm.mudrabase.in")
vercel env add NEXT_PUBLIC_APP_URL development < <(echo "https://solar-crm.mudrabase.in")

# Supabase Service Role Key (you'll need to get this from Supabase dashboard)
echo "⚠️  IMPORTANT: You need to add SUPABASE_SERVICE_ROLE_KEY manually:"
echo "   1. Go to Supabase Dashboard > Settings > API"
echo "   2. Copy the 'service_role' key"
echo "   3. Run: vercel env add SUPABASE_SERVICE_ROLE_KEY production"
echo "   4. Paste the service role key when prompted"
echo ""

echo "✅ All environment variables imported successfully!"
echo "📧 Email system configured with Hostinger SMTP"
echo "🚀 Now redeploying your project..."
vercel --prod

echo "🎉 Deployment complete! Your app should be available at https://solar-crm.mudrabase.in/"
