
import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';

import dbConnect from '@/lib/mongodb';
import File from '@/models/File';

export async function GET(req: Request) {
    await dbConnect();
    try {
        const files = await File.find({ status: 'active' }).sort({ timestamp: -1 });
        return NextResponse.json(files);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch files' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    await dbConnect();
    try {
        const body = await req.json();
        const file = await File.create(body);
        return NextResponse.json(file, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create file metadata' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    await dbConnect();
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'File ID is required' }, { status: 400 });
        }

        const result = await File.findOneAndUpdate({ id }, { status: 'deleted' });

        if (!result) {
            return NextResponse.json({ error: 'File not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete file' }, { status: 500 });
    }
}
