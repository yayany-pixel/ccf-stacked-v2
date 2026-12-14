export const EUGENE_WORKSHOPS = {
  "face-mugs": { id: 100467351, title: /date night.*face mugs/i },
  "ceramic-horse-planter": { id: 100739086, title: /make your own ceramic planter/i },
  "saturday-watercolor-club": { id: 99397491, title: /saturday watercolor club/i },
  "handbuilt-vase": { id: 101409941, title: /handbuilding.*vase making/i },
  "wheel-vase": { id: 101410694, title: /wheel throwing.*vase making/i },
  "clay-birdhouse": { id: 101444273, title: /clay bird house/i },
  "date-night-wheel": { id: 91935746, title: /date night.*wheel/i },
} as const;

export function eugeneWorkshopDetailPath(appointmentTypeId: number, title: string) {
  const match = Object.entries(EUGENE_WORKSHOPS).find(([, workshop]) =>
    workshop.id === appointmentTypeId && workshop.title.test(title)
  );
  return match ? `/eugene/${match[0]}` : null;
}
