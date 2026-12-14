import { cn } from "@/lib/utils";
import { useState } from "react";

// Minimal inline SVG icons for zero-dependency portability
const Icons = {
  Eye: () => <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>,
  EyeOff: () => <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>,
  Copy: () => <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>,
  Check: () => <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>,
  More: () => <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>,
};

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  key: string;
  created: string;
  lastUsed: string;
}

const mockKeys: ApiKey[] = [
  { id: "1", name: "Production Environment", prefix: "pk_prod_", key: "8f72c3b9e4a1d6f0c8b2a7e9d3f4c1b5", created: "Oct 12, 2023", lastUsed: "2 mins ago" },
  { id: "2", name: "Development (Local)", prefix: "pk_test_", key: "2a1b3c4d5e6f7g8h9i0j1k2l3m4n5o6p", created: "Jan 04, 2024", lastUsed: "Never" },
];

export const Component = () => {
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleReveal = (id: string) => {
    setRevealedKeys(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCopy = (prefix: string, key: string, id: string) => {
    navigator.clipboard.writeText(`${prefix}${key}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const maskKey = (key: string) => "•".repeat(24);

  return (
    <div className={cn("w-full max-w-4xl mx-auto p-6 md:p-8 bg-black text-white font-sans border border-neutral-800 rounded-xl")}>
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">API Keys</h2>
          <p className="text-neutral-400 text-sm mt-1">
            Manage your secret keys for API authentication. Do not share your production keys.
          </p>
        </div>
        <button className="whitespace-nowrap px-4 py-2 bg-white text-black font-medium text-sm rounded-md hover:bg-neutral-200 transition-colors">
          + Generate New Key
        </button>
      </div>

      {/* Keys List */}
      <div className="flex flex-col gap-4">
        {mockKeys.map((item) => {
          const isRevealed = revealedKeys.has(item.id);
          const isCopied = copiedId === item.id;

          return (
            <div 
              key={item.id} 
              className="group flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 border border-neutral-800 bg-neutral-950 rounded-lg hover:border-neutral-600 transition-colors"
            >
              
              {/* Left Column: Name & Metadata */}
              <div className="flex flex-col gap-1.5 md:w-1/3">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{item.name}</span>
                  {item.prefix.includes("prod") && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider bg-white text-black uppercase">
                      Live
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-neutral-500">
                  <span>Created: {item.created}</span>
                  <span className="w-1 h-1 rounded-full bg-neutral-800"></span>
                  <span>Last used: {item.lastUsed}</span>
                </div>
              </div>

              {/* Right Column: Key Display & Actions */}
              <div className="flex items-center gap-2 md:w-2/3 md:justify-end">
                
                {/* Key Input Field */}
                <div className="flex items-center bg-black border border-neutral-800 rounded-md overflow-hidden flex-1 md:flex-none">
                  <div className="px-3 py-2 text-sm font-mono text-neutral-400 bg-neutral-900 border-r border-neutral-800 select-none">
                    {item.prefix}
                  </div>
                  <div className="px-3 py-2 text-sm font-mono tracking-wider w-full md:w-[260px] overflow-hidden text-ellipsis whitespace-nowrap">
                    {isRevealed ? item.key : maskKey(item.key)}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => toggleReveal(item.id)}
                    className="p-2.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-md transition-colors"
                    title={isRevealed ? "Hide key" : "Reveal key"}
                  >
                    {isRevealed ? <Icons.EyeOff /> : <Icons.Eye />}
                  </button>
                  <button 
                    onClick={() => handleCopy(item.prefix, item.key, item.id)}
                    className="p-2.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-md transition-colors"
                    title="Copy to clipboard"
                  >
                    {isCopied ? <span className="text-white"><Icons.Check /></span> : <Icons.Copy />}
                  </button>
                  <button 
                    className="p-2.5 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-md transition-colors ml-1"
                    title="Options"
                  >
                    <Icons.More />
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Footer Alert */}
      <div className="mt-6 p-4 border border-neutral-800 bg-neutral-900/50 rounded-lg flex items-start gap-3">
        <div className="mt-0.5 text-neutral-400">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
        </div>
        <p className="text-sm text-neutral-300 leading-relaxed">
          If you suspect a key has been compromised, roll it immediately via the options menu. Rolling a key will instantly invalidate the old key and may cause downtime for connected services.
        </p>
      </div>

    </div>
  );
};