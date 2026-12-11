// Every client site on the page comes from this list.
// Images live in public/work/<id>.webp (1100 x 687) and public/work/ring/<id>.webp (512 x 320).
// platform: 'WordPress' | 'Laravel' | 'HTML and JavaScript'
// team: true means the site was built together with colleagues.
// color: puts the site in the large cards at the top of the work section, on that background.
export const projects = [
  { id: 'tradelify', color: '#2b0b70', name: 'Tradelify', sector: 'Clothing shop, UK', platform: 'Laravel', team: true, url: 'https://tradelify.co.uk/', tech: ['Laravel', 'JavaScript', 'CSS'], text: 'Online clothing shop with categories, product search, a wishlist and a cart.' },
  { id: 'helpers-now', color: '#04513a', name: 'Helpers Now', sector: 'Cleaning service, London', platform: 'WordPress', team: true, url: 'https://helpersnow.co.uk/', tech: ['WordPress', 'Bootstrap', 'GSAP'], text: 'Home and office cleaning company. Visitors start a booking with their postcode.' },
  { id: 'restore-minds', color: '#1d5675', name: 'Restore Minds', sector: 'Mental health clinic, US', platform: 'WordPress', url: 'https://restore-minds.com/', tech: ['WordPress'], text: 'Behavioural health clinic with pages for services, conditions treated and the care team, plus consultation booking.' },
  { id: 's-hotel-group', color: '#643a12', name: 'S Hotel Group', sector: 'Hotels, Dubai', platform: 'WordPress', team: true, url: 'https://www.s-hotelgroup.com/', tech: ['WordPress', 'Bootstrap', 'jQuery'], text: 'Group site with a video header and a switcher between its hotels and holiday homes.' },
  { id: 'greater-lakewood', color: '#0b4068', name: 'Greater Lakewood', sector: 'Classified ads, US', platform: 'Laravel', team: true, url: 'https://greaterlakewood.com/', tech: ['Laravel', 'Bootstrap', 'jQuery'], text: 'Local classifieds where people search and post ads for jobs, rentals and services.' },
  { id: 'hardbody-way', color: '#2a2c33', name: 'Hardbody Way', sector: 'Personal training', platform: 'WordPress', url: 'https://hardbodyway.com/', tech: ['WordPress', 'WooCommerce'], text: 'Personal training and nutrition coaching, with offers and online booking.' },
  { id: 'sigma-plus-hotels', name: 'Sigma Plus Hotels', sector: 'Suites, Brighton', platform: 'WordPress', team: true, url: 'https://sigmaplushotels.co.uk/', tech: ['WordPress', 'Elementor', 'jQuery'], text: 'Regency Square Suites on the Brighton seafront: suites, gallery, location and booking.' },
  { id: 'tally-express-shuttle', name: 'Tally Express Shuttle', sector: 'Transport, Florida', platform: 'WordPress', url: 'https://tallyexpshuttle.com/', tech: ['WordPress', 'Elementor'], text: 'Shuttle service from Tallahassee. Travellers pick a route and date and search for a ticket.' },
  { id: 's19-hotel', name: 'S19 Hotel Al Jaddaf', sector: 'Hotel, Dubai', platform: 'HTML and JavaScript', team: true, url: 'https://www.s19hotels.com/', tech: ['HTML', 'CSS', 'Bootstrap', 'jQuery'], text: 'Hotel near Dubai Creek with rooms, dining, offers, a gallery and online booking.' },
  { id: 'power-car-sales', name: 'Power Car Sales', sector: 'Car dealer, Luton', platform: 'WordPress', url: 'https://powercarsalesltd.co.uk/', tech: ['WordPress'], text: 'Used car and van dealer with vehicle listings, finance quotes and a sell-your-car page.' },
  { id: 'no-judgment-media', name: 'No Judgment Media', sector: 'Film and coaching', platform: 'WordPress', team: true, url: 'https://nojudgmentmedia.org/', tech: ['WordPress', 'Elementor', 'jQuery'], text: 'Film production and coaching for writers, with trailers, services and a blog.' },
  { id: 'hearts-of-compassion', name: 'Hearts of Compassion', sector: 'Care provider', platform: 'WordPress', url: 'https://heartsofcompassionllc.org/', tech: ['WordPress', 'Custom theme'], text: 'Care provider with service pages, reviews and an enquiry form for families.' },
  { id: 'fargo-brothers', name: 'Fargo Brothers', sector: 'Classic rock band', platform: 'WordPress', team: true, url: 'https://fargobrothers.com/', tech: ['WordPress', 'Elementor', 'jQuery'], text: 'Band site with a show schedule, song list, gallery, merchandise and bookings.' },
  { id: 'opulent-tourz', name: 'Opulent Tourz', sector: 'Private transport', platform: 'WordPress', url: 'https://opulenttourz.com/', tech: ['WordPress'], text: 'Luxury vehicle hire for events, airport transfers and nights out, with packages and booking.' },
  { id: 'mindweb', name: 'MindWeb', sector: 'Wellness, UK', platform: 'HTML and JavaScript', team: true, url: 'https://mindweb.uk/', tech: ['HTML', 'CSS', 'Bootstrap', 'JavaScript'], text: 'Landing page that sends visitors to two wellness products, MetaMind and MindMend.' },
  { id: 'eam-construction', name: 'EAM Construction', sector: 'Builders, Yorkshire', platform: 'WordPress', url: 'https://eamconstructionltd.designvation.com/', tech: ['WordPress'], text: 'Building company with services, past projects, its process and a quote form.' },
  { id: 'universal-auto-truck', name: 'Universal Auto and Truck Repair', sector: 'Mobile mechanics, US', platform: 'WordPress', team: true, url: 'https://universalautoandtruckrepair.com/', tech: ['WordPress', 'Elementor', 'Tailwind CSS'], text: 'Mobile truck and fleet repair with service pages and online booking.' },
  { id: 'sakura-holistic', name: 'Sakura Holistic Therapies', sector: 'Therapies, Poole', platform: 'WordPress', url: 'https://sakuraholistictherapies.co.uk/', tech: ['WordPress'], text: 'Private therapy cabin with treatments, training, reviews and enquiries.' },
  { id: 's-hotels-international', name: 'S Hotels International', sector: 'Hotel and rentals, Dubai', platform: 'HTML and JavaScript', team: true, url: 'https://www.s-hotelsinternational.com/', tech: ['HTML', 'CSS', 'Bootstrap', 'jQuery'], text: 'The S Hotel Al Barsha: rooms, long stays, dining, events and a booking bar.' },
  { id: 'infosec-ai', name: 'InfoSecAI', sector: 'Information security', platform: 'WordPress', url: 'https://infosecai.designvation.com/', tech: ['WordPress'], text: 'Security advisory firm with services, sectors, articles and consultation requests.' },
]

export const featured = projects.filter((p) => p.color)
export const others = projects.filter((p) => !p.color)

export const codeProjects = [
  { id: 'moodmusic', name: 'MoodMusic', tech: 'Laravel, MySQL, YouTube API', url: 'https://github.com/mushtaqahmad12/MoodMusic', text: 'Pick a mood and get songs to match. Users can search, play tracks and save playlists.' },
  { id: 'crm', name: 'CRM system', tech: 'React, Tailwind CSS', url: 'https://github.com/mushtaqahmad12/CRM', text: 'Admins assign work and staff move it from new to done. Each role has its own login and dashboard.' },
  { id: 'crud', name: 'Stock manager', tech: 'PHP, MySQL, Bootstrap', url: 'https://github.com/mushtaqahmad12/CRUD-', text: 'Add, edit, search and delete products, and import or export the list in Excel.' },
  { id: 'soundblast', name: 'SoundBlast', tech: 'HTML, CSS, JavaScript', url: 'https://github.com/mushtaqahmad12/SoundBlast', text: 'Music site with trending songs, top artists, a gallery and album downloads.' },
]
