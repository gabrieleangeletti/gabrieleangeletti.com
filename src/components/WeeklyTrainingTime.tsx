import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import useChartTheme from "../hooks/useChartTheme";
import { TRAINING_SPORTS, useTrainingVolume } from "../hooks/useTrainingVolume";
import { formatDuration, formatWeek } from "../utils/format";

const RANGE_OPTIONS = [3, 6, 12];

interface WeeklyTotalPoint {
  week: string;
  weekStartISO: string;
  timeSeconds: number;
  hours: number;
}

const WeeklyTrainingTime = () => {
  const [monthsBack, setMonthsBack] = useState(3);
  const theme = useChartTheme();

  const { data, isPending, isError } = useTrainingVolume(monthsBack);

  const chartData = useMemo<WeeklyTotalPoint[]>(() => {
    if (!data?.data) {
      return [];
    }

    const byWeek = new Map<string, WeeklyTotalPoint>();

    TRAINING_SPORTS.forEach((sport) => {
      const entries = data.data[sport] ?? [];

      entries.forEach((entry) => {
        const [weekLabel, weekStartISO] = formatWeek(entry.period);
        const existing = byWeek.get(weekStartISO);

        if (existing) {
          existing.timeSeconds += entry.totalMovingTimeSeconds;
          existing.hours = existing.timeSeconds / 3600;
        } else {
          byWeek.set(weekStartISO, {
            week: weekLabel,
            weekStartISO,
            timeSeconds: entry.totalMovingTimeSeconds,
            hours: entry.totalMovingTimeSeconds / 3600,
          });
        }
      });
    });

    return Array.from(byWeek.values()).sort((a, b) => a.weekStartISO.localeCompare(b.weekStartISO));
  }, [data]);

  const totalSeconds = useMemo(
    () => chartData.reduce((sum, point) => sum + point.timeSeconds, 0),
    [chartData],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <select
          value={monthsBack}
          onChange={(event) => setMonthsBack(Number(event.target.value))}
          className="select select-bordered select-sm w-auto min-w-35"
          aria-label="Select date range"
        >
          {RANGE_OPTIONS.map((months) => (
            <option key={months} value={months}>
              Last {months} months
            </option>
          ))}
        </select>
        <div className="flex items-center gap-1.5 text-sm">
          <span className="text-base-content/50">Total</span>
          <span className="font-semibold text-base-content">{formatDuration(totalSeconds)}</span>
        </div>
      </div>

      {isPending ? (
        <div className="flex h-80 items-center justify-center text-base-content/80">
          Loading training time…
        </div>
      ) : isError ? (
        <div className="flex h-80 items-center justify-center text-sm text-error">
          Could not load training time.
        </div>
      ) : !chartData.length ? (
        <div className="flex h-80 items-center justify-center text-base-content/60">
          No training time data available yet.
        </div>
      ) : (
        <div className="h-80 w-full overflow-hidden rounded-2xl border border-base-200 bg-base-100 p-4 shadow-sm">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 24, bottom: 16, left: 0 }}>
              <CartesianGrid stroke={theme.axisColor} strokeOpacity={0.2} strokeDasharray="3 3" />
              <XAxis dataKey="week" tick={{ fill: theme.axisColor, fontSize: 12 }} tickMargin={8} />
              <YAxis
                tickFormatter={(value: number) => `${value.toFixed(0)} h`}
                tick={{ fill: theme.axisColor, fontSize: 12 }}
                width={60}
              />
              <Tooltip
                cursor={{ stroke: "rgba(249, 115, 22, 0.4)", strokeWidth: 2 }}
                contentStyle={{
                  borderRadius: 12,
                  backgroundColor: theme.tooltipBackground,
                  borderColor: theme.tooltipBorder,
                  color: "black",
                  fontSize: "0.875rem",
                }}
                labelStyle={{ color: "black" }}
                formatter={(value: number | string, _name, payload) => {
                  const point = payload?.payload as WeeklyTotalPoint | undefined;
                  const seconds =
                    point?.timeSeconds ??
                    (typeof value === "number" ? value * 3600 : Number(value) * 3600);
                  return [formatDuration(seconds), "Total time"];
                }}
                labelFormatter={(label) => `Week of ${label}`}
              />
              <Line
                type="monotone"
                dataKey="hours"
                name="hours"
                stroke="#f97316"
                strokeWidth={3}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default WeeklyTrainingTime;
