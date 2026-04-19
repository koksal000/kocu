'use client';
import { useAppContext } from '@/contexts/AppContext';
import { Textarea } from '@/components/ui/textarea';

export function CodeView() {
  const { code, setCode } = useAppContext();

  return (
    <div id="code-view-wrapper" className="flex-1 overflow-auto bg-[#0d1117]">
      <Textarea
        value={code}
        onChange={e => setCode(e.target.value)}
        className="h-full w-full resize-none border-0 bg-transparent font-code text-sm text-[#c9d1d9] focus-visible:ring-0 focus-visible:ring-offset-0 rounded-none"
        placeholder="Your generated code will appear here..."
      />
    </div>
  );
}
