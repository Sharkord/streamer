import { useToast } from '@sharkord/plugin-sdk/client';
import { useCallback, useEffect, useState } from 'react';
import { callAction } from '../../../helpers/call-action';

/** the user's stream key, loaded once and replaced by `reset` */
export const useStreamToken = () => {
  const [token, setToken] = useState('');
  const [error, setError] = useState<string>();
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        const current = await callAction('getStreamToken');

        setToken(current);
      } catch {
        setError(
          'Your stream key could not be loaded. Try reopening settings.'
        );
      }
    };

    load();
  }, []);

  const reset = useCallback(async () => {
    try {
      const next = await callAction('resetStreamToken');

      setToken(next);
      setError(undefined);
      toast.success('Token reset. Paste the new one into your streaming app.');
    } catch {
      toast.error('Your stream key could not be reset. Try again.');
    }
  }, [toast]);

  return { token, error, reset };
};
