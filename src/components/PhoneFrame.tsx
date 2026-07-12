import type { ReactNode } from 'react';

// Centers the app in a phone-sized frame on desktop; full-bleed on mobile.
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="app-backdrop min-h-full w-full flex items-center justify-center sm:p-6">
      <div className="relative w-full max-w-[430px] h-[100dvh] sm:h-[900px] sm:max-h-[92vh] bg-bg sm:rounded-[2.5rem] sm:border-[10px] sm:border-[#1a1c20] sm:shadow-2xl overflow-hidden flex flex-col">
        {children}
      </div>
    </div>
  );
}
