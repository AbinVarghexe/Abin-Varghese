import { getSiteCopyContent } from "@/lib/site-copy-content";
import { siteUrl } from "@/seo/config";

export { siteUrl };

export async function getSeoConfig() {
  const siteCopy = await getSiteCopyContent();
  return {
    name: siteCopy.seoSiteName.replace(" Portfolio", "").trim(),
    siteName: siteCopy.seoSiteName,
    defaultTitle: siteCopy.seoDefaultTitle,
    description: siteCopy.seoDescription,
    locale: "en_IN",
    creator: siteCopy.seoSiteName.replace(" Portfolio", "").trim(),
    twitterHandle: siteCopy.seoTwitterHandle,
    keywords: siteCopy.seoKeywords,
    ogImageAlt: siteCopy.seoOgImageAlt,
    jobTitle: siteCopy.seoJobTitle,
    employer: siteCopy.seoEmployer,
    education: siteCopy.seoEducation,
    phone: siteCopy.seoPhone,
    knowsAbout: siteCopy.seoKnowsAbout,
    knowsLanguage: siteCopy.seoKnowsLanguage,
    profileImage: siteCopy.seoProfileImage,
    navLinks: siteCopy.navLinks,
  };
}


export const getAbsoluteUrl = (path = "/") => {
  return new URL(path.startsWith("/") ? path : `/${path}`, siteUrl).toString();
};
