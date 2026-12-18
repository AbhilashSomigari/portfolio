import type { CaseStudy } from '../types.ts'
import { repoFile, repoRoot } from '../sources.ts'

const README = (label: string, anchor?: string) =>
  repoFile('fast-when-certain', 'README.md', label, anchor)
const DEMOS = (label: string) => repoFile('fast-when-certain', 'docs/DEMOS.md', label)
const DECISIONS = (label: string) => repoFile('fast-when-certain', 'docs/DECISIONS.md', label)

const VIDEO_1 = 'https://github.com/user-attachments/assets/9f185af0-9b5b-4c8a-9ea2-07490f884022'
const VIDEO_2 = 'https://github.com/user-attachments/assets/a4e72512-fc64-458d-a333-8ee11181b838'

// Sources: fast-when-certain README (idea, formula, results), docs/DEMOS.md
// (car + sim evidence, known limits), docs/DECISIONS.md (D-001…D-025).
// Acknowledgments: the particle filter is vendored from f1tenth/particle_filter
// (MIT); pure pursuit and gap follow started from the author's course labs.
export const fastWhenCertain: CaseStudy = {
  slug: 'fast-when-certain',
  repo: 'fast-when-certain',
  title: 'Fast When Certain',
  kicker: 'Robotics · Uncertainty-aware control',
  oneLiner:
    'Uncertainty-aware speed control for a 1/10-scale F1TENTH race car: drive the full racing line when localization is confident, back off when it isn’t.',
  context: 'Course project · Intelligent and Safe Robotics (F1TENTH, ROS 2)',
  period: 'Oct – Dec 2026',
  tags: ['Robotics', 'AI/ML', 'Research'],
  stack: ['Python', 'ROS 2 Foxy', 'NumPy', 'SciPy', 'pytest', 'range_libc', 'F1TENTH'],
  links: [
    { label: 'Source on GitHub', href: 'https://github.com/AbhilashSomigari/fast-when-certain' },
    { label: 'Video · demo 1 on the car', href: VIDEO_1 },
    { label: 'Video · demo 2 on the car', href: VIDEO_2 },
  ],
  summary: {
    problem:
      'A particle filter’s pose estimate isn’t equally good everywhere on the track, and driving at full speed where it’s shaky takes the car off the line.',
    built:
      'A filter that reports its own confidence between 0 and 1, and a layered controller that scales the racing line’s speed by it: slow when unsure, full speed when certain.',
    result:
      '10 of 10 laps without contact on the real car in two course demos; in simulation it reached 2.04 m/s and passed a slower car with zero contacts.',
  },
  linkedinPost: 'https://www.linkedin.com/posts/abhilashreddysomigari_robotics-ros2-f1tenth-ugcPost-7538276299799261184-b7X2/',
  metrics: [
    {
      value: '10 / 10',
      label: 'laps without contact on the real car, in both path-tracking and static-obstacle demos',
      context:
        'Final session on the re-mapped class track, speed_scale 0.85. Observed and filmed; no bags were recorded, so real lap times and top speed are not measured.',
      source: DEMOS('docs/DEMOS.md · Car'),
    },
    {
      value: '8 / 8',
      label: 'simulated overtaking runs with zero contacts and 2–4 passes each',
      context:
        'Car-like 2D sim (0.1 s latency, steering-rate and grip limits) against a 1.0 m/s car, 10 laps. Demo 3 was not run on the real car.',
      source: DEMOS('docs/DEMOS.md · Simulation'),
    },
    {
      value: '88',
      label: 'pytest tests that run the real filter and controller without ROS',
      context: 'A closed-loop 2D simulator and a fake ROS bus drive the same code the car runs, on a laptop.',
      source: README('Fast When Certain README · Quick start', 'quick-start'),
    },
  ],
  problem: [
    'A fast car needs a good pose estimate, but a particle filter’s estimate is not equally good everywhere on the track. Drive at full speed through a stretch where localization is shaky and the car leaves the line.',
    'The usual answer is a conservative speed everywhere. The question here was whether the filter could report how sure it is, and whether the controller could use that to drive fast only where it’s safe to.',
    'Around that core sat three course demos of 10 laps each at a top speed of at least 2 m/s: path tracking, avoiding static obstacles, and overtaking a slower car.',
  ],
  architecture: {
    intro:
      'Lidar scans and wheel odometry feed a particle filter (2,000 particles, CPU ray casting) that publishes a pose and a confidence between 0 and 1. A layered controller (pure pursuit, then follow-the-gap for obstacles, then an overtaker for the other car) scales the racing line’s speed profile by that confidence. The filter and controller are ROS-free Python cores; the ROS 2 nodes are thin wrappers around them.',
    diagram: {
      caption: 'Fast When Certain: sensing, a confidence signal, and a layered controller.',
      stages: [
        {
          label: 'Sense',
          nodes: [
            { label: 'Lidar scan', detail: 'Planar scan used for localization and obstacle detection.', kind: 'io' },
            { label: 'Wheel odometry', detail: 'Motion model input for the particle filter.', kind: 'io' },
          ],
        },
        {
          label: 'Localize',
          nodes: [
            {
              label: 'Particle filter',
              detail:
                '2,000 particles with CDDT ray casting on the CPU. Vendored from f1tenth/particle_filter (MIT) and rebuilt as a testable, ROS-free core.',
              kind: 'model',
            },
          ],
        },
        {
          label: 'Trust',
          nodes: [
            {
              label: 'Confidence 0–1',
              detail:
                'Share of lidar beams within 0.2 m of where the map says they should land at the estimated pose; short beams (cones, people) left out; rate-limited to rise 0.5 per second.',
              kind: 'gate',
            },
          ],
        },
        {
          label: 'Control',
          nodes: [
            { label: 'Pure pursuit', detail: 'Follows the recorded raceline; speed profile × confidence; lookahead grows when confidence is low.' },
            { label: 'Follow-the-gap', detail: 'Off-map points in a corridor ahead switch to AVOID; picks the clear arc closest to pure pursuit’s target.' },
            { label: 'Overtaker', detail: 'Tracks the other car along the raceline; passes only when a 4-second forward simulation says the pass and merge are safe.' },
          ],
        },
        {
          label: 'Actuate',
          nodes: [{ label: '/drive → VESC', detail: 'The current mode (TRACK, AVOID, FOLLOW, PASS) is published and every switch is logged with its reason.', kind: 'io' }],
        },
      ],
    },
  },
  decisions: [
    {
      title: 'Confidence from scan fit, not particle spread',
      ref: 'D-003',
      choice:
        'Confidence is the fraction of beams within 0.2 m of the ray cast at the estimated pose, mapped between conf_low and conf_high.',
      why: 'Particle spread sat at 0.07–0.11 m even when localization was perfect, because of the adaptive motion noise, so a spread-based confidence never reached 1. Scan fit depends only on the pose.',
      tradeoff: 'It can’t see sliding along corridors longer than the lidar range, because the scan still fits.',
    },
    {
      title: 'Rebuild on ROS-free, testable cores',
      ref: 'D-004',
      choice:
        'Move the filter, controller and avoidance logic into plain Python modules; add a closed-loop 2D simulator and a fake ROS bus for tests.',
      why: 'In VM testing the car left the line and confidence stayed at 0, and node-level code couldn’t be tested without ROS. Bugs now show up on a laptop in minutes instead of on the car.',
      tradeoff: 'The test sim is simpler than the gym and the real car (ideal lidar, blind opponent).',
    },
    {
      title: 'Vendor the localizer instead of writing one',
      ref: 'D-001',
      choice: 'Start from f1tenth/particle_filter (MIT) and keep the changes small and readable as diffs.',
      why: 'A localizer was needed to read uncertainty from, but writing one wasn’t the research question.',
      tradeoff: 'The upstream code was hard to test, which led to the rewrite above.',
    },
    {
      title: 'Make the simulator car-like before trusting it',
      ref: 'D-017',
      choice:
        'Add command latency (0.1 s), a steering-rate limit and a grip limit to the sim, calibrated so the old profile crashes where the real car crashed.',
      why: 'The ideal sim drove 5 m/s cleanly while the real car hit walls at 1.5–5 m/s, so it couldn’t say what the car would survive.',
      tradeoff: 'Calibrated against only two real-car data points.',
    },
    {
      title: 'Passing lanes, not gap follow, for the other car',
      ref: 'D-019',
      choice:
        'Pure pursuit always drives; the overtaker picks the line (raceline, a following gap, or a passing lane up to 0.55 m out) and checks each pass with a forward simulation.',
      why: 'Gap follow’s short arcs and per-scan steering were jerky at 2–3 m/s on a 1.4–2 m wide track and couldn’t pass anything fast.',
      tradeoff: 'The track has room for two cars side by side on only ~7 m each side, so a steady 2 m/s car is rarely passable.',
    },
  ],
  challenges: [
    {
      title: 'On the real car, confidence never rose above zero',
      problem:
        'In car session 2 the scan-fit ratio on clean laps was about 0.6, below the simulator’s 0.7 threshold, so the car was capped at its 0.8 m/s floor and could never reach 2 m/s.',
      fix: 'Recomputing the ratio from the recorded scans confirmed the filter was right. Beams shorter than the map are now left out (objects not in the map), and car-specific thresholds (0.35 / 0.55) come from clean-lap bags (D-018).',
    },
    {
      title: 'A stuck car stayed stuck',
      problem:
        'After touching a wall the car often never backed up: the stuck check only ran in AVOID, and the 2D sim let the car drive through walls, so this never showed up in testing.',
      fix: 'Stuck now means the pose hasn’t moved 5 cm in 1 s with something within 0.1 m of the body, in any mode; and the sim gained solid walls and cones (D-014).',
    },
    {
      title: 'False obstacles from an imperfect map',
      problem: 'The car sometimes entered AVOID with no cone in sight, or stayed in AVOID for good.',
      fix: 'Long runs of off-map points are treated as walls, the other-car search is off in demos without one, and a 4-second AVOID watchdog returns to the line when a narrow corridor is clear (D-016).',
    },
  ],
  evaluation: {
    method: [
      'Real car: the final session on the re-mapped class track at speed_scale 0.85, observed and filmed.',
      'Simulation: a car-like 2D sim (0.1 s latency, 6 rad/s steering rate, 3 m/s² grip, solid walls and cones) runs the real filter and controller code in closed loop. “Clean” means 10 laps with no contact and no stall over 2 s.',
    ],
    tables: [
      {
        caption: 'Real car, final session, speed_scale 0.85.',
        columns: ['Demo', 'Stack', 'Result'],
        rows: [
          ['1 · Path tracking', 'Pure pursuit', '10 laps, no contact'],
          ['2 · Static obstacles', '+ follow-the-gap', '10 laps, no contact; back to the raceline after every cone'],
          ['3 · Overtaking', '+ passing lanes', 'Not run on the car'],
        ],
        source: DEMOS('docs/DEMOS.md · Car'),
      },
      {
        caption: 'Simulation sweep by speed_scale (car-like sim; 0.85 row is 10 laps, others 5).',
        columns: ['speed_scale', 'Top speed', 'Lap', 'Demo 1', 'Demo 2, random cones', 'Demo 3 vs 1.0 m/s car'],
        rows: [
          ['0.6', '1.44 m/s', '16.0 s', '3/3', '5/6', '8/8 clean, no passes'],
          ['0.85', '2.04 m/s', '11.4 s', '3/3', '9/12', '8/8 clean, 2–4 passes'],
          ['1.0', '2.40 m/s', '9.9 s', '3/3', '4/6', '8/8 clean, 2–3 passes'],
          ['1.25', '3.00 m/s', '8.3 s', '3/3', '3/6', '6/8 clean'],
        ],
        highlight: 1,
        note: '0.85 gave the best mix of speed, clean cone runs and passes, so it was the setting used on the car.',
        source: README('Fast When Certain README · Results', 'results'),
      },
    ],
    caveats: [
      'No bags were recorded in the final car session, so real lap times, line offsets, top speed and confidence on the new map are not measured. The 2.04 m/s figure is from simulation.',
      'Demo 3 (overtaking) was run only in simulation.',
      'A cone on the raceline right after one of the two tight loops can stop the car; a pass doesn’t check its lane for cones.',
      'The confidence feature’s effect was not isolated on the car: the planned four-configuration ablation was replaced by the course demos (D-007).',
    ],
  },
  results: [
    'Demos 1 and 2 each ran 10 laps on the real car without contact; in demo 2 the car switched to gap follow at every cone and returned to the raceline.',
    'In simulation at the chosen setting, the car reached 2.04 m/s, kept 9 of 12 random cone layouts clean, and passed a 1.0 m/s car 2–4 times per run with zero contacts.',
    'The bigger lesson was about the sim-to-real gap: the confidence thresholds, the stuck detector and the obstacle trigger all had to be re-derived from real-car evidence.',
  ],
  next: [
    'Record bags in a real-car session to measure lap times, top speed and confidence on the re-mapped track.',
    'Run the confidence-on vs. confidence-off comparison on the car that the course demos displaced.',
    'Check passing lanes for cones, and handle obstacles at the loop exits.',
  ],
  media: [
    {
      kind: 'video-link',
      src: 'demo-1',
      href: VIDEO_1,
      alt: 'Video of the F1TENTH car completing laps with pure pursuit only',
      caption: 'Demo 1 · path tracking on the real car (pure pursuit only).',
    },
    {
      kind: 'video-link',
      src: 'demo-2',
      href: VIDEO_2,
      alt: 'Video of the F1TENTH car avoiding cones with follow-the-gap',
      caption: 'Demo 2 · static obstacles on the real car (pure pursuit + follow-the-gap).',
    },
  ],
  instrument: 'confidence-speed',
  sources: [
    README('README · Idea, how it works, results'),
    DEMOS('docs/DEMOS.md · Car and simulation evidence, known limits'),
    DECISIONS('docs/DECISIONS.md · D-001 to D-025'),
    repoRoot('fast-when-certain'),
  ],
}
