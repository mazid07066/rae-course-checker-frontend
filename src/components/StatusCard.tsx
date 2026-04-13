type StatusCardProps = {
  title: string;
  value: string | number;
  subtitle?: string;
  tone?: "blue" | "green" | "amber" | "red" | "slate";
};

export default function StatusCard({
  title,
  value,
  subtitle,
  tone = "blue",
}: StatusCardProps) {
  const toneMap = {
    blue: "bg-blue-50 border-blue-200",
    green: "bg-green-50 border-green-200",
    amber: "bg-amber-50 border-amber-200",
    red: "bg-red-50 border-red-200",
    slate: "bg-slate-50 border-slate-200",
  };

  return (
    <div className={`rounded-2xl border shadow-sm p-5 ${toneMap[tone]}`}>
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <h3 className="text-2xl font-bold">{value}</h3>
      {subtitle && <p className="text-xs text-gray-500 mt-2">{subtitle}</p>}
    </div>
  );
}