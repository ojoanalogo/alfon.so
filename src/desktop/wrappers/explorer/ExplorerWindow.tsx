import type { ReactNode } from 'react';
import { ExplorerViewProvider, useExplorerView } from './ExplorerViewContext';
import type { ExplorerViewMode } from './types';
import ExplorerTitleContent from './ExplorerTitleContent';
import Window, { type WindowProps } from '../../window/Window';

type ExplorerWindowProps = Omit<WindowProps, 'titleContent' | 'bodyClassName' | 'children'> & {
  defaultMode?: ExplorerViewMode;
  children: ReactNode;
};

function ExplorerWindowInner({
  title,
  children,
  ...windowProps
}: Omit<ExplorerWindowProps, 'defaultMode'>) {
  const { mode } = useExplorerView();

  return (
    <Window
      {...windowProps}
      title={title}
      titleContent={<ExplorerTitleContent title={title} />}
      bodyClassName={mode === 'list' ? 'card-body--explorer-list' : 'card-body--explorer-grid'}
    >
      {children}
    </Window>
  );
}

export default function ExplorerWindow({ defaultMode, ...props }: ExplorerWindowProps) {
  return (
    <ExplorerViewProvider defaultMode={defaultMode}>
      <ExplorerWindowInner {...props} />
    </ExplorerViewProvider>
  );
}
