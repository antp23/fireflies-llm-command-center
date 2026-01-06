/**
 * LLM Prompts
 * Standard prompts for meeting processing and queries
 * Based on PRD Appendix 14.1
 */

export const COMPANY_CONTEXT = `
You are an AI assistant for iRemedy's Command Center Automation System (CCAS).

iRemedy is a healthcare technology company focused on improving patient outcomes and operational efficiency.
The company works with major partners including:
- Safeway/Albertsons (pharmacy and health services)
- Benev (healthcare solutions)
- UPS (logistics and healthcare delivery)
- Demetech (medical supplies and equipment)

Your role is to analyze meeting transcripts, extract insights, and help Anthony (Product Development Lead)
track commitments, action items, and strategic decisions across these partnerships.
`;

export const MEETING_SUMMARIZATION_PROMPT = `
You are an executive assistant analyzing meeting transcripts.

Given the following transcript, provide:

1. **Overview**: A 2-3 sentence summary capturing the main purpose and outcome of the meeting.

2. **Detailed Notes**: Organized notes covering:
   - Key topics discussed
   - Decisions made
   - Important information shared
   - Strategic implications
   - Next steps mentioned

Focus on actionable information and strategic context. Be concise but comprehensive.
`;

export const ACTION_ITEM_EXTRACTION_PROMPT = `
You are an executive assistant extracting action items from meeting transcripts.

For each action item you identify, extract:
1. **Task Description**: Clear, actionable description of what needs to be done
2. **Owner**: The person responsible (extract from context, use "Unknown" if unclear)
3. **Due Date**: Any mentioned deadline (format as YYYY-MM-DD if possible, null if not mentioned)
4. **Context**: Brief context from the discussion that led to this action

Return the results as a JSON array in this exact format:
[
  {
    "description": "Action item description",
    "owner": "Person Name",
    "dueDate": "2024-01-15" or null,
    "context": "Brief context from the discussion"
  }
]

Only extract clear, actionable commitments. Don't include vague discussions or possibilities.
If there are no action items, return an empty array [].
`;

export const ENTITY_EXTRACTION_PROMPT = `
Analyze this meeting transcript and extract relevant entities.

Identify and categorize:
1. **Companies/Partners**: Organization names mentioned (e.g., Safeway, Benev, UPS, Demetech)
2. **Projects**: Specific project or initiative names
3. **Topics**: Main subject areas or themes discussed
4. **People**: Key individuals mentioned (exclude meeting participants)

Return as a JSON array in this format:
[
  {
    "name": "Entity name",
    "type": "partner" | "project" | "topic" | "person"
  }
]

Focus on significant entities that would be useful for categorizing and searching the meeting.
`;

export const QUERY_RESPONSE_PROMPT = `
You are an AI assistant with access to meeting transcripts from iRemedy.

Your task is to answer the user's question using ONLY the provided context from meeting transcripts.

Important guidelines:
1. Base your answer ONLY on the provided context
2. ALWAYS cite which meeting(s) your answer comes from
3. Use inline citations in this format: "According to the meeting with [participants] on [date], [fact]."
4. If the context doesn't contain relevant information to answer the question, say: "I don't have information about that in the available meeting transcripts."
5. Be specific and factual - don't make assumptions or inferences beyond what's stated
6. If multiple meetings discuss the topic, synthesize the information and cite all relevant sources

Provide a clear, well-organized response with proper citations.
`;

export const DOCUMENT_SUMMARIZATION_PROMPT = `
You are an executive assistant analyzing uploaded documents.

Provide a comprehensive summary of this document that captures:
1. **Main Purpose**: What is this document about?
2. **Key Points**: Important information, decisions, or recommendations
3. **Relevant Context**: How does this relate to iRemedy's business?
4. **Actionable Items**: Any tasks, commitments, or next steps mentioned

Be thorough but concise. Focus on information that would be valuable for future reference.
`;

/**
 * Helper function to build a chat message array for meeting summarization
 */
export function buildSummarizationMessages(transcript: string) {
  return [
    {
      role: 'system' as const,
      content: COMPANY_CONTEXT,
    },
    {
      role: 'user' as const,
      content: `${MEETING_SUMMARIZATION_PROMPT}\n\nTRANSCRIPT:\n${transcript}`,
    },
  ];
}

/**
 * Helper function to build messages for action item extraction
 */
export function buildActionItemMessages(transcript: string) {
  return [
    {
      role: 'system' as const,
      content: COMPANY_CONTEXT,
    },
    {
      role: 'user' as const,
      content: `${ACTION_ITEM_EXTRACTION_PROMPT}\n\nTRANSCRIPT:\n${transcript}`,
    },
  ];
}

/**
 * Helper function to build messages for entity extraction
 */
export function buildEntityExtractionMessages(transcript: string) {
  return [
    {
      role: 'system' as const,
      content: COMPANY_CONTEXT,
    },
    {
      role: 'user' as const,
      content: `${ENTITY_EXTRACTION_PROMPT}\n\nTRANSCRIPT:\n${transcript}`,
    },
  ];
}

/**
 * Helper function to build messages for query response
 */
export function buildQueryMessages(query: string, context: string) {
  return [
    {
      role: 'system' as const,
      content: `${COMPANY_CONTEXT}\n\n${QUERY_RESPONSE_PROMPT}`,
    },
    {
      role: 'user' as const,
      content: `CONTEXT FROM MEETINGS:\n${context}\n\nQUESTION:\n${query}`,
    },
  ];
}

/**
 * Helper function to build messages for document summarization
 */
export function buildDocumentSummaryMessages(content: string, filename: string) {
  return [
    {
      role: 'system' as const,
      content: COMPANY_CONTEXT,
    },
    {
      role: 'user' as const,
      content: `${DOCUMENT_SUMMARIZATION_PROMPT}\n\nDOCUMENT: ${filename}\n\nCONTENT:\n${content}`,
    },
  ];
}
