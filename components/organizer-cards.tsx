"use client";
import { useT } from "@/components/language-provider";
import Link from "next/link";
import { ArrowUpRight, LockKeyhole } from "lucide-react";
import { team } from "@/content/trek";
import { organizerPhotos } from "@/content/photo-mapping";
import { CardPhoto } from "./card-photo";
export function OrganizerCards() {
  const t = useT();
  return (
    <>
      <div className="city-grid organizer-cards">
        {team.map((person) => (
          <article key={person.email}>
            <CardPhoto photo={organizerPhotos[person.name]} portrait />
            <span className="eyebrow">{t(person.program)}</span>
            <h3>{t(person.name)}</h3>
            <p>{t(person.description)}</p>
            <a href={`mailto:${person.email}`}>
              {t(person.email)} <ArrowUpRight size={13} />
            </a>
          </article>
        ))}
      </div>
      <div className="organizer-access">
        <Link href="/organizers">
          <LockKeyhole size={14} />
          {t(" Organizer portal ")}
          <ArrowUpRight size={14} />
        </Link>
        <span>{t("Organizing team sign-in")}</span>
      </div>
    </>
  );
}
