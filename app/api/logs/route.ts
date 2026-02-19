
import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';

import dbConnect from '@/lib/mongodb';
import Log from '@/models/Log';

export async function GET(req: Request) {
    await dbConnect();
    try {
        const logs = await Log.find({}).sort({ timestamp: -1 });
        return NextResponse.json(logs);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    await dbConnect();
    try {
        const body = await req.json();
        const log = await Log.create(body);
        return NextResponse.json(log, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create log' }, { status: 400 });
    }
}
