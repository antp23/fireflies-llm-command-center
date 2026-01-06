/**
 * Fireflies API GraphQL Queries
 */

export const GET_TRANSCRIPTS = `
  query GetTranscripts($limit: Int, $skip: Int) {
    transcripts(limit: $limit, skip: $skip) {
      id
      title
      date
      duration
      host_email
      organizer_email
      transcript_url
      audio_url
      video_url
      participants {
        name
        email
      }
    }
  }
`;

export const GET_TRANSCRIPT_BY_ID = `
  query GetTranscript($transcriptId: String!) {
    transcript(id: $transcriptId) {
      id
      title
      date
      duration
      host_email
      organizer_email
      transcript_url
      audio_url
      video_url
      participants {
        name
        email
      }
      sentences {
        index
        text
        raw_text
        start_time
        end_time
        speaker_name
        speaker_id
      }
    }
  }
`;

export const GET_USER_TRANSCRIPTS = `
  query GetUserTranscripts($userEmail: String!, $limit: Int, $skip: Int) {
    transcripts(
      limit: $limit
      skip: $skip
      user: { email: $userEmail }
    ) {
      id
      title
      date
      duration
      host_email
      organizer_email
      transcript_url
      audio_url
      video_url
      participants {
        name
        email
      }
    }
  }
`;
