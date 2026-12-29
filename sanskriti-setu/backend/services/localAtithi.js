const GUIDES = [
  {
    name: 'Hampi',
    aliases: ['hampi'],
    state: 'Karnataka, India',
    attractions: [
      'Virupaksha Temple',
      'Vittala Temple and the Stone Chariot',
      'Royal Enclosure',
      'Lotus Mahal and the Elephant Stables',
      'Hemakuta Hill',
      'Hampi Bazaar',
      'Achyutaraya Temple',
      'Riverside and the ghats',
    ],
  },
  {
    name: 'Jaipur',
    aliases: ['jaipur', 'pink city'],
    state: 'Rajasthan, India',
    attractions: [
      'Amber Fort',
      'City Palace',
      'Jantar Mantar',
      'Hawa Mahal',
      'Albert Hall Museum',
      'Nahargarh Fort',
      'Johari Bazaar',
      'Bapu Bazaar',
    ],
  },
  {
    name: 'Mysuru',
    aliases: ['mysuru', 'mysore'],
    state: 'Karnataka, India',
    attractions: [
      'Mysuru Palace',
      'Devaraja Market',
      'Chamundi Hill',
      'St. Philomena’s Church',
      'Karanji Lake',
      'Jaganmohan Palace Art Gallery',
      'Brindavan Gardens',
    ],
  },
  {
    name: 'Agra',
    aliases: ['agra'],
    state: 'Uttar Pradesh, India',
    attractions: [
      'Taj Mahal',
      'Agra Fort',
      'Mehtab Bagh',
      'Itimad-ud-Daulah’s Tomb',
      'Akbar’s Tomb at Sikandra',
      'Kinari Bazaar',
    ],
  },
  {
    name: 'Delhi',
    aliases: ['delhi', 'new delhi'],
    state: 'India',
    attractions: [
      'Humayun’s Tomb',
      'Qutub Minar',
      'Red Fort',
      'India Gate and Kartavya Path',
      'National Museum',
      'Chandni Chowk',
      'Lodhi Garden',
      'Dilli Haat',
    ],
  },
  {
    name: 'Mumbai',
    aliases: ['mumbai', 'bombay'],
    state: 'Maharashtra, India',
    attractions: [
      'Gateway of India',
      'Chhatrapati Shivaji Maharaj Vastu Sangrahalaya',
      'Kala Ghoda',
      'Chhatrapati Shivaji Maharaj Terminus',
      'Marine Drive',
      'Siddhivinayak Temple',
      'Bandra Fort and Bandstand',
    ],
  },
  {
    name: 'Bengaluru',
    aliases: ['bengaluru', 'bangalore'],
    state: 'Karnataka, India',
    attractions: [
      'Bengaluru Palace',
      'Lalbagh Botanical Garden',
      'Cubbon Park',
      'Tipu Sultan’s Summer Palace',
      'National Gallery of Modern Art',
      'KR Market',
      'Church Street',
    ],
  },
  {
    name: 'Varanasi',
    aliases: ['varanasi', 'banaras', 'kashi'],
    state: 'Uttar Pradesh, India',
    attractions: [
      'Dashashwamedh Ghat',
      'Kashi Vishwanath Temple',
      'Assi Ghat',
      'Sarnath',
      'Manikarnika Ghat',
      'Banaras Hindu University',
      'Godowlia market lanes',
    ],
  },
  {
    name: 'Goa',
    aliases: ['goa', 'panaji', 'panjim'],
    state: 'India',
    attractions: [
      'Old Goa churches',
      'Fontainhas in Panaji',
      'Aguada Fort',
      'Anjuna and the north-coast beaches',
      'Palolem and the south-coast beaches',
      'Margao market',
      'Dona Paula viewpoint',
    ],
  },
  {
    name: 'Kochi',
    aliases: ['kochi', 'cochin'],
    state: 'Kerala, India',
    attractions: [
      'Fort Kochi',
      'Chinese fishing nets',
      'Mattancherry Palace',
      'Paradesi Synagogue and Jew Town',
      'St. Francis Church',
      'Kerala Folklore Museum',
      'Marine Drive',
    ],
  },
  {
    name: 'Udaipur',
    aliases: ['udaipur'],
    state: 'Rajasthan, India',
    attractions: [
      'City Palace',
      'Lake Pichola',
      'Jag Mandir',
      'Jagdish Temple',
      'Saheliyon-ki-Bari',
      'Bagore Ki Haveli',
      'Sajjangarh Monsoon Palace',
    ],
  },
  {
    name: 'Coorg',
    aliases: ['coorg', 'kodagu'],
    state: 'Karnataka, India',
    attractions: [
      'Madikeri Fort',
      'Raja’s Seat',
      'Abbey Falls',
      'Dubare Elephant Camp',
      'Talakaveri',
      'Namdroling Monastery at Bylakuppe',
      'A local coffee plantation visit',
    ],
  },
  {
    name: 'Kyoto',
    aliases: ['kyoto'],
    state: 'Japan',
    attractions: [
      'Fushimi Inari Taisha',
      'Kiyomizu-dera',
      'Gion and Higashiyama',
      'Arashiyama bamboo grove and riverside',
      'Kinkaku-ji',
      'Nishiki Market',
      'Nijo Castle',
      'Philosopher’s Path',
    ],
  },
  {
    name: 'Tokyo',
    aliases: ['tokyo'],
    state: 'Japan',
    attractions: [
      'Asakusa and Senso-ji',
      'Ueno Park and its museums',
      'Shibuya crossing and Harajuku',
      'Meiji Jingu',
      'Shinjuku Gyoen',
      'Tsukiji Outer Market',
      'Imperial Palace East Gardens',
      'Akihabara',
    ],
  },
  {
    name: 'Paris',
    aliases: ['paris'],
    state: 'France',
    attractions: [
      'Eiffel Tower and the Champ de Mars',
      'Louvre Museum',
      'Île de la Cité and Notre-Dame exterior',
      'Musée d’Orsay',
      'Montmartre and Sacré-Cœur',
      'Le Marais',
      'Luxembourg Gardens',
      'Arc de Triomphe and the Champs-Élysées',
    ],
  },
  {
    name: 'London',
    aliases: ['london'],
    state: 'United Kingdom',
    attractions: [
      'Westminster and the Houses of Parliament',
      'British Museum',
      'Tower of London',
      'South Bank and Tate Modern',
      'St Paul’s Cathedral',
      'Borough Market',
      'Natural History Museum',
      'Covent Garden',
    ],
  },
  {
    name: 'Rome',
    aliases: ['rome', 'roma'],
    state: 'Italy',
    attractions: [
      'Colosseum and Roman Forum',
      'Pantheon',
      'Trevi Fountain',
      'Vatican Museums and St Peter’s Basilica',
      'Piazza Navona',
      'Trastevere',
      'Borghese Gallery and gardens',
    ],
  },
  {
    name: 'Singapore',
    aliases: ['singapore'],
    state: 'Singapore',
    attractions: [
      'Gardens by the Bay',
      'Marina Bay waterfront',
      'National Gallery Singapore',
      'Chinatown',
      'Kampong Gelam',
      'Little India',
      'Singapore Botanic Gardens',
      'A hawker centre food stop',
    ],
  },
  {
    name: 'Bangkok',
    aliases: ['bangkok'],
    state: 'Thailand',
    attractions: [
      'Grand Palace and Wat Phra Kaew',
      'Wat Pho',
      'Wat Arun',
      'Chinatown and Yaowarat Road',
      'Jim Thompson House',
      'Chatuchak Weekend Market',
      'Chao Phraya riverside',
    ],
  },
  {
    name: 'New York',
    aliases: ['new york', 'nyc', 'new york city'],
    state: 'United States',
    attractions: [
      'Central Park',
      'Metropolitan Museum of Art',
      'Times Square and the Broadway district',
      '9/11 Memorial and Lower Manhattan',
      'Brooklyn Bridge and DUMBO',
      'Statue of Liberty and Ellis Island',
      'American Museum of Natural History',
      'High Line and Chelsea Market',
    ],
  },
];

const SMALL_TALK = [
  {
    pattern: /\b(?:how are (?:you|yoy)|how's it going|what's up|wassup|sup)\b/i,
    replies: [
      'Hey! I’m doing great, thanks for asking 😊 How are you? Got any travel dreams on your mind?',
      'Wassup! I’m here and ready to talk travel—or anything else you feel like chatting about. How’s your day going?',
      'I’m good, friend! 😊 Tell me, are we dreaming up a trip today or just hanging out?',
    ],
  },
  {
    pattern: /^\s*(?:hi|hello|hey|hiya|heya|namaste|namaskar)\b/i,
    replies: [
      'Hey there! 😊 How’s your day going? Want to chat or plan a little adventure?',
      'Namaste! Lovely to see you 😊 What are you in the mood for today?',
      'Hi, friend! I’m here. Got somewhere you’ve been dreaming of visiting?',
    ],
  },
  {
    pattern: /\b(?:good morning|good afternoon|good evening)\b/i,
    replies: [
      'Hey, good to see you! 😊 How’s your day going?',
      'Hello! Hope your day is going well. Fancy chatting or planning a getaway?',
    ],
  },
  {
    pattern: /\b(?:thank you|thanks|thx)\b/i,
    replies: ['You’re so welcome! 😊 Anything else I can help you with?', 'Anytime, friend! What shall we explore next?'],
  },
  {
    pattern: /\b(?:who are you|your name)\b/i,
    replies: ['I’m Atithi, your friendly travel companion 😊 I can help you discover destinations and put together day-by-day trip ideas.'],
  },
  {
    pattern: /\b(?:bye|goodbye|see you)\b/i,
    replies: ['See you! Have a lovely day, and come back whenever you want to dream up a trip 😊'],
  },
  {
    pattern: /\b(?:help|what can you do)\b/i,
    replies: ['I can chat, suggest destinations from my built-in travel guide, and create a day-by-day plan. Tell me a place and how many days you have—like “Plan 5 days in Kyoto.”'],
  },
];

function normalize(value) {
  return value.toLocaleLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function getDestination(message) {
  const normalizedMessage = normalize(message);
  const guide = GUIDES
    .flatMap((entry) => entry.aliases.map((alias) => ({ guide: entry, alias })))
    .sort((a, b) => b.alias.length - a.alias.length)
    .find(({ alias }) => new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(normalizedMessage));
  if (guide) return guide.guide;

  const match = message.match(/\b(?:to|in|around|at|visit(?:ing)?|about)\s+([a-z][a-z\s-]{1,60})/i);
  if (!match) return null;
  const cleaned = match[1]
    .replace(/\b(?:for|during|with|next|this|from|on|between|starting|interested in|including)\b.*$/i, '')
    .replace(/\b\d+\s*[- ]?\s*days?\b.*$/i, '')
    .replace(/[,.!?;:]+$/, '')
    .trim();
  if (!cleaned || /\b(?:what|when|where|why|how|can|could|should)\b/i.test(cleaned)) return null;
  return { name: cleaned.replace(/\b\w/g, (letter) => letter.toUpperCase()), state: '', attractions: [] };
}

function getDuration(message) {
  const numeric = message.match(/\b(\d{1,3})\s*[- ]?\s*days?\b/i);
  if (numeric) return Number(numeric[1]);
  const words = {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
    eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
    fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
    eighteen: 18, nineteen: 19, twenty: 20,
  };
  const word = message.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\s*[- ]?days?\b/i);
  if (word) return words[word[1].toLowerCase()];
  const flexible = message.match(/\b(\d{1,2})\s*,\s*\d{1,2}\s*,\s*(\d{1,2})\s*(?:or\s+more|and\s+up)\b/i);
  return flexible ? Number(flexible[2]) : null;
}

function isItineraryRequest(message) {
  return /\b(?:plan|make|create|build|design|organize|suggest|recommend|itinerary|trip|travel|visit|visiting|explore|holiday|vacation|days?)\b/i.test(message);
}

function findRecentDestination(history) {
  for (const entry of [...history].reverse()) {
    if (entry.role !== 'user') continue;
    const destination = getDestination(entry.message);
    if (destination) return destination;
  }
  return null;
}

function respondToSmallTalk(message) {
  const match = SMALL_TALK.find((entry) => entry.pattern.test(message));
  if (!match) return null;
  return match.replies[Math.floor(Math.random() * match.replies.length)];
}

function buildItinerary(message, destination, history) {
  const duration = getDuration(message);
  const guide = getDestination(message) || (/\b(?:make|change|extend|shorten|adjust|add|instead|longer)\b/i.test(message) ? findRecentDestination(history) : null) || destination;
  if (!guide) {
    return {
      reply: 'Absolutely, let’s plan something fun 😊 Where would you like to go, and how many days should I plan for?',
      destination: null,
    };
  }
  if (!duration) {
    return {
      reply: `Ooh, ${guide.name}${guide.state ? ` (${guide.state})` : ''} sounds lovely! How many days should I plan for? I can make the itinerary as short or long as you need.`,
      destination: guide.name,
    };
  }
  if (duration < 1 || duration > 60) {
    return {
      reply: 'I can make a plan for 1 to 60 days. How long would you like to stay?',
      destination: guide.name,
    };
  }

  const preference = /\b(?:food|foodie|cuisine|eat)\b/i.test(message) ? 'food and local culture'
    : /\b(?:history|heritage|historic|temple|museum)\b/i.test(message) ? 'history and culture'
      : /\b(?:nature|hike|hiking|outdoor|beach)\b/i.test(message) ? 'nature and the outdoors'
        : 'a balanced mix of highlights, culture, and relaxed breaks';
  const sites = guide.attractions;
  const days = [];

  for (let day = 0; day < duration; day++) {
    const first = sites[day * 3] || '';
    const second = sites[day * 3 + 1] || '';
    const third = sites[day * 3 + 2] || '';
    const morning = first
      ? `Morning — start with ${first}.`
      : `Morning — choose a new neighborhood or locally recommended landmark in ${guide.name}; check a current local guide for verified options.`;
    const afternoon = second && second !== first
      ? `Afternoon — explore ${second}; leave time for lunch and a breather.`
      : 'Afternoon — keep the pace easy with lunch and a relaxed neighborhood walk.';
    const evening = third && third !== first && third !== second
      ? `Evening — enjoy ${third} or find a local dinner spot nearby.`
      : 'Evening — try a local food area and keep plans flexible.';
    days.push(`Day ${day + 1}\n${morning}\n${afternoon}\n${evening}`);
  }

  const catalogNote = sites.length
    ? `I’m using my built-in guide for ${guide.name}.`
    : `I don’t have a curated attraction list for ${guide.name} in this offline guide yet, so I’ve made a flexible framework rather than inventing landmark names.`;
  const reply = [
    `Absolutely! Here’s a ${duration}-day ${guide.name} plan with ${preference}.`,
    catalogNote,
    ...days,
    'Quick tip: this is an offline suggestion, not live travel data. Please check current opening times, closures, local transport, weather, and any booking requirements before you go.',
  ].join('\n\n');
  return { reply, destination: guide.name };
}

function buildReply(message, history) {
  const smallTalk = respondToSmallTalk(message);
  if (smallTalk) return { reply: smallTalk, destination: null };
  const currentDestination = getDestination(message);
  const followUp = /\b(?:make|change|extend|shorten|adjust|add|instead|longer)\b/i.test(message);
  const isPlan = isItineraryRequest(message) || (followUp && getDuration(message));
  if (isPlan) return buildItinerary(message, currentDestination, history);

  if (currentDestination) {
    const guide = currentDestination;
    const attractions = guide.attractions.length
      ? `Some ideas from my built-in guide: ${guide.attractions.slice(0, 4).join(', ')}.`
      : 'I don’t have verified destination highlights for that place in my offline guide yet.';
    return {
      reply: `${guide.name}${guide.state ? ` is in ${guide.state}` : ''}! ${attractions} Want me to turn it into a day-by-day plan? Tell me how many days you have and what you enjoy 😊`,
      destination: guide.name,
    };
  }

  return {
    reply: 'I’m here 😊 We can chat, discover a destination, or plan a trip together. What’s on your mind?',
    destination: null,
  };
}

module.exports = {
  buildReply,
  getDestination,
};
