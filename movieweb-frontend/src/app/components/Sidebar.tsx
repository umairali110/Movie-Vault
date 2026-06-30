interface SidebarProps {
  selected: string;
  onSelect: (category: string) => void;
}

const categories = [
  {
    label: "Trending",
    value: "trending",
  },
  {
    label: "Popular",
    value: "popular",
  },
  {
    label: "Top Rated",
    value: "top-rated",
  },
  {
    label: "Upcoming",
    value: "upcoming",
  },
];

export default function Sidebar({
  selected,
  onSelect,
}: SidebarProps) {
  return (
    <div className="w-64 min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-2xl font-bold mb-8">
        🎬 Movies
      </h1>

      <div className="space-y-3">
        {categories.map((item) => (
          <button
            key={item.value}
            onClick={() => onSelect(item.value)}
            className={`w-full text-left px-4 py-3 rounded-lg transition ${
              selected === item.value
                ? "bg-red-600"
                : "bg-gray-800 hover:bg-gray-700"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}