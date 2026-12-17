export function LoginErrorAlert({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mb-3 rounded-md border border-red-300 bg-red-50 px-2.5 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
    >
      {message}
    </div>
  );
}
