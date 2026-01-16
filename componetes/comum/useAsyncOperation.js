import { useState, useCallback } from 'react';

export const useAsyncOperation = (operation, options = {}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const execute = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);

      const result = await operation(...args);
      setData(result);

      if (options.onSuccess) {
        options.onSuccess(result);
      }

      return result;
    } catch (err) {
      const errorMessage = err.message || 'Ocorreu um erro inesperado';
      setError(errorMessage);

      if (options.onError) {
        options.onError(err);
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }, [operation, options]);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setData(null);
  }, []);

  return {
    loading,
    error,
    data,
    execute,
    reset
  };
};

// Hook específico para operações de API
export const useApiOperation = (apiFunction, options = {}) => {
  const asyncOperation = useAsyncOperation(apiFunction, {
    ...options,
    onError: (error) => {
      console.error('API Error:', error);
      if (options.onError) {
        options.onError(error);
      }
    }
  });

  return asyncOperation;
};

// Hook para múltiplas operações simultâneas
export const useMultipleOperations = (operations) => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [results, setResults] = useState({});

  const executeAll = useCallback(async (data = {}) => {
    setLoading(true);
    setErrors({});
    setResults({});

    const promises = Object.entries(operations).map(async ([key, operation]) => {
      try {
        const result = await operation(data[key]);
        return { key, result, error: null };
      } catch (error) {
        return { key, result: null, error: error.message };
      }
    });

    const outcomes = await Promise.all(promises);

    const newErrors = {};
    const newResults = {};

    outcomes.forEach(({ key, result, error }) => {
      if (error) {
        newErrors[key] = error;
      } else {
        newResults[key] = result;
      }
    });

    setErrors(newErrors);
    setResults(newResults);
    setLoading(false);

    return { results: newResults, errors: newErrors, hasErrors: Object.keys(newErrors).length > 0 };
  }, [operations]);

  return {
    loading,
    errors,
    results,
    executeAll,
    hasErrors: Object.keys(errors).length > 0
  };
};