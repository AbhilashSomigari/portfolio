import type { CaseStudy, Source } from '../types.ts'
import { RESUME } from '../sources.ts'

/**
 * The write-up is a manuscript in preparation, so it has no public link yet.
 * What the site shows (agreed with the user, 2026-12-18): the method, the
 * worked example and the overall cohort result. The surgeon comparison is
 * stated only as "not significant in this pilot", with no per-surgeon numbers,
 * and no surgical video frames appear anywhere on the site.
 */
const MANUSCRIPT: Source = {
  label: 'Manuscript in preparation (Somigari, Szoka, Gyawali)',
}

// Sources: the manuscript draft "Quantifying Gastric Resection in Laparoscopic
// Sleeve Gastrectomy Using SAM3-Based Surgical Video Analysis" and
// public/resume.pdf (Graduate Research Assistant, West Virginia University).
export const surgicalVideoAnalysis: CaseStudy = {
  slug: 'surgical-video-analysis',
  status: 'manuscript',
  title: 'Surgical Video Analysis',
  kicker: 'Medical computer vision · Graduate research',
  oneLiner:
    'How much of the stomach does a sleeve gastrectomy remove? Measuring it from operative video with SAM3, instead of judging it by eye.',
  context: 'Graduate research · West Virginia University · with Nova Szoka and Prashnna Gyawali',
  period: 'Aug 2025 – Aug 2026',
  tags: ['AI/ML', 'Research'],
  stack: ['Python', 'SAM3', 'Promptable segmentation', 'Video frame analysis', 'Welch t-test'],
  links: [],
  summary: {
    problem:
      'Sleeve gastrectomy technique varies from surgeon to surgeon, and how much stomach is removed is judged by eye, with no measurement taken from the operation itself.',
    built:
      'A SAM3 segmentation pipeline that turns a pre- and post-resection frame into pixel areas, plus a scale-normalised cut ratio that corrects for the laparoscope zooming between frames.',
    result:
      'It worked on all 20 procedures (mean cut ratio 52.7%). A moderate difference between the two surgeons was not statistically significant in this pilot, so it is a feasibility result.',
  },
  metrics: [
    {
      value: '20',
      label: 'laparoscopic sleeve gastrectomies analysed, from two surgeons',
      context: 'A retrospective pilot cohort; one reference frame and one final frame per procedure.',
      source: MANUSCRIPT,
    },
    {
      value: '52.7%',
      label: 'mean scale-normalised cut ratio (± 10.4%)',
      context: 'Mean ± standard deviation across all 20 cases: the estimated share of the stomach removed, in two dimensions.',
      source: MANUSCRIPT,
    },
    {
      value: '40%',
      label: 'less manual review, with automated cut-ratio analysis',
      context: 'Compared with reviewing the frames by hand.',
      source: RESUME,
    },
  ],
  problem: [
    'Laparoscopic sleeve gastrectomy is the most frequently performed bariatric operation, yet technique still varies: staple-line path, how much of the antrum is kept, and how much stomach is removed. Today those differences are judged subjectively, with no measurement taken from the operation itself.',
    'Earlier AI work on sleeve-gastrectomy video recognises which step is happening and when. It doesn’t measure the anatomy the operation produces.',
    'The question here: can routine operative video give a reproducible number for how much of the stomach was removed?',
  ],
  architecture: {
    intro:
      'For each procedure, two frames are chosen: one before resection and one after, where the removed and remaining parts are visible. Manual binary masks mark three regions, and their bounding boxes become prompts for SAM3, which produces the final masks. Pixel areas from those masks feed a scale-normalised cut ratio.',
    diagram: {
      caption: 'From two operative frames to one number: the share of the stomach removed.',
      stages: [
        {
          label: 'Frames',
          nodes: [
            {
              label: 'Reference frame',
              detail: 'Before resection, chosen to show as much of the stomach as possible.',
              kind: 'io',
            },
            {
              label: 'Final frame',
              detail: 'After resection, with the removed and remaining regions visibly separate.',
              kind: 'io',
            },
          ],
        },
        {
          label: 'Prompt',
          nodes: [
            {
              label: 'Masks → boxes',
              detail: 'Manual binary masks for three regions; only their bounding boxes go to SAM3, as prompts.',
            },
          ],
        },
        {
          label: 'Segment',
          nodes: [
            {
              label: 'SAM3',
              detail: 'Box-prompted segmentation of the reference stomach, the removed region and the remaining sleeve.',
              kind: 'model',
            },
          ],
        },
        {
          label: 'Measure',
          nodes: [
            {
              label: 'Pixel areas',
              detail: 'P_ref, P_cut and P_uncut, counted from the three SAM3 masks.',
              kind: 'store',
            },
          ],
        },
        {
          label: 'Normalise',
          nodes: [
            {
              label: 'Cut ratio',
              detail: 'k = P_ref / (P_cut + P_uncut) corrects for zoom; R = k · P_cut / P_ref is the share removed.',
              kind: 'gate',
            },
          ],
        },
      ],
    },
  },
  decisions: [
    {
      title: 'Box prompts, not point prompts',
      choice: 'Prompt SAM3 with a bounding box around each region.',
      why: 'Laparoscopic scenes have deforming tissue, smoke, blood, glare and uneven light. Studies of SAM on medical images found box prompts beat point prompts, and a box keeps the model on the intended region.',
      tradeoff: 'Someone still has to draw the regions the boxes come from.',
    },
    {
      title: 'Manual masks only make the prompts',
      choice: 'Use the hand-drawn masks to derive boxes, and measure only SAM3’s output masks.',
      why: 'It gives a reproducible way to say which region is meant while the segmentation itself comes from the model.',
      tradeoff: 'SAM3’s masks are not yet scored against the manual ones (no Dice or IoU reported).',
    },
    {
      title: 'Normalise for scale between frames',
      choice: 'Rescale the removed area by k = P_ref / (P_cut + P_uncut) before dividing by the reference area.',
      why: 'The camera’s zoom, angle and distance change between frames, so raw pixel areas from two frames can’t be compared directly.',
      tradeoff: 'Assumes the removed and remaining parts together correspond to the whole reference stomach.',
    },
    {
      title: 'A 2D ratio for a pilot',
      choice: 'Report a two-dimensional cut ratio from single frames.',
      why: 'It is the simplest measurement that can be checked by hand, enough to test whether the idea works at all.',
      tradeoff: 'The stomach is a deforming 3D organ; a 2D share is an approximation.',
    },
  ],
  challenges: [
    {
      title: 'Two frames, two scales',
      problem:
        'In the worked example, the removed and remaining regions in the final frame covered 391,707 pixels together, while the whole stomach in the reference frame covered 943,175: the camera was framed differently, not the anatomy. Raw areas from the two frames can’t be compared.',
      fix: 'Scale normalisation: k ≈ 2.41 maps the final frame onto the reference frame’s scale, so the removed area is compared like with like (59.72% in that case).',
    },
    {
      title: 'Hard scenes for segmentation',
      problem:
        'Tissue deforms and the view has smoke, blood, specular glare and changing light, so unprompted segmentation can drift to the wrong structure.',
      fix: 'Bounding-box prompts from the marked regions keep SAM3 on the intended anatomy while it still draws the final boundary.',
    },
  ],
  evaluation: {
    method: [
      'A retrospective pilot of 20 laparoscopic sleeve gastrectomies by two surgeons. For each, one reference frame and one final frame were selected by hand, and three regions were segmented with box-prompted SAM3.',
      'Results are reported as mean ± standard deviation of the normalised cut ratio. The between-surgeon comparison used a Welch two-sample t-test (unequal variances and group sizes), with a 95% confidence interval and Hedges’ g.',
    ],
    tables: [
      {
        caption: 'Worked example: one procedure, from pixel areas to cut ratio.',
        columns: ['Quantity', 'Value'],
        rows: [
          ['Reference stomach, P_ref', '943,175 px'],
          ['Removed region, P_cut', '233,912 px'],
          ['Remaining sleeve, P_uncut', '157,795 px'],
          ['Scale factor, k = P_ref / (P_cut + P_uncut)', '2.4078'],
          ['Scaled removed area, k · P_cut', '563,227 px'],
          ['Cut ratio, R = k · P_cut / P_ref', '59.72%'],
        ],
        highlight: 5,
        source: MANUSCRIPT,
      },
      {
        caption: 'Cohort result: normalised cut ratio across all procedures.',
        columns: ['Cohort', 'Procedures', 'Mean cut ratio', 'SD'],
        rows: [['All procedures', '20', '52.74%', '10.37%']],
        highlight: 0,
        note: 'The difference between the two surgeons was not statistically significant in this pilot; a larger cohort is needed to resolve it.',
        source: MANUSCRIPT,
      },
    ],
    caveats: [
      'A small pilot: 20 procedures from two surgeons, which can’t settle whether surgeons differ.',
      'Frames are selected and regions marked by hand before SAM3 runs, which limits scale and adds subjectivity.',
      'The measurement is two-dimensional, from single frames of a deforming 3D organ.',
      'SAM3’s masks are not yet scored against the manual masks (no Dice or IoU), and the ratio isn’t yet linked to patient outcomes.',
      'The manuscript is in preparation and has not been peer reviewed.',
    ],
  },
  results: [
    'Routine operative video turned into a quantitative descriptor of the operation: a scale-normalised share of stomach removed, for every one of the 20 procedures.',
    'The cohort mean was 52.74% ± 10.37%. The variation between procedures is wide enough to study in a larger cohort, which is the point of a feasibility pilot.',
  ],
  next: [
    'Detect the key frames and generate the prompts automatically, removing the manual steps.',
    'Use SAM3’s video mode to track the anatomy through the whole operation rather than two frames.',
    'Score segmentation quality against manual masks, and check agreement between people selecting frames.',
    'Larger, multicentre cohorts linked to outcomes, and 3D reconstruction for a volumetric estimate.',
  ],
  instrument: 'resection',
  sources: [MANUSCRIPT, RESUME],
}
