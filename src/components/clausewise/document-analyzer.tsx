'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { LoaderCircle, Sparkles } from 'lucide-react';
import { analyzeDocument, type AnalysisResult } from '@/app/actions';
import { AnalysisDisplay } from './analysis-display';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

const placeholderText = `ENTIRE AGREEMENT. This Agreement represents the entire agreement between the parties in relation to the subject matter of this Agreement and supersedes all other agreements and representations, whether oral or written, between the parties.

GOVERNING LAW. This Agreement shall be governed by and construed in accordance with the laws of the State of California, without regard to its conflict of laws principles.

CONFIDENTIALITY. The Recipient shall not disclose any Confidential Information to third parties without the prior written consent of the Disclosing Party. The Recipient shall protect the Confidential Information from unauthorized use, access, or disclosure in the same manner that it protects its own confidential or proprietary information of a similar nature, and in any event, with no less than a reasonable degree of care.`;


export function DocumentAnalyzer() {
  const [documentText, setDocumentText] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    setIsLoading(true);
    setAnalysis(null);
    
    const { data, error } = await analyzeDocument(documentText);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: error,
      });
      setAnalysis(null);
    } else {
      setAnalysis(data);
    }
    
    setIsLoading(false);
  };

  return (
    <div className="container mx-auto max-w-screen-2xl p-4 md:p-8">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Analyze Your Document</CardTitle>
              <CardDescription>
                Paste your legal document below. The AI will classify it, extract key entities, and simplify complex clauses.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder={placeholderText}
                value={documentText}
                onChange={(e) => setDocumentText(e.target.value)}
                className="min-h-[400px] text-sm font-mono bg-background"
                rows={20}
                disabled={isLoading}
              />
              <Button onClick={handleAnalyze} disabled={isLoading || !documentText.trim()} className="w-full">
                {isLoading ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Analyze Document
              </Button>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-6">
          <AnalysisDisplay analysis={analysis} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
