export default {
  teams: ['Team Blue', 'Team Gold'],
  words: ['Lighthouse', 'Windmill'],
  background: '',
  // Optional replacements for the Classic artwork, indexed by number of misses.
  stages: [],
  clues: {
    LIGHTHOUSE: {
      picture: 'lighthouse',
      descriptions: ['Moon over the coast', 'A beam crosses the night sky', 'A red and white tower overlooks the water', 'A lighthouse shines over a boat at sea'],
      prompt: 'Matthew 5:14–16 · What can a light help someone else see?',
    },
    WINDMILL: {
      picture: 'windmill',
      descriptions: ['Clouds over a hillside', 'Four long sails meet at a hub', 'A small stone tower stands underneath the sails', 'A windmill turns above a field of wheat'],
      prompt: 'What moves the sails, and what work might the sails do?',
    },
  },
};
