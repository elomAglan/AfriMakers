// lib/project-details.ts
import type { ProjectDetailData } from '@/types/project';

export const projectDetails: Record<string, ProjectDetailData> = {
  'wavepay-core': {
    longDescription:
      "WavePay Core est une passerelle open-source unifiée qui permet aux développeurs africains d'intégrer facilement les paiements USSD, Mobile Money et cartes bancaires dans leurs applications.",
    features: [
      { title: 'API unifiée', description: 'Une seule intégration pour Orange Money, MTN MoMo, Wave, Moov et plus.' },
      { title: 'Mode hors-ligne', description: "Résilience aux coupures réseau grâce à un cache local." },
      { title: 'Open Source', description: 'Code disponible sous licence MIT.' },
    ],
    techStack: [
      { name: 'Python', category: 'Backend', version: '3.12' },
      { name: 'FastAPI', category: 'Framework' },
      { name: 'PostgreSQL', category: 'Base de données' },
      { name: 'Redis', category: 'Cache' },
      { name: 'USSD API', category: 'Intégration' },
    ],
    links: {
      website: 'https://wavepay.africa',
      github: 'https://github.com/wavepay/core',
      docs: 'https://docs.wavepay.africa',
    },
    team: [
      { name: 'Aminata Diallo', role: 'Fondatrice & Lead Dev', initials: 'AD', color: 'bg-orange-100 text-orange-700' },
      { name: 'Moussa Sarr', role: 'Backend Engineer', initials: 'MS', color: 'bg-blue-100 text-blue-700' },
    ],
    milestones: [
      { date: 'Oct 2026', title: 'Lancement v2.0', description: 'Support de 15 opérateurs.' },
      { date: 'Juin 2026', title: '1 000 intégrations', description: 'Cap symbolique franchi.' },
    ],
    stats: [
      { label: 'Intégrations', value: '1 240+' },
      { label: 'Opérateurs', value: '15' },
      { label: 'Pays couverts', value: '12' },
    ],
  },
};