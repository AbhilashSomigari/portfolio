import type { CaseStudy } from '../types.ts'
import { RESUME, repoFile, repoRoot } from '../sources.ts'

const REPO = 'yolov5-satellite-image-detector'
const README = (label: string, anchor?: string) => repoFile(REPO, 'README.md', label, anchor)

// Sources: yolov5-satellite-image-detector README (XAI pipeline, metric,
// experiments, credits) and public/resume.pdf (Graduate Research Assistant).
export const explainableDetection: CaseStudy = {
  slug: 'explainable-detection',
  repo: REPO,
  title: 'Explainable Satellite Object Detection',
  kicker: 'Explainable AI · Computer vision research',
  oneLiner:
    'Does a detector’s saliency land on the object it claims to detect? A pipeline and a faithfulness metric to measure it, instead of eyeballing heatmaps.',
  context: 'Graduate research · West Virginia University',
  period: 'Aug 2025 – Aug 2026',
  tags: ['AI/ML', 'Research', 'Full Stack'],
  stack: ['Python', 'PyTorch', 'YOLOv5', 'pytorch-grad-cam', 'Captum', 'OpenCV', 'Streamlit', 'Gradio', 'Flask', 'React'],
  links: [{ label: 'Source on GitHub', href: `https://github.com/AbhilashSomigari/${REPO}` }],
  summary: {
    problem:
      'A detector can be confidently right for the wrong reasons, and comparing saliency heatmaps by eye neither scales nor settles which method is faithful.',
    built:
      'A pipeline that fine-tunes YOLOv5 on hand-labeled satellite imagery and scores Grad-CAM, EigenCAM and Integrated Gradients heatmaps with a localization-curve AUC.',
    result:
      'A number per image and per method instead of eyeballing: 70% less manual heatmap inspection and 50% faster experiment iteration.',
  },
  metrics: [
    {
      value: '70%',
      label: 'less manual heatmap inspection',
      context:
        'Ranking Grad-CAM, EigenCAM and Integrated Gradients with one quantitative faithfulness score replaced most side-by-side visual review.',
      source: RESUME,
    },
    {
      value: '50%',
      label: 'faster experiment iteration',
      context: 'A full-stack web app (Flask, React) that runs detection and the XAI methods in the browser.',
      source: RESUME,
    },
    {
      value: '3',
      label: 'attribution methods compared under one localization-curve metric',
      context: 'Grad-CAM (class-targeted), EigenCAM (class-agnostic) and Integrated Gradients (Captum), as interchangeable backends.',
      source: README('README · Explainability (XAI) pipeline', 'explainability-xai-pipeline'),
    },
  ],
  problem: [
    'An object detector on satellite imagery can be confidently right for the wrong reasons. High confidence doesn’t mean the model is looking at the pixels that make up the object.',
    'Saliency methods such as Grad-CAM produce heatmaps that look convincing, but comparing them by eye doesn’t scale and doesn’t settle which method is more faithful. Reviewing heatmaps image by image was the bottleneck in the research loop.',
    'The research question: can we score, per image and per method, how well an explanation’s mass concentrates on the ground-truth object, and use that score to rank explanation methods?',
  ],
  architecture: {
    intro:
      'A YOLOv5 fork is fine-tuned on hand-labeled satellite imagery. An XAI pipeline generates attributions with three methods, runs batch inference for predicted boxes, then scores each heatmap against the ground-truth and predicted boxes with a localization-curve AUC. Interactive apps let a researcher inspect a single image end to end.',
    diagram: {
      caption: 'The explainability pipeline, from labeled imagery to a per-image faithfulness score.',
      stages: [
        {
          label: 'Data',
          nodes: [{ label: 'Hand-labeled imagery', detail: 'Raw frames and YOLO-format ground-truth boxes, tracked in the repository.', kind: 'store' }],
        },
        {
          label: 'Detect',
          nodes: [
            {
              label: 'YOLOv5 detector',
              detail: 'Fine-tuned on the dataset; batch inference writes predicted boxes and annotated images.',
              kind: 'model',
            },
          ],
        },
        {
          label: 'Explain',
          nodes: [
            { label: 'Grad-CAM', detail: 'Class-targeted overlays, plus numeric top-K%-by-mass masks.' },
            { label: 'EigenCAM', detail: 'Class-agnostic overlays, plus numeric masks.' },
            { label: 'Integrated Gradients', detail: 'Pixel attributions via Captum.' },
          ],
        },
        {
          label: 'Score',
          nodes: [
            {
              label: 'Localization-curve AUC',
              detail:
                'Compares each heatmap’s top-K%-by-mass region with the ground-truth vs. predicted box for K ∈ {1, 5, 10, 50, 100}, per image.',
              kind: 'gate',
            },
          ],
        },
        {
          label: 'Inspect',
          nodes: [
            { label: 'Streamlit / Gradio apps', detail: 'Detection, Grad-CAM, EigenCAM and an F_norm faithfulness score on one uploaded image.', kind: 'io' },
            { label: 'Flask + React app', detail: 'Runs detection and XAI in the browser for faster iteration.', kind: 'io' },
          ],
        },
      ],
    },
  },
  decisions: [
    {
      title: 'Score a curve, not a single threshold',
      choice: 'Measure overlap at several mass levels (top 1%, 5%, 10%, 50%, 100% of the heatmap) and report the area under that curve.',
      why: 'A single cut-off rewards methods that happen to suit that threshold. A curve shows whether the most important mass lands on the object first, which is what “faithful localization” means.',
      tradeoff: 'Assumes one ground-truth object per image in the original metric; a generalised version handles arbitrary heatmap sources.',
    },
    {
      title: 'Top-K% by mass, so methods are comparable',
      choice: 'Convert every method’s output into masks of the pixels holding the top K% of attribution mass before scoring.',
      why: 'Grad-CAM, EigenCAM and Integrated Gradients produce values on different scales. Normalising by mass lets one metric rank all three.',
      tradeoff: 'Ignores the absolute magnitude of attributions.',
    },
    {
      title: 'Attribution methods as interchangeable backends',
      choice: 'Each method is a separate script writing to its own output directory; the metric reads any heatmap source.',
      why: 'Adding or swapping a method shouldn’t touch the scoring code, so comparisons stay like-for-like.',
      tradeoff: 'More generated artifacts to manage on disk.',
    },
    {
      title: 'Track inputs, regenerate outputs',
      choice: 'Raw images and labels are versioned; every generated artifact (heatmaps, masks, predicted boxes, scores) is gitignored and reproducible from the scripts and a weights file.',
      why: 'The outputs are multi-gigabyte and fully derivable. Versioning them would hide which inputs produced which results.',
      tradeoff: 'Reproducing results needs your own weights file; trained weights are not in the repository.',
    },
  ],
  challenges: [
    {
      title: 'Plausible-looking heatmaps',
      problem: 'Side-by-side visual review couldn’t say which explanation method was more faithful, and took most of each iteration.',
      fix: 'A quantitative localization-faithfulness score ranks methods per image, cutting manual heatmap inspection by 70%.',
    },
    {
      title: 'Slow experiment loop',
      problem: 'Every detection-plus-explanation experiment meant running scripts and opening output folders.',
      fix: 'A Flask and React web app runs detection and XAI in the browser, cutting iteration time by 50%; Streamlit and Gradio apps cover single-image inspection.',
    },
    {
      title: 'Experiments that only ran on one machine',
      problem: 'Earlier detection runs (full-resolution 2048 px tiles, wavelet-preprocessed 128 px tiles, a super-resolution pipeline) had paths baked in for another machine.',
      fix: 'They are kept as frozen, documented records of what was tried rather than presented as reusable scripts.',
    },
  ],
  evaluation: {
    method: [
      'Each attribution method produces a heatmap per image. For each K in {1, 5, 10, 50, 100}, the top-K%-by-mass pixels are compared with the ground-truth box and the predicted box; the per-image area under that localization curve is the faithfulness score.',
      'Methods are ranked by that score across the dataset, so the comparison is quantitative and repeatable rather than visual.',
    ],
    tables: [
      {
        caption: 'Archived detection experiments kept in the repository as a record of what was tried.',
        columns: ['Run', 'What it tested'],
        rows: [
          ['exp35', 'Full-resolution tiles, inference at 2048 px'],
          ['exp40', 'Wavelet-preprocessed 128 px tiles'],
          ['exp44', 'Super-resolution pipeline: trained at 1024 px, tested at 128 px'],
        ],
        source: README('README · Experiments', 'experiments'),
      },
    ],
    caveats: [
      'The repository doesn’t publish per-method AUC scores: generated heatmaps and metric outputs are gitignored and regenerated from a weights file that isn’t included.',
      'The 70% and 50% figures are from my résumé and describe the research workflow, not model accuracy.',
      'Built on Ultralytics YOLOv5 (AGPL-3.0); Grad-CAM and EigenCAM via pytorch-grad-cam, Integrated Gradients via Captum.',
    ],
  },
  results: [
    'A reproducible pipeline that turns “which explanation is right?” into a number per image and per method.',
    'Manual heatmap inspection dropped by 70%, and the browser-based tool cut experiment iteration time by 50%.',
  ],
  next: [
    'Publish per-method faithfulness distributions alongside the code, with the weights needed to reproduce them.',
    'Extend the metric to multiple objects per image across the whole dataset.',
  ],
  sources: [
    README('README · Explainability pipeline, experiments, credits'),
    repoRoot(REPO),
    RESUME,
  ],
}
