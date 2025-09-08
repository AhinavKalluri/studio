'use server';

/**
 * @fileOverview This file defines a Genkit flow for classifying legal documents into predefined categories.
 *
 * classifyLegalDocument - A function that takes legal document text as input and returns the predicted document category.
 * ClassifyLegalDocumentInput - The input type for the classifyLegalDocument function.
 * ClassifyLegalDocumentOutput - The return type for the classifyLegalDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassifyLegalDocumentInputSchema = z.object({
  text: z.string().describe('The text content of the legal document.'),
});
export type ClassifyLegalDocumentInput = z.infer<typeof ClassifyLegalDocumentInputSchema>;

const ClassifyLegalDocumentOutputSchema = z.object({
  isLegal: z.boolean().describe('Whether the document appears to be a legal document.'),
  category: z
    .string()
    .describe(
      'The predicted category of the legal document (e.g., NDA, Lease Agreement, Employment Contract, Service Agreement).' +
        'If the document does not fit any of the specified categories, respond with "Other".'
    ),
});
export type ClassifyLegalDocumentOutput = z.infer<typeof ClassifyLegalDocumentOutputSchema>;

export async function classifyLegalDocument(
  input: ClassifyLegalDocumentInput
): Promise<ClassifyLegalDocumentOutput> {
  return classifyLegalDocumentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'classifyLegalDocumentPrompt',
  input: {schema: ClassifyLegalDocumentInputSchema},
  output: {schema: ClassifyLegalDocumentOutputSchema},
  prompt: `You are an expert in legal document classification. First, determine if the provided text is from a legal document.
  
If it is not a legal document, set 'isLegal' to false and 'category' to "Non-Legal Document".

If it is a legal document, set 'isLegal' to true and classify it into one of the following categories: NDA, Lease Agreement, Employment Contract, Service Agreement, Other.

If the document text appears to be unreadable or gibberish (which may happen with incorrect file uploads), classify it as "Unreadable Document".

Document Text:
{{text}}`,
});

const classifyLegalDocumentFlow = ai.defineFlow(
  {
    name: 'classifyLegalDocumentFlow',
    inputSchema: ClassifyLegalDocumentInputSchema,
    outputSchema: ClassifyLegalDocumentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
