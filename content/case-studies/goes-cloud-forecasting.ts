import type { CaseStudy } from '../types.ts'
import { RESUME, repoFile, repoRoot } from '../sources.ts'

const REPO = 'spatiotemporal-cloud-forecasting'
const RESULTS = (label: string) => repoFile(REPO, 'RESULTS.md', label)
const README = (label: string, anchor?: string) => repoFile(REPO, 'README.md', label, anchor)

// Sources: spatiotemporal-cloud-forecasting RESULTS.md (setup, test results,
// bootstrap CIs, limitations), README (pipeline), outputs/results_20ep.json,
// public/resume.pdf (Data-Driven WV teaching assistant).
export const goesCloudForecasting: CaseStudy = {
  slug: 'goes-cloud-forecasting',
  repo: REPO,
  title: 'GOES-16 Cloud Forecasting',
  kicker: 'Deep learning · Spatiotemporal forecasting',
  oneLiner:
    'Next-frame cloud forecasting from GOES-16 infrared imagery, and an honest answer to whether a neural network beats “the sky in 5 minutes looks like the sky now”.',
  context: 'Research project · same problem as the Data-Driven WV assignments I designed as a TA',
  period: '2026',
  tags: ['AI/ML', 'Research'],
  stack: ['Python', 'PyTorch', 'NumPy', 'xarray / netCDF', 'pytest', 'GitHub Actions'],
  links: [{ label: 'Source on GitHub', href: `https://github.com/AbhilashSomigari/${REPO}` }],
  summary: {
    problem:
      'At a 5-minute horizon clouds barely move, so “the next frame equals the last one” is a strong baseline that a plausible-looking model can still lose to.',
    built:
      'A GOES-16 pipeline that turns raw netCDF into (6 past frames → next frame) pairs, then trains a CNN and a ConvLSTM against persistence under identical conditions.',
    result:
      'The residual CNN cut test MAE by 35.0% (to about 0.61 K), both residual models beat persistence on all 129 test sequences, and whole-frame models lost.',
  },
  metrics: [
    {
      value: '−35.0%',
      label: 'test MAE vs. the persistence baseline (residual CNN)',
      context: '95% CI −34.5% to −35.4%, paired block bootstrap (1-hour blocks, 5,000 resamples), 129 test sequences.',
      source: RESULTS('RESULTS.md · Test-split results'),
    },
    {
      value: '129 / 129',
      label: 'test sequences where both residual models beat persistence',
      context: 'Chronological 70/15/15 split; the test window comes after all training data.',
      source: RESULTS('RESULTS.md · Test-split results'),
    },
    {
      value: '864',
      label: 'GOES-16 band-13 frames at 5-minute cadence',
      context: 'ABI L2 CMIP, CONUS sector, 10.3 µm, 2024-06-18 to 2024-06-20, from the public noaa-goes16 S3 bucket.',
      source: RESULTS('RESULTS.md · Setup'),
    },
  ],
  problem: [
    'Short-term cloud forecasting is a natural deep-learning demo: give a model a few past satellite frames and ask for the next one. It’s also an easy place to fool yourself.',
    'At a 5-minute horizon, clouds barely move, so persistence (predict that the next frame equals the last one) is a very strong baseline. A model can train, produce plausible images, and still be worse than doing nothing.',
    'The goal was to compare genuinely different models (a channel-stacked CNN and a ConvLSTM) against persistence under identical conditions, with statistics strong enough to say whether any gain is real.',
  ],
  architecture: {
    intro:
      'Raw GOES .nc files are cropped, clipped to a fixed brightness-temperature range and normalised into a frame stack. A sliding-window dataset turns it into (6 past frames → next frame) pairs, split chronologically. Each model is trained under the same settings, checkpointed on validation MSE and evaluated on the same test split as the baseline.',
    diagram: {
      caption: 'GOES-16 forecasting pipeline, from raw netCDF to paired, bootstrapped comparisons.',
      stages: [
        {
          label: 'Ingest',
          nodes: [{ label: 'GOES-16 band 13', detail: 'Raw .nc frames from the public noaa-goes16 bucket; never committed.', kind: 'io' }],
        },
        {
          label: 'Prepare',
          nodes: [
            {
              label: 'Crop & normalise',
              detail: 'Fixed region, brightness temperature clipped to 180–330 K, scaled to [0, 1], resized to 128 × 128.',
            },
          ],
        },
        {
          label: 'Split',
          nodes: [{ label: 'Chronological 70/15/15', detail: 'Sliding windows of 6 frames → next frame; no temporal leakage.', kind: 'store' }],
        },
        {
          label: 'Model',
          nodes: [
            { label: 'Persistence', detail: 'Predicts the last input frame. The baseline everything must beat.' },
            { label: 'Simple CNN', detail: 'Stacks the 6 input frames as channels.', kind: 'model' },
            { label: 'ConvLSTM', detail: 'Models the sequence recurrently.', kind: 'model' },
          ],
        },
        {
          label: 'Evaluate',
          nodes: [
            {
              label: 'Paired bootstrap',
              detail: 'MAE / MSE per test sequence vs. persistence; block bootstrap with 1-hour blocks for confidence intervals.',
              kind: 'gate',
            },
          ],
        },
      ],
    },
  },
  decisions: [
    {
      title: 'Predict the change, starting from persistence',
      choice:
        'A --residual mode predicts the difference from the last input frame, with a zero-initialised output layer, so an untrained model is exactly the persistence baseline.',
      why: 'Models that predicted the whole frame lost to persistence. Starting at the baseline means training can only learn the motion on top of it.',
      tradeoff: 'The model can only be as good as persistence plus a learned correction; it is a one-step horizon.',
    },
    {
      title: 'A fixed Kelvin range, not per-frame scaling',
      choice: 'Clip brightness temperature to 180–330 K and normalise with that fixed range.',
      why: 'Per-frame min/max would change the meaning of a pixel value from frame to frame, which matters for a model that compares frames over time.',
      tradeoff: 'Values outside the range are clipped.',
    },
    {
      title: 'Chronological split, block bootstrap',
      choice: 'Train, validate and test on consecutive time windows; compute confidence intervals with a paired block bootstrap (1-hour blocks).',
      why: 'Neighbouring 5-minute frames are highly correlated. A random split leaks the future into training, and an i.i.d. bootstrap would understate the uncertainty.',
      tradeoff: 'Less training data diversity from one 3-day window.',
    },
    {
      title: 'Tests that need no satellite data',
      choice: 'Unit tests run on synthetic tensors; raw data, frame stacks and checkpoints are gitignored.',
      why: 'CI runs on every push without downloading gigabytes of imagery, and the repository stays code-only.',
      tradeoff: 'The tests check shapes and contracts, not forecast quality.',
    },
  ],
  challenges: [
    {
      title: 'The neural networks lost to doing nothing',
      problem:
        'Absolute-frame models were worse than persistence: +80% MAE for the CNN and +168% for the ConvLSTM, after 5 epochs and after 20.',
      fix: 'Reformulating the task as residual prediction, starting exactly at persistence, turned both into clear wins (−35.0% and −20.7%).',
    },
    {
      title: 'The more sophisticated model did worse',
      problem: 'The ConvLSTM underperformed the simple CNN in both formulations.',
      fix: 'Reported as-is, with the likely reason: 6 frames over 30 minutes give a recurrent model little to work with, and the dataset is small. More data and longer horizons are the test of that.',
    },
  ],
  evaluation: {
    method: [
      'Task: predict the next frame (5 minutes ahead) from the previous 6. 129 test sequences from a chronological split.',
      'Training: Adam, learning rate 1e-4, batch size 4, 20 epochs, one seed, on an Apple M4 (MPS). Best checkpoint by validation MSE.',
      'Confidence intervals: paired block bootstrap over test sequences, 1-hour blocks, 5,000 resamples.',
    ],
    tables: [
      {
        caption: 'Test-split results (normalised units; ≈ K converts MAE back to kelvin).',
        columns: ['Model', 'MAE', '≈ K', 'MSE', 'vs. persistence (MAE)'],
        rows: [
          ['Persistence (last frame)', '0.00630', '0.95', '0.000151', '—'],
          ['simple_cnn --residual', '0.00409', '0.61', '0.000058', '−35.0% (CI −34.5% to −35.4%)'],
          ['convlstm --residual', '0.00500', '0.75', '0.000089', '−20.7% (CI −20.2% to −20.9%)'],
          ['simple_cnn (absolute frame)', '0.01132', '1.70', '0.000417', '+80%'],
          ['convlstm (absolute frame)', '0.01690', '2.53', '0.000803', '+168%'],
        ],
        highlight: 1,
        source: RESULTS('RESULTS.md · Test-split results'),
      },
    ],
    caveats: [
      'One 3-day window, one seed, 128 × 128 resolution, one-step (5-minute) horizon.',
      'Longer horizons (30–60 minutes), more data and several seeds are needed before generalising.',
    ],
  },
  results: [
    'The residual CNN cut test MAE by 35.0% against persistence (to about 0.61 K), and both residual models beat persistence on every one of the 129 test sequences.',
    'The finding that mattered most was negative: predicting whole frames loses to a naive baseline at this horizon. The Data-Driven WV assignments I designed as a TA are built on the same comparison: CNN and ConvLSTM against a persistence baseline.',
  ],
  next: [
    'Longer horizons (30–60 minutes), where persistence should degrade and recurrent models may earn their keep.',
    'More days of data and several seeds, to check the CNN-over-ConvLSTM result.',
  ],
  media: [
    {
      kind: 'image',
      src: '/work/goes/original.png',
      alt: 'A full GOES-16 band 13 infrared frame over the continental United States, clouds shown in dark tones.',
      caption: 'A raw GOES-16 band-13 (10.3 µm) frame, before cropping.',
      width: 1600,
      height: 960,
    },
    {
      kind: 'image',
      src: '/work/goes/cropped.png',
      alt: 'The cropped forecasting region of the same frame, showing cloud structures in greyscale.',
      caption: 'The fixed crop the models forecast, after clipping to 180–330 K.',
      width: 1300,
      height: 900,
    },
  ],
  sources: [
    RESULTS('RESULTS.md · Setup, results, limitations'),
    README('README · Pipeline', 'pipeline'),
    repoFile(REPO, 'outputs/results_20ep.json', 'outputs/results_20ep.json · raw metrics'),
    repoRoot(REPO),
    RESUME,
  ],
}
