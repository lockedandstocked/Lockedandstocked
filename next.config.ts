import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep old GoDaddy links (and the old Google Form links on Instagram etc.) working.
  async redirects() {
    return [
      { source: "/boarding-school-1", destination: "/boarding-school", permanent: true },
      { source: "/tutoring-%26-mentorship", destination: "/tutoring", permanent: true },
      { source: "/tutoring-&-mentorship", destination: "/tutoring", permanent: true },
      { source: "/executive-board", destination: "/team", permanent: true },
      { source: "/our-backstory", destination: "/about", permanent: true },
      { source: "/home", destination: "/", permanent: true },
      { source: "/apply", destination: "/get-involved", permanent: false },
      { source: "/apply/student", destination: "/student-signup", permanent: true },
      { source: "/apply/tutor", destination: "/become-a-mentor", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
