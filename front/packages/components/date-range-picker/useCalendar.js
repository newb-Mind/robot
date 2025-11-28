// components/DateRangePicker/useCalendar.js
import { useState } from "react";
import { getDaysInMonth } from "./utils";

export default function useCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const days = getDaysInMonth(year, month);

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

  return {
    year,
    month,
    days,
    currentMonth,
    prevMonth,
    nextMonth,
  };
}
