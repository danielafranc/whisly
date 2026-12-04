import { LinkPill } from "@/features/sharing/components/link-pill";
import { ShareButton } from "@/features/sharing/components/share-button";
import { StoryButton } from "@/features/sharing/components/story-button";
import { profilePath } from "@/features/sharing/lib/urls";

type ProfileLinkCardProps = {
  username: string;
  displayName: string;
  /** Sin lista todavía no hay imagen para historias. */
  shareId: string | null;
};

/** Tarjeta de vidrio con el link para la bio, Compartir e Historia. */
export function ProfileLinkCard({ username, displayName, shareId }: ProfileLinkCardProps) {
  const path = profilePath(username);
  const title = `Los deseos de ${displayName}`;

  return (
    <section aria-label="Tu link" className="glass relative flex flex-col gap-3 rounded-[32px] p-4">
      <LinkPill path={path} />
      <div className="flex gap-2.5">
        <ShareButton path={path} title={title} className="flex-1" />
        {shareId && <StoryButton shareId={shareId} path={path} title={title} />}
      </div>
    </section>
  );
}
