import { NextRequest, NextResponse } from 'next/server';
import { streamChat } from '@/lib/groq';
import { ChatMode, ChatMessage } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const { messages, mode } = (await request.json()) as {
      messages: ChatMessage[];
      mode: ChatMode;
    };

    if (!messages || !mode) {
      return NextResponse.json({ error: 'Messages and mode are required' }, { status: 400 });
    }

    const stream = await streamChat(messages, mode);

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
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: 'Stream error' })}\n\n`)
          );
          controller.close();
          console.error('Stream error:', error);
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
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: 'Failed to process chat request' }, { status: 500 });
  }
}
