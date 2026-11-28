function Card({
  children,
  className = "",
  padding = "p-5",
  variant = "default",
}) {
  const variants = {
    default: "surface border theme-border",
    flat: "surface",
    interactive:
      "surface border theme-border transition hover:border-violet-500/30 hover:shadow-sm",
  };

  return (
    <div className={`rounded-xl ${variants[variant]} ${padding} ${className}`}>
      {children}
    </div>
  );
}

export default Card;
