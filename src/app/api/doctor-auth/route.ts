import { NextRequest, NextResponse } from 'next/server';

// POST — Verify doctor password
export async function POST(req: NextRequest) {
    try {
        const { password } = await req.json();

        const doctorPassword = process.env.DOCTOR_PASSWORD;
        if (!doctorPassword) {
            return NextResponse.json(
                { error: 'Mật khẩu chưa được cấu hình.' },
                { status: 500 }
            );
        }

        if (password !== doctorPassword) {
            return NextResponse.json(
                { error: 'Mật khẩu không đúng.' },
                { status: 401 }
            );
        }

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error('Auth error:', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
