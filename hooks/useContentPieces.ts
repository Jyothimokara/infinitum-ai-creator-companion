
import { useState, useEffect, useCallback } from 'react';
import { ContentPiece, ContentStage } from '../types';
import { contentService } from '../lib/supabase';

export function useContentPieces() {
  const [pieces, setPieces] = useState<ContentPiece[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchPieces = useCallback(async () => {
    try {
      setLoading(true);
      const data = await contentService.getAll();
      setPieces(data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPieces();
  }, [fetchPieces]);

  const createPiece = async (piece: Partial<ContentPiece>) => {
    const newPiece = await contentService.create(piece);
    setPieces(prev => [...prev, newPiece]);
    return newPiece;
  };

  const updatePiece = async (id: string, updates: Partial<ContentPiece>) => {
    // Optimistic update
    setPieces(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    try {
      await contentService.update(id, updates);
    } catch (err) {
      // Revert if failed
      fetchPieces();
      throw err;
    }
  };

  const moveCard = async (
    cardId: string, 
    fromStage: ContentStage, 
    toStage: ContentStage, 
    newPosition: number
  ) => {
    const piece = pieces.find(p => p.id === cardId);
    if (!piece) return;

    // Optimistic reorder
    const updatedPieces = pieces.map(p => {
      if (p.id === cardId) {
        return { ...p, stage: toStage, position: newPosition, stage_entered_at: new Date().toISOString() };
      }
      return p;
    });
    setPieces(updatedPieces);

    try {
      await contentService.update(cardId, { stage: toStage, position: newPosition });
    } catch (err) {
      fetchPieces();
      throw err;
    }
  };

  const deletePiece = async (id: string) => {
    setPieces(prev => prev.filter(p => p.id !== id));
    await contentService.delete(id);
  };

  return {
    pieces,
    loading,
    error,
    createPiece,
    updatePiece,
    moveCard,
    deletePiece,
    refetch: fetchPieces
  };
}
