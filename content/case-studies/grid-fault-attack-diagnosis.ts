import type { CaseStudy } from '../types.ts'
import { repoFile, repoRoot } from '../sources.ts'

const REPO = 'grid-fault-attack-diagnosis'

/**
 * A team project at WVU (with Alexis DePue and Brendan Walsh, advised by
 * Dr. Mohamed Hefeida); the user is first author of the write-up, which is
 * unpublished. Shown as "Unpublished research" at the user's request
 * (2026-12-18), without naming the venue it was sent to.
 *
 * Every number comes from the repository: rerunning its notebook reproduces
 * results/all_stage_model_comparison_results.csv exactly (checked twice,
 * including single-threaded). The unpublished write-up's Table III came from an
 * earlier run and differs slightly; the site uses the reproducible numbers.
 */
const RESULTS = repoFile(REPO, 'results/all_stage_model_comparison_results.csv', 'Results table (all stages, all models)')
const NOTEBOOK = repoFile(REPO, 'notebooks/hierarchical_diagnosis.ipynb', 'The pipeline notebook, with its outputs')
const README = repoFile(REPO, 'README.md', 'README')

export const gridFaultAttackDiagnosis: CaseStudy = {
  slug: 'grid-fault-attack-diagnosis',
  status: 'unpublished',
  title: 'Grid Fault vs. Attack Diagnosis',
  kicker: 'Cyber-physical security · Research',
  oneLiner:
    'When a power line’s readings go wrong, is it a real fault or someone faking the sensors? A three-stage classifier that answers in order, and shows where it can’t yet.',
  context: 'West Virginia University · with Alexis DePue and Brendan Walsh, advised by Dr. Mohamed Hefeida',
  period: '2026',
  tags: ['AI/ML', 'Research'],
  stack: ['Python', 'scikit-learn', 'pandas', 'MATLAB / Simulink', 'Gradient boosting', 'Random forests'],
  repo: REPO,
  links: [],
  summary: {
    problem:
      'Tampered sensors can hide a real fault, exaggerate one or fake one, so “something is abnormal” isn’t enough: an operator needs to know whether the cause is physical or cyber.',
    built:
      'A pipeline over a simulated 12.47 kV feeder: 20-sample windows, 1,537 engineered features each, and three classifiers in a hierarchy: system state, then fault type, then attack type.',
    result:
      'Fault type is perfectly separable here (100%), while attack type reaches 62.7% and system state 62.0%, because the attacks are built to look like real operation. That gap is the finding.',
  },
  metrics: [
    {
      value: '100%',
      label: 'fault-type accuracy (AG, BC, ABC) on 651 held-out fault windows',
      context: 'Among windows that contain a fault, in simulation. It separates three fault types; it isn’t a general fault detector.',
      source: RESULTS,
    },
    {
      value: '62.7%',
      label: 'attack-type accuracy across four attack behaviours',
      context: 'Macro-F1 55.3%. Mimic attacks are caught every time (recall 1.00); slow Drift attacks mostly aren’t (recall 0.19).',
      source: RESULTS,
    },
    {
      value: '1,537',
      label: 'engineered features per 20-sample window, from 13 signals',
      context: 'Statistical, temporal, derivative, phase-imbalance and power-consistency features.',
      source: NOTEBOOK,
    },
  ],
  problem: [
    'Power distribution systems are watched through sensors: phase voltages, currents and power. That makes them observable, and it also makes the readings a target. An attacker who can change measurements can hide a genuine fault, make a small one look severe, or make normal operation look faulted.',
    'A detector that only says “normal” or “abnormal” can’t tell those cases apart, and they need opposite responses: a real fault needs protection and crews, a manipulated reading needs a security response.',
    'The question here: from the same measurements, can a model say whether there is a fault, an attack or both, and which kind?',
  ],
  architecture: {
    intro:
      'A Simulink model of a three-phase feeder produces normal, faulted and attacked scenarios. Each scenario is split in time before windowing, each 20-sample window becomes 1,537 features, and three classifiers answer separate questions. My part was the learning pipeline, from windowing to evaluation; the simulation and the fault and attack data were built with my teammates.',
    diagram: {
      caption: 'From simulated feeder readings to three answers: what state, which fault, which attack.',
      stages: [
        {
          label: 'Simulate',
          nodes: [
            {
              label: 'Simulink feeder',
              detail: '12.47 kV source, 1 MW / 300 kVAR load and a fault block; 13 synchronised signals exported to CSV.',
              kind: 'io',
            },
          ],
        },
        {
          label: 'Label',
          nodes: [
            { label: 'Faults', detail: 'AG (line to ground), BC (line to line), ABC (three phase).', kind: 'store' },
            { label: 'Attacks', detail: 'Drift, Mimic, Fault Mask and Fault Exaggerate, applied to the readings.', kind: 'store' },
          ],
        },
        {
          label: 'Split',
          nodes: [
            {
              label: 'Per-scenario 80/20',
              detail: 'Each scenario’s first 80% trains, its last 20% tests, before any windows are cut.',
              kind: 'gate',
            },
          ],
        },
        {
          label: 'Features',
          nodes: [
            {
              label: 'Windows → 1,537 features',
              detail: '20 samples, step 5: 4,310 training and 1,041 test windows.',
            },
          ],
        },
        {
          label: 'Diagnose',
          nodes: [
            { label: '1 · System state', detail: 'Normal, fault, attack, or fault plus attack.', kind: 'model' },
            { label: '2 · Fault type', detail: 'AG, BC or ABC, on windows with a fault.', kind: 'model' },
            { label: '3 · Attack type', detail: 'Drift, Mimic, Mask or Exaggerate, on windows with an attack.', kind: 'model' },
          ],
        },
      ],
    },
  },
  decisions: [
    {
      title: 'A hierarchy, not one flat label',
      choice: 'Three classifiers that answer separate questions: what state, which fault, which attack.',
      why: 'One flat set of labels hides the easy problem (fault type) inside the hard one (attack type). Separate stages show exactly where the errors are, and each answers a question an operator would ask.',
      tradeoff:
        'Stages 2 and 3 are scored on windows already known to hold a fault or an attack, so Stage 1’s mistakes don’t carry through as they would in deployment.',
    },
    {
      title: 'Split in time, before windowing',
      choice: 'Cut each scenario into an earlier training part and a later test part, then make windows inside each part.',
      why: 'Windows overlap by 15 of 20 samples. Splitting windows at random puts near-copies of test windows into training and inflates every score; the early prototype did exactly that.',
      tradeoff: 'Train and test still come from the same scenarios, not independent ones; a stronger test needs more scenarios per class.',
    },
    {
      title: 'Engineered features and tree models',
      choice:
        'Hand-built window features (imbalance, phase ratios, power against V × I) with random forests, extra trees and gradient boosting.',
      why: 'With about 4,300 training windows, tabular features that encode the physics are a stronger, more explainable baseline than learning from raw waveforms.',
      tradeoff: 'No topology or long-range temporal modelling, which is likely what slow Drift attacks need.',
    },
    {
      title: 'Choose models by macro-F1',
      choice: 'For each stage, keep the model with the best macro-F1, not the best accuracy.',
      why: 'The classes are uneven (78 normal test windows against 434 fault-plus-attack), so accuracy rewards a model that ignores the small classes.',
      tradeoff: 'The reported system-state accuracy (62.0%) is lower than the best available (71.6%), on purpose.',
    },
  ],
  challenges: [
    {
      title: 'The most accurate model was the worst',
      problem:
        'For system state, the Balanced Random Forest scored the highest accuracy, 71.6%, but the lowest macro-F1, 42.4%: it did well on the large attack classes and badly on normal and fault-only windows.',
      fix: 'Ranking by macro-F1 picked gradient boosting instead (62.0% accuracy, 51.7% macro-F1), which is better on the classes an operator most needs to get right.',
    },
    {
      title: 'Slow drift hides in plain sight',
      problem:
        'When the model predicts Drift it is always right (precision 1.00), but it finds only 19% of drift windows; 63 of the 78 are taken for Mimic. Within a 20-sample window, a slow shift barely shows.',
      fix: 'Reported as-is, with the likely cause. Longer temporal context or sequence models are the next thing to try for this class.',
    },
    {
      title: 'Masking and exaggerating look alike',
      problem:
        'Fault Mask and Fault Exaggerate reach only about 0.5 F1 each. They are never mistaken for the other attacks, only for each other, and between the two it is close to a coin flip.',
      fix: 'Both rescale the same underlying fault signature, so they overlap when the fault dominates the window. Physics-based consistency checks are the planned direction.',
    },
  ],
  evaluation: {
    method: [
      'The dataset has 27,218 rows of 13 signals. Each labelled scenario is split in time (first 80% train, last 20% test: 21,769 and 5,449 rows) and then windowed: 4,310 training and 1,041 test windows.',
      'For each stage, a Balanced Random Forest, Balanced Extra Trees and Histogram Gradient Boosting are trained with balanced sample weights, and the best by macro-F1 is reported. Rerunning the notebook reproduces the results table exactly.',
    ],
    tables: [
      {
        caption: 'Best model per stage, on held-out windows.',
        columns: ['Stage', 'Classes', 'Test windows', 'Best model', 'Accuracy', 'Macro-F1'],
        rows: [
          ['1 · System state', '4', '1,041', 'Hist Gradient Boosting', '61.96%', '51.68%'],
          ['2 · Fault type', '3', '651', 'Balanced Random Forest', '100.00%', '100.00%'],
          ['3 · Attack type', '4', '746', 'Hist Gradient Boosting', '62.73%', '55.29%'],
        ],
        highlight: 1,
        source: RESULTS,
      },
      {
        caption: 'Attack diagnosis, class by class: which attacks get through.',
        columns: ['Attack', 'Precision', 'Recall', 'F1', 'Test windows'],
        rows: [
          ['Drift', '1.00', '0.19', '0.32', '78'],
          ['Mimic', '0.79', '1.00', '0.88', '234'],
          ['Fault Mask', '0.50', '0.54', '0.52', '217'],
          ['Fault Exaggerate', '0.51', '0.47', '0.48', '217'],
        ],
        highlight: 0,
        source: NOTEBOOK,
      },
      {
        caption: 'Does windowing help? System state from single rows against windows.',
        columns: ['Input', 'Features', 'Test samples', 'Accuracy', 'Macro-F1'],
        rows: [
          ['Single rows', '13', '5,449', '58.21%', '48.89%'],
          ['20-sample windows', '1,537', '1,041', '61.96%', '51.68%'],
        ],
        highlight: 1,
        note: 'Best model by macro-F1 in both cases (Hist Gradient Boosting). A modest gain: the hard part is the attacks, not the input format.',
        source: RESULTS,
      },
    ],
    caveats: [
      'Simulation only: one simplified feeder, without the noise, missing data, delays and topology changes of real PMU or SCADA measurements.',
      'Training and test windows come from the earlier and later parts of the same scenarios, not from independent scenarios.',
      'Stages 2 and 3 are scored on windows already known to contain a fault or an attack; Stage 1’s errors would carry through in a deployed pipeline.',
      'The 100% result covers three fault types only, and the attacks are four behaviours (no replay, coordinated or timing attacks).',
      'The write-up is unpublished and has not been peer reviewed.',
    ],
  },
  results: [
    'Physical faults are easy to tell apart in this setting: each fault type changes voltages, currents and imbalance in its own way, and the features keep those differences.',
    'Attacks are hard because they are designed to stay plausible. Mimic is caught, slow drift mostly isn’t, and masking and exaggeration blur together. Knowing which attacks get through is more useful than one overall score.',
  ],
  next: [
    'Longer windows or sequence models, aimed at slow drift attacks.',
    'Physics-informed consistency checks that separate real electrical behaviour from manipulated readings.',
    'More independent scenarios per class, larger feeders, field-like noise, and replay or coordinated attacks.',
    'Score the stages chained together, so Stage 1’s mistakes are counted end to end.',
  ],
  sources: [README, RESULTS, NOTEBOOK, repoRoot(REPO)],
}
