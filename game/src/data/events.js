// Event rooms: a short scene and two or three choices. Each outcome is a list of plain changes the
// run rules apply: ['gold', n], ['hp', n], ['maxHp', n], ['card', id], ['curse', id],
// ['randomCard'], ['relic'], ['removeCurse'].

export const EVENTS = [
  {
    id: 'sunken_chest',
    title: 'A Sunken Chest',
    text: 'A strongbox lies half-buried, its lock eaten by salt. Something inside still ticks.',
    choices: [
      { label: 'Pry it open', note: '+70 gold, gain a Leak curse', outcome: [['gold', 70], ['curse', 'leak']] },
      { label: 'Leave it be', note: 'Nothing happens', outcome: [] },
    ],
  },
  {
    id: 'singing_vent',
    title: 'The Singing Vent',
    text: 'Warm water hums from a crack in the seabed. The note settles into your bones.',
    choices: [
      { label: 'Bathe in it', note: 'Heal 14 HP', outcome: [['hp', 14]] },
      { label: 'Tune your gear to it', note: 'Gain a random card', outcome: [['randomCard']] },
    ],
  },
  {
    id: 'wreck_hold',
    title: 'The Wreck Hold',
    text: 'A cargo hold full of rusted crates. The ceiling groans with every step you take.',
    choices: [
      { label: 'Search every crate', note: 'Gain a relic, lose 10 HP', outcome: [['relic'], ['hp', -10]] },
      { label: 'Grab what is near', note: '+30 gold', outcome: [['gold', 30]] },
    ],
  },
  {
    id: 'brine_priest',
    title: 'The Brine Priest',
    text: 'A figure of knotted rope offers to take a burden from you, for a price.',
    choices: [
      { label: 'Pay 40 gold', note: 'Remove a curse from your deck', outcome: [['gold', -40], ['removeCurse']], needsGold: 40 },
      { label: 'Offer blood', note: 'Lose 6 max HP, remove a curse', outcome: [['maxHp', -6], ['removeCurse']] },
      { label: 'Walk away', note: 'Nothing happens', outcome: [] },
    ],
  },
  {
    id: 'drift_net',
    title: 'A Drifting Net',
    text: 'An old fishing net drifts by, tangled with lost tools and something that still wriggles.',
    choices: [
      { label: 'Cut the tools free', note: 'Gain Rivet Gun, gain a Barnacle curse', outcome: [['card', 'rivet_gun'], ['curse', 'barnacle']] },
      { label: 'Free the creature', note: 'Gain 6 max HP', outcome: [['maxHp', 6]] },
    ],
  },
];
