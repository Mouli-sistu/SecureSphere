
import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';

import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Organization from '@/models/Organization';
import File from '@/models/File';
import Log from '@/models/Log';
import { MOCK_USERS, MOCK_ORGS, MOCK_FILES, MOCK_LOGS } from '@/constants';

export async function POST(req: Request) {
    await dbConnect();
    try {
        // Clear existing data (optional, but good for clean seed)
        // await User.deleteMany({});
        // await Organization.deleteMany({});
        // await File.deleteMany({});
        // await Log.deleteMany({});

        // Upsert Users
        for (const user of MOCK_USERS) {
            const { id, ...rest } = user;
            // Mock users in constants don't have passwords, give them a default
            await User.updateOne({ id: user.id }, { ...user, password: 'password123' }, { upsert: true });
        }

        // Upsert Orgs
        for (const org of MOCK_ORGS) {
            await Organization.updateOne({ id: org.id }, org, { upsert: true });
        }

        // Upsert Files
        for (const file of MOCK_FILES) {
            await File.updateOne({ id: file.id }, file, { upsert: true });
        }

        // Upsert Logs
        for (const log of MOCK_LOGS) {
            await Log.updateOne({ id: log.id }, log, { upsert: true });
        }

        return NextResponse.json({ success: true, message: 'Database seeded successfully' });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
