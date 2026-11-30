import type { MetadataRoute } from "next";

const base = "https://www.lockedandstocked.com";
const pages = ["", "/summer-program", "/boarding-school", "/tutoring", "/team", "/about", "/student-signup", "/become-a-mentor", "/get-involved", "/eligibility-privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.7 }));
}
