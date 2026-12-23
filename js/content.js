/* All visitor-facing gallery content. One object, three layers:
   play  = short, active, spoken to a child
   story = the fuller account
   easy  = the same story in plain words, large type and read aloud  */
const LAYERS = {
  play:  { name: 'Play',  who: 'Do something together' },
  story: { name: 'Story', who: 'The fuller account' },
  easy:  { name: 'Easy',  who: 'Large, plain, read aloud' }
};

const EXHIBITS = [
  {
    id: 'seal', no: 1, name: 'Unicorn seal', angle: -62, dist: 2,
    sub: 'Indus civilisation, about 2600 to 1900 BCE', size: 'About 3.5 cm wide, smaller than a matchbox',
    walk: '10 m from the entrance', seat: 'Bench beside it',
    reveal: { label: 'Press it into clay', from: 'Seal', to: 'Clay print' },
    spots: [
      { t: 'One-horned animal', p: [-.02, -.04, .09],
        play: 'Hold one arm up like a horn. Now all of you do it! How many unicorns are in the room?',
        story: 'This animal is the most common picture on Indus seals. Nobody knows whether it was a real animal drawn from the side, or an imagined one.',
        easy: 'The animal has one horn. Many seals show it. We do not know if it was real.' },
      { t: 'Signs along the top', p: [.03, .19, .09],
        play: 'Pick one sign and draw it in the air. Can someone else guess which one it was?',
        story: 'These signs belong to the Indus script. Scholars have studied it for about a century and still cannot read it.',
        easy: 'This is writing. Nobody alive today can read it.' },
      { t: 'Loop on the back', p: [.12, -.17, -.12],
        play: 'Pretend to hang the seal round your neck. What would you use it to stamp?',
        story: 'A pierced knob on the back took a cord, so the seal could be worn or carried. Pressed into wet clay, it left a raised picture facing the other way.',
        easy: 'A string went through the back. The owner could wear it and use it as a stamp.' }
    ],
    look: 'Find the animal’s eye on the real seal. Then find where its horn begins.',
    game: {
      q: 'What was this little stone for?',
      clues: {
        play: 'Press your thumb hard into your palm. Look at the mark it leaves. Show everyone.',
        story: 'The picture is cut into the stone, and it is carved back to front. Tell the group.',
        easy: 'Think of a time you signed or stamped something to prove it was yours. Tell the group.'
      },
      opts: ['A stamp for marking things', 'A coin for the market', 'A piece from a board game'], ok: 0,
      why: 'It was a stamp. Pressed into clay, it left a mark that could travel with goods or prove who had sealed them.'
    },
    home: 'What does your family use today to prove something is yours?'
  },
  {
    id: 'bidri', no: 2, name: 'Bidri vase', angle: 0, dist: 3.5,
    sub: 'Metalwork from Bidar, Karnataka', size: 'About 30 cm tall, as high as a school ruler',
    walk: '18 m from the entrance', seat: 'Chairs 3 m away',
    reveal: { label: 'Rub on the black paste', from: 'Before', to: 'After' },
    spots: [
      { t: 'Silver flowers', p: [.36, .04, .2],
        play: 'Trace a flower with your finger in the air. Do not lift your finger until it is finished.',
        story: 'The pattern is not painted. Grooves are cut by hand, and pure silver wire or sheet is hammered into them until the surface is level.',
        easy: 'The flowers are real silver. They were pushed into the metal by hand.' },
      { t: 'Deep black surface', p: [-.33, -.12, .22],
        play: 'Slide the bar above. Watch the silver jump out! Who can spot the moment it changes?',
        story: 'The base is mostly zinc with a little copper. A paste made with soil from Bidar’s old fort turns that alloy black but leaves the silver bright.',
        easy: 'Special soil turns the grey metal black. The silver stays shiny.' },
      { t: 'Narrow neck', p: [.09, .58, .08],
        play: 'Make this shape with your bodies. One person is the neck, two people are the round belly.',
        story: 'Vases, water-pipe bases, boxes and trays were all made this way. Each is cast in a mould of soil, then filed smooth before any engraving starts.',
        easy: 'The vase was made in a mould. Then it was rubbed smooth.' }
    ],
    look: 'Walk halfway round the real vase. Find a place where the silver line is thinnest.',
    game: {
      q: 'Why does the silver stay bright?',
      clues: {
        play: 'When you rubbed on the black paste, which part changed colour: the flowers or the background? Tell everyone.',
        story: 'The paste reacts with the zinc and copper base metal. Tell the group what the flowers are made of.',
        easy: 'Think of silver or brass at home. Which one needed more cleaning? Tell the group.'
      },
      opts: ['It is painted on at the end', 'The paste only blackens the other metal', 'Someone polishes it every day'], ok: 1,
      why: 'The paste darkens the zinc and copper alloy, not the silver. One rub, and the whole pattern appears.'
    },
    home: 'Is there an object at home that someone in the family made by hand?'
  },
  {
    id: 'dino', no: 3, name: 'Barapasaurus', angle: 66, dist: 5,
    sub: 'Early Jurassic, found in the Godavari valley', size: 'About 14 m long. This is a small model',
    walk: '30 m from the entrance', seat: 'Bench facing it',
    reveal: { label: 'Put its body back', from: 'Bones', to: 'Living animal' },
    spots: [
      { t: 'The big leg', p: [.36, -.12, .2],
        play: 'Stand next to the tallest person here. The thigh bone alone was 1.7 metres. Is it taller than them?',
        story: 'The name joins “bara pa”, big leg, with the Greek for lizard. Diggers used the nickname after they uncovered a thigh bone more than 1.7 m long.',
        easy: 'Its name means big-legged lizard. One leg bone was as tall as a grown person.' },
      { t: 'The missing head', p: [1.17, .5, 0],
        play: 'Nobody has found its head! Make the face you think it had. Everyone show at once.',
        story: 'About 300 bones from at least six animals were found, but no skull, only teeth. Any head you see on a mounted skeleton is an informed guess.',
        easy: 'The head was never found. Only some teeth were. The head here is a guess.' },
      { t: 'The long tail', p: [-.95, -.02, 0],
        play: 'Line up and make a tail with your arms. Swing it slowly, all together.',
        story: 'It is one of the earliest large sauropods known, the long-necked plant eaters. Its full name, Barapasaurus tagorei, honours the poet Rabindranath Tagore.',
        easy: 'It ate plants and walked on four legs. It is named after the poet Tagore.' }
    ],
    look: 'Count the ribs on one side of the real skeleton. Compare your answers.',
    game: {
      q: 'What did it eat?',
      clues: {
        play: 'Stretch your neck as far as it goes. What could you reach that nobody else can? Show everyone.',
        story: 'It walked on four thick, pillar-like legs. It was not built for chasing. Tell the group.',
        easy: 'Think of the largest animal you have seen in real life. What did it eat? Tell the group.'
      },
      opts: ['Other dinosaurs', 'Fish from the river', 'Plants'], ok: 2,
      why: 'Plants. The long neck let a very heavy animal reach food without walking far.'
    },
    home: 'If your family discovered a dinosaur, who would you name it after?'
  }
];
