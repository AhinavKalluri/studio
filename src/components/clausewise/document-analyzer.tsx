'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LoaderCircle, Sparkles, UploadCloud, FileText, X } from 'lucide-react';
import { analyzeUploadedDocument, type AnalysisResult } from '@/app/actions';
import { AnalysisDisplay } from './analysis-display';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';

export function DocumentAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
        setFile(selectedFile);
        setFileName(selectedFile.name);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      toast({
        variant: 'destructive',
        title: 'No Document',
        description: 'Please upload a document to analyze.',
      });
      return;
    }
    setIsLoading(true);
    setAnalysis(null);
    
    const formData = new FormData();
    formData.append('file', file);

    const { data, error } = await analyzeUploadedDocument(formData);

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
  
  const clearFile = () => {
    setFile(null);
    setFileName('');
    setAnalysis(null);
  };


  return (
    <div className="container mx-auto max-w-screen-2xl p-4 md:p-8">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Analyze Your Document</CardTitle>
              <CardDescription>
                Upload your legal document (.txt or .md) below. The AI will classify it, extract key entities, and simplify complex clauses.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {fileName ? (
                <div className="flex items-center justify-between rounded-md border border-input bg-background p-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-primary" />
                    <span className="font-medium text-sm">{fileName}</span>
                  </div>
                  <Button variant="ghost" size="icon" onClick={clearFile} disabled={isLoading}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="relative flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg border-input bg-background/50 hover:border-primary transition-colors">
                  <UploadCloud className="w-12 h-12 text-muted-foreground mb-4" />
                  <p className="text-center text-muted-foreground mb-2">
                    Drag & drop a file here, or click to select a file
                  </p>
                  <Button variant="outline" asChild>
                    <label htmlFor="file-upload" className="cursor-pointer">
                      Browse Files
                    </label>
                  </Button>
                  <input
                    id="file-upload"
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileChange}
                    disabled={isLoading}
                    accept=".txt,.md"
                  />
                </div>
              )}
              
              <Button onClick={handleAnalyze} disabled={isLoading || !file} className="w-full">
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
