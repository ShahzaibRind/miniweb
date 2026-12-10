
import 'dotenv/config';
import mongoose, { Types } from 'mongoose';

import { Person, PersonSchema } from '../people/person.schema.js';
import { Site, SiteSchema } from '../sites/site.schema.js';
import { Visit, VisitSchema } from '../visits/visit.schema.js';

const people = [
  { name: 'Alex Morgan' },
  { name: 'Sarah Chen' },
  { name: 'David Miller' },
  { name: 'Emma Wilson' },
];

const sites = [
  {
    address: 'ocean.zz',
    title: 'Ocean World',
    author: 'Alex Morgan',
    html: `<h1>Welcome to Ocean World</h1>
      <p>Oceans cover most of our planet and support incredible marine life.</p>
      <a href="coral.zz">Explore coral reefs</a>
      <a href="deepsea.zz">Discover the deep sea</a>
      <a href="climate.zz">Ocean and climate</a>`,
  },
  {
    address: 'coral.zz',
    title: 'Coral Reef Explorer',
    author: 'Sarah Chen',
    html: `<h1>Coral Reef Explorer</h1>
      <p>Coral reefs provide shelter to thousands of marine species.</p>
      <a href="ocean.zz">Back to Ocean World</a>
      <a href="wildlife.zz">Marine wildlife</a>
      <a href="conservation.zz">Reef conservation</a>`,
  },
  {
    address: 'deepsea.zz',
    title: 'The Deep Sea',
    author: 'Alex Morgan',
    html: `<h1>The Deep Sea</h1>
      <p>The deep ocean is a mysterious environment with unique ecosystems.</p>
      <a href="ocean.zz">Ocean World</a>
      <a href="research.zz">Ocean research</a>
      <a href="abyss.zz">Explore the abyss</a>`,
  },
  {
    address: 'climate.zz',
    title: 'Ocean Climate',
    author: 'David Miller',
    html: `<h1>Ocean and Climate</h1>
      <p>Oceans regulate global temperatures and influence weather patterns.</p>
      <a href="ocean.zz">Ocean World</a>
      <a href="conservation.zz">Protect our oceans</a>
      <a href="future.zz">Future of the oceans</a>`,
  },
  {
    address: 'wildlife.zz',
    title: 'Marine Wildlife',
    author: 'Sarah Chen',
    html: `<h1>Marine Wildlife</h1>
      <p>Whales, dolphins, turtles and countless other animals live in our seas.</p>
      <a href="coral.zz">Coral reefs</a>
      <a href="deepsea.zz">Deep sea life</a>
      <a href="ocean.zz">Ocean World</a>`,
  },
  {
    address: 'conservation.zz',
    title: 'Ocean Conservation',
    author: 'Emma Wilson',
    html: `<h1>Ocean Conservation</h1>
      <p>Reducing plastic pollution helps protect marine ecosystems.</p>
      <a href="climate.zz">Climate information</a>
      <a href="wildlife.zz">Marine wildlife</a>
      <a href="future.zz">Our future</a>`,
  },
  {
    address: 'research.zz',
    title: 'Ocean Research Center',
    author: 'David Miller',
    html: `<h1>Ocean Research Center</h1>
      <p>Scientists study currents, biodiversity and underwater ecosystems.</p>
      <a href="deepsea.zz">Deep sea</a>
      <a href="climate.zz">Climate research</a>
      <a href="missing.zz">Unknown research archive</a>`,
  },
  {
    address: 'future.zz',
    title: 'Future of Our Oceans',
    author: 'Emma Wilson',
    html: `<h1>Future of Our Oceans</h1>
      <p>Education and responsible action can create healthier oceans.</p>
      <a href="conservation.zz">Conservation</a>
      <a href="ocean.zz">Ocean World</a>
      <a href="missing.zz">Future archive</a>`,
  },
  {
    address: 'abyss.zz',
    title: 'Into the Abyss',
    author: 'Alex Morgan',
    html: `<h1>Into the Abyss</h1>
      <p>Exploration helps us understand the deepest parts of the ocean.</p>
      <a href="deepsea.zz">Deep sea</a>
      <a href="research.zz">Research center</a>
      <a href="ocean.zz">Ocean World</a>`,
  },
  {
    address: 'tides.zz',
    title: 'Understanding Tides',
    author: 'Sarah Chen',
    html: `<h1>Understanding Tides</h1>
      <p>Tides are influenced mainly by the gravitational forces of the moon and sun.</p>
      <a href="ocean.zz">Ocean World</a>
      <a href="climate.zz">Climate</a>
      <a href="missing.zz">Tidal archive</a>`,
  },
];

const trails = [
  {
    person: 'Alex Morgan',
    addresses: ['ocean.zz', 'coral.zz', 'wildlife.zz', 'conservation.zz', 'future.zz', 'ocean.zz'],
  },
  {
    person: 'Sarah Chen',
    addresses: ['ocean.zz', 'deepsea.zz', 'research.zz', 'abyss.zz', 'deepsea.zz'],
  },
  {
    person: 'David Miller',
    addresses: ['climate.zz', 'ocean.zz', 'tides.zz', 'climate.zz'],
  },
  {
    person: 'Emma Wilson',
    addresses: [
      'ocean.zz',
      'coral.zz',
      'deepsea.zz',
      'climate.zz',
      'wildlife.zz',
      'conservation.zz',
      'research.zz',
      'future.zz',
      'abyss.zz',
      'tides.zz',
      'ocean.zz',
    ],
  },
];

async function seed() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is missing from backend/.env');
  }

  await mongoose.connect(uri);

  const PersonModel =
    mongoose.models.Person ||
    mongoose.model(Person.name, PersonSchema);

  const SiteModel =
    mongoose.models.Site ||
    mongoose.model(Site.name, SiteSchema);

  const VisitModel =
    mongoose.models.Visit ||
    mongoose.model(Visit.name, VisitSchema);

  console.log('Connected to MongoDB');

  // Remove only this seed dataset.
  const seedNames = people.map((person) => person.name);
  const seedAddresses = sites.map((site) => site.address);

  const oldPeople = await PersonModel.find({
    name: { $in: seedNames },
  }).select('_id');

  const oldPersonIds = oldPeople.map((person) => person._id);

  await VisitModel.deleteMany({
    person: { $in: oldPersonIds },
  });

  await SiteModel.deleteMany({
    address: { $in: seedAddresses },
  });

  await PersonModel.deleteMany({
    name: { $in: seedNames },
  });

  // Create people.
  const createdPeople = await PersonModel.insertMany(people);

  const personMap = new Map(
    createdPeople.map((person) => [person.name, person._id]),
  );

  // Create websites.
  const siteDocuments = sites.map((site) => ({
    address: site.address,
    title: site.title,
    html: site.html,
    author: personMap.get(site.author),
  }));

  await SiteModel.insertMany(siteDocuments);

  // Create browsing history over approximately one hour.
  const baseTime = Date.now() - 60 * 60 * 1000;
  const visitDocuments: any[] = [];

  trails.forEach((trail, trailIndex) => {
    const personId = personMap.get(trail.person)!;

    trail.addresses.forEach((address, index) => {
      const minutesOffset =
        Math.floor((index / Math.max(trail.addresses.length - 1, 1)) * 60);

      const visitTime = new Date(baseTime + minutesOffset * 60 * 1000);

      const found = sites.some((site) => site.address === address);

      const navigationTypes = [
        'typed',
        'link',
        'link',
        'history',
        'link',
        'back',
        'forward',
      ];

      visitDocuments.push({
        person: personId,
        address,
        navigationType: navigationTypes[index % navigationTypes.length],
        found,
        createdAt: new Date(
          visitTime.getTime() + trailIndex * 1000,
        ),
        updatedAt: new Date(
          visitTime.getTime() + trailIndex * 1000,
        ),
      });
    });
  });

  await VisitModel.insertMany(visitDocuments);

  console.log('------------------------------');
  console.log('MiniWeb seed completed!');
  console.log(`People created: ${createdPeople.length}`);
  console.log(`Sites created: ${sites.length}`);
  console.log(`Visits created: ${visitDocuments.length}`);
  console.log('------------------------------');

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error);
  await mongoose.disconnect();
  process.exit(1);
});
