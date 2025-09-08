import type { ExtractKeyEntitiesOutput } from '@/ai/flows/extract-key-entities';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Users, CalendarDays, Gavel, CircleDollarSign, Landmark } from 'lucide-react';
import React from 'react';

interface EntitiesDisplayProps {
  entities: ExtractKeyEntitiesOutput;
}

type EntityCategory = {
  title: string;
  icon: React.ReactNode;
  data: string[];
  key: keyof ExtractKeyEntitiesOutput;
};

export function EntitiesDisplay({ entities }: EntitiesDisplayProps) {
  const categories: EntityCategory[] = [
    { title: 'Parties', icon: <Users className="h-5 w-5" />, data: entities.parties, key: 'parties' },
    { title: 'Dates', icon: <CalendarDays className="h-5 w-5" />, data: entities.dates, key: 'dates' },
    { title: 'Obligations', icon: <Gavel className="h-5 w-5" />, data: entities.obligations, key: 'obligations' },
    { title: 'Monetary Values', icon: <CircleDollarSign className="h-5 w-5" />, data: entities.monetaryValues, key: 'monetaryValues' },
    { title: 'Legal Terms', icon: <Landmark className="h-5 w-5" />, data: entities.legalTerms, key: 'legalTerms' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Key Entities</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {categories.filter(c => c.data && c.data.length > 0).map(category => (
          <Card key={category.key} className="p-4 bg-background/50">
            <div className="flex items-center gap-2 mb-3 text-muted-foreground">
              {category.icon}
              <h3 className="font-semibold text-foreground">{category.title}</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {category.data.map((item, index) => (
                <Badge key={index} variant="secondary">{item}</Badge>
              ))}
            </div>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}
