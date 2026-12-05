import { getCollections, getNextSequence } from './index.js';
import { hashPassword } from '../lib/auth.js';

interface SeedCategory {
  code: string;
  slug: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  icon: string;
  sortOrder: number;
  occupations: Array<{
    slug: string;
    nameEn: string;
    nameHi: string;
    keywords: string;
    isPopular?: boolean;
  }>;
}

const SEED_CATEGORIES: SeedCategory[] = [
  {
    code: 'A',
    slug: 'home-services',
    nameEn: 'Home Services',
    nameHi: 'घरेलू सेवाएं',
    descriptionEn: 'Trusted technicians, repair experts, and household helpers at your doorstep.',
    descriptionHi: 'आपके घर के लिए विश्वसनीय तकनीशियन, रिपेयर विशेषज्ञ और घरेलू सहायक।',
    icon: 'Home',
    sortOrder: 1,
    occupations: [
      { slug: 'electrician', nameEn: 'Electrician', nameHi: 'बिजली मिस्त्री', keywords: 'bijli mistri, wiring, fan, switchboard, inverter, बिजली मिस्त्री', isPopular: true },
      { slug: 'plumber', nameEn: 'Plumber', nameHi: 'प्लंबर', keywords: 'nal mistri, pipe fitting, tap repair, leakage, पानी नल, प्लंबर', isPopular: true },
      { slug: 'carpenter', nameEn: 'Carpenter', nameHi: 'बढ़ई', keywords: 'badhai, furniture, wood work, door repair, बढ़ई', isPopular: true },
      { slug: 'painter', nameEn: 'Painter', nameHi: 'पेंटर', keywords: 'wall painting, putty, whitewash, रंग रोगन, पेंटर', isPopular: true },
      { slug: 'ac-technician', nameEn: 'AC Technician', nameHi: 'एसी तकनीशियन', keywords: 'air conditioner, ac repair, gas refill, servicing, एसी मिस्त्री', isPopular: true },
      { slug: 'refrigerator-repairer', nameEn: 'Refrigerator Repairer', nameHi: 'फ्रिज रिपेयरर', keywords: 'fridge repair, cooling, compressor, फ्रिज मिस्त्री' },
      { slug: 'washing-machine-repairer', nameEn: 'Washing Machine Repairer', nameHi: 'वॉशिंग मशीन रिपेयरर', keywords: 'washing machine service, motor repair, वॉशिंग मशीन' },
      { slug: 'house-cleaner', nameEn: 'House Cleaner', nameHi: 'घर की सफाई कर्मी', keywords: 'deep cleaning, bathroom cleaning, sofa cleaning, सफाई' },
      { slug: 'gardener', nameEn: 'Gardener', nameHi: 'माली', keywords: 'mali, lawn care, plants, terrace garden, माली' },
      { slug: 'cook', nameEn: 'Cook', nameHi: 'रसोइया', keywords: 'rasoiya, khana banane wala, home chef, tiffin, रसोइया', isPopular: true },
      { slug: 'maid', nameEn: 'Maid', nameHi: 'घरेलू सहायिका', keywords: 'bai, house help, domestic worker, झाड़ू पोंछा, सहायिका' },
      { slug: 'babysitter', nameEn: 'Babysitter', nameHi: 'बेबीसिटर', keywords: 'nanny, child care, aaya, बच्चों की देखभाल' },
      { slug: 'driver', nameEn: 'Driver', nameHi: 'ड्राइवर / चालक', keywords: 'chalak, personal driver, car driver, चालक', isPopular: true },
      { slug: 'security-guard', nameEn: 'Security Guard', nameHi: 'सुरक्षा गार्ड', keywords: 'watchman, chowkidar, gatekeeper, सुरक्षा गार्ड', isPopular: true },
      { slug: 'pest-control-worker', nameEn: 'Pest Control Worker', nameHi: 'पेस्ट कंट्रोल वर्कर', keywords: 'termite, cockroach, sanitization, कीट नियंत्रण' },
    ],
  },
  {
    code: 'B',
    slug: 'construction-labour',
    nameEn: 'Construction & Labour',
    nameHi: 'निर्माण एवं श्रम सेवाएं',
    descriptionEn: 'Skilled masons, engineers, contractors, and interior renovation specialists.',
    descriptionHi: 'कुशल राजमिस्त्री, इंजीनियर, ठेकेदार और इंटीरियर नवीनीकरण विशेषज्ञ।',
    icon: 'HardHat',
    sortOrder: 2,
    occupations: [
      { slug: 'mason', nameEn: 'Mason', nameHi: 'राजमिस्त्री', keywords: 'rajmistri, brickwork, plaster, concrete, राजमिस्त्री' },
      { slug: 'construction-worker', nameEn: 'Construction Worker', nameHi: 'निर्माण मजदूर', keywords: 'mazdoor, helper, building labour, मजदूर' },
      { slug: 'welder', nameEn: 'Welder', nameHi: 'वेल्डर', keywords: 'iron gate, grill, fabrication, वेल्डिंग' },
      { slug: 'tile-fitter', nameEn: 'Tile Fitter', nameHi: 'टाइल फिटर', keywords: 'marble, granite, flooring, टाइल मिस्त्री' },
      { slug: 'roofer', nameEn: 'Roofer', nameHi: 'छत मिस्त्री', keywords: 'waterproofing, tin shed, roof repair, छत मरम्मत' },
      { slug: 'labour-contractor', nameEn: 'Labour Contractor', nameHi: 'लेबर ठेकेदार', keywords: 'thekedar, workforce supply, ठेकेदार' },
      { slug: 'excavator-operator', nameEn: 'Excavator Operator', nameHi: 'एक्सकेवेटर ऑपरेटर', keywords: 'jcb operator, earthmoving, जेसीबी चालक' },
      { slug: 'crane-operator', nameEn: 'Crane Operator', nameHi: 'क्रेन ऑपरेटर', keywords: 'heavy lifting, tower crane, क्रेन चालक' },
      { slug: 'interior-designer', nameEn: 'Interior Designer', nameHi: 'इंटीरियर डिज़ाइनर', keywords: 'modular kitchen, false ceiling, home decor, इंटीरियर' },
      { slug: 'architect', nameEn: 'Architect', nameHi: 'वास्तुकार (आर्किटेक्ट)', keywords: 'naksha, building plan, map design, वास्तुकार' },
      { slug: 'civil-engineer', nameEn: 'Civil Engineer', nameHi: 'सिविल इंजीनियर', keywords: 'structural inspection, construction estimation, सिविल इंजीनियर' },
      { slug: 'site-supervisor', nameEn: 'Site Supervisor', nameHi: 'साइट सुपरवाइज़र', keywords: 'site manager, project supervision, सुपरवाइज़र' },
    ],
  },
  {
    code: 'C',
    slug: 'education-training',
    nameEn: 'Education & Training',
    nameHi: 'शिक्षा एवं प्रशिक्षण',
    descriptionEn: 'Qualified tutors, school teachers, music & dance mentors, and skill trainers.',
    descriptionHi: 'योग्य ट्यूटर, स्कूल शिक्षक, संगीत-नृत्य गुरु और कौशल प्रशिक्षक।',
    icon: 'GraduationCap',
    sortOrder: 3,
    occupations: [
      { slug: 'school-teacher', nameEn: 'School Teacher', nameHi: 'स्कूल शिक्षक', keywords: 'shikshak, adhyapak, cbse, icse, शिक्षक', isPopular: true },
      { slug: 'college-professor', nameEn: 'College Professor', nameHi: 'कॉलेज प्रोफेसर', keywords: 'lecturer, faculty, degree coaching, प्रोफेसर' },
      { slug: 'home-tutor', nameEn: 'Home Tutor', nameHi: 'होम ट्यूटर', keywords: 'private tuition, maths science tutor, घर पर ट्यूशन' },
      { slug: 'online-tutor', nameEn: 'Online Tutor', nameHi: 'ऑनलाइन ट्यूटर', keywords: 'live classes, exam prep, ऑनलाइन पढ़ाई' },
      { slug: 'computer-teacher', nameEn: 'Computer Teacher', nameHi: 'कंप्यूटर शिक्षक', keywords: 'ms office, tally, coding classes, कंप्यूटर शिक्षा' },
      { slug: 'dance-teacher', nameEn: 'Dance Teacher', nameHi: 'नृत्य शिक्षक', keywords: 'choreographer, kathak, bollywood dance, डांस टीचर' },
      { slug: 'music-teacher', nameEn: 'Music Teacher', nameHi: 'संगीत शिक्षक', keywords: 'guitar, tabla, classical vocal, संगीत गुरु' },
      { slug: 'yoga-instructor', nameEn: 'Yoga Instructor', nameHi: 'योग प्रशिक्षक', keywords: 'pranayama, meditation, home yoga, योग गुरु' },
      { slug: 'language-trainer', nameEn: 'Language Trainer', nameHi: 'भाषा प्रशिक्षक', keywords: 'spoken english, hindi, ielts, भाषा प्रशिक्षण' },
      { slug: 'coaching-teacher', nameEn: 'Coaching Teacher', nameHi: 'कोचिंग शिक्षक', keywords: 'neet, jee, ssc, upsc, कोचिंग' },
    ],
  },
  {
    code: 'D',
    slug: 'medical-healthcare',
    nameEn: 'Medical & Healthcare',
    nameHi: 'चिकित्सा एवं स्वास्थ्य सेवाएं',
    descriptionEn: 'Doctors, nurses, physiotherapists, caregivers, and diagnostic support.',
    descriptionHi: 'डॉक्टर, नर्स, फिजियोथेरेपिस्ट, देखभालकर्ता और लैब सहायता।',
    icon: 'Stethoscope',
    sortOrder: 4,
    occupations: [
      { slug: 'doctor', nameEn: 'Doctor', nameHi: 'डॉक्टर / चिकित्सक', keywords: 'physician, mbbs, home visit doctor, चिकित्सक', isPopular: true },
      { slug: 'dentist', nameEn: 'Dentist', nameHi: 'दंत चिकित्सक', keywords: 'dental care, teeth cleaning, rct, दांतों के डॉक्टर' },
      { slug: 'nurse', nameEn: 'Nurse', nameHi: 'नर्स', keywords: 'home nursing, injection, patient care, नर्स' },
      { slug: 'pharmacist', nameEn: 'Pharmacist', nameHi: 'फार्मासिस्ट', keywords: 'medicine delivery, chemist, दवाई' },
      { slug: 'physiotherapist', nameEn: 'Physiotherapist', nameHi: 'फिजियोथेरेपिस्ट', keywords: 'back pain, rehab, home physiotherapy, फिजियोथेरेपी' },
      { slug: 'laboratory-technician', nameEn: 'Laboratory Technician', nameHi: 'लैब तकनीशियन', keywords: 'blood test, home sample collection, जांच' },
      { slug: 'ambulance-driver', nameEn: 'Ambulance Driver', nameHi: 'एम्बुलेंस चालक', keywords: 'emergency transport, patient transfer, एम्बुलेंस' },
      { slug: 'medical-assistant', nameEn: 'Medical Assistant', nameHi: 'चिकित्सा सहायक', keywords: 'clinic assistant, dressing, compounder' },
      { slug: 'caregiver', nameEn: 'Caregiver', nameHi: 'देखभालकर्ता (केयरटेकर)', keywords: 'elderly care, senior citizen care, बुजुर्ग देखभाल' },
      { slug: 'veterinary-doctor', nameEn: 'Veterinary Doctor', nameHi: 'पशु चिकित्सक', keywords: 'vet, pet doctor, dog vaccination, पशु डॉक्टर' },
    ],
  },
  {
    code: 'E',
    slug: 'office-corporate',
    nameEn: 'Office & Corporate Jobs',
    nameHi: 'कार्यालय एवं कॉर्पोरेट सेवाएं',
    descriptionEn: 'Accountants, operators, HR executives, and business support specialists.',
    descriptionHi: 'अकाउंटेंट, डेटा ऑपरेटर, एचआर और कार्यालय सहायता विशेषज्ञ।',
    icon: 'Building2',
    sortOrder: 5,
    occupations: [
      { slug: 'accountant', nameEn: 'Accountant', nameHi: 'अकाउंटेंट (लेखाकार)', keywords: 'tally, gst filing, bookkeeping, मुनीम, लेखाकार' },
      { slug: 'data-entry-operator', nameEn: 'Data Entry Operator', nameHi: 'डेटा एंट्री ऑपरेटर', keywords: 'excel, typing, back office, डेटा एंट्री' },
      { slug: 'receptionist', nameEn: 'Receptionist', nameHi: 'रिसेप्शनिस्ट', keywords: 'front desk, caller support, स्वागतकर्ता' },
      { slug: 'office-assistant', nameEn: 'Office Assistant', nameHi: 'ऑफिस असिस्टेंट', keywords: 'peon, office boy, filing, कार्यालय सहायक' },
      { slug: 'hr-executive', nameEn: 'HR Executive', nameHi: 'एचआर एग्जीक्यूटिव', keywords: 'recruitment, payroll, hiring, मानव संसाधन' },
      { slug: 'manager', nameEn: 'Manager', nameHi: 'प्रबंधक (मैनेजर)', keywords: 'operations manager, branch manager, प्रबंधक' },
      { slug: 'marketing-executive', nameEn: 'Marketing Executive', nameHi: 'मार्केटिंग एग्जीक्यूटिव', keywords: 'promotions, field marketing, प्रचार' },
      { slug: 'sales-executive', nameEn: 'Sales Executive', nameHi: 'सेल्स एग्जीक्यूटिव', keywords: 'business development, b2b sales, बिक्री' },
      { slug: 'computer-operator', nameEn: 'Computer Operator', nameHi: 'कंप्यूटर ऑपरेटर', keywords: 'hindi typing, documentation, कंप्यूटर ऑपरेटर' },
      { slug: 'customer-support-executive', nameEn: 'Customer Support Executive', nameHi: 'कस्टमर सपोर्ट एग्जीक्यूटिव', keywords: 'helpdesk, call support, ग्राहक सेवा' },
      { slug: 'business-consultant', nameEn: 'Business Consultant', nameHi: 'बिज़नेस सलाहकार', keywords: 'startup mentor, strategy, व्यापार सलाहकार' },
    ],
  },
  {
    code: 'F',
    slug: 'transportation-delivery',
    nameEn: 'Transportation & Delivery',
    nameHi: 'परिवहन एवं डिलीवरी',
    descriptionEn: 'Verified drivers, parcel couriers, fleet contractors, and logistics experts.',
    descriptionHi: 'सत्यापित वाहन चालक, डिलीवरी पार्टनर और लॉजिस्टिक्स विशेषज्ञ।',
    icon: 'Truck',
    sortOrder: 6,
    occupations: [
      { slug: 'car-driver', nameEn: 'Car Driver', nameHi: 'कार चालक', keywords: 'chauffeur, outstation driver, कार ड्राइवर' },
      { slug: 'truck-driver', nameEn: 'Truck Driver', nameHi: 'ट्रक चालक', keywords: 'heavy vehicle, commercial transport, ट्रक ड्राइवर' },
      { slug: 'bus-driver', nameEn: 'Bus Driver', nameHi: 'बस चालक', keywords: 'school bus, tourist bus, बस ड्राइवर' },
      { slug: 'taxi-driver', nameEn: 'Taxi Driver', nameHi: 'टैक्सी चालक', keywords: 'cab service, airport pickup, टैक्सी' },
      { slug: 'auto-driver', nameEn: 'Auto Driver', nameHi: 'ऑटो चालक', keywords: 'rickshaw, local commute, ऑटो' },
      { slug: 'delivery-boy', nameEn: 'Delivery Boy', nameHi: 'डिलीवरी बॉय', keywords: 'parcel pickup, bike rider, डिलीवरी' },
      { slug: 'courier-agent', nameEn: 'Courier Agent', nameHi: 'कूरियर एजेंट', keywords: 'dispatch, parcel service, डाक सेवा' },
      { slug: 'logistics-manager', nameEn: 'Logistics Manager', nameHi: 'लॉजिस्टिक्स मैनेजर', keywords: 'warehouse, supply chain, माल परिवहन' },
      { slug: 'transport-contractor', nameEn: 'Transport Contractor', nameHi: 'ट्रांसपोर्ट ठेकेदार', keywords: 'packers movers, tempo service, ट्रांसपोर्ट' },
    ],
  },
  {
    code: 'G',
    slug: 'beauty-personal-care',
    nameEn: 'Beauty & Personal Care',
    nameHi: 'सौंदर्य एवं व्यक्तिगत देखभाल',
    descriptionEn: 'Salon stylists, bridal makeup artists, mehndi artists, and fitness trainers.',
    descriptionHi: 'सैलून स्टाइलिस्ट, ब्राइडल मेकअप, मेहंदी कलाकार और फिटनेस ट्रेनर।',
    icon: 'Sparkles',
    sortOrder: 7,
    occupations: [
      { slug: 'barber', nameEn: 'Barber', nameHi: 'नाई (बार्बर)', keywords: 'haircut, shaving, men grooming, नाई' },
      { slug: 'hair-stylist', nameEn: 'Hair Stylist', nameHi: 'हेयर स्टाइलिस्ट', keywords: 'hair spa, coloring, keratin, हेयर स्टाइलिस्ट' },
      { slug: 'makeup-artist', nameEn: 'Makeup Artist', nameHi: 'मेकअप आर्टिस्ट', keywords: 'bridal makeup, party look, दुल्हन मेकअप' },
      { slug: 'beautician', nameEn: 'Beautician', nameHi: 'ब्यूटीशियन', keywords: 'facial, threading, waxing, ब्यूटी पार्लर' },
      { slug: 'mehndi-artist', nameEn: 'Mehndi Artist', nameHi: 'मेहंदी कलाकार', keywords: 'bridal henna, wedding mehndi, मेहंदी' },
      { slug: 'spa-therapist', nameEn: 'Spa Therapist', nameHi: 'स्पा थेरेपिस्ट', keywords: 'massage, wellness, aromatherapy, स्पा' },
      { slug: 'fitness-trainer', nameEn: 'Fitness Trainer', nameHi: 'फिटनेस ट्रेनर', keywords: 'gym coach, weight loss, व्यायाम प्रशिक्षक' },
      { slug: 'personal-trainer', nameEn: 'Personal Trainer', nameHi: 'पर्सनल ट्रेनर', keywords: 'home workout, strength coaching, पर्सनल कोच' },
    ],
  },
  {
    code: 'H',
    slug: 'food-hospitality',
    nameEn: 'Food & Hospitality',
    nameHi: 'खानपान एवं आतिथ्य सेवाएं',
    descriptionEn: 'Chefs, caterers, bakers, restaurant managers, and hospitality staff.',
    descriptionHi: 'शेफ, कैटरिंग स्टाफ, बेकर, होटल प्रबंधक और हाउसकीपिंग कर्मचारी।',
    icon: 'UtensilsCrossed',
    sortOrder: 8,
    occupations: [
      { slug: 'chef', nameEn: 'Chef', nameHi: 'मुख्य शेफ', keywords: 'halwai, executive chef, multi cuisine, शेफ' },
      { slug: 'hospitality-cook', nameEn: 'Cook (Commercial)', nameHi: 'कमर्शियल रसोइया', keywords: 'canteen cook, party cook, हलवाई' },
      { slug: 'waiter', nameEn: 'Waiter', nameHi: 'वेटर / सेवाकर्मी', keywords: 'steward, event server, वेटर' },
      { slug: 'restaurant-manager', nameEn: 'Restaurant Manager', nameHi: 'रेस्टोरेंट मैनेजर', keywords: 'dining operations, cafe manager' },
      { slug: 'catering-staff', nameEn: 'Catering Staff', nameHi: 'कैटरिंग स्टाफ', keywords: 'wedding catering, buffet service, कैटरिंग' },
      { slug: 'kitchen-helper', nameEn: 'Kitchen Helper', nameHi: 'किचन हेल्पर', keywords: 'prep cook, dishwashing, रसोई सहायक' },
      { slug: 'hotel-manager', nameEn: 'Hotel Manager', nameHi: 'होटल मैनेजर', keywords: 'guest relations, resort manager, होटल प्रबंधक' },
      { slug: 'housekeeping-staff', nameEn: 'Housekeeping Staff', nameHi: 'हाउसकीपिंग स्टाफ', keywords: 'janitor, office cleaning, हाउसकीपिंग', isPopular: true },
      { slug: 'baker', nameEn: 'Baker', nameHi: 'बेकर (केक विशेषज्ञ)', keywords: 'custom cake, pastry, bakery, बेकरी' },
      { slug: 'food-delivery-worker', nameEn: 'Food Delivery Worker', nameHi: 'फूड डिलीवरी कर्मी', keywords: 'tiffin delivery, restaurant rider' },
    ],
  },
  {
    code: 'I',
    slug: 'technology-digital',
    nameEn: 'Technology & Digital Services',
    nameHi: 'तकनीकी एवं डिजिटल सेवाएं',
    descriptionEn: 'Web & software developers, designers, IT technicians, and digital marketers.',
    descriptionHi: 'वेब और सॉफ्टवेयर डेवलपर, डिज़ाइनर, कंप्यूटर तकनीशियन और डिजिटल मार्केटर।',
    icon: 'Laptop',
    sortOrder: 9,
    occupations: [
      { slug: 'web-developer', nameEn: 'Web Developer', nameHi: 'वेब डेवलपर', keywords: 'website, react, ecommerce, wordpress, वेबसाइट' },
      { slug: 'software-developer', nameEn: 'Software Developer', nameHi: 'सॉफ्टवेयर डेवलपर', keywords: 'mobile app, full stack, api, सॉफ्टवेयर' },
      { slug: 'graphic-designer', nameEn: 'Graphic Designer', nameHi: 'ग्राफिक डिज़ाइनर', keywords: 'logo, brochure, poster, branding' },
      { slug: 'video-editor', nameEn: 'Video Editor', nameHi: 'वीडियो एडिटर', keywords: 'reels, youtube editing, wedding video' },
      { slug: 'tech-photographer', nameEn: 'Photographer', nameHi: 'फ़ोटोग्राफ़र', keywords: 'product shoot, corporate portrait, फ़ोटो' },
      { slug: 'digital-marketer', nameEn: 'Digital Marketer', nameHi: 'डिजिटल मार्केटर', keywords: 'google ads, meta ads, lead generation' },
      { slug: 'seo-expert', nameEn: 'SEO Expert', nameHi: 'एसईओ विशेषज्ञ', keywords: 'search ranking, local seo, google business' },
      { slug: 'social-media-manager', nameEn: 'Social Media Manager', nameHi: 'सोशल मीडिया मैनेजर', keywords: 'instagram, content calendar, ब्रांडिंग' },
      { slug: 'computer-technician', nameEn: 'Computer Technician', nameHi: 'कंप्यूटर तकनीशियन', keywords: 'laptop repair, it support, windows install, कंप्यूटर मिस्त्री', isPopular: true },
      { slug: 'it-support-technician', nameEn: 'IT Support Technician', nameHi: 'आईटी सपोर्ट तकनीशियन', keywords: 'network, wifi, cctv, printer repair' },
      { slug: 'mobile-repair-technician', nameEn: 'Mobile Repair Technician', nameHi: 'मोबाइल रिपेयर तकनीशियन', keywords: 'screen replacement, battery, phone repair, मोबाइल मिस्त्री' },
      { slug: 'data-analyst', nameEn: 'Data Analyst', nameHi: 'डेटा विश्लेषक', keywords: 'power bi, sql, dashboards, रिपोर्टिंग' },
    ],
  },
  {
    code: 'J',
    slug: 'agriculture-farming',
    nameEn: 'Agriculture & Farming',
    nameHi: 'कृषि एवं पशुपालन',
    descriptionEn: 'Farmers, dairy & poultry specialists, irrigation experts, and farm supervisors.',
    descriptionHi: 'किसान, डेयरी व पशुपालन विशेषज्ञ, सिंचाई तकनीशियन और फार्म सुपरवाइज़र।',
    icon: 'Sprout',
    sortOrder: 10,
    occupations: [
      { slug: 'farmer', nameEn: 'Farmer', nameHi: 'किसान', keywords: 'kheti, organic farming, crop advisor, किसान' },
      { slug: 'agricultural-labourer', nameEn: 'Agricultural Labourer', nameHi: 'कृषि श्रमिक', keywords: 'harvesting, sowing, farm help, खेत मजदूर' },
      { slug: 'tractor-driver', nameEn: 'Tractor Driver', nameHi: 'ट्रैक्टर चालक', keywords: 'ploughing, rotavator, ट्रैक्टर' },
      { slug: 'dairy-farmer', nameEn: 'Dairy Farmer', nameHi: 'डेयरी किसान', keywords: 'milk supply, cattle care, डेयरी' },
      { slug: 'poultry-farmer', nameEn: 'Poultry Farmer', nameHi: 'मुर्गी पालन विशेषज्ञ', keywords: 'poultry farm, hatchery, मुर्गी पालन' },
      { slug: 'agri-gardener', nameEn: 'Nursery & Plantation Gardener', nameHi: 'नर्सरी एवं बागवानी माली', keywords: 'saplings, orchard, फल बागवानी' },
      { slug: 'irrigation-technician', nameEn: 'Irrigation Technician', nameHi: 'सिंचाई तकनीशियन', keywords: 'drip irrigation, sprinkler, borewell pump, सिंचाई' },
      { slug: 'farm-supervisor', nameEn: 'Farm Supervisor', nameHi: 'फार्म सुपरवाइज़र', keywords: 'agronomy, estate management, फार्म प्रबंधन' },
    ],
  },
  {
    code: 'K',
    slug: 'business-professional',
    nameEn: 'Business & Professional Services',
    nameHi: 'व्यापार एवं पेशेवर सेवाएं',
    descriptionEn: 'Lawyers, chartered accountants, tax advisors, and real estate consultants.',
    descriptionHi: 'वकील, चार्टर्ड अकाउंटेंट, टैक्स सलाहकार, बीमा व प्रॉपर्टी सलाहकार।',
    icon: 'Briefcase',
    sortOrder: 11,
    occupations: [
      { slug: 'lawyer', nameEn: 'Lawyer', nameHi: 'वकील (अधिवक्ता)', keywords: 'advocate, legal notice, property registry, वकील' },
      { slug: 'chartered-accountant', nameEn: 'Chartered Accountant', nameHi: 'चार्टर्ड अकाउंटेंट (CA)', keywords: 'itr, audit, company registration, सीए' },
      { slug: 'financial-advisor', nameEn: 'Financial Advisor', nameHi: 'वित्तीय सलाहकार', keywords: 'mutual funds, wealth planning, निवेश सलाह' },
      { slug: 'insurance-agent', nameEn: 'Insurance Agent', nameHi: 'बीमा एजेंट', keywords: 'lic, health insurance, motor policy, बीमा' },
      { slug: 'real-estate-agent', nameEn: 'Real Estate Agent', nameHi: 'रियल एस्टेट एजेंट', keywords: 'flat rent, home buying, प्रॉपर्टी' },
      { slug: 'property-dealer', nameEn: 'Property Dealer', nameHi: 'प्रॉपर्टी डीलर', keywords: 'plot, commercial space, जमीन' },
      { slug: 'advisory-business-consultant', nameEn: 'Management & Strategy Consultant', nameHi: 'प्रबंधन एवं व्यापार सलाहकार', keywords: 'msme loan, business plan, व्यापार' },
      { slug: 'tax-consultant', nameEn: 'Tax Consultant', nameHi: 'टैक्स सलाहकार', keywords: 'gst return, income tax, tds, कर सलाहकार' },
      { slug: 'auditor', nameEn: 'Auditor', nameHi: 'ऑडिटर (लेखा परीक्षक)', keywords: 'internal audit, compliance, ऑडिट' },
    ],
  },
  {
    code: 'L',
    slug: 'creative-other',
    nameEn: 'Creative & Other Services',
    nameHi: 'रचनात्मक एवं अन्य सेवाएं',
    descriptionEn: 'Tailors, fashion designers, wedding planners, photographers, and event artists.',
    descriptionHi: 'दर्जी, फैशन डिज़ाइनर, वेडिंग प्लानर, डीजे, कलाकार और सजावट विशेषज्ञ।',
    icon: 'Palette',
    sortOrder: 12,
    occupations: [
      { slug: 'event-planner', nameEn: 'Event Planner', nameHi: 'इवेंट प्लानर', keywords: 'birthday, corporate event, आयोजन' },
      { slug: 'wedding-planner', nameEn: 'Wedding Planner', nameHi: 'वेडिंग प्लानर', keywords: 'shaadi, mandap, destination wedding, शादी आयोजन' },
      { slug: 'dj', nameEn: 'DJ & Sound Operator', nameHi: 'डीजे एवं साउंड ऑपरेटर', keywords: 'sound system, party dj, डीजे' },
      { slug: 'singer', nameEn: 'Singer', nameHi: 'गायक / भजन मंडली', keywords: 'live music, bhajan, band, गायक' },
      { slug: 'artist', nameEn: 'Artist', nameHi: 'चित्रकार / कलाकार', keywords: 'portrait, wall mural, sketching, कलाकार' },
      { slug: 'tailor', nameEn: 'Tailor', nameHi: 'दर्जी', keywords: 'darzi, stitching, alteration, blouse, suit, दर्जी', isPopular: true },
      { slug: 'fashion-designer', nameEn: 'Fashion Designer', nameHi: 'फैशन डिज़ाइनर', keywords: 'boutique, bridal lehenga, custom outfit' },
      { slug: 'printing-operator', nameEn: 'Printing Operator', nameHi: 'प्रिंटिंग ऑपरेटर', keywords: 'flex banner, wedding cards, offset printing, छपाई' },
      { slug: 'event-photographer', nameEn: 'Event Photographer', nameHi: 'इवेंट फ़ोटोग्राफ़र', keywords: 'wedding photography, candid shoot, शादी फ़ोटो' },
      { slug: 'videographer', nameEn: 'Videographer', nameHi: 'वीडियोग्राफ़र', keywords: 'drone shoot, cinematic wedding film, वीडियो' },
      { slug: 'event-decoration-worker', nameEn: 'Event Decoration Worker', nameHi: 'इवेंट सजावट कर्मी', keywords: 'flower decor, tent house, lighting, सजावट' },
    ],
  },
  {
    code: 'M',
    slug: 'heavy-labour',
    nameEn: 'Heavy Labour & Industrial',
    nameHi: 'भारी श्रम एवं औद्योगिक कार्यबल',
    descriptionEn: 'Loaders, riggers, steel bar benders, earthwork diggers, concrete crews, and factory helpers.',
    descriptionHi: 'लोडिंग-अनलोडिंग, सरिया बाइंडर, खुदाई, मचान, कंक्रीट और फैक्ट्री हैवी वर्कर।',
    icon: 'Hammer',
    sortOrder: 13,
    occupations: [
      { slug: 'loader-unloader', nameEn: 'Loader & Unloader', nameHi: 'लोडिंग एवं अनलोडिंग कर्मी', keywords: 'hammal, palladar, godown loading, truck unloading, माल ढुलाई', isPopular: true },
      { slug: 'earthwork-digger', nameEn: 'Earthwork & Trench Digger', nameHi: 'खुदाई एवं अर्थवर्क मजदूर', keywords: 'khudai, pit digging, foundation labour, trench, खुदाई' },
      { slug: 'scaffolding-rigger', nameEn: 'Scaffolding & Rigger Worker', nameHi: 'मचान एवं रिगर कर्मी', keywords: 'balli machan, rigging, height work, heavy hoist, मचान' },
      { slug: 'steel-bar-bender', nameEn: 'Steel Fixer & Bar Bender', nameHi: 'सरिया बाइंडर / स्टील फिटर', keywords: 'sariya mistri, rebar, reinforcement steel, सरिया' },
      { slug: 'concrete-mixer-crew', nameEn: 'Concrete & RMC Mixer Crew', nameHi: 'कंक्रीट एवं लेंटर कार्य दल', keywords: 'lenter, dhalai, concrete pouring, slab work, ढलाई' },
      { slug: 'factory-heavy-helper', nameEn: 'Factory & Warehouse Helper', nameHi: 'फैक्ट्री एवं गोदाम हैवी हेल्पर', keywords: 'plant helper, warehouse shifting, industrial labour, फैक्ट्री हेल्पर' },
      { slug: 'demolition-worker', nameEn: 'Demolition & Breaking Crew', nameHi: 'तोड़फोड़ एवं ब्रेकिंग वर्कर', keywords: 'wall breaking, building demolition, malba clearing, तोड़फोड़' },
      { slug: 'borewell-rig-worker', nameEn: 'Borewell & Drilling Crew', nameHi: 'बोरवेल एवं ड्रिलिंग कर्मी', keywords: 'boring, handpump, deep drilling, बोरवेल' },
      { slug: 'road-paving-worker', nameEn: 'Road & Asphalt Labour', nameHi: 'सड़क एवं डामर निर्माण कर्मी', keywords: 'damar road, interlocking brick, highway labour, सड़क निर्माण' },
      { slug: 'heavy-material-mover', nameEn: 'Heavy Material Mover', nameHi: 'भारी सामान शिफ्टिंग कर्मी', keywords: 'heavy shifting, machinery rigging, warehouse mover, सामान शिफ्टिंग' },
    ],
  },
];

const SEED_PROFESSIONALS = [
  {
    uid: 'seed-pro-1',
    email: 'rajesh.verma@ourhelps-seed.in',
    fullName: 'Rajesh Kumar Verma',
    occupationSlug: 'electrician',
    mobile: '+91 98112 45670',
    whatsapp: '919811245670',
    city: 'Delhi',
    locality: 'Lajpat Nagar',
    fullAddress: 'B-42, Central Market, Lajpat Nagar II, New Delhi',
    pinCode: '110024',
    experienceYears: 11,
    skills: 'MCB Distribution Board, Inverter & UPS Installation, Concealed Wiring, Smart Switchboards',
    qualification: 'ITI Certified Electrician (NCVT)',
    serviceDescription: 'Licensed residential and commercial electrician in South & Central Delhi with 11+ years experience in fault diagnosis, full house rewiring, earthing, and inverter setup.',
    expectedCharges: '₹299 visit + transparent rate card',
    workingHours: '8:00 AM – 9:00 PM (All Days)',
    isVerified: true,
    isFeatured: true,
    ratingAvg: 4.9,
    reviewCount: 2,
    reviews: [
      { customerName: 'Ankit Malhotra', rating: 5, comment: 'Fixed our main MCB trip within 25 minutes and neatly labeled every circuit.' },
      { customerName: 'Sunita Kapoor', rating: 5, comment: 'Punctual, polite, and very clean wiring work for our inverter installation.' },
    ],
  },
  {
    uid: 'seed-pro-2',
    email: 'suresh.sharma@ourhelps-seed.in',
    fullName: 'Suresh Chand Sharma',
    occupationSlug: 'electrician',
    mobile: '+91 98104 77812',
    whatsapp: '919810477812',
    city: 'Delhi',
    locality: 'Rohini Sector 9',
    fullAddress: 'Plot 18, Pocket B, Rohini Sector 9, Delhi',
    pinCode: '110085',
    experienceYears: 8,
    skills: 'Ceiling Fan & Chandelier Mounting, Short Circuit Repair, 3-Phase Panel Maintenance',
    qualification: 'Diploma in Electrical Maintenance',
    serviceDescription: 'Fast emergency electrical troubleshooting across North-West Delhi. Same-day service for homes, clinics, and shops.',
    expectedCharges: '₹250 visit charge',
    workingHours: '7:30 AM – 8:30 PM',
    isVerified: true,
    isFeatured: false,
    ratingAvg: 4.7,
    reviewCount: 1,
    reviews: [
      { customerName: 'Deepak Garg', rating: 5, comment: 'Honest pricing and quick diagnosis of voltage fluctuation.' },
    ],
  },
  {
    uid: 'seed-pro-3',
    email: 'mahesh.yadav@ourhelps-seed.in',
    fullName: 'Mahesh Yadav',
    occupationSlug: 'plumber',
    mobile: '+91 98201 33490',
    whatsapp: '919820133490',
    city: 'Mumbai',
    locality: 'Andheri West',
    fullAddress: 'Shop 7, Versova Link Road, Andheri West, Mumbai',
    pinCode: '400053',
    experienceYears: 9,
    skills: 'CPVC/UPVC Piping, Bathroom Fitting, Concealed Leak Detection, Overhead Tank Motor',
    qualification: 'Certified Plumbing Technician',
    serviceDescription: 'Complete bathroom renovation plumbing, tap & mixer replacement, drainage unblocking, and pressure pump installation across Western Suburbs.',
    expectedCharges: '₹350 inspection',
    workingHours: '8:00 AM – 8:00 PM',
    isVerified: true,
    isFeatured: true,
    ratingAvg: 4.8,
    reviewCount: 1,
    reviews: [
      { customerName: 'Rhea Deshmukh', rating: 5, comment: 'Detected a concealed bathroom leak without breaking extra tiles. Highly skilled.' },
    ],
  },
  {
    uid: 'seed-pro-4',
    email: 'priya.nair@ourhelps-seed.in',
    fullName: 'Dr. Priya Nair',
    occupationSlug: 'doctor',
    mobile: '+91 98450 61209',
    whatsapp: '919845061209',
    city: 'Bengaluru',
    locality: 'Indiranagar',
    fullAddress: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru',
    pinCode: '560038',
    experienceYears: 14,
    skills: 'General Medicine, Diabetes & Hypertension Care, Senior Home Visits, Preventive Health',
    qualification: 'MBBS, MD (General Medicine)',
    serviceDescription: 'Senior family physician offering clinic consultations and scheduled home visits for elderly patients in East Bengaluru.',
    expectedCharges: '₹700 consultation',
    workingHours: '9:00 AM – 7:00 PM (Mon–Sat)',
    isVerified: true,
    isFeatured: true,
    ratingAvg: 5.0,
    reviewCount: 2,
    reviews: [
      { customerName: 'Karthik Rao', rating: 5, comment: 'Very patient and thorough. Her home visit for my grandmother was reassuring.' },
      { customerName: 'Meera Iyer', rating: 5, comment: 'Clear diagnosis without unnecessary tests.' },
    ],
  },
  {
    uid: 'seed-pro-5',
    email: 'arjun.rathore@ourhelps-seed.in',
    fullName: 'Arjun Singh Rathore',
    occupationSlug: 'carpenter',
    mobile: '+91 98290 54120',
    whatsapp: '919829054120',
    city: 'Jaipur',
    locality: 'Vaishali Nagar',
    fullAddress: '84, Amrapali Marg, Vaishali Nagar, Jaipur',
    pinCode: '302021',
    experienceYears: 15,
    skills: 'Custom Wardrobes, Modular Kitchen Woodwork, Door Lock & Hinge Alignment, Teak Polish',
    qualification: 'Master Craftsman (15 yrs)',
    serviceDescription: 'Precision carpentry for custom furniture, modular kitchens, wooden doors, and office partitions across Jaipur.',
    expectedCharges: '₹300 visit / per-sqft quotes',
    workingHours: '9:00 AM – 7:30 PM',
    isVerified: true,
    isFeatured: true,
    ratingAvg: 4.8,
    reviewCount: 1,
    reviews: [
      { customerName: 'Nidhi Agarwal', rating: 5, comment: 'Clean joinery on our sliding wardrobe and finished ahead of schedule.' },
    ],
  },
  {
    uid: 'seed-pro-6',
    email: 'kavita.mishra@ourhelps-seed.in',
    fullName: 'Kavita Mishra',
    occupationSlug: 'home-tutor',
    mobile: '+91 99350 88214',
    whatsapp: '919935088214',
    city: 'Lucknow',
    locality: 'Gomti Nagar',
    fullAddress: '3/112, Vibhuti Khand, Gomti Nagar, Lucknow',
    pinCode: '226010',
    experienceYears: 9,
    skills: 'Mathematics (Classes 6–12), Science, CBSE & ICSE Board Prep, Bilingual Teaching',
    qualification: 'M.Sc. Mathematics, B.Ed.',
    serviceDescription: 'Dedicated home and online tutor specializing in conceptual Mathematics and Science for CBSE and ICSE students in Lucknow.',
    expectedCharges: '₹4,500 / month',
    workingHours: '3:00 PM – 8:30 PM',
    isVerified: true,
    isFeatured: true,
    ratingAvg: 4.9,
    reviewCount: 1,
    reviews: [
      { customerName: 'Vivek Tiwari', rating: 5, comment: 'My son scored 95% in Class 10 Maths after 6 months of her guidance.' },
    ],
  },
  {
    uid: 'seed-pro-7',
    email: 'rohan.kulkarni@ourhelps-seed.in',
    fullName: 'Rohan Kulkarni',
    occupationSlug: 'web-developer',
    mobile: '+91 98230 11298',
    whatsapp: '919823011298',
    city: 'Pune',
    locality: 'Kothrud',
    fullAddress: 'Paud Road, Near Karve Statue, Kothrud, Pune',
    pinCode: '411038',
    experienceYears: 7,
    skills: 'React, Next.js, Node.js, PostgreSQL, E-Commerce Stores, Local Business SEO',
    qualification: 'B.E. Computer Engineering',
    serviceDescription: 'Full-stack web developer helping Indian SMEs, clinics, and startups launch fast, mobile-first websites and custom booking portals.',
    expectedCharges: '₹12,000 onwards / project',
    workingHours: '10:00 AM – 8:00 PM',
    isVerified: true,
    isFeatured: true,
    ratingAvg: 4.9,
    reviewCount: 1,
    reviews: [
      { customerName: 'Siddharth Joshi', rating: 5, comment: 'Built our clinic website with appointment forms in 10 days. Very responsive.' },
    ],
  },
  {
    uid: 'seed-pro-8',
    email: 'imran.ansari@ourhelps-seed.in',
    fullName: 'Imran Ansari',
    occupationSlug: 'ac-technician',
    mobile: '+91 98188 73019',
    whatsapp: '919818873019',
    city: 'Delhi',
    locality: 'Dwarka Sector 12',
    fullAddress: 'Plot 21, Sector 12 Market, Dwarka, New Delhi',
    pinCode: '110075',
    experienceYears: 10,
    skills: 'Split & Window AC Foam Jet Service, Inverter PCB Repair, R32/R410 Gas Charging',
    qualification: 'HVAC Technical Diploma',
    serviceDescription: 'Expert AC servicing, gas leak testing, and installation across Dwarka, Janakpuri, and Gurgaon border.',
    expectedCharges: '₹499 jet service',
    workingHours: '8:00 AM – 9:30 PM',
    isVerified: true,
    isFeatured: false,
    ratingAvg: 4.8,
    reviewCount: 1,
    reviews: [
      { customerName: 'Pooja Sethi', rating: 5, comment: 'Used protective jacket during jet wash—zero mess on the wall.' },
    ],
  },
  {
    uid: 'seed-pro-9',
    email: 'neha.patel@ourhelps-seed.in',
    fullName: 'Neha Patel',
    occupationSlug: 'chartered-accountant',
    mobile: '+91 98250 40911',
    whatsapp: '919825040911',
    city: 'Ahmedabad',
    locality: 'Navrangpura',
    fullAddress: '402, Commerce Six Road, Navrangpura, Ahmedabad',
    pinCode: '380009',
    experienceYears: 10,
    skills: 'GST Registration & Returns, ITR Filing, MSME Audits, Private Limited Incorporation',
    qualification: 'FCA (Chartered Accountant), B.Com',
    serviceDescription: 'Practicing Chartered Accountant assisting startups, freelancers, and family businesses with GST compliance, tax planning, and audits.',
    expectedCharges: '₹1,500 ITR / monthly retainers',
    workingHours: '10:00 AM – 7:00 PM (Mon–Sat)',
    isVerified: true,
    isFeatured: false,
    ratingAvg: 4.9,
    reviewCount: 1,
    reviews: [
      { customerName: 'Harshil Shah', rating: 5, comment: 'Seamless GST migration and clear quarterly tax summaries.' },
    ],
  },
  {
    uid: 'seed-pro-10',
    email: 'anita.chauhan@ourhelps-seed.in',
    fullName: 'Anita Chauhan',
    occupationSlug: 'tailor',
    mobile: '+91 98155 62140',
    whatsapp: '919815562140',
    city: 'Chandigarh',
    locality: 'Sector 22-C',
    fullAddress: 'Booth 118, Sector 22-C, Chandigarh',
    pinCode: '160022',
    experienceYears: 12,
    skills: 'Designer Blouses, Bridal Suits, Custom Fitting & Alterations, Boutique Stitching',
    qualification: 'Diploma in Apparel Tailoring',
    serviceDescription: 'Experienced ladies boutique tailor offering precision fitting, ethnic wear stitching, and express alterations in Chandigarh.',
    expectedCharges: '₹450 onwards',
    workingHours: '10:00 AM – 7:30 PM',
    isVerified: true,
    isFeatured: false,
    ratingAvg: 4.8,
    reviewCount: 1,
    reviews: [
      { customerName: 'Simran Kaur', rating: 5, comment: 'Perfect blouse fitting on the very first trial!' },
    ],
  },
  {
    uid: 'seed-pro-11',
    email: 'ramesh.bhat@ourhelps-seed.in',
    fullName: 'Ramesh Prasad',
    occupationSlug: 'cook',
    mobile: '+91 98490 22587',
    whatsapp: '919849022587',
    city: 'Hyderabad',
    locality: 'Madhapur',
    fullAddress: 'Road No. 4, Ayyappa Society, Madhapur, Hyderabad',
    pinCode: '500081',
    experienceYears: 13,
    skills: 'North & South Indian Home Meals, High-Protein Meal Prep, Small House Party Catering',
    qualification: 'Hygiene & Culinary Certified',
    serviceDescription: 'Clean, hygienic home cook available for monthly morning/evening slots and weekend family gatherings in Madhapur and Kondapur.',
    expectedCharges: '₹6,000 / month (1 time)',
    workingHours: '6:30 AM – 9:00 PM',
    isVerified: true,
    isFeatured: false,
    ratingAvg: 4.7,
    reviewCount: 1,
    reviews: [
      { customerName: 'Aditya Reddy', rating: 5, comment: 'Always on time, clean kitchen habits, and delicious phulkas and dal.' },
    ],
  },
  {
    uid: 'seed-pro-12',
    email: 'vikram.chatterjee@ourhelps-seed.in',
    fullName: 'Vikram Chatterjee',
    occupationSlug: 'interior-designer',
    mobile: '+91 98301 99451',
    whatsapp: '919830199451',
    city: 'Kolkata',
    locality: 'Salt Lake Sector V',
    fullAddress: 'CJ-45, Salt Lake Sector II, Kolkata',
    pinCode: '700091',
    experienceYears: 11,
    skills: '2BHK/3BHK Turnkey Interiors, 3D Visualization, Modular Kitchens, Lighting Design',
    qualification: 'B.Des Interior Architecture',
    serviceDescription: 'End-to-end residential and office interior design studio delivering transparent turnkey execution across Kolkata.',
    expectedCharges: '₹1,200 / sq.ft turnkey',
    workingHours: '10:00 AM – 7:00 PM',
    isVerified: true,
    isFeatured: false,
    ratingAvg: 4.9,
    reviewCount: 1,
    reviews: [
      { customerName: 'Debolina Sen', rating: 5, comment: 'Transformed our 3BHK flat on budget with clever storage.' },
    ],
  },
];

const SEED_JOBS = [
  {
    titleEn: 'Field Verification & Onboarding Executive',
    titleHi: 'फील्ड सत्यापन एवं ऑनबोर्डिंग कार्यकारी',
    departmentEn: 'Trust & Operations',
    departmentHi: 'विश्वसनीयता एवं संचालन',
    city: 'Ghaziabad / Delhi NCR',
    jobType: 'Full-Time',
    experience: '1–3 years',
    salaryRange: '₹22,000 – ₹32,000 / month',
    skills: 'Local Field Survey, Document Verification, Hindi & English Communication',
    descriptionEn:
      'Visit local technicians, contractors, and service providers across Ghaziabad & Delhi NCR to verify identity, skills, and workshop details for OURHELPS Verified badges.',
    descriptionHi:
      'गाजियाबाद और दिल्ली एनसीआर में स्थानीय तकनीशियनों और सेवा प्रदाताओं से मिलकर उनकी पहचान व कौशल का सत्यापन करना।',
    isActive: true,
  },
  {
    titleEn: 'Full-Stack React & Node.js Developer',
    titleHi: 'फुल-स्टैक React और Node.js डेवलपर',
    departmentEn: 'Engineering & Product',
    departmentHi: 'इंजीनियरिंग एवं उत्पाद',
    city: 'Remote / Noida',
    jobType: 'Full-Time',
    experience: '2–4 years',
    salaryRange: '₹55,000 – ₹90,000 / month',
    skills: 'React, TypeScript, Node.js, Express, MongoDB, Tailwind CSS',
    descriptionEn:
      'Build fast bilingual search experiences, scalable REST APIs, and responsive dashboards powering India’s local service discovery platform.',
    descriptionHi:
      'तेज़ द्विभाषी खोज प्रणाली, स्केलेबल API और रिस्पॉन्सिव वेब डैशबोर्ड का विकास करना।',
    isActive: true,
  },
  {
    titleEn: 'Bilingual Customer & Provider Support Specialist',
    titleHi: 'द्विभाषी ग्राहक एवं प्रोफेशनल सहायता विशेषज्ञ',
    departmentEn: 'Customer Success',
    departmentHi: 'ग्राहक सहायता',
    city: 'Ghaziabad',
    jobType: 'Full-Time',
    experience: '0–2 years',
    salaryRange: '₹18,000 – ₹26,000 / month',
    skills: 'Hindi & English Fluency, Phone & WhatsApp Support, CRM Handling',
    descriptionEn:
      'Assist customers and registered professionals with profile setup, enquiry resolution, and verification updates from our Mohan Nagar, Ghaziabad office.',
    descriptionHi:
      'मोहन नगर, गाजियाबाद कार्यालय से ग्राहकों और पंजीकृत प्रोफेशनल्स को प्रोफ़ाइल और पूछताछ सहायता प्रदान करना।',
    isActive: true,
  },
  {
    titleEn: 'City Growth & Partner Acquisition Lead',
    titleHi: 'शहर विकास एवं पार्टनर अधिग्रहण प्रमुख',
    departmentEn: 'Partnerships & Growth',
    departmentHi: 'साझेदारी एवं विकास',
    city: 'Mumbai / Delhi / Jaipur',
    jobType: 'Full-Time',
    experience: '3–6 years',
    salaryRange: '₹40,000 – ₹65,000 / month',
    skills: 'B2B Partnerships, Local Marketplace Expansion, Team Leadership',
    descriptionEn:
      'Lead onboarding campaigns for electricians, clinics, tutors, and contractors across tier-1 and tier-2 Indian cities.',
    descriptionHi:
      'प्रमुख भारतीय शहरों में सेवा प्रदाताओं और स्थानीय व्यवसायों के पंजीकरण अभियान का नेतृत्व करना।',
    isActive: true,
  },
  {
    titleEn: 'Digital Marketing & Local SEO Associate',
    titleHi: 'डिजिटल मार्केटिंग एवं लोकल SEO सहयोगी',
    departmentEn: 'Marketing',
    departmentHi: 'मार्केटिंग',
    city: 'Remote / Ghaziabad',
    jobType: 'Part-Time / Contract',
    experience: '1–3 years',
    salaryRange: '₹20,000 – ₹35,000 / month',
    skills: 'Local SEO, Google Analytics, Social Media Campaigns, Hindi Copywriting',
    descriptionEn:
      'Grow organic discovery for local service categories in both English and Hindi across search engines and social channels.',
    descriptionHi:
      'अंग्रेजी और हिंदी दोनों में स्थानीय सेवा श्रेणियों की ऑनलाइन पहुंच बढ़ाना।',
    isActive: true,
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const cols = await getCollections();

      // Seed jobs independently if the jobs collection is empty
      const jobCount = await cols.jobs.countDocuments();
      if (jobCount === 0) {
        const jobNow = new Date();
        for (const j of SEED_JOBS) {
          const jId = await getNextSequence('jobs');
          await cols.jobs.insertOne({
            id: jId,
            ...j,
            postedByUserId: null,
            postedByName: 'OURHELPS.COM',
            status: 'approved',
            createdAt: jobNow,
          });
        }
      }

      const catCount = await cols.categories.countDocuments();
      if (catCount > 0) {
        const now = new Date();
        // Ensure any newly added seed categories & occupations exist in existing DBs
        for (const cat of SEED_CATEGORIES) {
          let existingCat = await cols.categories.findOne({ slug: cat.slug });
          if (!existingCat) {
            const catId = await getNextSequence('categories');
            const newCat = {
              id: catId,
              code: cat.code,
              slug: cat.slug,
              nameEn: cat.nameEn,
              nameHi: cat.nameHi,
              descriptionEn: cat.descriptionEn,
              descriptionHi: cat.descriptionHi,
              icon: cat.icon,
              sortOrder: cat.sortOrder,
              createdAt: now,
            };
            await cols.categories.insertOne(newCat);
            existingCat = await cols.categories.findOne({ slug: cat.slug });
          }
          if (existingCat) {
            for (const occ of cat.occupations) {
              const existingOcc = await cols.occupations.findOne({ slug: occ.slug });
              if (!existingOcc) {
                const occId = await getNextSequence('occupations');
                await cols.occupations.insertOne({
                  id: occId,
                  categoryId: existingCat.id,
                  slug: occ.slug,
                  nameEn: occ.nameEn,
                  nameHi: occ.nameHi,
                  keywords: occ.keywords,
                  isPopular: Boolean(occ.isPopular),
                  createdAt: now,
                });
              }
            }
          }
        }

        // Ensure any advertisements missing priority get an explicit numeric priority
        const existingAds = await cols.advertisements.find({}).sort({ id: 1 }).toArray();
        let nextAdPriority = 1;
        for (const ad of existingAds) {
          if (typeof ad.priority !== 'number') {
            await cols.advertisements.updateOne(
              { id: ad.id },
              { $set: { priority: nextAdPriority } }
            );
          }
          nextAdPriority += 1;
        }

        // Ensure default admin account exists even if database was partially seeded
        const existingAdmin = await cols.users.findOne({ email: 'admin@ourhelps.com' });
        if (!existingAdmin) {
          const adminId = await getNextSequence('users');
          await cols.users.insertOne({
            id: adminId,
            uid: `user-${adminId}`,
            email: 'admin@ourhelps.com',
            passwordHash: hashPassword('Admin@123'),
            name: 'OURHELPS Admin',
            phone: '+91 11 4000 8200',
            city: 'New Delhi',
            role: 'admin',
            preferredLanguage: 'en',
            isActive: true,
            createdAt: new Date(),
          });
        }
        return;
      }

      const now = new Date();
      const occupationMap = new Map<string, { id: number; categoryId: number }>();

      for (const cat of SEED_CATEGORIES) {
        const catId = await getNextSequence('categories');
        await cols.categories.insertOne({
          id: catId,
          code: cat.code,
          slug: cat.slug,
          nameEn: cat.nameEn,
          nameHi: cat.nameHi,
          descriptionEn: cat.descriptionEn,
          descriptionHi: cat.descriptionHi,
          icon: cat.icon,
          sortOrder: cat.sortOrder,
          createdAt: now,
        });

        for (const occ of cat.occupations) {
          const occId = await getNextSequence('occupations');
          await cols.occupations.insertOne({
            id: occId,
            categoryId: catId,
            slug: occ.slug,
            nameEn: occ.nameEn,
            nameHi: occ.nameHi,
            keywords: occ.keywords,
            isPopular: Boolean(occ.isPopular),
            createdAt: now,
          });
          occupationMap.set(occ.slug, { id: occId, categoryId: catId });
        }
      }

      // Seed default Admin and Demo Customer accounts
      const adminId = await getNextSequence('users');
      await cols.users.insertOne({
        id: adminId,
        uid: `user-${adminId}`,
        email: 'admin@ourhelps.com',
        passwordHash: hashPassword('Admin@123'),
        name: 'OURHELPS Admin',
        phone: '+91 11 4000 8200',
        city: 'New Delhi',
        role: 'admin',
        preferredLanguage: 'en',
        isActive: true,
        createdAt: now,
      });

      const demoCustomerId = await getNextSequence('users');
      await cols.users.insertOne({
        id: demoCustomerId,
        uid: `user-${demoCustomerId}`,
        email: 'customer@ourhelps.com',
        passwordHash: hashPassword('Customer@123'),
        name: 'Ankit Malhotra',
        phone: '+91 98110 12345',
        city: 'Delhi',
        role: 'customer',
        preferredLanguage: 'en',
        isActive: true,
        createdAt: now,
      });

      const defaultProPassHash = hashPassword('Pro@12345');

      for (const pro of SEED_PROFESSIONALS) {
        const occInfo = occupationMap.get(pro.occupationSlug);
        if (!occInfo) continue;

        const proUserId = await getNextSequence('users');
        await cols.users.insertOne({
          id: proUserId,
          uid: pro.uid,
          email: pro.email.toLowerCase(),
          passwordHash: defaultProPassHash,
          name: pro.fullName,
          phone: pro.mobile,
          city: pro.city,
          role: 'professional',
          preferredLanguage: 'en',
          isActive: true,
          createdAt: now,
        });

        const proId = await getNextSequence('professionals');
        await cols.professionals.insertOne({
          id: proId,
          userId: proUserId,
          fullName: pro.fullName,
          photoUrl: '',
          occupationId: occInfo.id,
          categoryId: occInfo.categoryId,
          mobile: pro.mobile,
          whatsapp: pro.whatsapp,
          email: pro.email,
          city: pro.city,
          locality: pro.locality,
          fullAddress: pro.fullAddress,
          pinCode: pro.pinCode,
          experienceYears: pro.experienceYears,
          skills: pro.skills,
          qualification: pro.qualification,
          serviceDescription: pro.serviceDescription,
          expectedCharges: pro.expectedCharges,
          workingHours: pro.workingHours,
          serviceModes: 'On-Site / Home Visit',
          languagesSpoken: 'Hindi, English',
          isAvailable: true,
          status: 'approved',
          isVerified: pro.isVerified,
          isFeatured: pro.isFeatured,
          ratingAvg: pro.ratingAvg,
          reviewCount: pro.reviewCount,
          createdAt: now,
          updatedAt: now,
        });

        if (pro.reviews.length > 0) {
          for (let i = 0; i < pro.reviews.length; i++) {
            const rev = pro.reviews[i];
            const reviewerUid = `${pro.uid}-rev-${i + 1}`;
            const revUserId = await getNextSequence('users');
            await cols.users.insertOne({
              id: revUserId,
              uid: reviewerUid,
              email: `${reviewerUid}@ourhelps-seed.in`,
              passwordHash: defaultProPassHash,
              name: rev.customerName,
              phone: '',
              role: 'customer',
              preferredLanguage: 'en',
              isActive: true,
              createdAt: now,
            });

            const revId = await getNextSequence('reviews');
            await cols.reviews.insertOne({
              id: revId,
              professionalId: proId,
              customerId: revUserId,
              customerName: rev.customerName,
              rating: rev.rating,
              comment: rev.comment,
              status: 'published',
              createdAt: now,
            });
          }
        }
      }

      const contentEntries = [
        {
          key: 'hero_title',
          valueEn: 'Find the Right Professional for Every Need!',
          valueHi: 'हर ज़रूरत के लिए सही प्रोफेशनल खोजें!',
        },
        {
          key: 'hero_subtitle',
          valueEn:
            'From home repairs to business services, find trusted professionals and skilled workers near you.',
          valueHi:
            'घरेलू मरम्मत से लेकर व्यावसायिक सेवाओं तक, अपने आस-पास विश्वसनीय प्रोफेशनल और कुशल कारीगर खोजें।',
        },
        {
          key: 'tagline',
          valueEn: 'Every Help You Need, Just One Search Away!',
          valueHi: 'हर काम के लिए, हर प्रोफेशनल एक जगह!',
        },
      ];

      for (const item of contentEntries) {
        const id = await getNextSequence('siteContent');
        await cols.siteContent.insertOne({
          id,
          key: item.key,
          valueEn: item.valueEn,
          valueHi: item.valueHi,
          updatedAt: now,
        });
      }

      const adEntries = [
        {
          titleEn: 'Are you a Skilled Worker or Service Provider?',
          titleHi: 'क्या आप एक कुशल कारीगर या सेवा प्रदाता हैं?',
          subtitleEn:
            'Create your verified OURHELPS.COM profile in 2 minutes and connect directly with customers in your city.',
          subtitleHi:
            '2 मिनट में अपनी सत्यापित OURHELPS.COM प्रोफ़ाइल बनाएं और अपने शहर के ग्राहकों से सीधे जुड़ें।',
          placement: 'homepage_banner',
          targetUrl: '/register-professional',
          priority: 1,
          isActive: true,
        },
        {
          titleEn: 'Need Verified Home Technicians Today?',
          titleHi: 'क्या आज ही सत्यापित घरेलू तकनीशियन चाहिए?',
          subtitleEn:
            'Compare ratings, experience, and transparent visit charges for Electricians, Plumbers, and AC Technicians.',
          subtitleHi:
            'इलेक्ट्रीशियन, प्लंबर और एसी तकनीशियन की रेटिंग, अनुभव और विजिट शुल्क की तुलना करें।',
          placement: 'directory_spotlight',
          targetUrl: '/find?category=home-services',
          priority: 2,
          isActive: true,
        },
      ];

      for (const ad of adEntries) {
        const id = await getNextSequence('advertisements');
        await cols.advertisements.insertOne({
          id,
          ...ad,
          createdAt: now,
        });
      }

      console.log('Seeded OURHELPS.COM catalog & professionals into MongoDB Atlas!');
    } catch (error) {
      seedPromise = null;
      throw error;
    }
  })();

  return seedPromise;
}
