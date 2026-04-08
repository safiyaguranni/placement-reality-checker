import { NextRequest, NextResponse } from 'next/server';
import { summarizeResume, extractSkills, classifyDomain } from '@/lib/huggingface';
import { calculateATSScore } from '@/lib/ats-scorer';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const { resume_id, resume_text, student_id, target_role } = await request.json();

    if (!resume_text || !student_id) {
      return NextResponse.json(
        { error: 'resume_text and student_id are required' },
        { status: 400 }
      );
    }

    // Run all analyses in parallel
    const [summary, skills, domain, atsBreakdown] = await Promise.all([
      summarizeResume(resume_text),
      extractSkills(resume_text),
      classifyDomain(resume_text),
      Promise.resolve(calculateATSScore(resume_text, target_role)),
    ]);

    // Determine strong/weak areas based on ATS breakdown
    const strongAreas: string[] = [];
    const weakAreas: string[] = [];

    if (atsBreakdown.keyword_score >= 18) strongAreas.push('Keyword optimization');
    else weakAreas.push('Keyword optimization');

    if (atsBreakdown.section_completeness >= 18) strongAreas.push('Section structure');
    else weakAreas.push('Section structure');

    if (atsBreakdown.action_verb_score >= 10) strongAreas.push('Action verb usage');
    else weakAreas.push('Action verb usage');

    if (atsBreakdown.quantification_score >= 10) strongAreas.push('Quantified achievements');
    else weakAreas.push('Quantified achievements');

    if (atsBreakdown.formatting_score >= 15) strongAreas.push('Formatting');
    else weakAreas.push('Formatting');

    // Build suggestions
    const suggestions = [];
    if (atsBreakdown.details.missing_keywords?.length > 0) {
      suggestions.push({
        category: 'Keywords',
        text: `Add these keywords: ${atsBreakdown.details.missing_keywords.slice(0, 5).join(', ')}`,
        priority: 'high',
      });
    }
    if (atsBreakdown.details.suggested_action_verbs?.length > 0) {
      suggestions.push({
        category: 'Action Verbs',
        text: `Use stronger verbs like: ${atsBreakdown.details.suggested_action_verbs.join(', ')}`,
        priority: 'medium',
      });
    }
    if (atsBreakdown.details.formatting_issues?.length > 0) {
      suggestions.push({
        category: 'Formatting',
        text: atsBreakdown.details.formatting_issues.join('; '),
        priority: 'medium',
      });
    }
    if (atsBreakdown.details.quantification_tips?.length > 0) {
      suggestions.push({
        category: 'Impact',
        text: atsBreakdown.details.quantification_tips.join('; '),
        priority: 'high',
      });
    }

    // Save to database
    const analysisData = {
      resume_id: resume_id || null,
      student_id,
      domain: domain.domain,
      weak_areas: weakAreas,
      strong_areas: strongAreas,
      suggestions,
      tell_me_about_yourself: summary,
    };

    const { data: analysis } = await supabase
      .from('ai_analysis')
      .insert(analysisData)
      .select()
      .single();

    // Update resume with ATS score and extracted skills
    if (resume_id) {
      await supabase
        .from('resumes')
        .update({
          ats_score: atsBreakdown.total,
          summary,
          extracted_skills: skills,
        })
        .eq('id', resume_id);
    }

    return NextResponse.json({
      success: true,
      analysis,
      ats_breakdown: atsBreakdown,
      skills,
      domain,
      summary,
    });
  } catch (error) {
    console.error('Resume analyze error:', error);
    return NextResponse.json({ error: 'Failed to analyze resume' }, { status: 500 });
  }
}
