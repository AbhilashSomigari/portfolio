import type { SkillGroup } from './types.ts'

// Source: public/resume.pdf skills section (same five groups, same order).
export const skills: SkillGroup[] = [
  {
    category: 'Generative AI',
    skills: [
      'LLMs',
      'Prompt Engineering',
      'RAG',
      'AI Agents',
      'LangGraph',
      'LangChain',
      'MCP',
      'Embeddings',
      'LLM Evaluation',
    ],
  },
  {
    category: 'ML & Robotics',
    skills: [
      'Machine Learning',
      'Deep Learning',
      'Computer Vision',
      'NLP',
      'PyTorch',
      'TensorFlow',
      'scikit-learn',
      'ROS 2',
    ],
  },
  {
    category: 'Languages',
    skills: ['Python', 'Java', 'C++', 'JavaScript', 'TypeScript', 'SQL'],
  },
  {
    category: 'Backend & Databases',
    skills: ['FastAPI', 'Flask', 'REST APIs', 'OpenAI & Anthropic APIs', 'React', 'Next.js', 'PostgreSQL', 'pgvector'],
  },
  {
    category: 'Cloud & Tools',
    skills: ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD', 'Linux', 'Claude Code', 'Cursor'],
  },
]
