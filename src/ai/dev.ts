import { config } from 'dotenv';
config();

import '@/ai/flows/classify-legal-documents.ts';
import '@/ai/flows/extract-key-entities.ts';
import '@/ai/flows/simplify-legal-clauses.ts';