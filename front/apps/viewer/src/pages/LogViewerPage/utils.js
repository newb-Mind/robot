export function getLogFilename({ filters, page, size }) {

    const {
        service,
        level,
        query,
        range: { start, end }
    } = filters;

    const parts = [];

    if (service && service !== "all") parts.push(`svc-${service}`);
    if (level && level !== "all") parts.push(`lv-${level}`);
    if (query) parts.push(`q-${query.replace(/\s+/g, "_")}`);

    // 날짜는 yyyy-mm-dd로만
    const cleanDate = (d) =>
        d ? new Date(d).toISOString().slice(0, 10) : null;

    const s = cleanDate(start);
    const e = cleanDate(end);

    if (s) parts.push(`from-${s}`);
    if (e) parts.push(`to-${e}`);

    // parts가 아예 없으면 기본값
    const middle = parts.length > 0 ? parts.join("_") : "all";
    console.log(parts)
    return `logs_${middle}_${page}(${size}).csv`;
}
