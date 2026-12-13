import { ArrowUpRight } from "lucide-react";
import { team } from "@/content/trek";
import { organizerPhotos } from "@/content/photo-mapping";
import { CardPhoto } from "./card-photo";
export function OrganizerCards() {
  return (
    <div className="city-grid organizer-cards">
      {team.map((person) => (
        <article key={person.email}>
          <CardPhoto photo={organizerPhotos[person.name]} portrait />
          <span className="eyebrow">{person.program}</span>
          <h3>{person.name}</h3>
          <p>{person.description}</p>
          <a href={`mailto:${person.email}`}>
            {person.email} <ArrowUpRight size={13} />
          </a>
        </article>
      ))}
    </div>
  );
}
