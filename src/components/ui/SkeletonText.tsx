export function SkeletonText({ lines = 3 }: { lines?: number }) {
  const widths = ["100%", "94%", "88%", "96%", "70%"];
  return (
    <div aria-hidden="true">
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="skeleton-line"
          style={{ width: widths[index % widths.length] }}
        />
      ))}
    </div>
  );
}
