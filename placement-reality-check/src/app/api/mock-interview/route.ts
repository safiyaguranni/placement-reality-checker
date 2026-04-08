import { NextRequest, NextResponse } from 'next/server';
import { generateInterviewFeedback } from '@/lib/groq';
import { streamChat } from '@/lib/groq';

export async function POST(request: NextRequest) {
  try {
    const { action, company_target, messages, questions, answers } = await request.json();

    if (action === 'start') {
      // Start a mock interview session
      const systemMessage = {
        role: 'user' as const,
        content: `Start a mock interview for ${company_target || 'a top tech company'}. Begin with an introduction round. Ask me to introduce myself first.`,
      };

      const stream = await streamChat([systemMessage], 'mock_interview');

      const encoder = new TextEncoder();
      const readable = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of stream) {
              const content = chunk.choices[0]?.delta?.content || '';
              if (content) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
              }
            }
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          } catch (error) {
            controller.close();
            console.error('Interview stream error:', error);
          }
        },
      });

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    }

    if (action === 'continue') {
      // Continue interview conversation
      const stream = await streamChat(
        messages || [],
        'mock_interview'
      );

      const encoder = new TextEncoder();
      const readable = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of stream) {
              const content = chunk.choices[0]?.delta?.content || '';
              if (content) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
              }
            }
            controller.enqueue(encoder.encode('data: [DONE]\n\n'));
            controller.close();
          } catch (error) {
            controller.close();
            console.error('Interview stream error:', error);
          }
        },
      });

      return new Response(readable, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    }

    if (action === 'feedback') {
      // Generate interview feedback
      const feedback = await generateInterviewFeedback(
        questions || [],
        answers || [],
        company_target || 'General'
      );

      return NextResponse.json({ success: true, feedback });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Mock interview error:', error);
    return NextResponse.json({ error: 'Failed to process mock interview' }, { status: 500 });
  }
}
