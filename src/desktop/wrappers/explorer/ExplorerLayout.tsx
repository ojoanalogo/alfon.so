import { useExplorerView } from './ExplorerViewContext';
import GridLayout from './GridLayout';
import FolderList from './FolderList';
import type { ListItem } from './types';

interface ExplorerLayoutProps {
  items: ListItem[];
  onActivate: (id: string) => void;
}

export default function ExplorerLayout({ items, onActivate }: ExplorerLayoutProps) {
  const { mode } = useExplorerView();

  // Items render in their curated insertion order (no client-side sorting).
  return (
    <div className="text-xs">
      {mode === 'grid' ? (
        <GridLayout items={items} onActivate={onActivate} />
      ) : (
        <FolderList items={items} onOpen={onActivate} />
      )}
    </div>
  );
}
