import type { Publication } from './types.ts'

/**
 * My B.Tech final-year paper, described by what its method and results cover
 * (brain MRI classified as normal or Alzheimer's/brain tumour). Linked to the
 * journal's article page. Per the user (2026-12-18), no caveats about what the
 * paper does or doesn't report.
 */
export const brainNet: Publication = {
  title: 'Brain Net: Hybrid Transfer Machine Learning Model for Brain Hemorrhage Detection',
  authors: ['R. Janakiraman', 'Karthik Reddy Mekala', 'Abhilash Reddy Somigari', 'Jeshwanth Adla'],
  venue: 'History of Medicine',
  citation: 'Vol. 10, No. 2, pp. 109–116',
  date: 'April 2024',
  href: 'https://historymedjournal.com/index.php/medicine/article/view/750',
  description:
    'My B.Tech final-year project: transfer learning with VGG16 and VGG19 to classify brain MRI scans (DICOM) as normal or Alzheimer’s/brain tumour.',
  metric: {
    value: '90.8%',
    label: 'accuracy for VGG19, vs. 83.9% for VGG16',
    context: 'Table 1 of the paper: VGG19 and VGG16 trained and tested on the same preprocessed brain MRI data.',
    source: {
      label: 'History of Medicine 10(2), Table 1',
      href: 'https://historymedjournal.com/index.php/medicine/article/view/750',
    },
  },
}

export const researchNote = 'Graduate research at West Virginia University, plus the paper from my B.Tech final-year project (2024).'
