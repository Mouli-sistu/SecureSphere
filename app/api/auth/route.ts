
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(req: Request) {
    await dbConnect();

    try {
        const body = await req.json();
        const { action, email, password, ...userData } = body;

        if (action === 'login') {
            const user = await User.findOne({ email });
            if (!user) {
                return NextResponse.json({ error: 'User not found' }, { status: 404 });
            }
            // Simple password check (In production, use bcrypt)
            if (user.password !== password) {
                return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
            }
            // Return user without password
            const { password: _, ...userWithoutPass } = user.toObject();
            return NextResponse.json(userWithoutPass);

        } else if (action === 'register') {
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return NextResponse.json({ error: 'User already exists' }, { status: 400 });
            }

            const newUser = await User.create({
                email,
                password,
                ...userData
            });

            const { password: _, ...userWithoutPass } = newUser.toObject();
            return NextResponse.json(userWithoutPass, { status: 201 });
        }

        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message || 'Auth failed' }, { status: 500 });
    }
}
