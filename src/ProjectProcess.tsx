import { useProcessReveal } from './motion';
import type { Locale } from './i18n';
import './project-process.css';

const processes: Record<string, { id: string; label: string; steps: string[] }> = {
  'Agent Foundry': { id: 'agent', label: 'Agent workflow', steps: ['Plan', 'Execute', 'Verify'] },
  'Content automation': { id: 'automation', label: 'Content workflow', steps: ['Generate', 'Render + caption', 'Scheduled publish'] },
  'DataLake Météo': { id: 'pipeline', label: 'Data pipeline', steps: ['Weather feeds', 'Kafka + Spark', 'HDFS lakehouse'] },
};

const processesFr: Record<string, { label: string; steps: string[] }> = {
  'Agent Foundry': { label: 'Workflow d’agent', steps: ['Planifier', 'Exécuter', 'Vérifier'] },
  'Content automation': { label: 'Workflow de contenu', steps: ['Générer', 'Rendu + sous-titres', 'Publication planifiée'] },
  'DataLake Météo': { label: 'Pipeline de données', steps: ['Flux météo', 'Kafka + Spark', 'Lac HDFS'] },
};

export function ProjectProcess({ project, locale = 'en' }: { project: string; locale?: Locale }) {
  const ref = useProcessReveal();
  const base = processes[project];
  const localised = locale === 'fr' ? processesFr[project] : undefined;
  const process = base && localised ? { ...base, ...localised } : base;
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
