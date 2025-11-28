// components/DateRangePicker/utils.js

export function getDaysInMonth(year, month) {
    // month: 0~11
    const lastDay = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: lastDay }, (_, i) => i + 1);
}

// 해당 날짜가 start~end 사이인지 판단
export function isInRange(date, start, end) {
    if (!start) return false;

    const current = new Date(date).setHours(0, 0, 0, 0);
    const s = new Date(start).setHours(0, 0, 0, 0);

    if (start && !end) {
        return current === s;
    }

    if (start && end) {
        const e = new Date(end).setHours(23, 59, 59, 999);
        return current >= s && current <= e;
    }

    return false;
}

// 같은 날짜인지
export function isSameDay(a, b) {
    if (!a || !b) return false;
    const da = new Date(a);
    const db = new Date(b);

    return (
        da.getFullYear() === db.getFullYear() &&
        da.getMonth() === db.getMonth() &&
        da.getDate() === db.getDate()
    );
}


// start ~ hover 사이에 있는지 (미리보기용)
export function isInHoverRange(date, start, end, hover) {
    if (!start || end || !hover) return false;

    const d = new Date(date).setHours(0, 0, 0, 0);
    const s = new Date(start).setHours(0, 0, 0, 0);
    const h = new Date(hover).setHours(0, 0, 0, 0);

    const min = Math.min(s, h);
    const max = Math.max(s, h);

    return d >= min && d <= max;
}