
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Organization from '@/models/Organization';
import Log from '@/models/Log';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
    await dbConnect();
    try {
        const { orgs, logs, profiles } = await req.json();
        console.log(`Migration API called: ${orgs?.length || 0} orgs, ${logs?.length || 0} logs, ${profiles?.length || 0} profiles`);

        if (orgs && Array.isArray(orgs)) {
            for (const org of orgs) {
                await Organization.updateOne({ id: org.id }, org, { upsert: true });
            }
        }

        if (logs && Array.isArray(logs)) {
            for (const log of logs) {
                // Ensure ID exists for logs
                const logId = log.id || `LOG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                await Log.updateOne({ id: logId }, { ...log, id: logId }, { upsert: true });
            }
        }

        if (profiles && Array.isArray(profiles)) {
            for (const profile of profiles) {
                // We don't overwrite passwords if they exist, but we ensure the user exists
                const existingUser = await User.findOne({ id: profile.id });
                if (!existingUser) {
                    await User.create({
                        ...profile,
                        password: 'migrated_user_pwd' // Placeholder for migrated users
                    });
                } else {
                    await User.updateOne({ id: profile.id }, profile);
                }
            }
        }

        return NextResponse.json({ success: true, message: 'Client data migrated successfully' });
    } catch (error: any) {
        console.error('Client migration error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
