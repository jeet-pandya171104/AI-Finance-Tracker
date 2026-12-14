// client/src/hooks/useTransactions.js
import { useCallback, useEffect, useState } from 'react';
import { transactionService } from '@/services/transaction.service.js';

export const useTransactions = (filters = {}) => {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Stringify the filters so React's dep-comparison doesn't fire
  // on every render when the caller passes a new object literal.
  const key = JSON.stringify(filters);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await transactionService.list(JSON.parse(key));
      setItems(response.data.items);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return { items, pagination, loading, error, refetch: fetchTransactions };
};