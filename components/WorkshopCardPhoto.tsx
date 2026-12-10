import Image from "next/image";

type Photo = { path: string; alt: string; focalPosition?: string; illustrative?: boolean };

export default function WorkshopCardPhoto({
  photo,
  className = "mb-4 aspect-[4/3] rounded-lg",
  sizes = "(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw",
}: {
  photo?: Photo | null;
  className?: string;
  sizes?: string;
}) {
  if (!photo) return null;
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={photo.path}
        alt={photo.alt}
        fill
        sizes={sizes}
        className="object-cover"
        style={{ objectPosition: photo.focalPosition }}
      />
      {photo.illustrative && <span className="absolute bottom-2 right-2 rounded bg-white/90 px-2 py-1 text-xs text-slate-700">Illustrative image</span>}
    </div>
  );
}
