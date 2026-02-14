'use client';

import { useState } from 'react';
import { PAIN_AREAS } from '@/lib/pain-areas';
import {
    BUDGET_PRESETS,
    TIME_SLOTS,
    FREQUENCY_OPTIONS,
    URGENCY_OPTIONS,
    GENDER_OPTIONS,
} from '@/lib/form-options';
import {
    User,
    Phone,
    ChevronRight,
    ChevronLeft,
    Send,
    Search,
    Calendar,
    Wallet,
    Heart,
    Check,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────
interface FormData {
    name: string;
    phone: string;
    age: string;
    gender: string;
    pain_areas: string[];
    pain_description: string;
    budget_range: string;
    budget_custom: string;
    preferred_time: string[];
    frequency: string;
    urgency: string;
    schedule_note: string;
    medical_history: string;
}

const INITIAL: FormData = {
    name: '',
    phone: '',
    age: '',
    gender: '',
    pain_areas: [],
    pain_description: '',
    budget_range: '',
    budget_custom: '',
    preferred_time: [],
    frequency: '',
    urgency: '',
    schedule_note: '',
    medical_history: '',
};

const STEPS = [
    { label: 'Thông tin', icon: <User size={18} /> },
    { label: 'Triệu chứng', icon: <Heart size={18} /> },
    { label: 'Chi phí', icon: <Wallet size={18} /> },
    { label: 'Lịch hẹn', icon: <Calendar size={18} /> },
];

// ─── Component ────────────────────────────────────────
export default function PatientForm() {
    const [step, setStep] = useState(0);
    const [form, setForm] = useState<FormData>(INITIAL);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    // helpers
    const update = (key: keyof FormData, value: string | string[]) =>
        setForm((p) => ({ ...p, [key]: value }));

    const toggleArray = (key: 'pain_areas' | 'preferred_time', value: string) => {
        setForm((p) => {
            const arr = p[key] as string[];
            return {
                ...p,
                [key]: arr.includes(value)
                    ? arr.filter((v) => v !== value)
                    : [...arr, value],
            };
        });
    };

    const canNext = () => {
        if (step === 0) return form.name.trim() !== '' && form.phone.trim() !== '';
        return true;
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        setError('');
        try {
            const res = await fetch('/api/submissions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: form.name.trim(),
                    phone: form.phone.trim(),
                    age: form.age ? parseInt(form.age) : null,
                    gender: form.gender || null,
                    pain_areas: form.pain_areas,
                    pain_description: form.pain_description.trim() || null,
                    budget_range: form.budget_range || null,
                    budget_custom: form.budget_custom ? parseInt(form.budget_custom) : null,
                    preferred_time: form.preferred_time,
                    frequency: form.frequency || null,
                    urgency: form.urgency || null,
                    schedule_note: form.schedule_note.trim() || null,
                    medical_history: form.medical_history.trim() || null,
                }),
            });
            if (!res.ok) throw new Error('Gửi thất bại');
            setSubmitted(true);
        } catch {
            setError('Có lỗi xảy ra. Vui lòng thử lại.');
        } finally {
            setSubmitting(false);
        }
    };

    // ─── Success Screen ───
    if (submitted) {
        return (
            <div className="page-container">
                <div className="neu-card success-screen">
                    <div className="success-icon">✅</div>
                    <h2>Cảm ơn bạn!</h2>
                    <p>Thông tin đã được gửi thành công. Bác sĩ sẽ xem xét và phản hồi phác đồ điều trị sớm nhất.</p>
                    <p style={{ marginTop: 16, fontSize: '0.9rem' }}>
                        Bạn có thể tra cứu phác đồ bằng số điện thoại tại trang{' '}
                        <a href="/tra-cuu" style={{ color: 'var(--primary)', fontWeight: 700 }}>
                            Tra cứu
                        </a>
                    </p>
                    <div style={{ marginTop: 24 }}>
                        <button
                            className="neu-button primary"
                            onClick={() => { setSubmitted(false); setForm(INITIAL); setStep(0); }}
                        >
                            Đăng ký thêm phiếu mới
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // ─── Main Form ───
    return (
        <div className="page-container">
            {/* Step Counter */}
            <div style={{ textAlign: 'center', marginBottom: 8 }}>
                <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--success-dark)',
                    background: 'var(--success-bg)',
                    padding: '4px 14px',
                    borderRadius: 'var(--radius-full)',
                    letterSpacing: '0.04em',
                }}>
                    ● BƯỚC {step + 1} CỦA {STEPS.length}
                </span>
            </div>

            {/* Header */}
            <div className="page-header">
                <img src="/logo.png" alt="Thiên Hiếu" style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 8px' }} />
                <h1>Thiên Hiếu</h1>
                <p>Phòng Khám Vật Lý Trị Liệu</p>
            </div>

            {/* Progress Bar */}
            <div className="progress-bar">
                {STEPS.map((s, i) => (
                    <div className="progress-step" key={i}>
                        {i > 0 && (
                            <div className={`progress-line${i <= step ? ' completed' : ''}`} />
                        )}
                        <div
                            className={`progress-dot${i === step ? ' active' : i < step ? ' completed' : ''
                                }`}
                        >
                            {i < step ? <Check size={16} /> : i + 1}
                        </div>
                    </div>
                ))}
            </div>

            {/* Form Card */}
            <div className="neu-card">
                {/* Step 1: Personal Info */}
                {step === 0 && (
                    <div className="step-container">
                        <div className="step-title">
                            <User size={22} /> Thông tin cá nhân
                        </div>

                        <div className="form-group">
                            <label className="form-label">Họ và tên *</label>
                            <div className="input-with-icon">
                                <User size={18} />
                                <input
                                    className="neu-input"
                                    type="text"
                                    placeholder="Ví dụ: Nguyễn Văn A"
                                    value={form.name}
                                    onChange={(e) => update('name', e.target.value)}
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Số điện thoại *</label>
                            <div className="input-with-icon">
                                <Phone size={18} />
                                <input
                                    className="neu-input"
                                    type="tel"
                                    placeholder="09xxxxxxxx"
                                    value={form.phone}
                                    onChange={(e) => update('phone', e.target.value)}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: 12 }}>
                            <div className="form-group" style={{ flex: 1 }}>
                                <label className="form-label">
                                    Tuổi <span className="optional">(tuỳ chọn)</span>
                                </label>
                                <input
                                    className="neu-input"
                                    type="number"
                                    placeholder="45"
                                    min={1}
                                    max={120}
                                    value={form.age}
                                    onChange={(e) => update('age', e.target.value)}
                                />
                            </div>
                            <div className="form-group" style={{ flex: 1 }}>
                                <label className="form-label">
                                    Giới tính <span className="optional">(tuỳ chọn)</span>
                                </label>
                                <div className="chip-grid">
                                    {GENDER_OPTIONS.map((g) => (
                                        <button
                                            key={g.value}
                                            type="button"
                                            className={`neu-chip${form.gender === g.value ? ' selected' : ''}`}
                                            onClick={() => update('gender', form.gender === g.value ? '' : g.value)}
                                        >
                                            {g.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                Tiền sử bệnh <span className="optional">(tuỳ chọn)</span>
                            </label>
                            <textarea
                                className="neu-input"
                                placeholder="VD: tiểu đường, cao huyết áp, đã phẫu thuật..."
                                rows={3}
                                value={form.medical_history}
                                onChange={(e) => update('medical_history', e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {/* Step 2: Pain Points */}
                {step === 1 && (
                    <div className="step-container">
                        <div className="step-title">
                            <Heart size={22} /> Triệu chứng / Điểm đau
                        </div>

                        <div className="form-group">
                            <label className="form-label">Chọn vùng đau</label>
                            <div className="chip-grid">
                                {PAIN_AREAS.map((p) => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        className={`neu-chip${form.pain_areas.includes(p.id) ? ' selected' : ''}`}
                                        onClick={() => toggleArray('pain_areas', p.id)}
                                    >
                                        {p.icon} {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                Mô tả thêm <span className="optional">(tuỳ chọn)</span>
                            </label>
                            <textarea
                                className="neu-input"
                                placeholder="VD: Đau nhiều khi ngồi lâu, đau lan xuống chân trái..."
                                rows={4}
                                value={form.pain_description}
                                onChange={(e) => update('pain_description', e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {/* Step 3: Budget */}
                {step === 2 && (
                    <div className="step-container">
                        <div className="step-title">
                            <Wallet size={22} /> Khả năng chi trả
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                Ngân sách mỗi đợt điều trị <span className="optional">(tuỳ chọn)</span>
                            </label>
                            <div className="chip-grid">
                                {BUDGET_PRESETS.map((b) => (
                                    <button
                                        key={b.value}
                                        type="button"
                                        className={`neu-chip${form.budget_range === b.value ? ' selected' : ''}`}
                                        onClick={() => {
                                            update('budget_range', form.budget_range === b.value ? '' : b.value);
                                            if (b.value !== 'custom') update('budget_custom', '');
                                        }}
                                    >
                                        {b.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {form.budget_range === 'custom' && (
                            <div className="form-group" style={{ animation: 'fadeSlideIn 0.3s ease' }}>
                                <label className="form-label">Nhập số tiền (VNĐ)</label>
                                <input
                                    className="neu-input"
                                    type="number"
                                    placeholder="VD: 1500000"
                                    value={form.budget_custom}
                                    onChange={(e) => update('budget_custom', e.target.value)}
                                    autoFocus
                                />
                            </div>
                        )}

                        <div className="form-hint" style={{ marginTop: 8 }}>
                            💡 Thông tin này giúp bác sĩ đưa ra phác đồ phù hợp nhất với bạn.
                        </div>
                    </div>
                )}

                {/* Step 4: Schedule */}
                {step === 3 && (
                    <div className="step-container">
                        <div className="step-title">
                            <Calendar size={22} /> Thời gian mong muốn
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                Khung giờ phù hợp <span className="optional">(chọn nhiều)</span>
                            </label>
                            <div className="chip-grid">
                                {TIME_SLOTS.map((t) => (
                                    <button
                                        key={t.value}
                                        type="button"
                                        className={`neu-chip${form.preferred_time.includes(t.value) ? ' selected' : ''}`}
                                        onClick={() => toggleArray('preferred_time', t.value)}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                Tần suất mong muốn <span className="optional">(tuỳ chọn)</span>
                            </label>
                            <div className="chip-grid">
                                {FREQUENCY_OPTIONS.map((f) => (
                                    <button
                                        key={f.value}
                                        type="button"
                                        className={`neu-chip${form.frequency === f.value ? ' selected' : ''}`}
                                        onClick={() => update('frequency', form.frequency === f.value ? '' : f.value)}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                Mức độ cấp thiết <span className="optional">(tuỳ chọn)</span>
                            </label>
                            <div className="chip-grid">
                                {URGENCY_OPTIONS.map((u) => (
                                    <button
                                        key={u.value}
                                        type="button"
                                        className={`neu-chip${form.urgency === u.value ? ' selected' : ''}`}
                                        onClick={() => update('urgency', form.urgency === u.value ? '' : u.value)}
                                        style={
                                            form.urgency === u.value
                                                ? { background: u.color, color: '#fff' }
                                                : {}
                                        }
                                    >
                                        {u.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                Ghi chú thêm <span className="optional">(tuỳ chọn)</span>
                            </label>
                            <textarea
                                className="neu-input"
                                placeholder="VD: Muốn điều trị vào cuối tuần, cần người hỗ trợ đi lại..."
                                rows={3}
                                value={form.schedule_note}
                                onChange={(e) => update('schedule_note', e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <p style={{ color: 'var(--danger)', fontWeight: 600, marginTop: 8, textAlign: 'center' }}>
                        {error}
                    </p>
                )}

                {/* Nav Buttons */}
                <div className="nav-buttons">
                    {step > 0 && (
                        <button
                            type="button"
                            className="neu-button"
                            onClick={() => setStep((s) => s - 1)}
                        >
                            <ChevronLeft size={20} /> Quay lại
                        </button>
                    )}

                    {step < STEPS.length - 1 ? (
                        <button
                            type="button"
                            className="neu-button primary"
                            disabled={!canNext()}
                            onClick={() => setStep((s) => s + 1)}
                        >
                            Tiếp tục <ChevronRight size={20} />
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="neu-button success full-width"
                            disabled={submitting}
                            onClick={handleSubmit}
                        >
                            {submitting ? (
                                'Đang gửi...'
                            ) : (
                                <>
                                    <Send size={20} /> Gửi thông tin
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>

            {/* Footer link */}
            <div style={{ textAlign: 'center', marginTop: 20 }}>
                <a
                    href="/tra-cuu"
                    style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.85rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                    }}
                >
                    <Search size={14} /> Tra cứu phác đồ
                </a>
            </div>
        </div>
    );
}
