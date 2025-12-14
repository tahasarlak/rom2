interface ActionButtonProps {
  type: "cart" | "enroll" | "buy" | "download" | "waitlist";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export default function ActionButton({ type, disabled, onClick, className }: ActionButtonProps) {
  const configs = {
    cart: { text: "افزودن به سبد خرید", gradient: "from-emerald-600 to-teal-600" },
    enroll: { text: "ثبت‌نام در دوره", gradient: "from-purple-600 to-pink-600" },
    buy: { text: "خرید فوری", gradient: "from-amber-500 to-orange-600" },
    download: { text: "دانلود فایل", gradient: "from-blue-600 to-cyan-600" },
    waitlist: { text: "اعلام موجودی", gradient: "from-gray-600 to-gray-800" },
  };

  const config = configs[type];

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full py-9 rounded-full text-3xl font-black text-white bg-gradient-to-r ${config.gradient} shadow-2xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${className || ""}`}
    >
      {config.text}
    </button>
  );
}