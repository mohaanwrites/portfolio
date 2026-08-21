export interface Profile {
  github?: string;
  linkedin?: string;
  twitter?: string;
}

export interface Basics {
  name: string;
  title: string;
  location: string;
  email: string;
  website?: string;
  profiles: Profile;
  mobile?: string;
  whatsapp?: string;
}

export interface Experience {
  company: string;
  title: string;
  startDate: string;
  endDate: string;
  location: string;
  highlights: string[];
}

export interface Education {
  institution: string;
  degree: string;
  startDate: string;
  endDate: string;
  location: string;
  description?: string;
}

export interface Skills {
  languages: string[];
  frameworks: string[];
  tools: string[];
  cloud: string[];
  databases: string[];
  domain: string[];
  devops: string[];
  genai: string[];
  other: string[];
  platform: string[];
  queues: string[];
}

export interface Project {
  name: string;
  description: string;
  url?: string;
  github?: string;
  tech: string[];
  highlights?: string[];
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

export interface Resume {
  basics: Basics;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: Skills;
  projects: Project[];
  certifications: Certification[];
  meta: {
    lastUpdated: string;
  };
}
