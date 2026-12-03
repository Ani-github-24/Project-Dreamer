import { OrbitalCanvas } from '@/components/OrbitalCanvas';
import { SEED_ONTOLOGY } from '@/data/seedOntology';

export default function Home() {
  return <OrbitalCanvas initialNodes={SEED_ONTOLOGY} />;
}
