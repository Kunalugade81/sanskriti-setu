require('dotenv').config();
const connectDB = require('../config/db');

const Hotel = require('../models/Hotel');
const CultureStay = require('../models/CultureStay');
const Utsav = require('../models/Utsav');
const Craft = require('../models/Craft');
const HiddenIndia = require('../models/HiddenIndia');
const HeritageSite = require('../models/HeritageSite');
const { EmergencyContact } = require('../models/EmergencyContact');

// Sample data mirrors the screens in the SIH26204 mockup so the demo
// looks exactly like the pitch deck the moment it's seeded.
const sampleVideoUrl = 'https://videos.pexels.com/video-files/3195394/3195394-hd_1920_1080_25fps.mp4';
const sampleMedia = (imageUrl, alternateImageUrl) => ({
  imageUrl,
  imageUrls: [alternateImageUrl],
  videoUrls: [sampleVideoUrl],
});
const sampleReview = (comment, rating = 5) => ({
  reviewCount: 1,
  reviews: [{ author: 'Demo traveller', rating, comment }],
});

const hotels = [
  { name: 'Taj Gateway Hampi', type: 'luxury', location: 'Hampi, Karnataka', state: 'Karnataka', pricePerNight: 7500, rating: 4.6, isEcoFriendly: false, description: 'A relaxed heritage-inspired retreat for exploring the temples, boulders and river landscape of Hampi.', amenities: ['Pool', 'Restaurant', 'Heritage tours'], ...sampleMedia('https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A comfortable base for seeing the historic sites, with warm service and peaceful evenings.', 4.6) },
  { name: 'Heritage Resort', type: 'luxury', location: 'Hampi, Karnataka', state: 'Karnataka', pricePerNight: 4200, rating: 4.4, isEcoFriendly: false, description: 'A spacious resort stay with easy access to Hampi’s archaeological sites and local dining.', amenities: ['Restaurant', 'Garden', 'Wi-Fi'], ...sampleMedia('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('The location made day trips simple, and the garden was a lovely place to unwind.', 4.4) },
  { name: 'Royal Orchid', type: 'luxury', location: 'Hampi, Karnataka', state: 'Karnataka', pricePerNight: 5400, rating: 4.3, isEcoFriendly: false, description: 'A welcoming full-service hotel with modern comforts for a cultural getaway in Karnataka.', amenities: ['Restaurant', 'Room service', 'Parking'], ...sampleMedia('https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('Friendly staff and a convenient stay between sightseeing days.', 4.3) },
  { name: 'Evolve Back Resort', type: 'eco', location: 'Coorg, Karnataka', state: 'Karnataka', pricePerNight: 8800, rating: 4.9, isEcoFriendly: true, ecoPointsPerNight: 20, amenities: ['Solar Energy', 'Waste Management'], description: 'A nature-focused retreat surrounded by Coorg’s coffee country, with thoughtful low-impact hospitality.', ...sampleMedia('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('The quiet setting and nature walks made this a memorable, restorative stay.', 4.9) },
  { name: 'Windflower Resort', type: 'eco', location: 'Coorg, Karnataka', state: 'Karnataka', pricePerNight: 6200, rating: 4.7, isEcoFriendly: true, ecoPointsPerNight: 15, amenities: ['Organic Food', 'Plastic Free'], description: 'A green escape among the hills, with locally inspired food and a slower pace of travel.', ...sampleMedia('https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('Loved the fresh food and the chance to explore the surrounding landscape.', 4.7) },
  { name: 'Pink City Haveli Retreat', type: 'luxury', location: 'Jaipur, Rajasthan', state: 'Rajasthan', pricePerNight: 6800, rating: 4.8, amenities: ['Courtyard', 'Restaurant', 'Heritage walk'], description: 'A heritage-style stay in Jaipur with a peaceful courtyard and curated introductions to the old city.', ...sampleMedia('https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('The courtyard was beautiful and the guided old-city walk was a highlight.', 4.8) },
  { name: 'Backwater Grove Resort', type: 'eco', location: 'Kumarakom, Kerala', state: 'Kerala', pricePerNight: 9200, rating: 4.8, isEcoFriendly: true, ecoPointsPerNight: 18, amenities: ['Backwater view', 'Local cuisine', 'Nature trail'], description: 'A calm Kerala retreat beside the backwaters, designed around local food and the surrounding wetland landscape.', ...sampleMedia('https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A peaceful waterside break with delicious local food and beautiful sunsets.', 4.8) },
];

const cultureStays = [
  { name: 'Hampi Village Homestay', location: 'Hampi, Karnataka', state: 'Karnataka', pricePerNight: 1200, rating: 4.9, tags: ['Local Food', 'Cultural Experience'], hostName: 'Lakshmi', description: 'Share home-cooked regional meals and village stories while staying close to Hampi’s historic landscape.', ...sampleMedia('https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A warm welcome, wonderful home cooking and thoughtful local recommendations.', 4.9) },
  { name: 'Malnad Eco Stay', location: 'Chikmagalur, Karnataka', state: 'Karnataka', pricePerNight: 1000, rating: 4.7, tags: ['Nature', 'Traditional Stay'], hostName: 'Ravi', description: 'A simple, nature-led stay in the Malnad hills, with time for village walks and regional traditions.', ...sampleMedia('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('The host shared lovely stories about the region and its coffee-growing culture.', 4.7) },
  { name: 'Coorg Family Homestay', location: 'Coorg, Karnataka', state: 'Karnataka', pricePerNight: 1500, rating: 4.8, tags: ['Local Cuisine', 'Plantation Tour'], hostName: 'Anitha', description: 'Stay with a local family, taste Kodava-inspired dishes and learn about life on a coffee plantation.', ...sampleMedia('https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('The plantation visit and shared meals made the stay feel personal.', 4.8) },
  { name: 'Backwater Family Homestay', location: 'Alappuzha, Kerala', state: 'Kerala', pricePerNight: 1800, rating: 4.8, tags: ['Local Cuisine', 'Backwater Life'], hostName: 'Meera', description: 'Experience daily life by Kerala’s backwaters, with home-style meals and locally guided boat rides.', ...sampleMedia('https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A lovely homestay with a kind host and excellent local breakfast.', 4.8) },
  { name: 'Desert Courtyard Homestay', location: 'Jaisalmer, Rajasthan', state: 'Rajasthan', pricePerNight: 1600, rating: 4.7, tags: ['Traditional Stay', 'Local Food'], hostName: 'Farida', description: 'A family-run courtyard home offering regional meals, craft stories and a glimpse of desert-city life.', ...sampleMedia('https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('The family made us feel at home and helped us discover local crafts.', 4.7) },
];

const utsavEvents = [
  { name: 'Hampi Utsav', location: 'Hampi, Karnataka', state: 'Karnataka', category: 'Cultural Event', startDate: new Date('2027-01-15'), endDate: new Date('2027-01-17'), rating: 4.9, description: 'A celebration of the region’s music, dance, heritage and living traditions set among Hampi’s historic sites.', ...sampleMedia('https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A vibrant cultural programme in an unforgettable historic setting.', 4.9) },
  { name: 'Mysuru Dasara', location: 'Mysuru, Karnataka', state: 'Karnataka', category: 'Festival', startDate: new Date('2027-10-01'), endDate: new Date('2027-10-12'), rating: 4.9, description: 'Mysuru’s celebrated Dasara brings together processions, performances, illuminated landmarks and city-wide festivities.', ...sampleMedia('https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('The city feels full of energy, with something cultural to see each day.', 4.9) },
  { name: 'Pushkar Mela', location: 'Pushkar, Rajasthan', state: 'Rajasthan', category: 'Jatra', startDate: new Date('2027-11-05'), endDate: new Date('2027-11-13'), rating: 4.9, description: 'A lively desert fair bringing together local markets, folk performances and community traditions.', ...sampleMedia('https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A colorful fair with a memorable mix of music, food and local life.', 4.9) },
  { name: 'Hornbill Festival', location: 'Kisama, Nagaland', state: 'Nagaland', category: 'Festival', startDate: new Date('2027-12-01'), endDate: new Date('2027-12-10'), rating: 4.8, description: 'A gathering of Naga communities featuring traditional performances, crafts, food and cultural exchange.', ...sampleMedia('https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A welcoming festival with a rich variety of cultural performances.', 4.8) },
  { name: 'Konark Dance Festival', location: 'Konark, Odisha', state: 'Odisha', category: 'Cultural Event', startDate: new Date('2027-12-01'), endDate: new Date('2027-12-05'), rating: 4.8, description: 'Classical dance performances meet the sculptural grandeur and cultural heritage of Konark.', ...sampleMedia('https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('Beautiful performances in a remarkable heritage setting.', 4.8) },
];

const crafts = [
  { name: 'Channapatna Toys', category: 'Handicrafts', location: 'Channapatna', state: 'Karnataka', rating: 4.6, description: 'Discover the polished wooden toys and traditional lac-turnery craft made by Channapatna artisans.', ...sampleMedia('https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A delightful look at the craft process and the makers behind it.', 4.6) },
  { name: 'Pochampalli Handloom', category: 'Artisans', location: 'Bhoodan Pochampally', state: 'Telangana', rating: 4.8, description: 'Meet ikat weavers and explore the patterns, techniques and community traditions behind Pochampally textiles.', ...sampleMedia('https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('The artisans explained the weaving process with care and pride.', 4.8) },
  { name: 'National Museum', category: 'Museums', location: 'New Delhi', state: 'Delhi', rating: 4.7, description: 'Explore collections spanning Indian art, archaeology, manuscripts and the many histories of the subcontinent.', ...sampleMedia('https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A rewarding visit with a broad introduction to India’s artistic heritage.', 4.7) },
  { name: 'Blue Pottery Artisan Walk', category: 'Artisans', location: 'Jaipur', state: 'Rajasthan', rating: 4.8, description: 'Visit a Jaipur workshop to learn about blue pottery techniques, glazing and the craft families who keep them alive.', ...sampleMedia('https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A hands-on introduction to the craft and a chance to meet local makers.', 4.8) },
  { name: 'Indian Museum Kolkata', category: 'Museums', location: 'Kolkata', state: 'West Bengal', rating: 4.7, description: 'Spend time with collections of art, fossils, textiles and natural history in one of India’s landmark museums.', ...sampleMedia('https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A fascinating collection with enough variety for a full afternoon.', 4.7) },
];

const hiddenIndia = [
  { name: 'Ziro Valley', location: 'Ziro, Arunachal Pradesh', state: 'Arunachal Pradesh', region: 'North East', rating: 4.8, description: 'A highland valley known for its Apatani cultural landscape, village life and surrounding pine-covered hills.', ...sampleMedia('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('The valley’s quiet scenery and local culture make it feel truly special.', 4.8) },
  { name: 'Majuli Island', location: 'Majuli, Assam', state: 'Assam', region: 'North East', rating: 4.7, description: 'An island destination shaped by the Brahmaputra, with river landscapes and living satra traditions.', ...sampleMedia('https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A peaceful trip with a meaningful introduction to the island’s traditions.', 4.7) },
  { name: 'Gokarna', location: 'Gokarna, Karnataka', state: 'Karnataka', region: 'South India', rating: 4.8, description: 'A coastal escape of quiet beaches, temple streets and scenic walks along Karnataka’s shoreline.', ...sampleMedia('https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A lovely balance of coastal walks, local food and a slower pace.', 4.8) },
  { name: 'Tawang Monastery Trail', location: 'Tawang, Arunachal Pradesh', state: 'Arunachal Pradesh', region: 'North East', rating: 4.9, description: 'A mountain journey through monastery culture, high-altitude scenery and the warm hospitality of Arunachal Pradesh.', ...sampleMedia('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('The landscape is extraordinary and the cultural visits were deeply memorable.', 4.9) },
  { name: 'Dholavira Heritage Trail', location: 'Dholavira, Gujarat', state: 'Gujarat', region: 'West India', rating: 4.8, description: 'Explore the archaeological remains and stark salt-desert landscapes of this ancient Harappan site.', ...sampleMedia('https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=80'), ...sampleReview('A fascinating historic site in a striking, remote landscape.', 4.8) },
];

const heritageSites = [
  {
    name: 'Vittala Temple',
    location: 'Hampi, Karnataka',
    builtCentury: '15th century',
    rating: 4.8,
    reviewCount: 2300,
    summary:
      'The Vittala Temple is a 15th century architectural marvel of the Vijayanagara Empire, famous for its Stone Chariot, musical pillars and intricate carvings.',
    funFacts: [
      'Its musical pillars produce different musical notes when tapped.',
      'The iconic Stone Chariot is a UNESCO World Heritage Site landmark.',
    ],
  },
  {
    name: 'Amber Fort',
    location: 'Jaipur, Rajasthan',
    builtCentury: '16th century',
    rating: 4.7,
    reviewCount: 5400,
    summary:
      'Amber Fort is a hilltop fort built with pale yellow and pink sandstone, known for its artistic Hindu style elements and the mirrored Sheesh Mahal.',
    funFacts: ['The Sheesh Mahal can light up brilliantly from a single candle.'],
  },
  {
    name: 'Mysuru Palace',
    location: 'Mysuru, Karnataka',
    builtCentury: '20th century',
    rating: 4.8,
    reviewCount: 6100,
    summary:
      'The official residence of the Wadiyar dynasty, Mysuru Palace is famed for its Indo-Saracenic architecture and dazzling illumination during Dasara.',
    funFacts: ['It is lit up with nearly 100,000 bulbs on Sundays and festival days.'],
  },
];

const emergencyContacts = [
  { label: 'Police', number: '100', state: 'All India' },
  { label: 'Ambulance', number: '108', state: 'All India' },
  { label: 'Women Helpline', number: '181', state: 'All India' },
  { label: 'Tourist Helpline', number: '1363', state: 'All India' },
];

async function upsertCatalogueItems(Model, items) {
  await Model.bulkWrite(items.map((item) => ({
    updateOne: {
      filter: { name: item.name, location: item.location },
      update: { $set: item },
      upsert: true,
    },
  })));
}

async function seed() {
  await connectDB();

  const cataloguesOnly = process.argv.includes('--catalogues-only');
  if (!cataloguesOnly) {
    await Promise.all([
      HeritageSite.deleteMany({}),
      EmergencyContact.deleteMany({}),
    ]);
  }

  await Promise.all([
    upsertCatalogueItems(Hotel, hotels),
    upsertCatalogueItems(CultureStay, cultureStays),
    upsertCatalogueItems(Utsav, utsavEvents),
    upsertCatalogueItems(Craft, crafts),
    upsertCatalogueItems(HiddenIndia, hiddenIndia),
  ]);
  if (!cataloguesOnly) {
    await HeritageSite.insertMany(heritageSites);
    await EmergencyContact.insertMany(emergencyContacts);
  }

  console.log(cataloguesOnly
    ? 'Catalogue seed complete: listings added or updated; other collections were not changed.'
    : 'Seed complete: catalogue listings added or updated; heritage sites and emergency contacts refreshed.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
