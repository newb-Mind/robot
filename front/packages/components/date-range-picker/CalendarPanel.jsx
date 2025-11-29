// components/DateRangePicker/CalendarPanel.jsx
import { useState } from "react";
import useCalendar from "./useCalendar";
import { isSameDay, isInRange, isInHoverRange } from "./utils";

export default function CalendarPanel({ start, end, onSelect }) {

    const { year, month, days, prevMonth, nextMonth } = useCalendar();
    const [hoverDate, setHoverDate] = useState(null);
    const handleDayClick = (day) => {
        const date = new Date(year, month, day);
        const selected = date.toISOString();

        if (!start || (start && end)) {
            onSelect({
                start: selected,
                end: null,
            });
            return;
        }

        if (start && !end) {
            if (selected < start) {
                const stateDate = new Date(start)
                stateDate.setHours(23, 59, 59, 999)
                onSelect({

                    start: selected,
                    end: stateDate.toISOString(),
                });
            } else {
                date.setHours(23, 59, 59, 999)
                onSelect({
                    start,
                    end: date.toISOString(),
                });
            }
        }
    };

    return (
        <div className=" border border-border rounded p-3 w-[260px]">
            {/* header */}
            <div className="flex justify-between items-center mb-2 text-sm font-bold">
                <button onClick={prevMonth}>◀</button>
                <span>
                    {year}.{(month + 1).toString().padStart(2, "0")}
                </span>
                <button onClick={nextMonth}>▶</button>
            </div>

            {/* week headers */}
            <div className="grid grid-cols-7 mb-1 text-xs text-center text-gray-400">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                    <div key={d}>{d[0]}</div>
                ))}
            </div>

            {/* days */}
            <div className="grid grid-cols-7  text-center text-xs">
                {days.map((day) => {
                    const current = new Date(year, month, day).toISOString();

                    const inRange = isInRange(current, start, end);
                    const isStart = isSameDay(current, start);
                    const isEnd = isSameDay(current, end);
                    const inHoverRange = isInHoverRange(current, start, end, hoverDate);

                    let bg = "hover:bg-background-muted";

                    if (inRange) bg = "bg-blue-700";
                    if (isStart) bg = "bg-green-700";
                    if (isEnd) bg = "bg-red-700";
                    if (inHoverRange) bg = "bg-blue-700/40";


                    return (
                        <div
                            key={day}
                            onMouseEnter={() => setHoverDate(current)}
                            onMouseLeave={() => setHoverDate(null)}
                            onClick={() => handleDayClick(day)}
                            className={`
                p-2 border border-border rounded cursor-pointer select-none
                ${bg}
              `}
                        >
                            {day}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
