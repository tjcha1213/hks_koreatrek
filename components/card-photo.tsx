import Image from "next/image";
import photos from "@/content/photos.json";
import { portraitStyle } from "@/content/photo-framing";
export type PhotoKey = keyof typeof photos;
export function CardPhoto({
  photo,
  portrait = false,
  caption,
}: {
  photo: PhotoKey;
  portrait?: boolean;
  caption?: string;
}) {
  const image = photos[photo];
  return (
    <figure className={`card-photo ${portrait ? "card-photo-portrait" : ""}`}>
      <div className="card-photo-frame">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 580px"
          style={{
            objectFit: "cover",
            objectPosition: "center",
            ...(portrait ? portraitStyle(photo) : {}),
          }}
        />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
