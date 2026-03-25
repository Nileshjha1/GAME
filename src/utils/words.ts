export const WORD_LIST = [
  'Apple', 'Banana', 'Cat', 'Dog', 'Elephant', 'Frog', 'Guitar', 'House', 'Ice Cream', 'Jungle',
  'Kangaroo', 'Lemon', 'Mountain', 'Noodle', 'Orange', 'Penguin', 'Queen', 'Rabbit', 'Sun', 'Tree',
  'Umbrella', 'Violin', 'Whale', 'Xylophone', 'Yacht', 'Zebra', 'Airplane', 'Boat', 'Car', 'Dolphin',
  'Earth', 'Flower', 'Grape', 'Hammer', 'Island', 'Jellyfish', 'Key', 'Lion', 'Moon', 'Nest',
  'Owl', 'Piano', 'Quilt', 'Robot', 'Star', 'Tiger', 'Unicorn', 'Volcano', 'Window', 'Yo-yo'
];

export const getRandomWord = () => WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)];
