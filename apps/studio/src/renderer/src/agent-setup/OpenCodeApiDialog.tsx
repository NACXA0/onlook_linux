import { Dialog, DialogHeader } from '../overlay/Dialog.js';
import { t } from '@studio/i18n';
import { OpenCodeApiForm } from './OpenCodeApiForm.js';

export interface OpenCodeApiDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** Soft-gate prompt when sending without a URL; settings uses the quieter edit copy. */
  reason?: 'needed' | 'edit';
  /** Showroom / tests: skip the native modal. */
  isInline?: boolean;
}

/** Prompt to fill the OpenAI-compatible endpoint when chat needs it and nothing is saved yet. */
export function OpenCodeApiDialog({ isOpen, onClose, reason = 'needed', isInline }: OpenCodeApiDialogProps): React.JSX.Element {
  const title = t(reason === 'edit' ? 'opencode.api.title' : 'opencode.api.neededTitle');
  return (
    <Dialog
      isOpen={isOpen}
      {...(isInline === undefined ? {} : { isInline })}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      width="480px"
      purpose="form"
      aria-label={title}
      data-testid="opencode-api-dialog"
    >
      <DialogHeader
        title={title}
        hasDivider
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      />
      <div style={{ padding: '16px 20px 20px' }}>
        {reason === 'needed' ? (
          <p style={{ margin: '0 0 16px', color: 'var(--color-secondary)', fontSize: 13, lineHeight: 1.45 }}>
            {t('opencode.api.neededBody')}
          </p>
        ) : null}
        <OpenCodeApiForm compact />
      </div>
    </Dialog>
  );
}
