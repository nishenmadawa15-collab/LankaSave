export interface GuideSection {
  heading: string;
  body: string[];
}

/**
 * One cited source behind a guide's facts. Guides written from published Sri
 * Lankan primary sources (EPF, CBSL, IRD, SLDILSS) carry these and render them
 * as a "Sources" list; the older explainers, which state no sourced figures,
 * leave it off.
 */
export interface GuideSource {
  /** The publisher as it calls itself — "Central Bank of Sri Lanka", not "CBSL". */
  publisher: string;
  title: string;
  url: string;
  /** ISO 8601 (YYYY-MM-DD) date the URL was last read and the claims checked against it. */
  checkedOn: string;
}

export interface Guide {
  slug: string;
  title: string;
  summary: string;
  readMinutes: number;
  /**
   * ISO 8601 date (YYYY-MM-DD) the guide's text was written, which is what the
   * Article's `datePublished` declares. Taken from the file's own git history,
   * not from a launch date: the text is what the date is about. A guide whose
   * prose is later rewritten gets a new date here, and the structured data
   * follows.
   */
  writtenOn: string;
  sections: GuideSection[];
  sources?: GuideSource[];
}
