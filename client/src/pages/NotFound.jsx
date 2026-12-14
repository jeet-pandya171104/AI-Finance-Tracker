// client/src/pages/NotFound.jsx
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4">
    <h1 className="text-6xl font-bold">404</h1>
    <p className="text-muted-foreground">That page doesn't exist.</p>
    <Button asChild>
      <Link to="/dashboard">Back to dashboard</Link>
    </Button>
  </div>
);

export default NotFound;