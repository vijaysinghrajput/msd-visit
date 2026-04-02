import { NextRequest, NextResponse } from 'next/server';
import { sendVisitStatusCustomerNotification, sendVisitStatusCreatorNotification } from '@/lib/whatsappService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      visitNumber, customerName, customerMobile,
      newStatus, updatedByName, note,
      creatorName, creatorMobile, updatedById, createdById,
    } = body;

    if (!visitNumber || !customerMobile || !newStatus) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const results: Record<string, any> = {};

    // 1. Send status update to Customer
    const customerResult = await sendVisitStatusCustomerNotification({
      customerMobile,
      customerName: customerName || '',
      visitNumber,
      newStatus,
      updatedByName: updatedByName || 'Mudrabase Team',
      note: note || '',
    });
    results.customer = customerResult;

    // 2. Send status update to Creator (only if creator is different from updater)
    if (creatorMobile && createdById !== updatedById) {
      const creatorResult = await sendVisitStatusCreatorNotification({
        creatorMobile,
        creatorName: creatorName || '',
        visitNumber,
        customerName: customerName || '',
        newStatus,
        updatedByName: updatedByName || 'Mudrabase Team',
        note: note || '',
      });
      results.creator = creatorResult;
    }

    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    console.error('Status WhatsApp notify error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}
