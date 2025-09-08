'use server';

import type { ClassifyLegalDocumentInput, ClassifyLegalDocumentOutput } from '@/ai/flows/classify-legal-documents';
import {
  classifyLegalDocument,
} from '@/ai/flows/classify-legal-documents';
import type { ExtractKeyEntitiesInput, ExtractKeyEntitiesOutput } from '@/ai/flows/extract-key-entities';
import {
  extractKeyEntities,
} from '@/ai/flows/extract-key-entities';
import type { SimplifyLegalClauseInput } from '@/ai/flows/simplify-legal-clauses';
import {
  simplifyLegalClause,
} from '@/ai/flows/simplify-legal-clauses';
import { z } from 'zod';
import pdf from 'pdf-parse';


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
    isLegal: z.boolean(),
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

export async function analyzePdfDocument(
  formData: FormData
): Promise<{ data: AnalysisResult | null; error: string | null }> {
    const file = formData.get('file') as File;
    if (!file) {
        return { data: null, error: 'No file uploaded.' };
    }

    try {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        
        let documentText = '';
        if (file.type === 'application/pdf') {
            const pdfData = await pdf(buffer);
            documentText = pdfData.text;
        } else if (file.type.startsWith('text/')) {
            documentText = buffer.toString('utf-8');
        } else {
            return { data: null, error: `Unsupported file type: ${file.type}. Please upload a PDF or plain text file.` };
        }

        return await analyzeDocument(documentText);

    } catch (e) {
        console.error('Error parsing or analyzing document:', e);
        return { data: null, error: 'Failed to parse the uploaded document. Please ensure it is a valid file.' };
    }
}


export async function analyzeDocument(
  documentText: string
): Promise<{ data: AnalysisResult | null; error: string | null }> {
  if (!documentText || documentText.trim().length < 50) {
    return { data: null, error: 'Document text is too short to analyze. Please provide a more substantial legal document.' };
  }

  try {
    // 1. Run classification first to check for unreadable documents
    const classification = await classifyLegalDocument({ text: documentText });
    if (classification.category === 'Unreadable Document') {
        return { data: null, error: 'The uploaded file does not contain readable text. Please upload a plain text file (.txt, .md, etc.).' };
    }
    if (!classification.isLegal) {
        return { data: { classification, entities: { parties: [], dates: [], obligations: [], monetaryValues: [], legalTerms: [] }, clauses: [] }, error: null };
    }


    // 2. Split text into clauses
    const clauses = documentText
      .split(/\n\s*\n/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (clauses.length === 0) {
      return { data: null, error: 'Could not identify any clauses in the document. Please ensure clauses are separated by a blank line.' };
    }

    // 3. Run entity extraction
    const entitiesPromise = extractKeyEntities({ documentText });

    // 4. Run clause simplification for all clauses in parallel
    const simplificationPromises = clauses.map(clause =>
      simplifyLegalClause({
        legalClause: clause,
        shouldSimplify: shouldAttemptSimplification(clause),
      })
    );

    // 5. Await remaining promises
    const [entities, simplifiedClauses] = await Promise.all([
      entitiesPromise,
      Promise.all(simplificationPromises),
    ]);

    // 6. Combine original clauses with their simplified versions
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
