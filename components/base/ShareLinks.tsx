interface ShareLinksProps {
  url: string;
  title: string;
  className?: string;
  linkClassName?: string;
}

/** Plain links, no script: sharing works with JavaScript off and adds nothing to the bundle. */
export function ShareLinks({ url, title, className, linkClassName }: ShareLinksProps) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const items = [
    { name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "X", href: `https://x.com/intent/post?text=${t}&url=${u}` },
  ];
  return (
    <ul className={className} aria-label="Bagikan artikel">
      {items.map((i) => (
        <li key={i.name}>
          <a href={i.href} target="_blank" rel="noopener noreferrer" className={linkClassName}>
            {i.name}
            <span className="sr-only"> (tab baru)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
