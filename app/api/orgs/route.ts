
import { NextResponse } from 'next/server';
export const dynamic = 'force-dynamic';

import dbConnect from '@/lib/mongodb';
import Organization from '@/models/Organization';

export async function GET(req: Request) {
    await dbConnect();
    try {
        const orgs = await Organization.find({});
        return NextResponse.json(orgs);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch organizations' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    await dbConnect();
    try {
        const body = await req.json();
        // Check if ID exists
        const existing = await Organization.findOne({ id: body.id });
        if (existing) {
            return NextResponse.json({ error: 'Organization ID already exists' }, { status: 400 });
        }
        const org = await Organization.create(body);
        return NextResponse.json(org, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to create organization' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    await dbConnect();
    try {
        const body = await req.json();
        const { id, ...updates } = body;

        if (!id) {
            return NextResponse.json({ error: 'Organization ID is required' }, { status: 400 });
        }

        const updatedOrg = await Organization.findOneAndUpdate(
            { id },
            updates,
            { new: true }
        );

        if (!updatedOrg) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        return NextResponse.json(updatedOrg);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update organization' }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    await dbConnect();
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Organization ID is required' }, { status: 400 });
        }

        const result = await Organization.findOneAndDelete({ id });

        if (!result) {
            return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete organization' }, { status: 500 });
    }
}
