'use server';

/**
 * @fileOverview Provides AI-powered suggestions for similar rare items based on the rarity statistics of a given item.
 *
 * - getRareItemSuggestions - A function that generates suggestions for rare items.
 * - RareItemSuggestionsInput - The input type for the getRareItemSuggestions function.
 * - RareItemSuggestionsOutput - The return type for the getRareItemSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RareItemSuggestionsInputSchema = z.object({
  rarityStats: z
    .string()
    .describe(
      'A description of the rarity statistics of the current item, including rarity levels and their corresponding probabilities.'
    ),
});
export type RareItemSuggestionsInput = z.infer<typeof RareItemSuggestionsInputSchema>;

const RareItemSuggestionsOutputSchema = z.object({
  suggestions: z
    .string()
    .describe(
      'A list of suggested rare items based on the provided rarity statistics.'
    ),
});
export type RareItemSuggestionsOutput = z.infer<typeof RareItemSuggestionsOutputSchema>;

export async function getRareItemSuggestions(
  input: RareItemSuggestionsInput
): Promise<RareItemSuggestionsOutput> {
  return rareItemSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'rareItemSuggestionsPrompt',
  input: {schema: RareItemSuggestionsInputSchema},
  output: {schema: RareItemSuggestionsOutputSchema},
  model: 'googleai/gemini-1.5-flash',
  prompt: `You are an expert in collectible items and their rarities. Based on the rarity statistics provided for a blind box item, suggest other rare items that a user might be interested in.

Rarity Statistics: {{{rarityStats}}}

Suggestions:`,
});

const rareItemSuggestionsFlow = ai.defineFlow(
  {
    name: 'rareItemSuggestionsFlow',
    inputSchema: RareItemSuggestionsInputSchema,
    outputSchema: RareItemSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
