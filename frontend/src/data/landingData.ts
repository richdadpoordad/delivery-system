// ──────────────────────────────────────────────────────────────
// Static content for the landing page
// ──────────────────────────────────────────────────────────────

export const features = [
  {
    audience: 'Customers',
    icon: '🛍️',
    items: [
      'Browse hundreds of local vendors & restaurants',
      'Real-time GPS order tracking',
      'Multiple payment options – Telebirr, CBE, Chapa, Stripe & COD',
      'Order history & easy re-order',
      'Ratings & reviews',
    ],
  },
  {
    audience: 'Vendors',
    icon: '🏪',
    items: [
      'Easy store & product management dashboard',
      'Instant order notifications',
      'Analytics & sales reports',
      'Multi-category menu builder',
      'Promotional tools & discount codes',
    ],
  },
  {
    audience: 'Drivers',
    icon: '🚴',
    items: [
      'Smart delivery route optimisation',
      'Live earnings tracker',
      'Flexible working hours',
      'In-app navigation',
      'Weekly instant payouts',
    ],
  },
];

export const steps = [
  { step: 1, title: 'Order', description: 'Browse local vendors, add items to your cart, and place an order in seconds.' },
  { step: 2, title: 'Track', description: 'Watch your order in real-time on the map from kitchen to your door.' },
  { step: 3, title: 'Deliver', description: 'Our verified drivers bring your order fresh, fast, and on time.' },
];

export const paymentLogos = [
  { name: 'Telebirr',   file: '/logos/telebirr.svg',  alt: 'Telebirr mobile payment' },
  { name: 'CBE Birr',   file: '/logos/cbe.svg',        alt: 'CBE Birr payment' },
  { name: 'Chapa',      file: '/logos/chapa.svg',       alt: 'Chapa payment gateway' },
  { name: 'Stripe',     file: '/logos/stripe.svg',      alt: 'Stripe international payments' },
  { name: 'Cash',       file: '/icons/cash.svg',        alt: 'Cash on delivery' },
];

export const testimonials = [
  {
    name: 'Selam T.',
    role: 'Customer – Addis Ababa',
    avatar: '/images/avatar1.jpg',
    quote: 'Berry Delivery changed how I order food. The tracking feature is incredibly accurate!',
    rating: 5,
  },
  {
    name: 'Biruk A.',
    role: 'Restaurant Vendor',
    avatar: '/images/avatar2.jpg',
    quote: "Since joining Berry, our online orders have grown by 60%. The vendor dashboard is super easy to use.",
    rating: 5,
  },
  {
    name: 'Hiwot M.',
    role: 'Delivery Driver',
    avatar: '/images/avatar3.jpg',
    quote: 'The route optimisation saves me so much time. I can complete more deliveries and earn more every day.',
    rating: 5,
  },
];

export const faqs = [
  {
    question: 'Which cities does Berry Delivery operate in?',
    answer: 'We currently serve Addis Ababa, Dire Dawa, and Bahir Dar, with more cities launching soon.',
  },
  {
    question: 'What payment methods are accepted?',
    answer: 'We accept Telebirr, CBE Birr, Chapa, Stripe (international cards), and Cash on Delivery.',
  },
  {
    question: 'How do I become a vendor on Berry?',
    answer: 'Download the app, tap "Register as Vendor", fill in your store details, and our team will verify and activate your account within 24 hours.',
  },
  {
    question: 'How long does delivery take?',
    answer: 'Most orders are delivered within 30–45 minutes depending on distance and vendor preparation time.',
  },
  {
    question: 'Is there a minimum order amount?',
    answer: 'Minimum order amounts vary by vendor. You will see the minimum displayed on each store page before adding items.',
  },
  {
    question: 'How can I track my order?',
    answer: 'After placing an order you can follow the live map inside the app. You will also receive push notifications at each status change.',
  },
];

export const socialProofStats = [
  { value: '50,000+',  label: 'Happy Customers' },
  { value: '1,200+',   label: 'Vendor Partners' },
  { value: '800+',     label: 'Active Drivers' },
  { value: '4.8★',     label: 'Average Rating' },
];
