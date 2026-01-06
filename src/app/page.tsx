import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function Home() {
  return (
    <main className="container mx-auto p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">
          Command Center Automation System
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          AI-augmented executive control panel for meeting intelligence
        </p>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Link href="/meetings">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle>Meetings</CardTitle>
                <CardDescription>
                  View and manage your meeting transcripts
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/action-items">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle>Action Items</CardTitle>
                <CardDescription>
                  Track tasks and commitments
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/query">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle>Query</CardTitle>
                <CardDescription>
                  Ask questions about your meetings
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/documents">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <CardTitle>Documents</CardTitle>
                <CardDescription>
                  Upload and manage knowledge base documents
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
              <CardDescription>
                System overview
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Meetings:</span>
                  <span className="font-medium">0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Open Actions:</span>
                  <span className="font-medium">0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Sync:</span>
                  <span className="font-medium">Never</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle>Get Started</CardTitle>
              <CardDescription>
                Sync your Fireflies meetings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Sync Now</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
