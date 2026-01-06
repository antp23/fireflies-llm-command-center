import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function Header() {
  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-2xl font-bold">
              CCAS
            </Link>
            <nav className="flex space-x-6">
              <Link
                href="/meetings"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Meetings
              </Link>
              <Link
                href="/action-items"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Action Items
              </Link>
              <Link
                href="/query"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Query
              </Link>
              <Link
                href="/documents"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Documents
              </Link>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm">
              Sync Now
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
