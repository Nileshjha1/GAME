import { pusherServer } from '@/lib/pusher-server';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { roomCode, event, data } = await req.json();

    if (!roomCode || !event || !data) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    await pusherServer.trigger(`room-${roomCode}`, event, data);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Pusher trigger error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
