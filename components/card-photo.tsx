"use client";
import { useT } from "@/components/language-provider";
import Image from "next/image";
import photos from "@/content/photos.json";
import { portraitDimensions, portraitStyle } from "@/content/photo-framing";
export type PhotoKey = keyof typeof photos;
export function CardPhoto({
  photo,
  portrait = false,
}: {
  photo: PhotoKey;
  portrait?: boolean;
}) {
  const t = useT();
  const image = photos[photo];
  return (
    <figure className={`card-photo ${portrait ? "card-photo-portrait" : ""}`}>
      <div className="card-photo-frame">
        <Image
          src={image.src}
          alt={t(image.alt)}
          {...(portrait ? portraitDimensions(photo) : { fill: true })}
          quality={90}
          sizes={
            portrait
              ? "(max-width: 700px) 180vw, (max-width: 1100px) 90vw, 1000px"
              : "(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 580px"
          }
          style={{
            objectFit: "cover",
            objectPosition:
              photo === "panstar-company" ? "center top" : "center",
            ...(portrait ? portraitStyle(photo) : {}),
          }}
        />
      </div>
    </figure>
  );
}
