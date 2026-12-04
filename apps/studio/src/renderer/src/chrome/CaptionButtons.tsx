import { t } from '@studio/i18n';
import { APP_MENU_LOOK } from './AppMenu.js';

type Control = 'minimize' | 'maximize' | 'close';

const CELL = APP_MENU_LOOK.captionButtonsWidth / 3;

function Glyph({ kind }: { kind: Control }): React.JSX.Element {
  if (kind === 'minimize') {
    return (
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        <path d="M1 5h8" stroke="currentColor" strokeWidth="1" />
      </svg>
    );
  }
  if (kind === 'maximize') {
    return (
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        <rect x="1.5" y="1.5" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M2 2l6 6M8 2l-6 6" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

const LABEL: Record<Control, 'menu.window.minimizeWindow' | 'menu.window.maximizeWindow' | 'menu.window.closeWindow'> = {
  minimize: 'menu.window.minimizeWindow',
  maximize: 'menu.window.maximizeWindow',
  close: 'menu.window.closeWindow',
};

/** Drawn only on Linux, where Electron has no titleBarOverlay. */
export function CaptionButtons(): React.JSX.Element {
  const act = (control: Control): void => {
    window.studioChrome.windowControl(control);
  };
  return (
    <div
      className="region-no-drag"
      data-testid="topbar-caption-buttons"
      style={{
        display: 'flex',
        alignSelf: 'stretch',
        flex: '0 0 auto',
        width: APP_MENU_LOOK.captionButtonsWidth,
        height: APP_MENU_LOOK.height,
      }}
    >
      {(['minimize', 'maximize', 'close'] as const).map((control) => (
        <button
          key={control}
          type="button"
          aria-label={t(LABEL[control])}
          data-testid={`topbar-caption-${control}`}
          onClick={() => act(control)}
          style={{
            width: CELL,
            height: '100%',
            border: 0,
            padding: 0,
            margin: 0,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            color: APP_MENU_LOOK.ink,
            cursor: 'default',
          }}
          onMouseEnter={(event) => {
            event.currentTarget.style.background = control === 'close' ? 'var(--color-danger, #e81123)' : APP_MENU_LOOK.hover;
            if (control === 'close') event.currentTarget.style.color = '#fff';
          }}
          onMouseLeave={(event) => {
            event.currentTarget.style.background = 'transparent';
            event.currentTarget.style.color = APP_MENU_LOOK.ink;
          }}
        >
          <Glyph kind={control} />
        </button>
      ))}
    </div>
  );
}
