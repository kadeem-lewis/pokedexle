"use client";
import { useState, useEffect } from "react";
import { differenceInSeconds, startOfTomorrow } from "date-fns";

type CountdownProps = {
  targetDate?: Date;
};

function formatTimeLeft(timeLeftInSeconds: number): string {
  const hours = Math.floor(timeLeftInSeconds / 3600);
  let remaining = timeLeftInSeconds % 3600;

  const minutes = Math.floor(remaining / 60);
  remaining = remaining % 60;

  const seconds = remaining;

  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export default function Countdown({ targetDate }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    const endDate = targetDate ?? startOfTomorrow();

    const update = () => {
      const remaining = Math.max(0, differenceInSeconds(endDate, new Date()));
      setTimeLeft(remaining);
      return remaining;
    };

    const initialTimerId = setTimeout(update, 0);
    const intervalId = setInterval(() => {
      if (update() <= 0) {
        clearInterval(intervalId);
      }
    }, 1000);

    return () => {
      clearTimeout(initialTimerId);
      clearInterval(intervalId);
    };
  }, [targetDate]);

  return (
    <div>
      {timeLeft === null ? (
        <span className="text-3xl">--:--:--</span>
      ) : timeLeft <= 0 ? (
        <p>Time&apos;s up!</p>
      ) : (
        <span className="text-3xl">{formatTimeLeft(timeLeft)}</span>
      )}
    </div>
  );
}
