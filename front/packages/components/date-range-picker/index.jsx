import { useEffect, useRef, useState } from "react";
import CalendarPanel from "./CalendarPanel";
import { FaRegCalendarAlt } from "react-icons/fa";
import { MdOutlineCancel } from "react-icons/md";
import "../index.css";

export default function DateRangePicker({ value = { start: null, end: null }, onChange }) {
    const wrapperRef = useRef(null);
    const [open, setOpen] = useState(false);

    console.log(value)

    const [internalRange, setInternalRange] = useState({
        start: value?.start || null,
        end: value?.end || null,
    });


    useEffect(() => {
        setInternalRange({
            start: value?.start || null,
            end: value?.end || null,
        });
    }, [value?.start, value?.end]);


    useEffect(() => {
        const handler = (e) => {


            if (!wrapperRef.current?.contains(e.target)) {
                setOpen(false);
                setInternalRange({
                    start: value?.start || null,
                    end: value?.end || null,
                })
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);



    return (
        <div className="relative z-50 " ref={wrapperRef}>

            {/* ✅ INPUT */}
            <div className="flex justify-between items-center border border-border px-2 py-1 select-none">

                {/* 날짜 표시 */}
                <div
                    className="cursor-pointer w-[210px]"
                    onClick={() => setOpen((v) => !v)}
                >
                    {
                        (value.start || value.start) ?
                            <DateRangeBox range={value} /> : "전체"

                    }
                </div>

                {/* 버튼들 */}
                <div className="flex gap-2 items-center">
                    {/* 초기화 버튼 */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation()
                            const cleared = { start: null, end: null }
                            setInternalRange(cleared)
                            onChange(cleared)
                        }}
                        className="text-red-400 hover:text-red-500 cursor-pointer"
                    >
                        <MdOutlineCancel />
                    </button>
                    {/* 캘린더 토글 */}
                    <button
                        className="cursor-pointer"
                        onClick={(e) => {
                            e.stopPropagation()
                            setOpen((v) => !v)
                        }}
                    >
                        <FaRegCalendarAlt />
                    </button>
                </div>
            </div>

            {/* ✅ CALENDAR */}
            {open && (
                <div className="absolute top-full left-0 mt-1 z-50 bg-background">

                    <CalendarPanel
                        start={internalRange.start}
                        end={internalRange.end}
                        onSelect={(range) => setInternalRange(range)}
                    />

                    {/* ✅ APPLY / CANCEL */}
                    <div className="flex justify-end gap-2 p-2 border border-border">
                        <button
                            className="px-2 py-1 border border-border hover:bg-background-muted cursor-pointer"
                            onClick={() => {
                                // 취소 -> 외부 반영 X, 다시 원래 값으로 복구
                                setInternalRange({
                                    start: value?.start || null,
                                    end: value?.end || null,
                                });
                                setOpen(false);
                            }}
                        >
                            취소
                        </button>

                        <button
                            className="px-2 py-1 border border-border  hover:bg-background-muted cursor-pointer"
                            onClick={() => {
                                // ✅ 여기서만 외부 반영
                                if (onChange)
                                    onChange(internalRange);
                                setOpen(false);
                            }}
                        >
                            적용
                        </button>
                    </div>

                </div>
            )}
        </div>
    );
}


function DateRangeBox({ range }) {
    const format = (date) => {
        if (!date) return "";
        const d = new Date(date);
        const kst = new Date(d.getTime() + 9 * 60 * 60 * 1000);

        return kst.toISOString().split("T")[0];
    };
    return <div>
        {range.start ? format(range.start) : "Start"}
        {"  ~  "}
        {range.end ? format(range.end) : "End"}
    </div>
}