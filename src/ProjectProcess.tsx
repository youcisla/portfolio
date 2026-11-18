import { useProcessReveal } from './motion';
import './project-process.css';

const processes: Record<string, { id: string; label: string; steps: string[] }> = {
  'Agent Foundry': { id: 'agent', label: 'Agent workflow', steps: ['Plan', 'Execute', 'Verify'] },
  'Content automation': { id: 'automation', label: 'Content workflow', steps: ['Generate', 'Render + caption', 'Scheduled publish'] },
  'DataLake Météo': { id: 'pipeline', label: 'Data pipeline', steps: ['Weather feeds', 'Kafka + Spark', 'HDFS lakehouse'] },
};

export function ProjectProcess({ project }: { project: string }) {
  const ref = useProcessReveal();
  const process = processes[project];
  if (!process) return null;

  return (
    <div className="project-process" ref={ref} data-process={process.id}>
      <p className="project-process-label">{process.label}</p>
      <ol className="project-process-steps" aria-label={process.label}>
        {process.steps.map(step => <li className="process-step" key={step}>{step}</li>)}
      </ol>
    </div>
  );
}
