export interface Quote {
  text: string;
  author: string;
  source?: string;
}

export interface Note {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  html: string;
  draft: boolean;
}
