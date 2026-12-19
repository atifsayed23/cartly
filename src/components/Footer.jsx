export function Footer() {
  return (
    <footer className="mt-auto border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-center text-sm text-neutral-600 sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <p className="font-medium text-neutral-800">
          Made with <span aria-label="love">❤️</span> by Mohammed Atif Sayed
        </p>
        <p className="text-xs text-neutral-500">
          Cartly &middot; Demo store (mocked data &amp; payments)
        </p>
      </div>
    </footer>
  );
}
