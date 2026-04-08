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

    // Validate file type
    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Only PDF files are accepted' }, { status: 400 });
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size must be less than 5MB' }, { status: 400 });
    }

    // Get current resume count for versioning
    const { data: existing } = await supabase
      .from('resumes')
      .select('version')
      .eq('student_id', studentId)
      .order('version', { ascending: false })
      .limit(1);

    const version = (existing?.[0]?.version || 0) + 1;
    const filePath = `${studentId}/resume_v${version}.pdf`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      throw uploadError;
    }

    const { data: urlData } = supabase.storage
      .from('resumes')
      .getPublicUrl(filePath);

    // Save record to database
    const { data: resume, error: dbError } = await supabase
      .from('resumes')
      .insert({
        student_id: studentId,
        file_url: urlData.publicUrl,
        version,
      })
      .select()
      .single();

    if (dbError) throw dbError;

    return NextResponse.json({ success: true, resume });
  } catch (error) {
    console.error('Resume upload error:', error);
    return NextResponse.json({ error: 'Failed to upload resume' }, { status: 500 });
  }
}
