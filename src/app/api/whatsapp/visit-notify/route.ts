import { NextRequest, NextResponse } from 'next/server';
import { sendVisitCustomerNotification, sendVisitAssignedNotification } from '@/lib/whatsappService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      customerName, customerMobile, visitNumber,
      category, systemType, systemSizeKw, visitDate,
      assignedToName, assignedPersons, city, priority,
    } = body;

    if (!customerName || !customerMobile || !visitNumber) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const results: Record<string, any> = {};

    // 1. Send to Customer
    const customerResult = await sendVisitCustomerNotification({
      customerMobile,
      customerName,
      visitNumber,
      category: category || '',
      systemType: systemType || '',
      visitDate: visitDate || '',
      assignedToName: assignedToName || 'Mudrabase Team',
    });
    results.customer = customerResult;

    // 2. Send to ALL assigned persons
    const persons: { name: string; phone: string }[] = assignedPersons || [];
    results.assigned = [];
    for (const person of persons) {
      if (person.phone) {
        const r = await sendVisitAssignedNotification({
          assignedMobile: person.phone,
          assignedName: person.name || '',
          visitNumber,
          customerName,
          customerMobile,
          city: city || '',
          category: category || '',
          systemType: systemType || '',
          systemSizeKw: systemSizeKw || '',
          visitDate: visitDate || '',
          priority: priority || 'normal',
        });
        results.assigned.push({ name: person.name, ...r });
      }
    }

    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    console.error('Visit WhatsApp notify error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}
