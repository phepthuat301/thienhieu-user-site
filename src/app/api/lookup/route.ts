import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

// GET — Lookup submissions by phone number
export async function GET(req: NextRequest) {
    try {
        const phone = req.nextUrl.searchParams.get('phone');

        if (!phone || phone.trim().length < 5) {
            return NextResponse.json(
                { error: 'Vui lòng nhập số điện thoại hợp lệ.' },
                { status: 400 }
            );
        }

        const { data, error } = await getSupabase()
            .from('submissions')
            .select('id, name, phone, pain_areas, status, doctor_response, responded_at, created_at')
            .eq('phone', phone.trim())
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Supabase lookup error:', error);
            return NextResponse.json({ error: 'Lỗi truy vấn.' }, { status: 500 });
        }

        return NextResponse.json({ data });
    } catch (err) {
        console.error('API error:', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
