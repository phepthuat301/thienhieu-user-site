import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

// GET — Health check for Supabase connection
export async function GET() {
    try {
        const supabase = getSupabase();

        // Simple query to test connection
        const { data, error } = await supabase
            .from('submissions')
            .select('id')
            .limit(1);

        if (error) {
            return NextResponse.json({
                connected: false,
                error: error.message,
                code: error.code,
                hint: error.hint,
                supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
                hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
            }, { status: 500 });
        }

        return NextResponse.json({
            connected: true,
            message: 'Supabase kết nối thành công!',
            rowCount: data?.length ?? 0,
        });
    } catch (err) {
        return NextResponse.json({
            connected: false,
            error: String(err),
        }, { status: 500 });
    }
}
