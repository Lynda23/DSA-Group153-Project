export const mockEvents = [
  {
    id: 'event-001',
    organizerId: 'organizer-001',
    title: 'Abuja Tech Summit 2027',
    description: 'A gathering of technology professionals, founders and innovators exploring the future of technology in Africa.',
    city: 'Abuja',
    venue: 'International Conference Centre',
    startsAt: '2027-02-20T09:00:00.000Z',
    status: 'published',
    tiers: [
      {
        id: 'tier-001',
        eventId: 'event-001',
        name: 'Regular',
        priceCents: 1500000,
        capacity: 200,
        sold: 85,
        seatsLeft: 115
      },
      {
        id: 'tier-002',
        eventId: 'event-001',
        name: 'VIP',
        priceCents: 3500000,
        capacity: 50,
        sold: 40,
        seatsLeft: 10
      }
    ]
  },
  {
    id: 'event-002',
    organizerId: 'organizer-002',
    title: 'Lagos Music and Arts Festival',
    description: 'Experience live performances, art exhibitions and unforgettable entertainment from talented Nigerian artists.',
    city: 'Lagos',
    venue: 'Tafawa Balewa Square',
    startsAt: '2027-03-15T14:00:00.000Z',
    status: 'published',
    tiers: [
      {
        id: 'tier-003',
        eventId: 'event-002',
        name: 'General Admission',
        priceCents: 1000000,
        capacity: 500,
        sold: 350,
        seatsLeft: 150
      },
      {
        id: 'tier-004',
        eventId: 'event-002',
        name: 'VIP',
        priceCents: 5000000,
        capacity: 100,
        sold: 100,
        seatsLeft: 0
      }
    ]
  },
  {
    id: 'event-003',
    organizerId: 'organizer-003',
    title: 'Port Harcourt Business Expo',
    description: 'Connect with entrepreneurs, investors and business leaders at this networking and business development event.',
    city: 'Port Harcourt',
    venue: 'Hotel Presidential',
    startsAt: '2027-04-10T10:00:00.000Z',
    status: 'published',
    tiers: [
      {
        id: 'tier-005',
        eventId: 'event-003',
        name: 'Standard',
        priceCents: 750000,
        capacity: 150,
        sold: 60,
        seatsLeft: 90
      },
      {
        id: 'tier-006',
        eventId: 'event-003',
        name: 'Premium',
        priceCents: 2000000,
        capacity: 40,
        sold: 15,
        seatsLeft: 25
      }
    ]
  },
  {
    id: 'event-004',
    organizerId: 'organizer-001',
    title: 'Enugu Startup and Innovation Forum',
    description: 'Discover emerging startups, learn from experienced founders and explore opportunities in the innovation ecosystem.',
    city: 'Enugu',
    venue: 'Amadeo Event Centre',
    startsAt: '2027-05-08T09:30:00.000Z',
    status: 'published',
    tiers: [
      {
        id: 'tier-007',
        eventId: 'event-004',
        name: 'Early Bird',
        priceCents: 500000,
        capacity: 100,
        sold: 100,
        seatsLeft: 0
      },
      {
        id: 'tier-008',
        eventId: 'event-004',
        name: 'Regular',
        priceCents: 1200000,
        capacity: 150,
        sold: 45,
        seatsLeft: 105
      }
    ]
  },
  {
    id: 'event-005',
    organizerId: 'organizer-002',
    title: 'Digital Skills and Career Conference',
    description: 'Build your professional network and learn practical skills for the changing digital workplace.',
    city: 'Lagos',
    venue: 'Landmark Centre',
    startsAt: '2027-06-12T08:00:00.000Z',
    status: 'published',
    tiers: [
      {
        id: 'tier-009',
        eventId: 'event-005',
        name: 'Standard',
        priceCents: 1000000,
        capacity: 300,
        sold: 120,
        seatsLeft: 180
      },
      {
        id: 'tier-010',
        eventId: 'event-005',
        name: 'VIP',
        priceCents: 2500000,
        capacity: 50,
        sold: 20,
        seatsLeft: 30
      }
    ]
  }
];