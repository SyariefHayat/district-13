"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";

const days = [
  { key: "Mon", label: "Sen" },
  { key: "Tue", label: "Sel" },
  { key: "Wed", label: "Rab" },
  { key: "Thu", label: "Kam" },
  { key: "Fri", label: "Jum" },
  { key: "Sat", label: "Sab" },
  { key: "Sun", label: "Min" },
];

// Map PostgreSQL DOW (0=Sun, 1=Mon, ..., 6=Sat) to column index (0=Mon..6=Sun)
const dowToCol: Record<number, number> = {
  1: 0, // Mon
  2: 1, // Tue
  3: 2, // Wed
  4: 3, // Thu
  5: 4, // Fri
  6: 5, // Sat
  0: 6, // Sun
};

function formatHourLabel(h: number): string {
  return `${String(h).padStart(2, "0")}.00`;
}

export interface HeatmapEntry {
  dow: number;
  hour: number;
  transactionCount: number;
  totalSales: number;
}

interface BusyHourProps {
  highlightDay?: string;
  apiData?: HeatmapEntry[];
  isLoading?: boolean;
}

function getThresholds(maxOrders: number): [number, number, number, number] {
  if (maxOrders >= 1500) {
    return [200, 500, 1000, 2000];
  }
  if (maxOrders <= 0) {
    return [1, 2, 3, 4];
  }
  if (maxOrders <= 4) {
    return [1, 2, 3, 4];
  }
  if (maxOrders <= 10) {
    return [1, 3, 6, 9];
  }
  if (maxOrders <= 20) {
    return [2, 5, 10, 15];
  }
  if (maxOrders <= 50) {
    return [5, 12, 25, 40];
  }
  if (maxOrders <= 100) {
    return [10, 25, 50, 80];
  }
  if (maxOrders <= 500) {
    return [50, 120, 250, 400];
  }
  return [
    Math.max(1, Math.round(maxOrders * 0.15)),
    Math.max(2, Math.round(maxOrders * 0.35)),
    Math.max(3, Math.round(maxOrders * 0.65)),
    Math.max(4, Math.round(maxOrders * 0.9)),
  ];
}

function getCellBackground(
  orders: number,
  t: [number, number, number, number]
): {
  style: React.CSSProperties;
  className: string;
} {
  if (orders <= 0) {
    return {
      style: {},
      className:
        "bg-neutral-light-300 border-neutral-light-400/60 dark:bg-neutral-dark-900/55 dark:border-neutral-dark-700/40",
    };
  }

  const [t1, t2, t3, t4] = t;

  if (orders >= t4) {
    // Level 4: Solid bright primary-500 (Peak)
    return {
      style: {
        boxShadow:
          "0 0 10px color-mix(in srgb, var(--color-primary-500) 45%, transparent)",
      },
      className: "bg-primary-500 border-primary-400/50",
    };
  }
  if (orders >= t3) {
    // Level 3: Solid primary-600
    return {
      style: {
        boxShadow:
          "0 0 6px color-mix(in srgb, var(--color-primary-600) 35%, transparent)",
      },
      className: "bg-primary-600 border-primary-500/40",
    };
  }
  if (orders >= t2) {
    // Level 2: Hatched primary-700 / primary-900
    return {
      style: {
        backgroundImage:
          "repeating-linear-gradient(45deg, var(--color-primary-700), var(--color-primary-700) 2.5px, var(--color-primary-900) 2.5px, var(--color-primary-900) 5px)",
      },
      className: "border-primary-700/50",
    };
  }
  if (orders >= t1) {
    // Level 1: Hatched primary-800 / primary-900
    return {
      style: {
        backgroundImage:
          "repeating-linear-gradient(45deg, var(--color-primary-800), var(--color-primary-800) 2.5px, var(--color-primary-900) 2.5px, var(--color-primary-900) 5px)",
      },
      className: "border-primary-800/50",
    };
  }

  // Orders > 0 but below t1: Level 1 minimum
  return {
    style: {
      backgroundImage:
        "repeating-linear-gradient(45deg, var(--color-primary-800), var(--color-primary-800) 2.5px, var(--color-primary-900) 2.5px, var(--color-primary-900) 5px)",
    },
    className: "border-primary-800/50",
  };
}

export function BusyHour({
  highlightDay,
  apiData = [],
  isLoading,
}: BusyHourProps = {}) {
  // Determine 7-hour window.
  // Default is 9..15 (9 am..3 pm). If real transactions exist outside 9..15, shift window.
  const { timeSlotHours, timeSlots } = React.useMemo(() => {
    let startHour = 9;

    const activeHours = (apiData ?? [])
      .filter((e) => e.transactionCount > 0)
      .map((e) => e.hour);

    if (activeHours.length > 0) {
      const minActive = Math.min(...activeHours);
      const maxActive = Math.max(...activeHours);

      // If active hours don't fit in 9..15
      if (minActive < 9 || maxActive > 15) {
        // Center the 7 slots around active hours, clamped to 0..17 (so startHour + 6 <= 23)
        const avg = Math.floor((minActive + maxActive) / 2);
        startHour = Math.max(0, Math.min(17, avg - 3));
      }
    }

    const hours = Array.from({ length: 7 }, (_, i) => startHour + i);
    const slots = hours.map(formatHourLabel);
    return { timeSlotHours: hours, timeSlots: slots };
  }, [apiData]);

  // Build 7x7 grid from real API data
  const { heatmapData, maxOrders } = React.useMemo(() => {
    const grid: number[][] = timeSlotHours.map(
      () => Array(7).fill(0) as number[]
    );
    let max = 0;

    for (const entry of apiData ?? []) {
      const col = dowToCol[entry.dow];
      const rowIdx = timeSlotHours.indexOf(entry.hour);
      if (col !== undefined && rowIdx >= 0) {
        grid[rowIdx][col] = entry.transactionCount;
        if (entry.transactionCount > max) {
          max = entry.transactionCount;
        }
      }
    }

    return { heatmapData: grid, maxOrders: max };
  }, [apiData, timeSlotHours]);

  const thresholds = React.useMemo(() => getThresholds(maxOrders), [maxOrders]);

  const legendItems = React.useMemo(() => {
    const colors = [
      "var(--color-primary-900)",
      "var(--color-primary-700)",
      "var(--color-primary-600)",
      "var(--color-primary-500)",
    ];
    return thresholds.map((t, idx) => ({
      label: `${t.toLocaleString("id-ID")}>`,
      color: colors[idx],
    }));
  }, [thresholds]);

  return (
    <Card className="gap-0 py-0 md:col-span-2 xl:col-span-2">
      <CardHeader className="flex flex-col gap-2 border-b py-4 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle className="text-base font-semibold">
          Pesanan per Jam
        </CardTitle>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {legendItems.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-[11px] sm:text-xs">{item.label}</span>
            </div>
          ))}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col p-4 sm:p-6">
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {timeSlots.map((time) => (
              <div key={time} className="flex items-center gap-3">
                <Skeleton className="h-4 w-12" />
                <div className="grid grid-cols-7 gap-2 flex-1">
                  {days.map((day) => (
                    <Skeleton
                      key={`${time}-${day.key}`}
                      className="aspect-square w-full rounded-md"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <TooltipProvider delay={100}>
            <div className="w-full max-w-sm sm:max-w-md">
              <div className="flex flex-col gap-1.5 sm:gap-2">
                {timeSlots.map((time, timeIdx) => (
                  <div key={time} className="flex items-center gap-2 sm:gap-3">
                    <span className="w-10 sm:w-12 shrink-0 text-right text-[11px] sm:text-xs text-muted-foreground font-medium">
                      {time}
                    </span>
                    <div className="grid grid-cols-7 gap-1.5 sm:gap-2 flex-1">
                      {days.map((day, dayIdx) => {
                        const orders = heatmapData[timeIdx][dayIdx];
                        const cellConfig = getCellBackground(
                          orders,
                          thresholds
                        );

                        return (
                          <Tooltip key={`${time}-${day.key}`}>
                            <TooltipTrigger className="aspect-square w-full">
                              <div
                                style={cellConfig.style}
                                className={`size-full rounded-md sm:rounded-lg border transition-transform hover:scale-110 cursor-pointer ${cellConfig.className}`}
                              />
                            </TooltipTrigger>
                            <TooltipContent>
                              <span className="font-semibold">
                                {day.label}, {time}
                              </span>
                              :{" "}
                              {orders > 0
                                ? `${orders.toLocaleString("id-ID")} pesanan`
                                : "Belum ada pesanan"}
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Bottom day labels */}
                <div className="flex items-center gap-2 sm:gap-3 pt-1">
                  <span className="w-10 sm:w-12 shrink-0" />
                  <div className="grid grid-cols-7 gap-1.5 sm:gap-2 flex-1 text-center text-[11px] sm:text-xs text-muted-foreground font-medium">
                    {days.map((day) => {
                      const isHighlighted = highlightDay === day.key;
                      return (
                        <span
                          key={day.key}
                          className={
                            isHighlighted
                              ? "font-bold text-foreground underline decoration-primary decoration-2 underline-offset-4"
                              : ""
                          }
                        >
                          {day.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </TooltipProvider>
        )}
      </CardContent>
    </Card>
  );
}
