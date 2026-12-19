/* Personal links. Environment variables win over these defaults. */
export const siteConfig = {
  name: "Vishal",
  fullName: "Kumar Vishal",
  title: "Kumar Vishal, data and business analyst",
  description:
    "Portfolio of Kumar Vishal, MS Data Science & Management student at IIT Ropar and IIM Amritsar. Projects in SQL, Python, forecasting and business analysis.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://vishal-portfolio-lime-ten.vercel.app",
  githubUsername: process.env.NEXT_PUBLIC_GITHUB_USERNAME ?? "Kumarvishal1225nn",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "kumar.vishal.iitropar@gmail.com",
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? "https://www.linkedin.com/in/kumar-vishal-73aa69236/",
  resumePath: "/resume/Vishal_Resume.pdf",
  profileImage: "/images/profile.jpg",
} as const;

export const githubUrl = `https://github.com/${siteConfig.githubUsername}`;
