import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const studentId = formData.get('student_id') as string;

    if (!file || !studentId) {
      return NextResponse.json({ error: 'File and student_id are required' }, { status: 400 });
    }

    // Validate file size (10MB max for notes)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size must be less than 10MB' }, { status: 400 });
    }

    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filePath = `${studentId}/${timestamp}_${sanitizedName}`;

    // Upload to Supabase Storage 'notes' bucket
    const { error: uploadError } = await supabase.storage
      .from('notes')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      throw uploadError;
    }

    const { data: urlData } = supabase.storage
      .from('notes')
      .getPublicUrl(filePath);

    // Save metadata to notes table
    const { data: note, error: dbError } = await supabase
      .from('notes')
      .insert({
        student_id: studentId,
        file_name: file.name,
        file_url: urlData.publicUrl,
        file_size: file.size,
        file_type: file.type,
      })
      .select()
      .single();

    if (dbError) throw dbError;

    return NextResponse.json({ success: true, note });
  } catch (error) {
    console.error('Notes upload error:', error);
    return NextResponse.json({ error: 'Failed to upload note' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('student_id');

    if (!studentId) {
      return NextResponse.json({ error: 'student_id is required' }, { status: 400 });
    }

    const { data: notes, error } = await supabase
      .from('notes')
      .select('*')
      .eq('student_id', studentId)
      .order('uploaded_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ notes });
  } catch (error) {
    console.error('Notes fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { note_id, file_path } = await request.json();

    if (!note_id) {
      return NextResponse.json({ error: 'note_id is required' }, { status: 400 });
    }

    // Delete from storage if path provided
    if (file_path) {
      await supabase.storage.from('notes').remove([file_path]);
    }

    // Delete from database
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', note_id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Notes delete error:', error);
    return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 });
  }
}
