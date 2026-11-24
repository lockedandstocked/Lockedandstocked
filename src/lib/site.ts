// All site copy lives here so it can be edited in one place.

export const site = {
  name: "Locked and Stocked",
  tagline: "Unlocking potential. Stocking the future.",
  email: "lockednstockedinquiries@gmail.com",
  contactEmail: "lockedandstockedinc@gmail.com", // used by the "Get in touch" button, same as the old site
  instagram: "https://www.instagram.com/lockedandstocked/",
  cities: ["Hartford", "New York City", "Boston"],
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/student-signup", label: "Student Sign Up" },
  { href: "/become-a-mentor", label: "Become a Mentor" },
  { href: "/summer-program", label: "Summer Program" },
  { href: "/boarding-school", label: "Boarding School" },
  { href: "/tutoring", label: "Tutoring & Mentorship" },
  { href: "/team", label: "Executive Board" },
  { href: "/about", label: "About" },
];

export const stats = [
  { value: "400+", label: "students served since 2023" },
  {
    value: "40+",
    label: "students placed in elite prep schools such as Phillips Academy Andover, The Hotchkiss School, Loomis Chaffee, Taft, and more",
  },
  { value: "50+", label: "students served this fall in Hartford" },
];

export const partners = [
  "Hartford Youth Scholars",
  "Hartford Communities That Care",
  "Horizons at Westminster",
  "Boys & Girls Clubs of Hartford",
  "Capitol Region Education Council (CREC)",
  "Covenant Preparatory School",
  "Jumoke Academy",
  "Bulkeley High School",
  "Hartford Public Schools",
  "Greater Hartford Promise",
  "Compass Youth Collaborative",
  "Trinfo / CHER at Trinity College",
  "New York STEP Program",
  "NAACP ACT-SO New York",
  "K.I.N.G.S Organization",
  "Brookfield Learning Center",
  "Jack and Jill of America",
];

export const founder = {
  name: "Marcus V. McGregor Jr.",
  title: "Founder and CEO of Locked and Stocked",
  email: "Marcusvmjr423@gmail.com",
  photo: "team/founder.png",
};

export const trustees: { name: string; role: string; lines: string[]; photo: string }[] = [
  { name: "Dana M. Burnett", role: "Trustee", lines: ["Freshman at", "Barnard College of Columbia University"], photo: "team/dana-burnett.jpg" },
  { name: "Brianna Cauthen", role: "Trustee", lines: ["Alumni of", "Stony Brook University"], photo: "team/brianna-cauthen.jpg" },
  { name: "Maxwell Gathuru", role: "Trustee", lines: ["Junior at", "Babson College"], photo: "team/maxwell-gathuru.jpg" },
  { name: "Blake Guillame", role: "Trustee", lines: ["Alumni of", "The Wharton School of Business", "(University of Pennsylvania)"], photo: "team/blake-guillame.jpg" },
  { name: "Antoinette Lazarus", role: "Trustee", lines: ["Alumni of", "The Wharton School of Business", "(University of Pennsylvania)"], photo: "team/antoinette-lazarus.jpg" },
  { name: "Christopher Mitchell", role: "Trustee", lines: ["Junior at", "Yale University"], photo: "team/christopher-mitchell.jpg" },
  { name: "Solomon Ruff", role: "Trustee", lines: ["Sophomore at", "The Wharton School of Business", "(University of Pennsylvania)"], photo: "team/solomon-ruff.jpg" },
  { name: "Isaias Wooden", role: "Trustee", lines: ["Alumni of", "Amherst College"], photo: "team/isaias-wooden.jpg" },
];

const range = (n: number, dir: string) => Array.from({ length: n }, (_, i) => `/images/summer/${dir}/${String(i + 1).padStart(2, "0")}.jpg`);
export const summerPhotos = { y2026: range(13, "2026"), y2025: range(18, "2025"), y2024: range(5, "2024") };
