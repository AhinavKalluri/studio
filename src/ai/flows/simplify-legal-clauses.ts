// src/ai/flows/simplify-legal-clauses.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for simplifying legal clauses into plain English.
 *
 * - simplifyLegalClause - A function that simplifies a legal clause using AI.
 * - SimplifyLegalClauseInput - The input type for the simplifyLegalClause function.
 * - SimplifyLegalClauseOutput - The return type for the simplifyLegalClause function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SimplifyLegalClauseInputSchema = z.object({
  legalClause: z.string().describe('The legal clause to simplify.'),
  shouldSimplify: z.boolean().describe('Whether to attempt to simplify the clause.'),
});
export type SimplifyLegalClauseInput = z.infer<typeof SimplifyLegalClauseInputSchema>;

const SimplifyLegalClauseOutputSchema = z.object({
  simplifiedClause: z.string().describe('The simplified version of the legal clause.'),
});
export type SimplifyLegalClauseOutput = z.infer<typeof SimplifyLegalClauseOutputSchema>;

export async function simplifyLegalClause(input: SimplifyLegalClauseInput): Promise<SimplifyLegalClauseOutput> {
  return simplifyLegalClauseFlow(input);
}

const simplifyClausePrompt = ai.definePrompt({
  name: 'simplifyClausePrompt',
  input: {schema: SimplifyLegalClauseInputSchema},
  output: {schema: SimplifyLegalClauseOutputSchema},
  prompt: `You are an expert legal simplifier.  Your job is to take complex legal jargon and re-write it in plain english so that anyone can understand it.

Simplify the following legal clause:

{{legalClause}}`,
});

const simplifyLegalClauseFlow = ai.defineFlow(
  {
    name: 'simplifyLegalClauseFlow',
    inputSchema: SimplifyLegalClauseInputSchema,
    outputSchema: SimplifyLegalClauseOutputSchema,
  },
  async input => {
    if (!input.shouldSimplify) {
      return {simplifiedClause: input.legalClause};
    }
    const {output} = await simplifyClausePrompt(input);
    return output!;
  }
);
