import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

// POST — Create a new submission
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        const { name, phone } = body;
        if (!name || !phone) {
            return NextResponse.json(
                { error: 'Tên và số điện thoại là bắt buộc.' },
                { status: 400 }
            );
        }

        const { data, error } = await getSupabase()
            .from('submissions')
            .insert({
                name: body.name,
                phone: body.phone,
                age: body.age || null,
                gender: body.gender || null,
                pain_areas: body.pain_areas || [],
                pain_description: body.pain_description || null,
                budget_range: body.budget_range || null,
                budget_custom: body.budget_custom || null,
                preferred_time: body.preferred_time || [],
                frequency: body.frequency || null,
                urgency: body.urgency || null,
                schedule_note: body.schedule_note || null,
                medical_history: body.medical_history || null,
            })
            .select()
            .single();

        if (error) {
            console.error('Supabase insert error:', error);
            return NextResponse.json(
                { error: 'Lỗi lưu dữ liệu.', detail: error.message, code: error.code, hint: error.hint },
                { status: 500 }
            );
        }

        return NextResponse.json({ data }, { status: 201 });
    } catch (err) {
        console.error('API error:', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}

// GET — Fetch all submissions (for doctor dashboard)
export async function GET() {
    try {
        const { data, error } = await getSupabase()
            .from('submissions')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Supabase fetch error:', error);
            return NextResponse.json({ error: 'Lỗi truy vấn.' }, { status: 500 });
        }

        return NextResponse.json({ data });
    } catch (err) {
        console.error('API error:', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
