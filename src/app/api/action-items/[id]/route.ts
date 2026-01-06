import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/action-items/[id]
 * Fetch a single action item by ID
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const actionItem = await prisma.actionItem.findUnique({
      where: { id: params.id },
      include: {
        meeting: true,
      },
    });

    if (!actionItem) {
      return NextResponse.json(
        { error: 'Action item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(actionItem);
  } catch (error) {
    console.error('Error fetching action item:', error);
    return NextResponse.json(
      { error: 'Failed to fetch action item' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/action-items/[id]
 * Update an action item
 */
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { status, owner, dueDate, description } = body;

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (owner !== undefined) updateData.owner = owner;
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    if (description !== undefined) updateData.description = description;

    const actionItem = await prisma.actionItem.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json(actionItem);
  } catch (error) {
    console.error('Error updating action item:', error);
    return NextResponse.json(
      { error: 'Failed to update action item' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/action-items/[id]
 * Delete an action item
 */
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.actionItem.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting action item:', error);
    return NextResponse.json(
      { error: 'Failed to delete action item' },
      { status: 500 }
    );
  }
}
