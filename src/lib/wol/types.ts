import type { SectionTone } from "@/lib/meetingProgram";

export interface WolProgramPart {
  key: string;
  title: string;
  duration?: string;
  note?: string;
}

export interface WolProgramSection {
  heading: string;
  tone: SectionTone;
  parts: WolProgramPart[];
}

export interface WolMidweekProgram {
  weeklyBibleReading?: string;
  sections: WolProgramSection[];
}

export interface WolWeekMaterial {
  year: number;
  week: number;
  weekLabel: string;
  start: string;
  end: string;
  wolUrl: string;
  mwbDocId?: string;
  watchtowerStudy?: string;
  midweek: WolMidweekProgram | null;
}

export interface WolMeetingsResponse {
  weeks: WolWeekMaterial[];
  fetchedAt: string;
}
