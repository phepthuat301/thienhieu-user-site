'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Lock,
    LogOut,
    ChevronDown,
    ChevronUp,
    Send,
    Phone,
    Clock,
    FileText,
    RefreshCw,
} from 'lucide-react';
import { PAIN_AREAS } from '@/lib/pain-areas';
import {
    TIME_SLOTS,
    FREQUENCY_OPTIONS,
    URGENCY_OPTIONS,
    BUDGET_PRESETS,
} from '@/lib/form-options';

// ─── Types ────────────────────────────────────────────
interface Submission {
    id: string;
    name: string;
    phone: string;
    age: number | null;
    gender: string | null;
    pain_areas: string[];
    pain_description: string | null;
    budget_range: string | null;
    budget_custom: number | null;
    preferred_time: string[];
    frequency: string | null;
    urgency: string | null;
    schedule_note: string | null;
    medical_history: string | null;
    status: string;
    doctor_response: string | null;
    responded_at: string | null;
    created_at: string;
}

// ─── Helpers ─────────────────────────────────────────
const painLabel = (id: string) => PAIN_AREAS.find((p) => p.id === id)?.label || id;
const timeLabel = (val: string) => TIME_SLOTS.find((t) => t.value === val)?.label || val;
const freqLabel = (val: string) => FREQUENCY_OPTIONS.find((f) => f.value === val)?.label || val;
const urgencyLabel = (val: string) => URGENCY_OPTIONS.find((u) => u.value === val)?.label || val;
const budgetLabel = (val: string) => {
    if (val === 'custom') return 'Số khác';
    const p = BUDGET_PRESETS.find((b) => b.value === val);
    return p ? p.label : val;
};

const statusMap: Record<string, { label: string; cls: string }> = {
    new: { label: 'Mới', cls: 'new' },
    reviewed: { label: 'Đã xem', cls: 'reviewed' },
    responded: { label: 'Đã phản hồi', cls: 'responded' },
};

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

// ─── Component ────────────────────────────────────────
export default function DoctorPage() {
    const [authed, setAuthed] = useState(false);
    const [password, setPassword] = useState('');
    const [authError, setAuthError] = useState('');
    const [authLoading, setAuthLoading] = useState(false);

    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [loading, setLoading] = useState(false);
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [responseText, setResponseText] = useState('');
    const [responding, setResponding] = useState(false);

    const fetchSubmissions = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/submissions');
            const json = await res.json();
            setSubmissions(json.data || []);
        } catch {
            console.error('Fetch failed');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (authed) fetchSubmissions();
    }, [authed, fetchSubmissions]);

    // ─── Login ───
    const handleLogin = async () => {
        setAuthLoading(true);
        setAuthError('');
        try {
            const res = await fetch('/api/doctor-auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            });
            if (res.ok) {
                setAuthed(true);
            } else {
                setAuthError('Mật khẩu không đúng.');
            }
        } catch {
            setAuthError('Lỗi kết nối.');
        } finally {
            setAuthLoading(false);
        }
    };

    // ─── Submit Response ───
    const handleRespond = async (id: string) => {
        if (!responseText.trim()) return;
        setResponding(true);
        try {
            const res = await fetch(`/api/submissions/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ doctor_response: responseText }),
            });
            if (res.ok) {
                setResponseText('');
                fetchSubmissions();
            }
        } catch {
            console.error('Response failed');
        } finally {
            setResponding(false);
        }
    };

    // ─── Toggle Card ───
    const toggleCard = (id: string) => {
        if (expandedId === id) {
            setExpandedId(null);
            setResponseText('');
        } else {
            setExpandedId(id);
            const sub = submissions.find((s) => s.id === id);
            setResponseText(sub?.doctor_response || '');
        }
    };

    // ─── Login Gate ───
    if (!authed) {
        return (
            <div className="login-gate">
                <div className="neu-card login-card">
                    <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🔒</div>
                    <h2>Doctor Dashboard</h2>
                    <p>Nhập mật khẩu để truy cập</p>
                    <div className="form-group">
                        <input
                            className="neu-input"
                            type="password"
                            placeholder="Mật khẩu"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                            autoFocus
                        />
                    </div>
                    <button
                        className="neu-button primary full-width"
                        onClick={handleLogin}
                        disabled={authLoading || !password}
                    >
                        <Lock size={18} />
                        {authLoading ? 'Đang xác thực...' : 'Đăng nhập'}
                    </button>
                    {authError && <p className="login-error">{authError}</p>}
                </div>
            </div>
        );
    }

    // ─── Dashboard ───
    return (
        <div className="doctor-container">
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>👨‍⚕️ Dashboard</h1>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {submissions.length} phiếu đăng ký
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button className="neu-button" onClick={fetchSubmissions} disabled={loading}>
                        <RefreshCw size={18} className={loading ? 'spin' : ''} />
                    </button>
                    <button className="neu-button" onClick={() => setAuthed(false)}>
                        <LogOut size={18} />
                    </button>
                </div>
            </div>

            {/* Submission List */}
            {loading && submissions.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                    Đang tải...
                </div>
            ) : submissions.length === 0 ? (
                <div className="neu-card" style={{ textAlign: 'center', padding: 40 }}>
                    <div style={{ fontSize: '2rem', marginBottom: 12 }}>📋</div>
                    <p style={{ color: 'var(--text-muted)' }}>Chưa có phiếu đăng ký nào.</p>
                </div>
            ) : (
                <div className="submission-list">
                    {submissions.map((sub) => {
                        const isExpanded = expandedId === sub.id;
                        const st = statusMap[sub.status] || statusMap.new;
                        return (
                            <div key={sub.id} className="submission-card" onClick={() => toggleCard(sub.id)}>
                                {/* Header */}
                                <div className="submission-header">
                                    <span className="patient-name">{sub.name}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span className={`status-badge ${st.cls}`}>{st.label}</span>
                                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                    </div>
                                </div>

                                {/* Meta */}
                                <div className="submission-meta">
                                    <span><Phone size={14} /> {sub.phone}</span>
                                    <span><Clock size={14} /> {formatDate(sub.created_at)}</span>
                                    {sub.pain_areas.length > 0 && (
                                        <span>🔴 {sub.pain_areas.length} điểm đau</span>
                                    )}
                                </div>

                                {/* Expanded Detail */}
                                {isExpanded && (
                                    <div className="submission-detail" onClick={(e) => e.stopPropagation()}>
                                        {/* Personal info */}
                                        <div className="detail-section">
                                            <h4>Thông tin cá nhân</h4>
                                            <p>
                                                {sub.name}
                                                {sub.age ? ` · ${sub.age} tuổi` : ''}
                                                {sub.gender ? ` · ${sub.gender === 'male' ? 'Nam' : sub.gender === 'female' ? 'Nữ' : 'Khác'}` : ''}
                                            </p>
                                            {sub.medical_history && (
                                                <p style={{ marginTop: 4, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                                    Tiền sử: {sub.medical_history}
                                                </p>
                                            )}
                                        </div>

                                        {/* Pain areas */}
                                        {sub.pain_areas.length > 0 && (
                                            <div className="detail-section">
                                                <h4>Điểm đau</h4>
                                                <ul>
                                                    {sub.pain_areas.map((id) => (
                                                        <li key={id}>{painLabel(id)}</li>
                                                    ))}
                                                </ul>
                                                {sub.pain_description && (
                                                    <p style={{ marginTop: 6, fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                                                        &ldquo;{sub.pain_description}&rdquo;
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {/* Budget */}
                                        {(sub.budget_range || sub.budget_custom) && (
                                            <div className="detail-section">
                                                <h4>Ngân sách</h4>
                                                <p>
                                                    {sub.budget_range && sub.budget_range !== 'custom'
                                                        ? budgetLabel(sub.budget_range)
                                                        : ''}
                                                    {sub.budget_custom
                                                        ? ` ${sub.budget_custom.toLocaleString('vi-VN')} VNĐ`
                                                        : ''}
                                                </p>
                                            </div>
                                        )}

                                        {/* Schedule */}
                                        {(sub.preferred_time.length > 0 || sub.frequency || sub.urgency) && (
                                            <div className="detail-section">
                                                <h4>Lịch hẹn mong muốn</h4>
                                                {sub.preferred_time.length > 0 && (
                                                    <p>Khung giờ: {sub.preferred_time.map(timeLabel).join(', ')}</p>
                                                )}
                                                {sub.frequency && <p>Tần suất: {freqLabel(sub.frequency)}</p>}
                                                {sub.urgency && <p>Cấp thiết: {urgencyLabel(sub.urgency)}</p>}
                                                {sub.schedule_note && (
                                                    <p style={{ marginTop: 4, fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                                                        &ldquo;{sub.schedule_note}&rdquo;
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {/* Doctor Response */}
                                        {sub.status === 'responded' && sub.doctor_response ? (
                                            <div className="detail-section">
                                                <h4>✅ Phác đồ đã gửi</h4>
                                                <div className="response-text">{sub.doctor_response}</div>
                                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 6 }}>
                                                    Gửi lúc: {sub.responded_at ? formatDate(sub.responded_at) : ''}
                                                </p>
                                            </div>
                                        ) : null}

                                        {/* Response Form */}
                                        <div className="response-form">
                                            <h4>
                                                <FileText size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                                                {sub.doctor_response ? 'Cập nhật phác đồ' : 'Viết phác đồ điều trị'}
                                            </h4>
                                            <textarea
                                                className="neu-input"
                                                rows={5}
                                                placeholder="Nhập phác đồ điều trị cho bệnh nhân..."
                                                value={responseText}
                                                onChange={(e) => setResponseText(e.target.value)}
                                            />
                                            <div style={{ marginTop: 12 }}>
                                                <button
                                                    className="neu-button success full-width"
                                                    disabled={responding || !responseText.trim()}
                                                    onClick={() => handleRespond(sub.id)}
                                                >
                                                    <Send size={18} />
                                                    {responding ? 'Đang gửi...' : 'Gửi phác đồ'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
