import type { ClassifyLegalDocumentOutput } from '@/ai/flows/classify-legal-documents';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { FileText, Building, Handshake, Briefcase, FileQuestion } from 'lucide-react';

interface ClassificationDisplayProps {
  classification: ClassifyLegalDocumentOutput;
}

const classificationIcons: Record<string, React.ReactNode> = {
  'NDA': <Handshake className="h-6 w-6 text-muted-foreground" />,
  'Lease Agreement': <Building className="h-6 w-6 text-muted-foreground" />,
  'Employment Contract': <Briefcase className="h-6 w-6 text-muted-foreground" />,
  'Service Agreement': <FileText className="h-6 w-6 text-muted-foreground" />,
  'Other': <FileQuestion className="h-6 w-6 text-muted-foreground" />,
};

export function ClassificationDisplay({ classification }: ClassificationDisplayProps) {
  const icon = classificationIcons[classification.category] || classificationIcons['Other'];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-3">
          {icon}
          <span>Document Type</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Badge variant="outline" className="text-lg py-1 px-4 border-primary text-primary">
          {classification.category}
        </Badge>
      </CardContent>
    </Card>
  );
}
