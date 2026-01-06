# CCAS Architecture Documentation

## System Overview

The Command Center Automation System (CCAS) is built on a modern, scalable architecture designed to handle meeting intelligence workflows efficiently. This document describes the technical architecture, design decisions, and implementation details.

## Technology Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Accessible component library
- **Radix UI** - Headless UI primitives

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Prisma ORM** - Type-safe database access
- **PostgreSQL** - Primary database
- **pgvector** - Vector similarity search

### AI/ML
- **OpenAI GPT-4** - Text generation and embeddings
- **Anthropic Claude** - Alternative LLM provider
- **Vercel AI SDK** - Unified LLM interface

### Integrations
- **Fireflies.ai** - Meeting transcription source
- **GraphQL** - API communication
- **Notion API** - Task management integration

## Architecture Layers

### 1. Data Ingestion Layer

**Purpose:** Fetch and normalize meeting transcripts from external sources

**Components:**
- `src/lib/fireflies/client.ts` - Fireflies API client
- `src/lib/fireflies/queries.ts` - GraphQL queries
- `src/app/api/sync/route.ts` - Sync orchestration

**Flow:**
```
Fireflies API
    ↓ (GraphQL Query)
FirefliesClient
    ↓ (Transform)
Database (Meeting table)
    ↓ (Queue)
Processing Pipeline
```

**Design Decisions:**

1. **GraphQL over REST**
   - Fireflies provides a GraphQL API
   - Allows precise field selection
   - Reduces over-fetching

2. **Incremental Sync**
   - Fetch only new transcripts since last sync
   - Pagination with 50 records per batch
   - 1-second delay between batches to avoid rate limits

3. **Deduplication**
   - Check `firefliesId` before inserting
   - Unique constraint on database level
   - Skip already imported meetings

### 2. Processing Engine

**Purpose:** Extract insights from raw transcripts using AI

**Components:**
- `src/lib/llm/client.ts` - LLM abstraction layer
- `src/lib/llm/prompts.ts` - Prompt templates
- `src/lib/llm/openai-client.ts` - OpenAI implementation
- `src/lib/llm/anthropic-client.ts` - Anthropic implementation

**Flow:**
```
Meeting (PENDING)
    ↓
Summarization LLM Call
    ↓
Overview + Detailed Notes
    ↓
Action Item Extraction LLM Call
    ↓
ActionItem records
    ↓
Entity Extraction LLM Call
    ↓
Tag records
    ↓
Embedding Generation
    ↓
Vector storage
    ↓
Meeting (COMPLETED)
```

**Design Decisions:**

1. **Provider-Agnostic Design**
   ```typescript
   interface LLMClient {
     chat(messages, options): Promise<ChatCompletionResponse>
     embed(text): Promise<EmbeddingResponse>
   }
   ```
   - Easy to swap providers
   - Consistent interface across OpenAI/Anthropic
   - Environment-based configuration

2. **Structured Prompts**
   - System context (company info)
   - Task-specific instructions
   - Output format specification (JSON for extraction)

3. **Separated Concerns**
   - Each AI task is independent
   - Can retry individual steps
   - Easy to add new processing steps

### 3. Data Store

**Purpose:** Persist structured and unstructured data

**Schema Design:**

```
meetings (1) ──┐
              ├──> action_items (N)
              └──> query_sources (N)

documents (1) ──> query_sources (N)

tags (N) <── Many-to-Many ──> meetings/documents

queries (1) ──> query_sources (N)
```

**Design Decisions:**

1. **PostgreSQL + pgvector**
   - Single database for relational + vector data
   - No separate vector DB needed for MVP
   - Simpler deployment and operations
   - Native SQL for complex queries

2. **Enum Types**
   ```prisma
   enum ProcessingStatus {
     PENDING
     PROCESSING
     COMPLETED
     FAILED
   }
   ```
   - Type safety in database
   - Enforced valid states
   - Better than string checks

3. **JSON Columns**
   ```prisma
   participants Json @default("[]")
   tags Json @default("[]")
   ```
   - Flexible data structure
   - No schema changes for new fields
   - PostgreSQL has good JSON support

4. **Vector Embeddings**
   ```prisma
   embedding Unsupported("vector(1536)")
   ```
   - 1536 dimensions for OpenAI embeddings
   - Indexed for fast similarity search
   - Used for semantic search

### 4. RAG (Retrieval-Augmented Generation)

**Purpose:** Enable semantic search and context-aware querying

**Components:**
- Vector embeddings (pgvector)
- Similarity search
- Context retrieval
- LLM generation with citations

**Flow:**
```
User Query
    ↓
Generate Query Embedding
    ↓
Vector Similarity Search
    ↓
Top K Relevant Chunks
    ↓
Build Context Window
    ↓
LLM Generation
    ↓
Response + Citations
```

**Design Decisions:**

1. **Chunking Strategy** (to be implemented)
   - 500 tokens per chunk
   - 50 token overlap
   - Preserve sentence boundaries

2. **Retrieval Parameters**
   - Top 5-10 chunks per query
   - Cosine similarity threshold > 0.7
   - Re-ranking by recency if needed

3. **Citation Format**
   - Inline citations with meeting links
   - Source tracking via `query_sources` table
   - Transparency for fact-checking

### 5. API Layer

**Purpose:** Expose functionality to frontend

**Endpoints:**

**Meetings**
- `GET /api/meetings` - List meetings
- `GET /api/meetings/[id]` - Get meeting details
- `PATCH /api/meetings/[id]` - Update meeting (reprocess)

**Sync**
- `POST /api/sync` - Trigger sync
- `GET /api/sync` - Get sync status

**Action Items**
- `GET /api/action-items` - List action items
- `GET /api/action-items/[id]` - Get action item
- `PATCH /api/action-items/[id]` - Update action item
- `DELETE /api/action-items/[id]` - Delete action item

**Design Decisions:**

1. **RESTful Conventions**
   - GET for reads, POST for creates, PATCH for updates
   - Resource-based URLs
   - HTTP status codes (200, 404, 500)

2. **Pagination**
   ```typescript
   {
     data: [...],
     pagination: {
       total: 100,
       limit: 50,
       offset: 0,
       hasMore: true
     }
   }
   ```

3. **Error Handling**
   ```typescript
   try {
     // operation
   } catch (error) {
     console.error('Context:', error)
     return NextResponse.json(
       { error: 'User-friendly message' },
       { status: 500 }
     )
   }
   ```

### 6. Frontend Layer

**Purpose:** User interface for interacting with the system

**Structure:**
```
app/
├── page.tsx              # Dashboard
├── meetings/
│   ├── page.tsx         # Meeting list
│   └── [id]/page.tsx    # Meeting detail
├── action-items/
│   └── page.tsx         # Action items view
├── query/
│   └── page.tsx         # Query interface
└── documents/
    └── page.tsx         # Document upload
```

**Design Decisions:**

1. **Server Components by Default**
   - Faster initial load
   - Better SEO
   - Reduced client bundle size
   - Use 'use client' only when needed

2. **Component Composition**
   - Atomic design principles
   - Reusable UI components in `components/ui/`
   - Business logic in route handlers

3. **State Management**
   - React hooks for local state
   - URL search params for filters
   - Server-side data fetching
   - No global state library needed for MVP

## Data Flow Examples

### 1. Fireflies Sync

```
User clicks "Sync Now"
    ↓
POST /api/sync
    ↓
FirefliesClient.getUserTranscripts()
    ↓
For each transcript:
    - Check if exists (firefliesId)
    - If new: Create Meeting record
    - Status = PENDING
    ↓
Return {imported, skipped, errors}
    ↓
UI shows sync results
```

### 2. Meeting Processing (Future)

```
Job Queue polls for PENDING meetings
    ↓
Update status = PROCESSING
    ↓
1. Generate embeddings
    - Chunk transcript
    - Call embedding API
    - Store vectors
    ↓
2. Summarize
    - Call LLM with MEETING_SUMMARIZATION_PROMPT
    - Parse response
    - Save overview + notes
    ↓
3. Extract action items
    - Call LLM with ACTION_ITEM_EXTRACTION_PROMPT
    - Parse JSON response
    - Create ActionItem records
    ↓
4. Tag entities
    - Call LLM with ENTITY_EXTRACTION_PROMPT
    - Create/link Tag records
    ↓
Update status = COMPLETED
```

### 3. Query with RAG (Future)

```
User enters: "What did we discuss with Safeway?"
    ↓
POST /api/query
    ↓
Generate query embedding
    ↓
pgvector similarity search:
    SELECT * FROM meetings
    ORDER BY embedding <-> query_embedding
    LIMIT 10
    ↓
Build context from top results
    ↓
LLM generation:
    System: COMPANY_CONTEXT + QUERY_RESPONSE_PROMPT
    User: CONTEXT + QUESTION
    ↓
Parse response and citations
    ↓
Create Query record with sources
    ↓
Return response to UI
```

## Security Considerations

### 1. API Keys
- Stored in environment variables
- Never committed to git
- Server-side only (not exposed to client)

### 2. Database
- Connection string in .env
- SSL/TLS for production
- Prepared statements via Prisma (SQL injection prevention)

### 3. Authentication
- MVP: Single user, session-based
- Future: NextAuth.js with email/OAuth
- API routes protected by middleware

### 4. Data Privacy
- No PII in logs
- Transcripts stored securely
- GDPR compliance considerations for future

## Performance Optimizations

### 1. Database
- Indexes on frequently queried fields
  - `meetings.date`
  - `meetings.processingStatus`
  - `action_items.status`
- Vector index for similarity search
- Connection pooling via Prisma

### 2. API
- Pagination for large result sets
- Efficient SELECT queries (only needed fields)
- Caching headers for static content

### 3. Frontend
- Code splitting (Next.js automatic)
- Image optimization (Next.js Image component)
- Server components for heavy data fetching

### 4. LLM Calls
- Batch processing to avoid rate limits
- Retry logic with exponential backoff
- Temperature tuning (0.7 for balance)
- Max tokens limits to control costs

## Scalability Considerations

### Current MVP Limitations
- Single user
- Single server (Replit/Vercel)
- No distributed processing
- No Redis for caching

### Future Scalability Path
1. **Multi-tenancy**
   - Add `userId` to all tables
   - Row-level security
   - Separate vector namespaces

2. **Horizontal Scaling**
   - Next.js on Vercel (auto-scaling)
   - PostgreSQL read replicas
   - Redis for session/cache

3. **Background Processing**
   - BullMQ job queue
   - Multiple worker processes
   - Dead letter queue for failures

4. **Monitoring**
   - Application logs (Winston/Pino)
   - Error tracking (Sentry)
   - Metrics (Prometheus/DataDog)
   - Alerting (PagerDuty)

## Testing Strategy

### Unit Tests
- LLM client implementations
- Fireflies client methods
- Utility functions

### Integration Tests
- API routes
- Database operations
- External API mocking

### E2E Tests
- User workflows
- Sync → Process → Query flow
- Playwright or Cypress

## Deployment

### MVP (Replit)
- Simple deployment
- Built-in PostgreSQL
- One-click hosting
- Good for prototyping

### Production (Future)
- Vercel for Next.js
- AWS RDS for PostgreSQL
- AWS Lambda for background jobs
- CloudFront for CDN

## Monitoring and Observability

### Logging
- Structured logs (JSON)
- Log levels: error, warn, info, debug
- Context in every log (requestId, userId)

### Metrics
- API response times
- Database query performance
- LLM API latency and costs
- Sync job success rates

### Alerts
- Failed sync jobs
- High error rates
- Database connection issues
- LLM API failures

## Future Architecture Enhancements

1. **Event-Driven Architecture**
   - Pub/sub for decoupling
   - Event sourcing for audit trail

2. **Microservices (if needed)**
   - Separate ingestion service
   - Dedicated processing service
   - Query service

3. **GraphQL API**
   - Replace REST with GraphQL
   - Better for complex queries
   - Client-side data requirements

4. **Real-time Updates**
   - WebSockets for live sync status
   - Server-sent events for notifications

---

This architecture is designed for the MVP with clear paths to scale. The modular design allows for incremental improvements without major rewrites.
