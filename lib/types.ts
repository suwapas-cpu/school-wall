export type Level = "M1" | "M4";
export type SourceLevel = "A_official" | "B_school_published" | "C_news" | "D_school_submitted";
export type Mark = "green" | "blue" | "grey";

export type Source = {
  id: number; code: string; title: string; url: string | null; publisher: string | null;
  level: SourceLevel; published_on: string | null; retrieved_at: string; archive_url: string | null; has_saved_copy: boolean;
};

/** One approved number with its proof. */
export type Fact = {
  value: number; year: number; mark: Mark; agreeing: number; source: Source;
};

export type Ratio = { level: Level; year: number; applicants: Fact; seats: Fact; ratio: number; mark: Mark };

export type School = {
  id: number; name_th: string; name_en: string | null; district: string | null; area_office: string | null;
  latest: Partial<Record<Level, Ratio>>;
  history: Ratio[];
  uni?: Fact; uniPublic?: Fact;
};
