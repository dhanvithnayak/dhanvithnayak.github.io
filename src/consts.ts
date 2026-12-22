import type { Site, Metadata, Socials } from "@types";

export const SITE: Site = {
  NAME: "Dhanvith Nayak",
  EMAIL: "dhanvithnayak@proton.me",
  NUM_POSTS_ON_HOMEPAGE: 3,
  NUM_WORKS_ON_HOMEPAGE: 2,
  NUM_PROJECTS_ON_HOMEPAGE: 3,
};

export const HOME: Metadata = {
  TITLE: "Home",
  DESCRIPTION: "Dhanvith's corner of the internet.",
};

export const BLOG: Metadata = {
  TITLE: "Blog",
  DESCRIPTION: "A collection of writeups on basically anything.",
};

export const WORK: Metadata = {
  TITLE: "Work",
  DESCRIPTION: "Where I have worked and what I have done.",
};

export const PROJECTS: Metadata = {
  TITLE: "Projects",
  DESCRIPTION: "A collection of my projects, with links to repositories and demos.",
};

export const GALLERY: Metadata = {
  TITLE: "Gallery",
  DESCRIPTION: "A collection of photographs I've clicked.",
};

export const SOCIALS: Socials = [
  { 
    NAME: "github",
    HREF: "https://github.com/dhanvithnayak"
  },
  { 
    NAME: "linkedin",
    HREF: "https://www.linkedin.com/in/dhanvith-nayak-72a9b9211/",
  }
];
