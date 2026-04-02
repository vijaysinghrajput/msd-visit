# Supabase MCP Server Authentication Setup Guide

## Current Status
✅ **Database Connection**: Working via PostgreSQL direct connection
✅ **Supabase Client**: Configured in Next.js app  
❌ **MCP Server**: Needs authentication setup

## To Enable MCP Supabase Server:

### Option 1: Get Supabase Access Token (Recommended)

1. **Visit Supabase Dashboard**: https://supabase.com/dashboard/projects
2. **Login** with your Supabase account
3. **Go to Project Settings** → **API** → **Project API keys**
4. **Copy your Service Role Key** (NOT the anon key)
5. **Add to your environment**:

```bash
# Add this to your .env.local file
SUPABASE_ACCESS_TOKEN=your_service_role_key_here
```

### Option 2: Use Personal Access Token

1. **Go to**: https://supabase.com/dashboard/account/tokens
2. **Create New Token** with appropriate permissions
3. **Add to environment**:

```bash
# Add this to your .env.local file  
SUPABASE_ACCESS_TOKEN=your_personal_access_token_here
```

### Option 3: Update MCP Config with Service Role

Update `.vscode/mcp.json`:

```json
{
  "mcpServers": {
    "supabase": {
      "type": "http",
      "url": "https://mcp.supabase.com/mcp",
      "env": {
        "SUPABASE_PROJECT_REF": "skprvyuhxnlwyhjhukpr",
        "SUPABASE_ACCESS_TOKEN": "your_service_role_key"
      },
      "headers": {
        "Authorization": "Bearer your_service_role_key",
        "Content-Type": "application/json"
      }
    }
  }
}
```

## Your Current Supabase Credentials:
- **Project URL**: https://skprvyuhxnlwyhjhukpr.supabase.co
- **Project Ref**: skprvyuhxnlwyhjhukpr
- **Anon Key**: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (in import.env)
- **Database**: PostgreSQL connection working ✅

## Alternative: Continue Using Direct Database Connection

Since your PostgreSQL connection is working perfectly, you can continue using:

```bash
PGPASSWORD="Mudrabase@411" psql -h db.skprvyuhxnlwyhjhukpr.supabase.co -p 5432 -U postgres -d postgres
```

Or use the Supabase JavaScript client in your Next.js app which is already configured.

## Next Steps:

1. Choose one of the authentication options above
2. Get the required token/key from Supabase Dashboard  
3. Update your configuration
4. Test the MCP server connection

Would you like me to help you with any specific step?
