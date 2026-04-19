'use client';
import { useAppContext } from '@/contexts/AppContext';

export function PreviewView() {
  const { code } = useAppContext();

  return (
    <div className="flex-1 bg-background overflow-auto">
      <iframe
        id="preview-view-iframe"
        srcDoc={code}
        title="Preview"
        sandbox="allow-scripts allow-forms allow-modals allow-popups allow-same-origin"
        className="h-full w-full border-0"
      />
    </div>
  );
}
