export const links = {
  name: 'Abhilash Reddy Somigari',
  shortName: 'Abhilash Somigari',
  initials: 'AS',
  github: 'https://github.com/AbhilashSomigari',
  githubHandle: 'AbhilashSomigari',
  linkedin: 'https://www.linkedin.com/in/abhilashreddysomigari',
  linkedinHandle: 'abhilashreddysomigari',
  email: 'abhilashreddysomigari@gmail.com',
  // Same number as on the résumé; added to the site at the user's request.
  phone: '+16812091760',
  phoneDisplay: '+1 (681) 209-1760',
  // public/resume.pdf, with a content hash (set in next.config.ts) appended
  // so a replaced PDF is never served from a stale browser or CDN cache.
  resume: `/resume.pdf?v=${process.env.NEXT_PUBLIC_RESUME_VERSION ?? 'dev'}`,
  resumeFileName: 'Abhilash-Reddy-Somigari-Resume.pdf',
  location: 'Morgantown, WV',
} as const

/** Competitive-programming profiles, as listed on the GitHub profile README. */
export const codingProfiles = [
  { label: 'LeetCode', href: 'https://leetcode.com/u/ab_reddy27/' },
  { label: 'Codeforces', href: 'https://codeforces.com/profile/ab_reddy27' },
  { label: 'CodeChef', href: 'https://www.codechef.com/users/ab_reddy27' },
  { label: 'HackerRank', href: 'https://www.hackerrank.com/profile/abhilashreddy027' },
] as const
