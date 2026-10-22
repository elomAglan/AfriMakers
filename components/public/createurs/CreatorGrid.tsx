import { Creator } from '@/types/creator';
import { CreatorCard } from './CreatorCard';

interface CreatorGridProps {
  creators: Creator[];
}

export function CreatorGrid({ creators }: CreatorGridProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {creators.map((creator) => (
        <CreatorCard key={creator.id} creator={creator} />
      ))}
    </div>
  );
}