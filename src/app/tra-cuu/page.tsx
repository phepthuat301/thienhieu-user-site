'use client';

import { useState } from 'react';
import { Search, Phone, ArrowLeft, Clock, FileText } from 'lucide-react';
import { PAIN_AREAS } from '@/lib/pain-areas';

// ─── Types ────────────────────────────────────────────
interface LookupResult {
    id: string;
    name: string;
    phone: string;
    pain_areas: string[];
    status: string;
    doctor_response: string | null;
    responded_at: string | null;
    created_at: string;
}

const painLabel = (id: string) => PAIN_AREAS.find((p) => p.id === id)?.label || id;

const statusText: Record<string, string> = {
    new: '⏳ Đang chờ bác sĩ xem',
    reviewed: '👁️ Bác sĩ đã xem',
    responded: '✅ Đã có phác đồ',
};

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

export default function LookupPage() {
    const [phone, setPhone] = useState('');
    const [results, setResults] = useState<LookupResult[] | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async () => {
        if (!phone.trim() || phone.trim().length < 5) {
            setError('Vui lòng nhập số điện thoại hợp lệ.');
            return;
        }

        setLoading(true);
        setError('');
        setResults(null);

        try {
            const res = await fetch(`/api/lookup?phone=${encodeURIComponent(phone.trim())}`);
            const json = await res.json();

            if (!res.ok) {
                setError(json.error || 'Lỗi tra cứu.');
                return;
            }

            setResults(json.data || []);
        } catch {
            setError('Lỗi kết nối. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="lookup-container">
            {/* Header */}
            <div className="page-header">
                <div className="page-logo">📋</div>
                <h1>Tra cứu phác đồ</h1>
                <p>Nhập số điện thoại đã đăng ký để xem kết quả</p>
            </div>

            {/* Search Box */}
            <div className="neu-card">
                <div className="form-group" style={{ marginBottom: 12 }}>
                    <label className="form-label">Số điện thoại</label>
                    <input
                        className="neu-input"
                        type="tel"
                        placeholder="0901 234 567"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        autoFocus
                    />
                </div>
                <button
                    className="neu-button primary full-width"
                    onClick={handleSearch}
                    disabled={loading}
                >
                    <Search size={18} />
                    {loading ? 'Đang tìm...' : 'Tra cứu'}
                </button>

                {error && (
                    <p style={{ color: 'var(--danger)', fontWeight: 600, marginTop: 10, textAlign: 'center', fontSize: '0.9rem' }}>
                        {error}
                    </p>
                )}
            </div>

            {/* Results */}
            {results !== null && (
                <div className="lookup-result">
                    {results.length === 0 ? (
                        <div className="neu-card lookup-empty">
                            <div className="icon">🔍</div>
                            <p>Không tìm thấy phiếu đăng ký nào với số điện thoại này.</p>
                        </div>
                    ) : (
                        <div className="submission-list" style={{ marginTop: 16 }}>
                            {results.map((r) => (
                                <div key={r.id} className="neu-card" style={{ padding: 20 }}>
                                    {/* Meta */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                        <span style={{ fontWeight: 700, fontSize: '1rem' }}>{r.name}</span>
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                            <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                                            {formatDate(r.created_at)}
                                        </span>
                                    </div>

                                    {/* Pain areas */}
                                    {r.pain_areas.length > 0 && (
                                        <div style={{ marginBottom: 12, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                            Triệu chứng: {r.pain_areas.map(painLabel).join(', ')}
                                        </div>
                                    )}

                                    {/* Status */}
                                    <div style={{ marginBottom: 12 }}>
                                        <span style={{ fontSize: '0.9rem' }}>{statusText[r.status] || statusText.new}</span>
                                    </div>

                                    {/* Doctor Response */}
                                    {r.status === 'responded' && r.doctor_response ? (
                                        <div className="response-card">
                                            <div className="response-label">
                                                <FileText size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                                                Phác đồ từ bác sĩ
                                            </div>
                                            <div className="response-text">{r.doctor_response}</div>
                                            {r.responded_at && (
                                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>
                                                    Phản hồi lúc: {formatDate(r.responded_at)}
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="waiting-badge">
                                            ⏳ Bác sĩ chưa phản hồi — Vui lòng quay lại sau
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Back link */}
            <div style={{ textAlign: 'center', marginTop: 20 }}>
                <a
                    href="/"
                    style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.85rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                    }}
                >
                    <ArrowLeft size={14} /> Về trang đăng ký
                </a>
            </div>
        </div>
    );
}
