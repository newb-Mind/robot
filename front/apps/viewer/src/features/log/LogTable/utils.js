export function formatTimestamp(timestamp) {
    const d = new Date(timestamp)

    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')

    const hh = String(d.getHours()).padStart(2, '0')
    const min = String(d.getMinutes()).padStart(2, '0')
    const ss = String(d.getSeconds()).padStart(2, '0')

    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`
}

/* ===============================
   Sample data (API 붙이기 전 테스트용)
================================= */
export const makeDummyData = (count = 200) =>
    Array.from({ length: count }, (_, i) => ({
        ts: new Date(Date.now() - i * 1000).toISOString(),
        level: i % 3 === 0 ? "ERROR" : i % 2 === 0 ? "WARN" : "INFO",
        service: i % 2 === 0 ? "joint-service" : "log-service",
        event: `event.${i}`,
        message: `Joint ${i % 6} set to ${i} deg`,

    }));


