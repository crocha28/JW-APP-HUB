import type { Meeting } from "@/lib/types";
import { findWolWeekForDate } from "./client";

export function enrichMeetingsWithWol(meetings: Meeting[]): Meeting[] {
  return meetings.map((m) => {
    const wol = findWolWeekForDate(m.date);
    if (!wol) return m;

    if (m.type === "clm") {
      const reading = wol.midweek?.weeklyBibleReading;
      return {
        ...m,
        weeklyBibleReading: reading,
        theme: reading ?? m.theme,
        wolUrl: wol.wolUrl,
      };
    }

    return {
      ...m,
      watchtowerStudy: wol.watchtowerStudy ?? m.watchtowerStudy,
      wolUrl: wol.wolUrl,
    };
  });
}
