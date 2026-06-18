export default function Title({
  title,
  step,
}: {
  title: string;
  step: string;
}) {
  return (
    <div className="space-y-2">
      <h2 className="sm:text-xl text-sm tracking-wider text-white">{title}</h2>
      <p className="text-xs text-theme-green">Step {step}</p>
    </div>
  );
}
