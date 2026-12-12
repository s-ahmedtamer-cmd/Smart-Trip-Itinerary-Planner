import { randomUUID } from 'node:crypto'
import { writeFileSync } from 'node:fs'
const dayIds = Array.from({ length: 6 }, () => randomUUID())
const days = dayIds.map((id, index) => ({ id, title: `Day ${index + 1} · Sample itinerary`, archived: false, version: 1, lastModifiedAt: new Date().toISOString() }))
const categories = ['Transit','Food','Sightseeing','Hotel','Shopping','Other']
const places = ['Explore historic streets','Local breakfast','Museum visit','Evening walk','Market discovery','Scenic viewpoint','Traditional lunch','Coffee break']
const activities = Array.from({ length: 520 }, (_, index) => ({ id: randomUUID(), dayId: dayIds[index % dayIds.length], title: `${places[index % places.length]} #${index + 1}`, notes: `Seeded sample activity ${index + 1} for performance testing.`, duration: 30 + (index % 8) * 15, cost: 50 + (index % 12) * 35, tags: [categories[index % categories.length]], version: 1, lastModifiedAt: new Date().toISOString() }))
const state = { trip: { name: 'Performance Test Trip', destination: 'Egypt', budget: 50000 }, days, activities, pending: [], syncStatus: 'Seeded locally', hydrated: true }
writeFileSync('seed-data.json', JSON.stringify(state, null, 2))
console.log(`Created ${activities.length} activities in seed-data.json. Import this data into localStorage using the browser console.`)