import { ActionItem } from "@/lib/api";

const PRIORITY_STYLES = {
  high: "bg-red-500/20 text-red-400 border border-red-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30",
  low: "bg-green-500/20 text-green-400 border border-green-500/30",
};

interface Props {
  items: ActionItem[];
}

export function ActionItemsTable({ items }: Props) {
  if (items.length === 0) {
    return <p className="text-sm text-gray-500 italic">No action items found.</p>;
  }

  const sorted = [...items].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });

  return (
    <div>
      <h3 className="text-sm font-semibold text-orange-400 uppercase tracking-wide mb-3">
        Action Items ({items.length})
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-700">
              <th className="pb-2 pr-4 font-medium">Task</th>
              <th className="pb-2 pr-4 font-medium">Owner</th>
              <th className="pb-2 pr-4 font-medium">Due</th>
              <th className="pb-2 font-medium">Priority</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {sorted.map((item, i) => (
              <tr key={i} className="text-gray-300">
                <td className="py-3 pr-4">{item.task}</td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-xs text-white font-bold flex-shrink-0">
                      {item.owner.charAt(0).toUpperCase()}
                    </span>
                    {item.owner}
                  </div>
                </td>
                <td className="py-3 pr-4 text-gray-400">{item.due_date || "—"}</td>
                <td className="py-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${PRIORITY_STYLES[item.priority]}`}>
                    {item.priority.toUpperCase()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
