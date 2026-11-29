export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="flex min-h-svh flex-col items-center justify-center bg-muted/40 px-4 py-10"
    >
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}
