export function Footer() {
  return (
    <footer className="mt-auto bg-[#111317] text-white">
      <div className="stripe-cyan h-1.5 w-full" aria-hidden="true" />
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-sm sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <p className="font-semibold tracking-wide text-white">
          Made with <span aria-label="love">❤️</span> by Mohammed Atif Sayed
        </p>
        <p className="font-mono text-[11px] uppercase tracking-widest text-[#1ea7e1]">
          Cartly &middot; Drop 01 &middot; Demo Store
        </p>
      </div>
    </footer>
  );
}
