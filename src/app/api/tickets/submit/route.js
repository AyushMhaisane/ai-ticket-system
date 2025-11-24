import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';
import { TicketSchema } from '@/validation/ticketSchema';

export async function POST(request) {
  try {
    const body = await request.json();

    // Validate main fields (Title, Desc, Category)
    const validatedData = TicketSchema.parse(body);

    // Insert into DB
    const { data, error } = await supabase
      .from('tickets')
      .insert({
        title: validatedData.title,
        description: validatedData.description,
        required_skill_name: validatedData.required_skill_name,
        priority: 'LOW',
        created_by: body.user_id,
        status: 'NEW',
        
        // NEW: Save the image URL (if it exists)
        attachment_url: body.attachment_url || null
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, ticketId: data.id });

  } catch (error) {
    console.error('Submit Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to submit ticket' },
      { status: 500 }
    );
  }
}