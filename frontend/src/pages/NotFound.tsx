import { Link } from 'react-router-dom';
import { Unplug } from 'lucide-react';
import { EmptyState } from '../components/ui/Misc';

export default function NotFound() {
  return (
    <div className="container page">
      <EmptyState
        icon={<Unplug size={34} />}
        title="Cette page n'existe pas"
        action={
          <Link to="/" className="btn btn-primary">
            Retour à l'accueil
          </Link>
        }
      >
        Le lien est peut-être périmé ou mal saisi.
      </EmptyState>
    </div>
  );
}
