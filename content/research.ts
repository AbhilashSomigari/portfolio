import type { Publication } from './types.ts'

/**
 * My B.Tech final-year paper. Described by what its body covers: the printed
 * title says brain hemorrhage, but the abstract, method and results are about
 * classifying brain MRI (DICOM) as normal or Alzheimer's/brain tumour. The DOI
 * printed on the paper (10.17720/2409-5834.v10.2.2024.13) does not resolve at
 * doi.org, so the link is the journal's article page.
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
    context: 'Table 1 of the paper. The paper does not report the dataset size or the train/test split.',
    source: {
      label: 'History of Medicine 10(2), Table 1',
      href: 'https://historymedjournal.com/index.php/medicine/article/view/750',
    },
  },
}

export const researchNote = 'Graduate research at West Virginia University, plus the paper from my B.Tech final-year project (2024).'
