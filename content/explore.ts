export const exploreSections = [
  {
    slug: "people",
    href: "/people",
    number: "01",
    short: "People",
    title: "People you will meet",
    korean: "사람",
    description:
      "Meet the voices behind Korea’s diplomacy, business, and public life, and connect with the HKS community in Korea.",
    teaser: "Policy, business & community",
  },
  {
    slug: "places",
    href: "/places",
    number: "02",
    short: "Places",
    title: "Places you will visit",
    korean: "장소",
    description:
      "Royal Seoul, the border landscapes of Paju, coastal Busan, and historic Gyeongju: discover the places that give each chapter of the trek its character.",
    teaser: "Four cities, many perspectives",
  },
  {
    slug: "things-to-do",
    href: "/things-to-do",
    number: "03",
    short: "Things to do",
    title: "Things you will do",
    korean: "경험",
    description:
      "Step into palace courtyards, follow the coast, explore Korea’s industries, and slow down for a night at a Buddhist temple.",
    teaser: "Experiences along the way",
  },
  {
    slug: "food",
    href: "/food",
    number: "04",
    short: "Food",
    title: "Things you will taste",
    korean: "음식",
    description:
      "Warm bowls of samgyetang, fragrant Korean tea, shared dinners, and lively market stalls: get to know Korea one flavor at a time.",
    teaser: "A taste of Korea",
  },
] as const;
export type ExploreSlug = (typeof exploreSections)[number]["slug"];
export const plannedPeople = [
  {
    name: "Park Jin",
    affiliation: "HKS MPA ’85 · Policy conversation",
    when: "January 4 · Seoul",
    description:
      "An HKS MPA ’85 alumnus and former Minister of Foreign Affairs, Park Jin brings the perspective of a career in diplomacy and public service. Our Seoul conversation connects the places on this journey with Korea’s role in the wider world. Bring your curiosity about international partnerships, regional security, and the choices facing a globally connected country.",
  },
  {
    name: "Jong-Ha Yoon",
    affiliation: "MBK Partners · Business conversation",
    when: "January 4 · Seoul",
    description:
      "Jong-Ha Yoon’s career connects international finance with Korean business. An HKS Master in Public Policy graduate with a doctorate in economics from the University of Chicago, he worked at Carlyle and KPMG before MBK Partners. Meet a fellow member of the Harvard community whose experience offers a window into the relationship between investment, companies, and economic change.",
  },
  {
    name: "Park Young-sun",
    affiliation: "Policy conversation",
    when: "January 6 · Seoul area",
    description:
      "A former Minister of SMEs and Startups, Park Young-sun worked as an MBC journalist and news anchor before entering public life. Her background spans the newsroom, government, and the world of entrepreneurs. The conversation adds a human perspective to our innovation day: how ideas reach the public, how businesses grow, and how policy shapes opportunity.",
  },
  {
    name: "HKS alumni in Korea",
    affiliation: "Harvard Kennedy School community",
    when: "January 6 · Evening",
    description:
      "Share an evening with the Harvard Kennedy School community in Korea. Around the dinner table, classroom connections become conversations about careers, public service, and everyday life in the country. It is a chance to hear personal perspectives, exchange stories from Cambridge, and build relationships that extend beyond the trek.",
  },
];
export const activities = [
  {
    title: "Wear hanbok at Gyeongbokgung",
    korean: "한복 · 경복궁",
    when: "January 3 · Seoul",
    category: "Culture",
    status: "Trek experience",
    description:
      "Begin the trek in hanbok, Korea’s traditional dress, among the gates and courtyards of Gyeongbokgung. The palace was founded in 1395 as the principal royal seat of the Joseon dynasty. Its long sightlines, painted timberwork, and mountain backdrop make an atmospheric introduction to Seoul’s royal history.",
    detail:
      "Look closely at the patterns beneath the eaves and the formal arrangement of the courtyards. Wear comfortable shoes and warm layers beneath your hanbok for January’s outdoor walk.",
    locationId: "gyeongbokgung",
  },
  {
    title: "Explore Korea’s security history",
    korean: "전쟁기념관 · DMZ",
    when: "January 5 · Seoul & Paju",
    category: "History",
    status: "Trek experience",
    description:
      "Trace the relationship between conflict, memory, and everyday life on the Korean peninsula. At the War Memorial of Korea, historical exhibits and personal stories give context to the Korean War. The journey continues toward Paju and the DMZ, where the geography of division becomes part of the landscape.",
    detail:
      "Follow the group’s meeting instructions and local photography guidance. The map uses Imjingak as a reference for the Paju area; use the organizer’s directions for the group’s actual meeting point.",
    locationId: "war-memorial",
  },
  {
    title: "Go inside the industry conversations",
    korean: "한화 · 삼성 · 네이버",
    when: "January 5–6 · Seoul area",
    category: "Industry",
    status: "Trek experience",
    description:
      "Explore three different sides of Korea’s industrial story: Hanwha, Samsung Innovation Museum, and Naver AI. The museum places electronics in a longer history of invention, while the company visits connect that story with the organizations shaping Korea’s economy today.",
    detail:
      "Bring questions about how technological ideas become products, services, and industries. Follow each host’s guidance on photography and access during the visits.",
    locationId: "samsung",
  },
  {
    title: "Walk the Busan coast",
    korean: "해운대 · 동백섬",
    when: "January 7–8 · Busan",
    category: "Nature",
    status: "Trek experience",
    description:
      "Trade Seoul’s palace walls for open water and the Busan skyline. Haeundae’s broad beachfront sets the scene on arrival, followed by a coastal walk around Dongbaekseom the next morning. Pause where the path opens toward the sea and enjoy the contrast between the wooded shoreline and the city beyond.",
    detail:
      "The waterfront can feel colder than the streets inland. Bring a windproof outer layer, keep your hands free for the walk, and leave time to enjoy the views.",
    locationId: "dongbaekseom",
  },
  {
    title: "Explore Busan’s markets",
    korean: "국제시장 · 자갈치시장",
    when: "January 8 · Busan",
    category: "Culture",
    status: "Trek experience",
    description:
      "Walk through two sides of Busan’s trading life. Gukje grew as people displaced by the Korean War built new livelihoods, and its lanes still invite browsing among everyday goods and small shops. At Jagalchi, seafood stalls and the harbor put the city’s maritime character on full display.",
    detail:
      "Look for the contrast between the enclosed shopping lanes and the open waterfront. Keep the group meeting point handy, and ask before photographing vendors at close range.",
    locationId: "jagalchi",
  },
  {
    title: "Stay at Bulguksa",
    korean: "불국사 템플스테이",
    when: "January 9–10 · Gyeongju",
    category: "Culture",
    status: "Trek experience",
    description:
      "Spend a night at Bulguksa in Gyeongju, where Buddhist architecture and the legacy of the Silla kingdom come together. Stone terraces, wooden halls, and the contrasting Dabotap and Seokgatap pagodas reward a slower pace. The overnight stay gives this part of the journey room for quiet reflection before the return to Seoul.",
    detail:
      "Wear modest, comfortable clothing and follow the temple’s daily rhythm and photography guidance. Keep voices low around worship spaces and let the setting set the pace.",
    locationId: "bulguksa",
  },
  {
    title: "Choose an optional evening",
    korean: "부산의 밤",
    when: "January 8 · Busan",
    category: "Free time",
    status: "Optional outing",
    description:
      "Make the evening your own in Busan. Choose a spa or jjimjilbang for time to unwind, or explore Bupyeong Kkangtong Market for the energy of food stalls and an evening crowd. These optional outings offer a different view of the city after the group’s daytime visits.",
    detail:
      "Choose the outing that suits your energy and interests. Check meeting arrangements and individual costs with the organizing team before heading out.",
    locationId: null,
  },
];
export const foods = [
  {
    title: "Samgyetang",
    korean: "삼계탕",
    label: "Seoul comfort food",
    when: "January 4 · Tosokchon, Seoul",
    description:
      "A steaming bowl of samgyetang is a gentle introduction to Korean comfort food: a whole young chicken, glutinous rice, ginseng, garlic, and jujubes in a deeply warming broth. Our lunch stop at Tosokchon, near Gyeongbokgung, places the dish in a traditional hanok setting. Take your time with the broth and notice the contrast between the tender chicken and its aromatic filling.",
    note: "Flavor notes: mild, savory broth; earthy ginseng; soft rice. A warming pause between the day’s conversations.",
  },
  {
    title: "Korean tea at Osulloc",
    korean: "오설록 · 차",
    label: "Tea & a quiet pause",
    when: "January 3 · Seoul",
    description:
      "Take a quieter turn through Korean food culture at Osulloc. Tea invites attention to aroma, temperature, and the changing taste of each sip. Between the morning’s palace visit and the rest of the day’s exploring, this stop is a chance to settle into a slower rhythm and appreciate the ritual of sharing a warm drink.",
    note: "Try noticing the fragrance before your first sip, then how the tea’s character changes as it cools.",
  },
  {
    title: "Traditional Korean drinks",
    korean: "전통주",
    label: "Korean brewing traditions",
    when: "January 3 · Seoul",
    description:
      "Discover the traditions behind Korea’s drinks at the liquor gallery. Rice, fermentation, and regional ingredients create a wide range of styles. Makgeolli, for example, is a cloudy rice drink made with nuruk, a fermentation starter, and is known for its gently tangy character. The visit introduces the craft and stories behind the glass.",
    note: "Participation does not require drinking alcohol. Ask the team about non-alcoholic choices.",
  },
  {
    title: "A Korean dinner together",
    korean: "함께하는 저녁",
    label: "Around the shared table",
    when: "January 4 · Seoul",
    description:
      "After a day of conversations and time in Gangnam, gather for dinner at 탉. Korean meals are as much about the table as the individual plate: contrasting flavors, conversation, and the pleasure of eating together. Use the evening to compare impressions of the day and get to know fellow travelers beyond the bus and meeting room.",
    note: "The photo illustrates Korean shared-table dining. Ask the team about the meal’s dishes and dietary arrangements.",
  },
  {
    title: "Jagalchi’s seafood culture",
    korean: "자갈치시장",
    label: "Busan by the sea",
    when: "January 8 · Busan",
    description:
      "At Jagalchi, the harbor and the dining table feel closely connected. Live and dried seafood, busy stalls, and the work of the market’s vendors reveal the rhythms of a port city. Explore with your eyes as well as your appetite: look at the variety of fish and shellfish, the ways they are displayed, and the conversations that animate the market.",
    note: "For individual food purchases, ask about the preparation, portion, and price before ordering.",
  },
  {
    title: "Market snacks & local finds",
    korean: "시장 먹거리",
    label: "Street-food discoveries",
    when: "January 8 · Busan",
    description:
      "Follow the aromas through Busan’s market lanes. Around Gukje, look out for hotteok, a sweet filled pancake, and skewered snacks; Bupyeong Kkangtong adds an optional evening of food stalls and browsing. Eomuk, Korean fish cake, and gimbap are other familiar market finds. Choose a small bite, pause by a stall, and enjoy the city at street level.",
    note: "Market suggestions are ideas for independent exploring. Let vendors know about allergies and ask what is in each dish.",
  },
];
