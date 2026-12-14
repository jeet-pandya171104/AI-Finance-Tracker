// client/src/hooks/useSummary.js
import { useCallback, useEffect, useState } from 'react';
import { transactionService } from '@/services/transaction.service.js';

/**
 * useSummary({ from, to })
 * Both params are ISO date strings. Omit both to default to
 * "current month to today" (handled server-side).
 */
export const useSummary = ({ from, to } = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Interceptor already unwrapped axios → { success, data }
      const response = await transactionService.summary({ from, to });
      setData(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return { data, loading, error, refetch: fetchSummary };
};