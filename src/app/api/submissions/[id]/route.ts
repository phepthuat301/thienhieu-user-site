import { NextRequest, NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

// PUT — Doctor updates a submission with treatment plan
export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await req.json();

        const { doctor_response } = body;
        if (!doctor_response || !doctor_response.trim()) {
            return NextResponse.json(
                { error: 'Phác đồ không được để trống.' },
                { status: 400 }
            );
        }

        const { data, error } = await getSupabase()
            .from('submissions')
            .update({
                doctor_response: doctor_response.trim(),
                status: 'responded',
                responded_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select()
            .single();

        if (error) {
            console.error('Supabase update error:', error);
            return NextResponse.json({ error: 'Lỗi cập nhật.' }, { status: 500 });
        }

        return NextResponse.json({ data });
    } catch (err) {
        console.error('API error:', err);
        return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
}
