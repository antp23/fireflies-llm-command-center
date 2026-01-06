import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createFirefliesClient } from '@/lib/fireflies';

/**
 * POST /api/sync
 * Trigger sync with Fireflies API
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { mode = 'incremental' } = body;

    const fireflies = createFirefliesClient();

    let transcripts;
    if (mode === 'full') {
      // Full sync - get all transcripts
      transcripts = await fireflies.getAllTranscripts();
    } else {
      // Incremental sync - get recent transcripts
      // For MVP, we'll fetch the last 50 transcripts
      transcripts = await fireflies.getUserTranscripts(undefined, 50, 0);
    }

    let imported = 0;
    let skipped = 0;
    let errors = 0;

    for (const transcript of transcripts) {
      try {
        // Check if meeting already exists
        const existing = await prisma.meeting.findUnique({
          where: { firefliesId: transcript.id },
        });

        if (existing) {
          skipped++;
          continue;
        }

        // Fetch full transcript with sentences
        const fullTranscript = await fireflies.getTranscriptById(transcript.id);
        const transcriptText = fireflies.getTranscriptText(fullTranscript);

        // Create meeting record
        await prisma.meeting.create({
          data: {
            firefliesId: transcript.id,
            title: transcript.title,
            date: new Date(transcript.date),
            durationMinutes: Math.round(transcript.duration / 60),
            participants: transcript.participants || [],
            transcriptRaw: transcriptText,
            firefliesUrl: transcript.transcript_url,
            processingStatus: 'PENDING',
          },
        });

        imported++;
      } catch (error) {
        console.error(`Error importing transcript ${transcript.id}:`, error);
        errors++;
      }
    }

    // TODO: Trigger processing jobs for new meetings

    return NextResponse.json({
      success: true,
      stats: {
        total: transcripts.length,
        imported,
        skipped,
        errors,
      },
    });
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      {
        error: 'Sync failed',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/sync
 * Get sync status
 */
export async function GET() {
  try {
    const total = await prisma.meeting.count();
    const pending = await prisma.meeting.count({
      where: { processingStatus: 'PENDING' },
    });
    const processing = await prisma.meeting.count({
      where: { processingStatus: 'PROCESSING' },
    });
    const completed = await prisma.meeting.count({
      where: { processingStatus: 'COMPLETED' },
    });
    const failed = await prisma.meeting.count({
      where: { processingStatus: 'FAILED' },
    });

    const lastSync = await prisma.meeting.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });

    return NextResponse.json({
      stats: {
        total,
        pending,
        processing,
        completed,
        failed,
      },
      lastSync: lastSync?.createdAt || null,
    });
  } catch (error) {
    console.error('Error fetching sync status:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sync status' },
      { status: 500 }
    );
  }
}
