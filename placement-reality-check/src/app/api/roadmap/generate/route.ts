import { NextRequest, NextResponse } from 'next/server';
import { generateRoadmap } from '@/lib/groq';

export async function POST(request: NextRequest) {
  try {
    const { skills, cgpa, target_companies, weeks_available } = await request.json();

    if (!skills || !cgpa) {
      return NextResponse.json({ error: 'Skills and CGPA are required' }, { status: 400 });
    }

    const plan = await generateRoadmap(
      skills || [],
      Number(cgpa),
      target_companies || ['TCS', 'Infosys'],
      Number(weeks_available) || 8
    );

    return NextResponse.json({ success: true, plan });
  } catch (error) {
    console.error('Roadmap generate error:', error);
    return NextResponse.json({ error: 'Failed to generate roadmap' }, { status: 500 });
  }
}
