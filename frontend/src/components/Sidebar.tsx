import {
  LayoutDashboard,
  Ticket,
  BarChart3,
  Users,
  Bot,
  Settings,
} from "lucide-react";

type Props = {
  active: string;
  onChange: (page: string) => void;
};

export default function Sidebar({ active, onChange }: Props) {
  const menu = [
    {
      name: "Dashboard",
      icon: <LayoutDashboard size={18} />,
    },
    {
      name: "Tickets",
      icon: <Ticket size={18} />,
    },
    {
      name: "Analytics",
      icon: <BarChart3 size={18} />,
    },
    {
      name: "Agents",
      icon: <Users size={18} />,
    },
    {
      name: "AI Copilot",
      icon: <Bot size={18} />,
    },
    {
      name: "Settings",
      icon: <Settings size={18} />,
    },
  ];

  return (
    <div
      style={{
        width: 250,
        background: "#111827",
        color: "white",
        display: "flex",
        flexDirection: "column",
        padding: 20,
      }}
    >
      <h2
        style={{
          marginBottom: 30,
          color: "#22c55e",
        }}
      >
        SUPPORT.AI
      </h2>

      {menu.map((item) => (
        <button
          key={item.name}
          onClick={() => onChange(item.name)}
          style={{
            marginBottom: 10,
            padding: 12,
            background:
              active === item.name ? "#22c55e" : "transparent",
            color:
              active === item.name ? "black" : "white",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 15,
          }}
        >
          {item.icon}
          {item.name}
        </button>
      ))}
    </div>
  );
}