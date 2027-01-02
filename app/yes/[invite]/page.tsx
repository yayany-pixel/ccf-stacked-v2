import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Invitation from "@/components/studio/Invitation";
import { STUDIO_LOCATIONS } from "@/lib/locations";
import { LEADERS } from "@/lib/studio/board";
import { encodePot, shape } from "@/lib/studio/clay";
import { inviteSubject, parseInvite, writtenTime, type Invite } from "@/lib/studio/invite";
import { loadSchedule } from "@/lib/studio/load";
import type { StudioSchedule } from "@/lib/studio/schedule";

type Props = { params: { invite: string } };

// The sender's phone fetches the preview first, so the page is already built when the other person opens it.
export const revalidate = 120;
export const dynamicParams = true;
export const generateStaticParams = () => [];

/**
 * Only the class the invitation is about, which keeps the page light. When
 * Acuity does not answer, the invitation still opens with its day and time, and
 * the phone asks for the rest itself.
 */
async function scheduleFor({ id, city }: Invite): Promise<StudioSchedule> {
  const schedule = await loadSchedule(city).catch((): StudioSchedule => ({ city, checkedAt: new Date().toISOString(), verified: false, horizonDays: 0, classes: [] }));
  return { ...schedule, later: undefined, classes: schedule.classes.filter(item => item.id === id || item.options?.some(option => option.id === id)) };
}

/** The picture in the chat. A preview shows its own, because the live site does not have these pages yet. */
const PICTURES = process.env.CCF_DESIGN_PREVIEW === "true" ? process.env.CCF_DEPLOY_ORIGIN ?? "" : "";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const invite = parseInvite(params.invite);
  if (!invite) return { robots: { index: false, follow: false } };
  const { classes } = await scheduleFor(invite), { label, timeZone } = STUDIO_LOCATIONS[invite.city];
  const item = classes.find(entry => entry.id === invite.id), name = LEADERS[invite.city].find(({ id }) => id === invite.id)?.short ?? item?.title ?? "Pottery";
  const title = `${inviteSubject(name, item?.craft)}, ${writtenTime(invite.ms, timeZone)}?`, description = `${name} at Color Cocktail Factory, ${label}. They’re booking. Just say yes.`;
  const images = [{ url: `${PICTURES}/yes/picture/${invite.pot ?? encodePot(shape("logo"))}`, width: 1208, height: 632, type: "image/png", alt: "A dinosaur at a pottery wheel with a pot, and an empty place beside it. Your turn." }];
  return {
    title: { absolute: title }, description, robots: { index: false, follow: false }, alternates: {},
    openGraph: { title, description, type: "website", siteName: "Color Cocktail Factory", images },
    twitter: { card: "summary_large_image", title, description, images: images.map(image => image.url) },
  };
}

export default async function InvitationPage({ params }: Props) {
  const invite = parseInvite(params.invite);
  if (!invite) notFound();
  return <Invitation invite={invite} schedule={await scheduleFor(invite)} />;
}
