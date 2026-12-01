"use client";
import { useState } from "react";
import { Calendar as MyCalendar } from "@/components/ui/Calendar";
import {
  getLocalTimeZone,
  today,
  isEqualDay,
} from "@internationalized/date";
import { usePathname, useRouter } from "next/navigation";
import { DateValue } from "react-aria-components";
import { useAtom } from "jotai";
import { dateAtom, firstDateAtom } from "@/atoms/GameAtoms";
import { tryToCalendarDate } from "@/helpers/Date";
import { Route } from "next";

export default function Calendar() {
  const [date, setDate] = useState<DateValue>(today(getLocalTimeZone()));
  const [, setAtomDate] = useAtom(dateAtom);
  const [{ data }] = useAtom(firstDateAtom);

  const router = useRouter();
  const pathname = usePathname();
  const firstDate = data ? (tryToCalendarDate(data) ?? undefined) : undefined;

  const handleDateChange = (date: DateValue) => {
    setDate(date);
    setAtomDate(date.toString());

    if (!isEqualDay(date, today(getLocalTimeZone()))) {
      router.push(`?date=${date.toString()}` as Route);
    } else {
      router.push(pathname as Route);
    }
  };

  return (
    <MyCalendar
      aria-label="Puzzle Date"
      value={date}
      onChange={handleDateChange}
      minValue={firstDate}
      maxValue={today(getLocalTimeZone())}
    />
  );
}
