import { PlusCircle, Bell, Search } from "lucide-react";

type HeaderProps = {
  title: string;
  onCreateClick?: () => void;
};

export default function Header({ title, onCreateClick }: HeaderProps) {
  return (
    <header
      style={{
        height: "70px",
        background: "#131b2e",
        borderBottom: "1px solid #25304d",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0 30px",
      }}
    >
      {/* Left */}
      <div>
        <h2
          style={{
            color: "white",
            margin: 0,
            fontSize: "20px",
            fontWeight: 700,
          }}
        >
          {title}
        </h2>
      </div>

      {/* Right */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "15px",
        }}
      >
        <button
          onClick={onCreateClick}
          style={{
            background: "#22c55e",
            color: "black",
            border: "none",
            borderRadius: "8px",
            padding: "8px 16px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: 700,
            fontSize: "13px",
            boxShadow: "0 4px 12px rgba(34, 197, 94, 0.2)",
            transition: "0.2s",
          }}
        >
          <PlusCircle size={16} />
          Create Ticket
        </button>
      </div>
    </header>
  );
}