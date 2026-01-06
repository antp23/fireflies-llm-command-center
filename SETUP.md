# CCAS Setup Guide

This guide will walk you through setting up the Command Center Automation System (CCAS) from scratch.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Database Configuration](#database-configuration)
4. [API Keys and Integrations](#api-keys-and-integrations)
5. [Running the Application](#running-the-application)
6. [Initial Data Sync](#initial-data-sync)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

1. **Node.js** (v18 or higher)
   ```bash
   node --version  # Should be v18.0.0 or higher
   ```

2. **PostgreSQL** (v14 or higher)
   ```bash
   psql --version  # Should be 14.0 or higher
   ```

3. **Git**
   ```bash
   git --version
   ```

### Required Accounts

1. **Fireflies.ai Account**
   - Sign up at https://fireflies.ai
   - Get API access (may require paid plan)
   - Obtain your API key from Settings > Integrations

2. **LLM Provider Account** (choose one or both)
   - **OpenAI**: https://platform.openai.com
   - **Anthropic**: https://console.anthropic.com

3. **Notion Account** (optional, for task integration)
   - Create an integration at https://www.notion.so/my-integrations
   - Get your integration token
   - Share a database with your integration

## Environment Setup

### 1. Clone the Repository

```bash
git clone https://github.com/antp23/fireflies-llm-command-center.git
cd fireflies-llm-command-center
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Next.js 14
- Prisma ORM
- OpenAI SDK
- Anthropic SDK
- GraphQL Request
- And more...

### 3. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

Now edit `.env` and fill in your configuration:

```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/ccas?schema=public"

# Fireflies API Configuration
FIREFLIES_API_KEY="your_api_key_from_fireflies"
FIREFLIES_USER_EMAIL="your_email@domain.com"

# LLM Provider Configuration
# Option 1: OpenAI (recommended for MVP)
OPENAI_API_KEY="sk-proj-..."
LLM_PROVIDER="openai"
LLM_MODEL="gpt-4-turbo"
EMBEDDING_MODEL="text-embedding-3-small"

# Option 2: Anthropic Claude
# ANTHROPIC_API_KEY="sk-ant-..."
# LLM_PROVIDER="anthropic"
# LLM_MODEL="claude-3-5-sonnet-20241022"

# Notion Integration (optional)
# NOTION_API_KEY="secret_..."
# NOTION_DATABASE_ID="..."

# Application Configuration
NODE_ENV="development"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## Database Configuration

### 1. Create PostgreSQL Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE ccas;

# Exit psql
\q
```

### 2. Enable pgvector Extension

The pgvector extension is required for semantic search capabilities.

```bash
# Install pgvector (if not already installed)
# On Ubuntu/Debian:
sudo apt-get install postgresql-14-pgvector

# On macOS with Homebrew:
brew install pgvector

# Enable the extension
psql -d ccas -c "CREATE EXTENSION IF NOT EXISTS vector;"
```

### 3. Initialize Database Schema

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push
```

This will create all necessary tables:
- `meetings`
- `action_items`
- `documents`
- `tags`
- `queries`
- `query_sources`

### 4. Verify Database Setup

```bash
# Open Prisma Studio to view your database
npm run db:studio
```

This will open a browser at http://localhost:5555 where you can inspect your database.

## API Keys and Integrations

### Fireflies API Key

1. Log in to Fireflies.ai
2. Go to Settings > Integrations
3. Find "API Access" section
4. Copy your API key
5. Add to `.env` as `FIREFLIES_API_KEY`

**Testing the connection:**

```bash
curl -X POST https://api.fireflies.ai/graphql \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"query": "{ transcripts(limit: 1) { id title } }"}'
```

### OpenAI API Key

1. Log in to https://platform.openai.com
2. Go to API Keys section
3. Create a new API key
4. Add to `.env` as `OPENAI_API_KEY`

**Recommended Models:**
- Chat: `gpt-4-turbo` or `gpt-4-turbo-2024-04-09`
- Embeddings: `text-embedding-3-small` (cheaper) or `text-embedding-3-large` (better quality)

### Anthropic API Key (Alternative)

1. Log in to https://console.anthropic.com
2. Get your API key
3. Add to `.env` as `ANTHROPIC_API_KEY`

**Recommended Models:**
- `claude-3-5-sonnet-20241022` (best performance)
- `claude-3-opus-20240229` (highest quality, slower)

**Note:** If using Claude for chat, you still need OpenAI for embeddings.

### Notion Integration (Optional)

1. Go to https://www.notion.so/my-integrations
2. Create a new integration
3. Copy the "Internal Integration Token"
4. Create a database in Notion for action items
5. Share the database with your integration
6. Copy the database ID from the URL
7. Add both to `.env`

## Running the Application

### Development Mode

```bash
npm run dev
```

The application will be available at http://localhost:3000

### Production Build

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Docker (Optional)

```bash
# Build Docker image
docker build -t ccas .

# Run container
docker run -p 3000:3000 --env-file .env ccas
```

## Initial Data Sync

### First-Time Setup

1. **Start the application**
   ```bash
   npm run dev
   ```

2. **Open the dashboard**

   Navigate to http://localhost:3000

3. **Trigger initial sync**

   Click the "Sync Now" button in the header, or make an API call:

   ```bash
   curl -X POST http://localhost:3000/api/sync \
     -H "Content-Type: application/json" \
     -d '{"mode": "full"}'
   ```

4. **Monitor sync progress**

   Check the sync status:

   ```bash
   curl http://localhost:3000/api/sync
   ```

### Expected Behavior

- The sync will fetch all your historical Fireflies transcripts
- Each meeting will be imported with:
  - Title, date, duration
  - Participant list
  - Full transcript text
  - Fireflies URL
- Initial status will be `PENDING` for processing

### Processing Meetings

**Note:** In the current MVP foundation, automatic processing is not yet implemented. The next phase will include:

1. Background job queue (BullMQ)
2. Automatic summarization
3. Action item extraction
4. Entity tagging

For now, meetings are stored and queryable, but not yet processed by AI.

## Troubleshooting

### Database Connection Issues

**Error:** `Can't reach database server`

**Solution:**
1. Check PostgreSQL is running:
   ```bash
   sudo systemctl status postgresql
   ```
2. Verify connection string in `.env`
3. Check PostgreSQL is listening on the correct port:
   ```bash
   psql -U postgres -h localhost -p 5432 -c "SELECT version();"
   ```

### pgvector Extension Not Found

**Error:** `extension "vector" does not exist`

**Solution:**
```bash
# Install pgvector
sudo apt-get install postgresql-14-pgvector

# Enable in database
psql -d ccas -c "CREATE EXTENSION vector;"
```

### Fireflies API Authentication Errors

**Error:** `401 Unauthorized`

**Solution:**
1. Verify your API key is correct
2. Check your Fireflies plan includes API access
3. Test the API key with curl (see API Keys section)

### LLM API Rate Limits

**Error:** `Rate limit exceeded`

**Solution:**
1. Check your API usage limits
2. Implement retry logic with exponential backoff
3. Consider upgrading your API plan
4. For development, reduce the number of concurrent requests

### Port Already in Use

**Error:** `Port 3000 is already in use`

**Solution:**
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use a different port
PORT=3001 npm run dev
```

### Missing Dependencies

**Error:** `Cannot find module...`

**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Prisma Client Issues

**Error:** `@prisma/client did not initialize yet`

**Solution:**
```bash
# Regenerate Prisma Client
npm run db:generate

# Restart the dev server
npm run dev
```

## Next Steps

Once your setup is complete:

1. **Test the sync** - Import your Fireflies meetings
2. **Explore the API** - Check out the API routes in `/src/app/api`
3. **Review the schema** - Open Prisma Studio to see your data
4. **Read the PRD** - Understand the full feature roadmap
5. **Start Phase 2** - Implement AI processing pipeline

## Getting Help

If you encounter issues not covered here:

1. Check the [main README](./README.md)
2. Review the [PRD document](./docs/PRD.md)
3. Open an issue on GitHub
4. Contact: anthony@iremedy.com

---

**Happy building! 🚀**
