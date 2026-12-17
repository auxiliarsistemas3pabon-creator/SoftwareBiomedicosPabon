export function ProfileField({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-app-muted">
        <span className="text-app-muted">{icon}</span>
        {label}
      </dt>
      <dd className="mt-1 text-sm text-app">{children}</dd>
    </div>
  );
}
