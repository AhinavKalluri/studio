'use server';

/**
 * @fileOverview This file defines a Genkit flow for extracting key entities from legal documents using NER.
 *
 * - extractKeyEntities - A function that handles the key entity extraction process.
 * - ExtractKeyEntitiesInput - The input type for the extractKeyEntities function.
 * - ExtractKeyEntitiesOutput - The return type for the extractKeyEntities function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractKeyEntitiesInputSchema = z.object({
  documentText: z.string().describe('The text content of the legal document.'),
});
export type ExtractKeyEntitiesInput = z.infer<
  typeof ExtractKeyEntitiesInputSchema
>;

const ExtractKeyEntitiesOutputSchema = z.object({
  parties: z.array(z.string()).describe('The parties involved in the legal document.'),
  dates: z.array(z.string()).describe('The dates mentioned in the legal document.'),
  obligations: z.array(z.string()).describe('The obligations outlined in the legal document.'),
  monetaryValues: z
    .array(z.string())
    .describe('The monetary values mentioned in the legal document.'),
  legalTerms: z.array(z.string()).describe('The legal terms used in the legal document.'),
});

export type ExtractKeyEntitiesOutput = z.infer<
  typeof ExtractKeyEntitiesOutputSchema
>;

export async function extractKeyEntities(
  input: ExtractKeyEntitiesInput
): Promise<ExtractKeyEntitiesOutput> {
  return extractKeyEntitiesFlow(input);
}

const extractKeyEntitiesPrompt = ai.definePrompt({
  name: 'extractKeyEntitiesPrompt',
  input: {schema: ExtractKeyEntitiesInputSchema},
  output: {schema: ExtractKeyEntitiesOutputSchema},
  prompt: `You are an expert legal document analyzer.

  Your task is to extract key entities from the provided legal document text.
  Identify and extract the following entities:
  - Parties involved (individuals, organizations, etc.)
  - Dates mentioned
  - Obligations outlined
  - Monetary values
  - Legal terms

  Document Text: {{{documentText}}}

  Return the extracted entities in the specified JSON format.`,
});

const extractKeyEntitiesFlow = ai.defineFlow(
  {
    name: 'extractKeyEntitiesFlow',
    inputSchema: ExtractKeyEntitiesInputSchema,
    outputSchema: ExtractKeyEntitiesOutputSchema,
  },
  async input => {
    const {output} = await extractKeyEntitiesPrompt(input);
    return output!;
  }
);
