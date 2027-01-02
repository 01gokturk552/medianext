"use client";

import { useEffect, useState } from "react";

const targetTime = new Date("2027-04-17T09:00:00+03:00").getTime();

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function computeTimeLeft(): TimeLeft {
  const diff = Math.max(0, targetTime - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(computeTimeLeft());
    const id = window.setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!timeLeft) {
    return null;
  }

  const units = [
    { label: "GÜN", value: String(timeLeft.days).padStart(2, "0") },
    { label: "SAAT", value: String(timeLeft.hours).padStart(2, "0") },
    { label: "DAKİKA", value: String(timeLeft.minutes).padStart(2, "0") },
    { label: "SANİYE", value: String(timeLeft.seconds).padStart(2, "0") },
  ];

  return (
    <div className="countdown-strip" aria-label="Etkinliğe kalan süre">
      {units.map((unit) => (
        <div className="countdown-unit" key={unit.label}>
          <strong>{unit.value}</strong>
          <span>{unit.label}</span>
        </div>
      ))}
    </div>
  );
}
