'use client';
import { useState } from 'react';
import { getRareItemSuggestions } from '@/ai/flows/rare-item-suggestions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function RaritySuggestions({ rarityStats }: { rarityStats: string }) {
  const [suggestions, setSuggestions] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGetSuggestions = async () => {
    setLoading(true);
    setSuggestions('');
    try {
      const result = await getRareItemSuggestions({ rarityStats });
      setSuggestions(result.suggestions);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Could not fetch AI suggestions. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Button
        onClick={handleGetSuggestions}
        disabled={loading}
        variant="outline"
        className="border-primary/50 text-primary hover:bg-primary/10 hover:text-primary"
      >
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="mr-2 h-4 w-4" />
        )}
        Get AI Suggestions
      </Button>
      {suggestions && (
        <Card className="bg-accent/50">
          <CardHeader>
            <CardTitle className="font-headline text-lg">
              AI Suggestions
            </CardTitle>
            <CardDescription>
              Based on this item's rarity, you might also like...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-line text-sm text-foreground/80">
              {suggestions}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
