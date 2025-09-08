import type { AnalyzedClause } from '@/app/actions';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Lightbulb } from 'lucide-react';

interface ClausesDisplayProps {
  clauses: AnalyzedClause[];
}

export function ClausesDisplay({ clauses }: ClausesDisplayProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Clause-by-Clause Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" className="w-full">
          {clauses.map((clause, index) => (
            <AccordionItem value={`item-${index}`} key={index}>
              <AccordionTrigger className="text-left hover:no-underline">
                <div className="flex gap-2">
                  <span className="text-primary font-bold">{index + 1}.</span>
                  <p className="text-sm">{clause.original}</p>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="p-4 bg-primary/10 rounded-md border-l-4 border-accent">
                    <div className="flex items-start gap-3">
                        <Lightbulb className="h-5 w-5 text-accent flex-shrink-0 mt-1" />
                        <div>
                            <h4 className="font-semibold mb-2 text-accent-foreground">Simplified Version</h4>
                            <p className="text-sm text-foreground/80">{clause.simplified}</p>
                        </div>
                    </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
