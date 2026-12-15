import { useQuery } from "@tanstack/react-query";
import { Temporal } from "@js-temporal/polyfill";
import { client, vo2Get } from "../utils/api";

export const ATHLETE_ID = "7e9ce9cd-46df-4a79-a086-4ec357ed1724";

export const CROSS_TRAINING_SPORTS = ["elliptical", "cycling", "hiking"] as const;
export const TRAINING_SPORTS = ["running", "trail-running", ...CROSS_TRAINING_SPORTS];

export interface TrainingVolumeEntry {
  period: string;
  activityCount: number;
  totalDistanceMeters: number;
  totalElapsedTimeSeconds: number;
  totalMovingTimeSeconds: number;
  totalElevationGainMeters: number;
  longest: {
    elapsedTimeSeconds: number;
    movingTimeSeconds: number;
    distanceMeters: number;
    elevationGainMeters: number;
  };
  hrZoneDistribution: {
    "1": number;
    "2": number;
    "3": number;
    "4": number;
    "5": number;
  } | null;
}

export interface TrainingVolumeData {
  data: Record<string, TrainingVolumeEntry[]>;
  frequency: string;
  provider: string;
  sports: string[];
  startDate: string;
  userId: string;
}

export const useTrainingVolume = (monthsBack: number) =>
  useQuery(
    {
      queryKey: ["training-volume", monthsBack],
      queryFn: async () => {
        const now = Temporal.Now.plainDateISO();
        const startDate = now.subtract({ months: monthsBack });

        const { data, error } = await vo2Get(`athletes/${ATHLETE_ID}/metrics/volume`, {
          frequency: "week",
          sport: TRAINING_SPORTS,
          startDate: startDate.toString(),
        });

        if (error) {
          throw new Error(error);
        }

        return data as TrainingVolumeData;
      },
      staleTime: 1000 * 60 * 10,
    },
    client,
  );
