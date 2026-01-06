/**
 * Fireflies API Client
 * Handles GraphQL API communication with Fireflies.ai
 */

import { GraphQLClient } from 'graphql-request';
import {
  FirefliesApiConfig,
  FirefliesTranscript,
  FirefliesTranscriptsResponse,
  FirefliesTranscriptResponse,
} from './types';
import {
  GET_TRANSCRIPTS,
  GET_TRANSCRIPT_BY_ID,
  GET_USER_TRANSCRIPTS,
} from './queries';

const FIREFLIES_API_ENDPOINT = 'https://api.fireflies.ai/graphql';

export class FirefliesClient {
  private client: GraphQLClient;
  private config: FirefliesApiConfig;

  constructor(config: FirefliesApiConfig) {
    this.config = config;
    this.client = new GraphQLClient(FIREFLIES_API_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
      },
    });
  }

  /**
   * Get all transcripts with pagination
   */
  async getTranscripts(limit = 50, skip = 0): Promise<FirefliesTranscript[]> {
    try {
      const data = await this.client.request<FirefliesTranscriptsResponse>(
        GET_TRANSCRIPTS,
        { limit, skip }
      );
      return data.transcripts;
    } catch (error) {
      console.error('Error fetching transcripts from Fireflies:', error);
      throw new Error('Failed to fetch transcripts from Fireflies API');
    }
  }

  /**
   * Get transcripts for a specific user by email
   */
  async getUserTranscripts(
    userEmail?: string,
    limit = 50,
    skip = 0
  ): Promise<FirefliesTranscript[]> {
    const email = userEmail || this.config.userEmail;
    if (!email) {
      throw new Error('User email is required to fetch user transcripts');
    }

    try {
      const data = await this.client.request<FirefliesTranscriptsResponse>(
        GET_USER_TRANSCRIPTS,
        { userEmail: email, limit, skip }
      );
      return data.transcripts;
    } catch (error) {
      console.error('Error fetching user transcripts from Fireflies:', error);
      throw new Error('Failed to fetch user transcripts from Fireflies API');
    }
  }

  /**
   * Get a single transcript by ID with full content
   */
  async getTranscriptById(
    transcriptId: string
  ): Promise<FirefliesTranscript> {
    try {
      const data = await this.client.request<FirefliesTranscriptResponse>(
        GET_TRANSCRIPT_BY_ID,
        { transcriptId }
      );
      return data.transcript;
    } catch (error) {
      console.error(
        `Error fetching transcript ${transcriptId} from Fireflies:`,
        error
      );
      throw new Error(
        `Failed to fetch transcript ${transcriptId} from Fireflies API`
      );
    }
  }

  /**
   * Get full transcript text from sentences
   */
  getTranscriptText(transcript: FirefliesTranscript): string {
    if (!transcript.sentences || transcript.sentences.length === 0) {
      return '';
    }

    return transcript.sentences
      .map((sentence) => {
        const speaker = sentence.speaker_name || 'Unknown';
        return `${speaker}: ${sentence.text}`;
      })
      .join('\n');
  }

  /**
   * Fetch all transcripts with pagination (for bulk import)
   */
  async getAllTranscripts(
    userEmail?: string,
    batchSize = 50
  ): Promise<FirefliesTranscript[]> {
    const allTranscripts: FirefliesTranscript[] = [];
    let skip = 0;
    let hasMore = true;

    while (hasMore) {
      const transcripts = userEmail
        ? await this.getUserTranscripts(userEmail, batchSize, skip)
        : await this.getTranscripts(batchSize, skip);

      allTranscripts.push(...transcripts);

      if (transcripts.length < batchSize) {
        hasMore = false;
      } else {
        skip += batchSize;
      }

      // Add a small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    return allTranscripts;
  }
}

/**
 * Factory function to create a Fireflies client
 */
export function createFirefliesClient(
  apiKey?: string,
  userEmail?: string
): FirefliesClient {
  const key = apiKey || process.env.FIREFLIES_API_KEY;
  const email = userEmail || process.env.FIREFLIES_USER_EMAIL;

  if (!key) {
    throw new Error('Fireflies API key is required');
  }

  return new FirefliesClient({ apiKey: key, userEmail: email });
}
