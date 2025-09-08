import type { AnalysisResult } from '@/app/actions';
import { Skeleton } from '../ui/skeleton';
import { ClassificationDisplay } from './classification-display';
import { EntitiesDisplay } from './entities-display';
import { ClausesDisplay } from './clauses-display';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface AnalysisDisplayProps {
  analysis: AnalysisResult | null;
  isLoading: boolean;
}

export function AnalysisDisplay({ analysis, isLoading }: AnalysisDisplayProps) {
  if (isLoading) {
    return <AnalysisSkeleton />;
  }

  if (!analysis) {
    return (
      <Card className="flex h-full min-h-[400px] items-center justify-center">
        <CardContent className="text-center text-muted-foreground">
          <p className="font-headline text-xl">Analysis Results</p>
          <p>Your document analysis will appear here.</p>
        </CardContent>
      </Card>
    );
  }

  if (!analysis.classification.isLegal) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Analysis Result</CardTitle>
            </CardHeader>
            <CardContent>
                <p>The document does not appear to be a legal document.</p>
            </CardContent>
        </Card>
    )
  }

  return (
    <div className="space-y-6">
      <ClassificationDisplay classification={analysis.classification} />
      <EntitiesDisplay entities={analysis.entities} />
      <ClausesDisplay clauses={analysis.clauses} />
    </div>
  );
}

function AnalysisSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-1/3" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Key Entities</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center gap-2">
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-5 w-24" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </Card>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Clause Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-md border p-4">
              <Skeleton className="h-4 w-full mb-2" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
