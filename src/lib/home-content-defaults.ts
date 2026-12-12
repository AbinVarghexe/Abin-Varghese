export type HomeContent = {
  scrollingBannerItems: string; // Comma separated items
  scrollingLogos: string[]; // Array of logo URLs
  socialLinks: {
    github: string;
    behance: string;
    linkedin: string;
    instagram: string;
  };
  otherSocialLinks: Array<{
    id: string;
    label: string;
    url: string;
  }>;
  pageLinks: {
    about: string;
    projects: string;
    services: string;
    contact: string;
  };
};

export const homeContentDefaults: HomeContent = {
  scrollingBannerItems: "Web Developer,Graphic Designer,Video Editor,VFX Artist",
  scrollingLogos: [],
  socialLinks: {
    github: "https://github.com/AbinVarghexe",
    behance: "https://www.behance.net/toabinvarghese",
    linkedin: "https://www.linkedin.com/in/toabinvarghese/",
    instagram: "https://www.instagram.com/abeeeein/",
  },
  otherSocialLinks: [],
  pageLinks: {
    about: "/#about-me",
    projects: "/#projects",
    services: "/services",
    contact: "/#contact",
  },
};
