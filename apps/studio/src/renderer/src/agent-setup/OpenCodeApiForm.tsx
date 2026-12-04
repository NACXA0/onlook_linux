import { useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { t } from '@studio/i18n';
import { useOpenCodeApiStore } from '../opencode/store.js';

export interface OpenCodeApiFormProps {
  /** Hide the form's own title block when a parent heading already names the step. */
  compact?: boolean;
}

/** The custom OpenAI-compatible endpoint OpenCode runs against. Shown as the primary setup path in this fork. */
export function OpenCodeApiForm({ compact = false }: OpenCodeApiFormProps): React.JSX.Element {
  const stored = useOpenCodeApiStore((s) => s.config);
  const ready = useOpenCodeApiStore((s) => s.ready);
  const isSaving = useOpenCodeApiStore((s) => s.isSaving);
  const saveFailed = useOpenCodeApiStore((s) => s.saveFailed);
  const save = useOpenCodeApiStore((s) => s.set);

  const [baseURL, setBaseURL] = useState(stored.baseURL);
  const [apiKey, setApiKey] = useState(stored.apiKey);
  const [model, setModel] = useState(stored.model);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    setBaseURL(stored.baseURL);
    setApiKey(stored.apiKey);
    setModel(stored.model);
  }, [stored.baseURL, stored.apiKey, stored.model]);

  const onSubmit = (): void => {
    void save({ baseURL: baseURL.trim(), apiKey: apiKey.trim(), model: model.trim() });
  };

  return (
    <VStack width="100%" gap={3} align="start" data-testid="opencode-api-form">
      {compact ? null : (
        <VStack width="100%" gap={1} align="start">
          <Text type="body">{t('opencode.api.title')}</Text>
          <Text color="secondary">{t('opencode.api.subtitle')}</Text>
        </VStack>
      )}
      <VStack width="100%" gap={2} align="start">
        <TextInput
          label={t('opencode.api.baseUrl')}
          value={baseURL}
          placeholder="http://127.0.0.1:1234/v1"
          onChange={setBaseURL}
          data-testid="opencode-api-base-url"
        />
        <HStack width="100%" gap={2} align="end">
          <TextInput
            label={t('opencode.api.apiKey')}
            value={apiKey}
            type={showKey ? 'text' : 'password'}
            placeholder={t('opencode.api.apiKeyOptional')}
            onChange={setApiKey}
            data-testid="opencode-api-key"
          />
          <Button label={t(showKey ? 'opencode.api.hideKey' : 'opencode.api.showKey')} variant="ghost" size="sm" onClick={() => setShowKey((v) => !v)} />
        </HStack>
        <TextInput
          label={t('opencode.api.model')}
          value={model}
          placeholder={t('opencode.api.modelOptional')}
          onChange={setModel}
          data-testid="opencode-api-model"
        />
      </VStack>
      <HStack width="100%" gap={3} align="center">
        <Button label={t('opencode.api.save')} variant="primary" size="md" isDisabled={isSaving || baseURL.trim() === ''} onClick={onSubmit} data-testid="opencode-api-save" />
        {ready ? <Text color="secondary">{t('opencode.api.ready')}</Text> : null}
        {saveFailed ? <Text style={{ color: 'var(--color-error)' }}>{t('opencode.api.saveFailed')}</Text> : null}
      </HStack>
    </VStack>
  );
}
