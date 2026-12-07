'use client';

import { Globe, Cpu, RefreshCw } from 'lucide-react';

export function FilterBar() {
  return (
    <div className="flex flex-wrap items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100">
      <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white rounded-lg border border-gray-200 hover:bg-gray-50">
        <Globe className="w-4 h-4" />
        Tous les pays & écosystèmes
      </button>
      <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white rounded-lg border border-gray-200 hover:bg-gray-50">
        <Cpu className="w-4 h-4" />
        Toutes les technologies
      </button>

      <div className="flex items-center gap-2 ml-auto">
        <span className="text-sm text-gray-500">Populaires:</span>
        {['Python', 'USSD', 'Flutter'].map((tech) => (
          <button
            key={tech}
            className="px-2 py-1 text-xs font-medium text-gray-600 bg-white rounded border border-gray-200 hover:bg-gray-50"
          >
            {tech}
          </button>
        ))}
      </div>

      <button className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-500 hover:text-gray-900">
        <RefreshCw className="w-4 h-4" />
        Réinitialiser les filtres
      </button>
    </div>
  );
}