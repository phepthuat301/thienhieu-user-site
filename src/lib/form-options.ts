export const BUDGET_PRESETS = [
    { value: '500000', label: '500K' },
    { value: '1000000', label: '1 triệu' },
    { value: '2000000', label: '2 triệu' },
    { value: '3000000', label: '3 triệu' },
    { value: '5000000', label: '5 triệu' },
    { value: 'custom', label: 'Số khác' },
];

export const TIME_SLOTS = [
    { value: 'morning', label: 'Sáng (8h - 11h)' },
    { value: 'noon', label: 'Trưa (11h - 14h)' },
    { value: 'afternoon', label: 'Chiều (14h - 17h)' },
    { value: 'evening', label: 'Tối (17h - 20h)' },
];

export const FREQUENCY_OPTIONS = [
    { value: '1-per-week', label: '1 buổi / tuần' },
    { value: '2-3-per-week', label: '2-3 buổi / tuần' },
    { value: 'daily', label: 'Hàng ngày' },
    { value: 'doctor-schedule', label: 'Theo lịch bác sĩ' },
];

export const URGENCY_OPTIONS = [
    { value: 'urgent', label: 'Gấp (đau nhiều)', color: '#e74c3c' },
    { value: 'normal', label: 'Bình thường', color: '#f39c12' },
    { value: 'not-urgent', label: 'Không gấp', color: '#27ae60' },
];

export const GENDER_OPTIONS = [
    { value: 'male', label: 'Nam' },
    { value: 'female', label: 'Nữ' },
    { value: 'other', label: 'Khác' },
];
