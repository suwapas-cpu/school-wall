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

export type Sector = "government" | "private";
export type FeeKey = "fee_m1_regular" | "fee_m1_ep" | "fee_m4_regular" | "fee_m4_ep" | "entry_m1_regular" | "entry_m4_regular";

/** One admission round a private school runs itself. Dates are ISO strings. */
export type AdmissionRound = {
  year: number; levels: string; apply_open: string | null; apply_close: string | null;
  exam_date: string | null; result_date: string | null; enrol_date: string | null; note: string | null; source: Source;
};
export type Program = { level: string; kind: string; name_th: string };

export type School = {
  id: number; name_th: string; name_en: string | null; district: string | null; area_office: string | null;
  sector: Sector; gender: string | null; affiliation: string | null; website: string | null;
  latest: Partial<Record<Level, Ratio>>;
  history: Ratio[];
  uni?: Fact; uniPublic?: Fact;
  /** private schools: latest approved fee numbers */
  fees: Partial<Record<FeeKey, Fact>>;
  rounds: AdmissionRound[];
  programs: Program[];
};
