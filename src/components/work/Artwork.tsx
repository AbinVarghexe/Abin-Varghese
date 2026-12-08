import Image from "next/image";
import { cn } from "@/lib/utils";
import type { CaseStudyImage } from "@/lib/case-studies";

/** A picture from a case study (sized, optionally cropped) or from the database (size unknown). */
export type ArtworkSource = CaseStudyImage | { src: string; alt: string };

const FRAME_RATIO = 16 / 9;

interface ArtworkProps {
  image: CaseStudyImage;
  priority?: boolean;
  className?: string;
}

/** Shows the picture, or just its cropped region, at that region's own aspect ratio. */
export function Artwork({ image, priority = false, className }: ArtworkProps) {
  const { crop } = image;
  const percent = (value: number, of: number) => `${(value / of) * 100}%`;
  // Served straight from Behance's CDN, already sized and in WebP
  return (
    <span className={cn("relative block w-full overflow-hidden bg-black/[0.06]", className)} style={{ aspectRatio: crop ? crop.width / crop.height : image.width / image.height }}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        priority={priority}
        unoptimized
        className="absolute h-auto max-w-none"
        style={crop ? { width: percent(image.width, crop.width), left: percent(-crop.x, crop.width), top: percent(-crop.y, crop.height) } : { width: "100%", left: 0, top: 0 }}
      />
    </span>
  );
}

/** Fills a 16:9 frame (the parent) with a picture, centred like object-cover. */
export function FramedArtwork({ image, sizes, className }: { image: ArtworkSource; sizes: string; className?: string }) {
  if (!("width" in image)) {
    return <Image src={image.src} alt={image.alt} fill unoptimized sizes={sizes} className={cn("object-cover", className)} />;
  }
  const region = image.crop ?? image;
  const isWider = region.width / region.height > FRAME_RATIO;
  return (
    <span className={cn("absolute inset-0 flex items-center justify-center", className)}>
      <Artwork image={image} className={cn("shrink-0", isWider && "h-full w-auto")} />
    </span>
  );
}
