import { useDialog } from '@sharkord/plugin-sdk/client';
import { Button, Group } from '@sharkord/ui';
import { memo, useCallback } from 'react';
import { CopyField } from './copy-field';

type TTokenFieldProps = {
  token: string;
  error?: string;
  onReset: () => void;
};

export const TokenField = memo(
  ({ token, error, onReset }: TTokenFieldProps) => {
    const { confirm } = useDialog();

    const handleReset = useCallback(async () => {
      const confirmed = await confirm({
        title: 'Reset your Bearer Token?',
        message:
          'Your streaming app stops working until you paste the new token, and a running stream ends.',
        confirmLabel: 'Reset',
        variant: 'danger'
      });

      if (confirmed) {
        onReset();
      }
    }, [confirm, onReset]);

    return (
      <Group
        label="Bearer Token"
        description={
          error ?? 'Your stream key. Anyone who has it can stream as you.'
        }
      >
        <CopyField value={token} secret>
          <Button variant="destructive" onClick={handleReset}>
            Reset
          </Button>
        </CopyField>
      </Group>
    );
  }
);
