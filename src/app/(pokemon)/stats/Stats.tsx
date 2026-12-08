"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from "recharts";

const PLACEHOLDER_STATS = {
  plays: 0,
  wins: 0,
  streak: 0,
  name: "Unknown",
  maxStreak: 0,
  guesses: [0, 0, 0, 0, 0, 0],
};

export default function StatsContent() {
  const data = PLACEHOLDER_STATS.guesses.map((guess, index) => ({
    name: String(index + 1),
    value: guess,
  }));

  return (
    <>
      <p className="text-2xl font-semibold">{PLACEHOLDER_STATS.name} Stats</p>
      <div className="mb-4 grid grid-cols-6 text-center text-xl">
        <div className="col-span-2">
          <div>{PLACEHOLDER_STATS.plays}</div>
          <div>Played</div>
        </div>
        <div className="col-span-2">
          <div>{PLACEHOLDER_STATS.wins}</div>
          <div>Won</div>
        </div>
        <div className="col-span-2">
          <div>0.00</div>
          <div>Win %</div>
        </div>
        <div className="col-span-3">
          <div>{PLACEHOLDER_STATS.streak}</div>
          <div>Current Streak</div>
        </div>
        <div className="col-span-3">
          <div>{PLACEHOLDER_STATS.maxStreak}</div>
          <div>Max Streak</div>
        </div>
      </div>
      <div>
        <p className="text-2xl font-semibold">Guess Distribution</p>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={data} layout="vertical">
            <XAxis type="number" hide />
            <YAxis dataKey="name" type="category" />
            <Bar
              dataKey="value"
              fill="#8884d8"
              label={{ fill: "white", fontWeight: "bold" }}
              minPointSize={10}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
