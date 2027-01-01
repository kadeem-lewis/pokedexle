export type MeasurementSystem = "imperial" | "metric";

import { decimeterConversion, hectogramConversion } from "@/constants";

function decimeterToImperial(height: number) {
  const totalInches = Math.round(height * decimeterConversion);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches.toString().padStart(2, "0")}"`;
}

function hectogramToImperial(weight: number) {
  const pounds = weight * hectogramConversion;
  return `${Number(pounds.toFixed(1))} lbs`;
}

function hectogramToKg(weight: number) {
  return `${Number((weight / 10).toFixed(1))}kg`;
}

export function decimeterToMeter(height: number) {
  return `${Number((height / 10).toFixed(1))}m`;
}

export function formatWeight(weight: number, system: MeasurementSystem = "imperial") {
  return system === "imperial" ? hectogramToImperial(weight) : hectogramToKg(weight);
}

export function formatHeight(height: number, system: MeasurementSystem = "imperial") {
  return system === "imperial" ? decimeterToImperial(height) : decimeterToMeter(height);
}
