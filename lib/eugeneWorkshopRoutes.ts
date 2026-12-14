export const EUGENE_WORKSHOPS = {
  "face-mugs": { id: 100467351, title: /date night.*face mugs/i },
  "ceramic-horse-planter": { id: 100739086, title: /make your own ceramic planter/i },
  "saturday-watercolor-club": { id: 99397491, title: /saturday watercolor club/i },
  "handbuilt-vase": { id: 101409941, title: /handbuilding.*vase making/i },
  "wheel-vase": { id: 101410694, title: /wheel throwing.*vase making/i },
  "clay-birdhouse": { id: 101444273, title: /clay bird house/i },
  "date-night-wheel": { id: 91935746, title: /date night.*wheel/i },
  "cauldron-pottery": { id: 96657402, title: /clay cauldron/i },
  "cup-creations": { id: 93539343, title: /wheel throwing.*cup creations/i },
  "mug-and-bowl": { id: 90210750, title: /ceramic mug and a bowl/i },
  terrarium: { id: 89290193, title: /date night terrarium/i },
  "vip-date-night-painting": { id: 94058109, title: /vip date night.*paint/i },
  "wine-glass-painting": { id: 95909935, title: /wine glass painting/i },
  "mushroom-pottery": { id: 90532757, title: /mushroom pottery/i },
  "matcha-bowl": { id: 89287658, title: /wheel throwing.*matcha bowl/i },
  "charcuterie-board": { id: 98845998, title: /make your own charcuterie board/i },
  "duck-soap-holder": { id: 98334198, title: /duck soap holder/i },
  "ceramic-chess": { id: 97861588, title: /ceramic chess set/i },
  "date-night-watercolor": { id: 94932997, title: /date night watercolor.*for two/i },
  bonsai: { id: 94058299, title: /date night bonsai/i },
  "pipe-and-ashtray": { id: 90211026, title: /pipe and ashtray making/i },
  "cat-vase": { id: 101260263, title: /cat vase making/i },
} as const;

export function eugeneWorkshopDetailPath(appointmentTypeId: number, title: string) {
  const match = Object.entries(EUGENE_WORKSHOPS).find(([, workshop]) =>
    workshop.id === appointmentTypeId && workshop.title.test(title)
  );
  return match ? `/eugene/${match[0]}` : null;
}
