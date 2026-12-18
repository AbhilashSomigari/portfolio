import type { EducationEntry, Certification } from './types.ts'

// Source: public/resume.pdf
export const education: EducationEntry[] = [
  {
    degree: 'M.S. in Computer Science',
    institution: 'West Virginia University',
    location: 'Morgantown, WV',
    start: 'Jan 2025',
    end: 'Dec 2026',
    gpa: '3.70 / 4.00',
    coursework: ['Agentic AI', 'Deep Learning', 'Pattern Recognition', 'Big Data'],
  },
  {
    degree: 'B.Tech in Computer Science and Engineering',
    institution: 'Jawaharlal Nehru Technological University Hyderabad',
    location: 'Hyderabad, India',
    start: 'Nov 2020',
    end: 'Jun 2024',
  },
]

// Certifications listed on the résumé; years and verification links from the
// GitHub profile README.
export const certifications: Certification[] = [
  {
    name: 'Oracle Agentic AI Certified Foundations Associate',
    issuer: 'Oracle',
    date: '2026',
    href: 'https://catalog-education.oracle.com/ords/certview/sharebadge?id=1661EBC4F263E80EBE1FD8C1FD7E4E5256B262640FCCF7CCF8538FAAD9B6838C',
  },
  {
    name: 'RAG and Agentic AI Professional Certificate',
    issuer: 'IBM',
    date: 'Sep 2025',
    href: 'https://www.coursera.org/account/accomplishments/specialization/FNK3SB94JT4C',
  },
  {
    name: 'Certified Smart Coder',
    issuer: 'Smart Interviews',
    date: '2023',
    href: 'https://smartinterviews.in/certificate/07f6d372',
  },
]
