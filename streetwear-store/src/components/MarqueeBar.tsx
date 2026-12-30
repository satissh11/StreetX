export default function MarqueeBar() {
  const text = "DROP N°04 • StreetX • LIMITED RUN • ".repeat(6);
  return (
    <footer className="overflow-hidden whitespace-nowrap border-y border-ink bg-lime py-2 font-display text-xl">
      <div className="marquee flex w-max"><span>{text}</span><span aria-hidden>{text}</span></div>
    </footer>
  );
}
