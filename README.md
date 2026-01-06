# Command Center Automation System (CCAS)

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748)](https://www.prisma.io/)
[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

**AI-augmented executive control panel for meeting intelligence**

CCAS is a comprehensive system that automates the workflow of ingesting meeting transcripts from Fireflies.ai, processing them with AI (OpenAI/Anthropic), and surfacing insights through a queryable knowledge base.

## Overview

The Command Center Automation System transforms manual meeting analysis workflows into an automated, intelligent system that:

- 🎯 **Automatically ingests** meeting transcripts from Fireflies.ai
- 🤖 **Processes with AI** to generate summaries and extract action items
- 🔍 **Enables natural language queries** with RAG (Retrieval-Augmented Generation)
- 📊 **Tracks commitments** across partners and projects
- 📝 **Integrates with Notion** for task management

## Features

### Core Functionality
- **Meeting Transcript Ingestion**: Automatic sync with Fireflies.ai via GraphQL API
- **AI Processing**: LLM-powered summarization, action item extraction, and entity tagging
- **Knowledge Base**: RAG-based semantic search across all meetings
- **Action Item Management**: Track tasks, owners, and deadlines
- **Document Upload**: Add supplementary context to the knowledge base
- **Notion Integration**: Push action items to Notion databases

### Technical Highlights
- **Model-Agnostic**: Supports both OpenAI (GPT-4) and Anthropic (Claude)
- **Vector Search**: pgvector for efficient semantic search
- **Type-Safe**: Full TypeScript implementation
- **Modern Stack**: Next.js 14 with App Router, Prisma ORM, Tailwind CSS

## Architecture

```
┌─────────────────┐
│  Fireflies API  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐      ┌─────────────────┐
│ Ingestion Layer │─────▶│  Database       │
└─────────────────┘      │  (PostgreSQL)   │
                         └────────┬────────┘
                                  │
                         ┌────────▼────────┐
                         │ Processing      │
                         │ Engine (LLM)    │
                         └────────┬────────┘
                                  │
         ┌────────────────────────┼────────────────────────┐
         │                        │                        │
         ▼                        ▼                        ▼
┌─────────────────┐      ┌─────────────────┐    ┌─────────────────┐
│ Vector Store    │      │ Frontend        │    │ Notion API      │
│ (pgvector)      │      │ Dashboard       │    │                 │
└─────────────────┘      └─────────────────┘    └─────────────────┘
```

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+ with pgvector extension
- Fireflies.ai account with API access
- OpenAI or Anthropic API key
- (Optional) Notion account for integration

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/antp23/fireflies-llm-command-center.git
   cd fireflies-llm-command-center
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and configure:
   - `DATABASE_URL`: PostgreSQL connection string
   - `FIREFLIES_API_KEY`: Your Fireflies API key
   - `FIREFLIES_USER_EMAIL`: Your Fireflies account email
   - `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`: Your LLM provider key
   - `LLM_PROVIDER`: "openai" or "anthropic"
   - `LLM_MODEL`: Model name (e.g., "gpt-4-turbo", "claude-3-5-sonnet-20241022")

4. **Set up the database**
   ```bash
   # Enable pgvector extension in PostgreSQL
   psql -d your_database -c "CREATE EXTENSION IF NOT EXISTS vector;"

   # Push Prisma schema to database
   npm run db:push

   # Generate Prisma client
   npm run db:generate
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open the application**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

### Initial Setup

1. **Sync Fireflies Meetings**
   - Click "Sync Now" on the dashboard
   - This will import all your historical meetings from Fireflies

2. **Process Meetings**
   - Meetings are automatically queued for processing
   - The system will generate summaries and extract action items

3. **Query Your Meetings**
   - Use the natural language query interface
   - Example: "What did we discuss with Safeway last month?"

### API Endpoints

#### Meetings
- `GET /api/meetings` - List all meetings
- `GET /api/meetings/[id]` - Get meeting details
- `PATCH /api/meetings/[id]` - Update meeting (e.g., reprocess)

#### Sync
- `POST /api/sync` - Trigger Fireflies sync
- `GET /api/sync` - Get sync status

#### Action Items
- `GET /api/action-items` - List action items (with filters)
- `GET /api/action-items/[id]` - Get action item details
- `PATCH /api/action-items/[id]` - Update action item
- `DELETE /api/action-items/[id]` - Delete action item

## Database Schema

### Core Models

#### Meeting
- Full transcript and metadata from Fireflies
- AI-generated summary (overview + detailed notes)
- Processing status tracking
- Vector embeddings for semantic search

#### ActionItem
- Extracted tasks with owner and due date
- Link to source meeting
- Status tracking (open, in_progress, completed, cancelled)
- Notion integration support

#### Document
- Uploaded files (PDF, DOCX)
- AI-generated summaries
- Vector embeddings for RAG

#### Tag
- Categorized entities (partners, projects, topics, people)
- Used for filtering and organization

#### Query
- Query history and analytics
- Source citations for transparency

## Development

### Project Structure

```
fireflies-llm-command-center/
├── src/
│   ├── app/                 # Next.js app directory
│   │   ├── api/            # API routes
│   │   ├── meetings/       # Meeting pages
│   │   ├── action-items/   # Action item pages
│   │   └── query/          # Query interface
│   ├── components/         # React components
│   │   └── ui/            # Reusable UI components
│   └── lib/               # Core libraries
│       ├── fireflies/     # Fireflies API client
│       ├── llm/           # LLM abstraction layer
│       └── prisma.ts      # Database client
├── prisma/
│   └── schema.prisma      # Database schema
├── public/                # Static assets
└── package.json
```

### Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push schema changes to database
- `npm run db:studio` - Open Prisma Studio
- `npm run db:generate` - Generate Prisma Client

## Configuration

### LLM Providers

The system supports both OpenAI and Anthropic (Claude):

**OpenAI (Recommended for MVP)**
```env
LLM_PROVIDER=openai
LLM_MODEL=gpt-4-turbo
OPENAI_API_KEY=sk-...
EMBEDDING_MODEL=text-embedding-3-small
```

**Anthropic**
```env
LLM_PROVIDER=anthropic
LLM_MODEL=claude-3-5-sonnet-20241022
ANTHROPIC_API_KEY=sk-ant-...
# Note: Still need OPENAI_API_KEY for embeddings
```

### Customizing Prompts

Prompts are defined in `src/lib/llm/prompts.ts`:
- `MEETING_SUMMARIZATION_PROMPT` - Meeting summary generation
- `ACTION_ITEM_EXTRACTION_PROMPT` - Action item extraction
- `ENTITY_EXTRACTION_PROMPT` - Tag/entity extraction
- `QUERY_RESPONSE_PROMPT` - Query answering with citations

## Roadmap

### Phase 1: Foundation (Current)
- ✅ Next.js project setup
- ✅ Fireflies API integration
- ✅ Database schema and migrations
- ✅ LLM abstraction layer
- ✅ Basic API routes

### Phase 2: AI Processing (Next)
- ⏳ Meeting processing pipeline
- ⏳ Action item extraction
- ⏳ Entity tagging
- ⏳ Background job queue

### Phase 3: Knowledge Base
- ⏳ Vector database setup
- ⏳ RAG implementation
- ⏳ Query interface
- ⏳ Citation generation

### Phase 4: Dashboard & Features
- ⏳ Complete UI implementation
- ⏳ Notion integration
- ⏳ Document upload
- ⏳ Settings and configuration

### Future (V2+)
- Multi-user support
- Calendar integration
- Mobile application
- AWS deployment

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- **Fireflies.ai** - Meeting transcription service
- **OpenAI** / **Anthropic** - LLM providers
- **Vercel** - Next.js framework and hosting
- **Prisma** - Database ORM

## Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Contact: anthony@iremedy.com

---

Built with ❤️ for iRemedy by Anthony