import emblemAsset from "@/assets/cjts-emblem.jpg.asset.json";

export function Emblem({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <img
      src={emblemAsset.url}
      alt="CJTS emblem"
      className={`${className} shrink-0 rounded-full object-cover`}
      loading="eager"
    />
  );
}
