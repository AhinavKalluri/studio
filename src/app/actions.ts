'use server';

import {
  classifyLegalDocument,
} from '@/ai/flows/classify-legal-documents';
import type { ClassifyLegalDocumentOutput } from '@/ai/flows/classify-legal-documents';
import {
  extractKeyEntities,
} from '@/ai/flows/extract-key-entities';
import type { ExtractKeyEntitiesOutput } from '@/ai/flows/extract-key-entities';
import {
  simplifyLegalClause,
} from '@/ai/flows/simplify-legal-clauses';
import { z } from 'zod';

// Clause simplification often fails on short, non-legal text.
// We'll use a simple heuristic to decide if we should even try.
const shouldAttemptSimplification = (clause: string): boolean => {
  const words = clause.trim().split(/\s+/);
  return words.length > 5; // Must have more than 5 words
};

// Define the structure for a single analyzed clause
const AnalyzedClauseSchema = z.object({
  original: z.string(),
  simplified: z.string(),
});
export type AnalyzedClause = z.infer<typeof AnalyzedClauseSchema>;

// Define the final analysis output structure
const AnalysisResultSchema = z.object({
  classification: z.object({
    category: z.string(),
  }),
  entities: z.object({
    parties: z.array(z.string()),
    dates: z.array(z.string()),
    obligations: z.array(z.string()),
    monetaryValues: z.array(z.string()),
    legalTerms: z.array(z.string()),
  }),
  clauses: z.array(AnalyzedClauseSchema),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;


export async function analyzeDocument(
  documentText: string
): Promise<{ data: AnalysisResult | null; error: string | null }> {
  if (!documentText || documentText.trim().length < 50) {
    return { data: null, error: 'Document text is too short to analyze. Please provide a more substantial legal document.' };
  }

  try {
    // 1. Split text into clauses
    const clauses = documentText
      .split(/\n\s*\n/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (clauses.length === 0) {
      return { data: null, error: 'Could not identify any clauses in the document. Please ensure clauses are separated by a blank line.' };
    }

    // 2. Run classification and entity extraction in parallel
    const [classificationPromise, entitiesPromise] = [
      classifyLegalDocument({ text: documentText }),
      extractKeyEntities({ documentText }),
    ];

    // 3. Run clause simplification for all clauses in parallel
    const simplificationPromises = clauses.map(clause =>
      simplifyLegalClause({
        legalClause: clause,
        shouldSimplify: shouldAttemptSimplification(clause),
      })
    );

    // 4. Await all promises
    const [classification, entities, simplifiedClauses] = await Promise.all([
      classificationPromise,
      entitiesPromise,
      Promise.all(simplificationPromises),
    ]);

    // 5. Combine original clauses with their simplified versions
    const analyzedClauses: AnalyzedClause[] = clauses.map((original, index) => ({
      original,
      simplified: simplifiedClauses[index].simplifiedClause,
    }));
    
    const result: AnalysisResult = {
      classification,
      entities,
      clauses: analyzedClauses,
    };

    return { data: result, error: null };
  } catch (e) {
    console.error('Error during document analysis:', e);
    return { data: null, error: 'An unexpected error occurred during analysis. The AI model may be overloaded. Please try again later.' };
  }
}
