import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/meetings/[id]
 * Fetch a single meeting by ID
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const meeting = await prisma.meeting.findUnique({
      where: { id: params.id },
      include: {
        actionItems: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!meeting) {
      return NextResponse.json(
        { error: 'Meeting not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(meeting);
  } catch (error) {
    console.error('Error fetching meeting:', error);
    return NextResponse.json(
      { error: 'Failed to fetch meeting' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/meetings/[id]
 * Update a meeting (e.g., trigger reprocessing)
 */
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'reprocess') {
      // Update status to pending to trigger reprocessing
      const meeting = await prisma.meeting.update({
        where: { id: params.id },
        data: {
          processingStatus: 'PENDING',
          summaryOverview: null,
          summaryNotes: null,
        },
      });

      // TODO: Trigger processing job

      return NextResponse.json({
        message: 'Meeting queued for reprocessing',
        meeting,
      });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error updating meeting:', error);
    return NextResponse.json(
      { error: 'Failed to update meeting' },
      { status: 500 }
    );
  }
}
