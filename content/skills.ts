import type { SkillGroup } from './types.ts'

// Source: public/resume.pdf skills section, cross-checked against the repos.
// Ordered so the most role-relevant groups come first.
export const skills: SkillGroup[] = [
  {
    category: 'Generative AI & Agents',
    skills: [
      'LangGraph',
      'LangChain',
      'RAG',
      'MCP',
      'OpenAI & Anthropic APIs',
      'Ollama',
      'Embeddings',
      'Prompt engineering',
      'LLM Evaluation',
    ],
  },
  {
    category: 'Machine Learning',
    skills: [
      'PyTorch',
      'TensorFlow',
      'scikit-learn',
      'Computer Vision',
      'NLP',
      'OpenCV',
      'YOLOv5',
      'SAM',
    ],
  },
  {
    category: 'Languages',
    skills: ['Python', 'TypeScript', 'JavaScript', 'Java', 'C++', 'SQL'],
  },
  {
    category: 'Backend & Data',
    skills: ['FastAPI', 'Flask', 'REST APIs', 'PostgreSQL', 'pgvector', 'Chroma', 'Pandas'],
  },
  {
    category: 'Robotics',
    skills: ['ROS 2', 'Particle filters', 'Pure pursuit', 'F1TENTH'],
  },
  {
    category: 'Frontend',
    skills: ['React', 'Next.js', 'Tailwind CSS'],
  },
  {
    category: 'Cloud & Tools',
    skills: [
      'Docker',
      'Kubernetes',
      'Terraform',
      'AWS',
      'Azure',
      'GCP',
      'GitHub Actions',
      'OpenTelemetry',
      'Linux',
      'Claude Code',
      'Cursor',
    ],
  },
]
