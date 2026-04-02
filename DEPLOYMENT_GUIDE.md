# Vercel Deployment Guide

## Environment Variables Setup

To fix the "Missing Supabase environment variables" error, you need to add the following environment variables to your Vercel project:

### Required Environment Variables:

1. **NEXT_PUBLIC_SUPABASE_URL**
   ```
   https://skprvyuhxnlwyhjhukpr.supabase.co
   ```

2. **NEXT_PUBLIC_SUPABASE_ANON_KEY**
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNrcHJ2eXVoeG5sd3loamh1a3ByIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0NzI2MTAsImV4cCI6MjA3NzA0ODYxMH0.A079VVlRfJDHhcxMlx5RXL_jQ79dt9j3qHZ3k6A8PA
   ```

3. **DATABASE_URL**
   ```
   postgresql://postgres:Mudrabase@411@db.skprvyuhxnlwyhjhukpr.supabase.co:5432/postgres
   ```

4. **DIRECT_URL**
   ```
   postgresql://postgres:Mudrabase@411@db.skprvyuhxnlwyhjhukpr.supabase.co:5432/postgres
   ```

5. **DB_HOST**
   ```
   db.skprvyuhxnlwyhjhukpr.supabase.co
   ```

6. **DB_PORT**
   ```
   5432
   ```

7. **DB_NAME**
   ```
   postgres
   ```

8. **DB_USER**
   ```
   postgres
   ```

9. **DB_PASSWORD**
   ```
   Mudrabase@411
   ```

10. **R2_BUCKET_NAME**
    ```
    ghar-khojo
    ```

11. **R2_ACCESS_KEY_ID**
    ```
    7ae24d25d9ceaa8e88f1cb9229c9730e
    ```

12. **R2_SECRET_ACCESS_KEY**
    ```
    73c93601a60fb2239a9c7e34bbd95e34f9bf823e91464d2532646f60566ff76f
    ```

13. **R2_ENDPOINT**
    ```
    https://100cd1b89d3b20902f6d8c56ad05e975.r2.cloudflarestorage.com
    ```

14. **R2_PUBLIC_URL**
    ```
    https://ghar-khojo.r2.dev
    ```

## How to Add Environment Variables in Vercel:

1. Go to your Vercel dashboard
2. Select your project (SOLAR-CRM)
3. Go to **Settings** → **Environment Variables**
4. Add each variable above with its corresponding value
5. Make sure to set them for **Production**, **Preview**, and **Development** environments
6. Click **Save** for each variable
7. Redeploy your project

## Alternative: Using Vercel CLI

You can also set environment variables using the Vercel CLI:

```bash
# Install Vercel CLI if not already installed
npm i -g vercel

# Login to Vercel
vercel login

# Set environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add DATABASE_URL
vercel env add DIRECT_URL
vercel env add DB_HOST
vercel env add DB_PORT
vercel env add DB_NAME
vercel env add DB_USER
vercel env add DB_PASSWORD
vercel env add R2_BUCKET_NAME
vercel env add R2_ACCESS_KEY_ID
vercel env add R2_SECRET_ACCESS_KEY
vercel env add R2_ENDPOINT
vercel env add R2_PUBLIC_URL

# Redeploy
vercel --prod
```

## After Setting Environment Variables:

1. **Redeploy** your project in Vercel
2. The build should now complete successfully
3. Your app will be available at `https://solar-crm.mudrabase.in/`

## Troubleshooting:

- Make sure all environment variables are set for **all environments** (Production, Preview, Development)
- Double-check that there are no extra spaces or characters in the values
- Ensure the Supabase URL and keys are correct
- Verify database credentials are accurate
