/**
 * Fireflies API Types
 * Based on Fireflies.ai GraphQL API documentation
 */

export interface FirefliesUser {
  user_id: string;
  name: string;
  email: string;
}

export interface FirefliesParticipant {
  name: string;
  email?: string;
}

export interface FirefliesTranscript {
  id: string;
  title: string;
  date: string;
  duration: number;
  host_email?: string;
  organizer_email?: string;
  transcript_url?: string;
  audio_url?: string;
  video_url?: string;
  sentences?: FirefliesSentence[];
  participants?: FirefliesParticipant[];
}

export interface FirefliesSentence {
  index: number;
  text: string;
  raw_text?: string;
  start_time?: number;
  end_time?: number;
  speaker_name?: string;
  speaker_id?: string;
}

export interface FirefliesTranscriptsResponse {
  transcripts: FirefliesTranscript[];
}

export interface FirefliesTranscriptResponse {
  transcript: FirefliesTranscript;
}

export interface FirefliesApiConfig {
  apiKey: string;
  userEmail?: string;
}
