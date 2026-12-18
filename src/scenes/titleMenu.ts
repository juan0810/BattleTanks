export interface TitleMenuActions {
  onStart: () => void;
  onEditor: () => void;
  onUserLevels: () => void;
}

export interface TitleMenuItem {
  label: string;
  action: () => void;
}

export function buildTitleMenu(actions: TitleMenuActions): readonly TitleMenuItem[] {
  return [
    { label: '1 JUGADOR', action: actions.onStart },
    { label: 'NIVELES PROPIOS', action: actions.onUserLevels },
    { label: 'EDITOR', action: actions.onEditor },
  ];
}
