export const exploreSections = [
  {
    slug: "people",
    href: "/people",
    number: "01",
    short: "People",
    title: "People you will meet",
    korean: "사람",
    description:
      "The organizing team, planned conversations, and the HKS community in Korea.",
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
      "Explore the planned stops across Seoul, Paju, Busan, and Gyeongju.",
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
      "Palace visits, industry conversations, coastal walks, and a temple stay.",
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
      "Tea, traditional flavors, and the markets on our draft itinerary.",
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
      "An HKS alumnus and former South Korean Minister of Foreign Affairs. The itinerary includes a planned policy conversation in Seoul.",
  },
  {
    name: "Jong-Ha Yoon",
    affiliation: "MBK Partners · Business conversation",
    when: "January 4 · Seoul",
    description:
      "An MBK Partners investor and HKS Master in Public Policy graduate. A planned conversation offers a perspective on business and investment in Korea.",
  },
  {
    name: "Park Young-sun",
    affiliation: "Policy conversation",
    when: "January 6 · Seoul area",
    description:
      "Former South Korean Minister of SMEs and Startups. She is listed for a planned policy conversation after the Naver AI visit.",
  },
  {
    name: "HKS alumni in Korea",
    affiliation: "Harvard Kennedy School community",
    when: "January 6 · Evening",
    description:
      "Meet the HKS community in Korea over a planned alumni dinner, with time to exchange experiences and make new connections. Attendees will be announced.",
  },
];
export const activities = [
  {
    title: "Wear hanbok at Gyeongbokgung",
    korean: "한복 · 경복궁",
    when: "January 3 · Seoul",
    category: "Culture",
    status: "Planned",
    description:
      "The opening-day plan pairs a hanbok experience with a visit to Gyeongbokgung Palace.",
    detail:
      "Rental arrangements and the group meeting time will come from the organizers.",
    locationId: "gyeongbokgung",
  },
  {
    title: "Explore Korea’s security history",
    korean: "전쟁기념관 · DMZ",
    when: "January 5 · Seoul & Paju",
    category: "History",
    status: "Planned",
    description:
      "Visit the War Memorial of Korea, then travel toward Paju for the planned DMZ program.",
    detail:
      "The DMZ itinerary and meeting point are not final. Follow the team’s instructions for the group visit.",
    locationId: "war-memorial",
  },
  {
    title: "Go inside the industry conversations",
    korean: "한화 · 삼성 · 네이버",
    when: "January 5–6 · Seoul area",
    category: "Industry",
    status: "Planned",
    description:
      "Hanwha, Samsung Innovation Museum, and Naver AI feature in the working program.",
    detail:
      "Institutional access, hosts, and session formats remain subject to confirmation.",
    locationId: "samsung",
  },
  {
    title: "Walk the Busan coast",
    korean: "해운대 · 동백섬",
    when: "January 7–8 · Busan",
    category: "Nature",
    status: "Planned",
    description:
      "Spend time around Haeundae after arrival, with Dongbaekseom included in the next morning’s program.",
    detail:
      "The location pins show the public areas, not the group’s hotel or meeting point.",
    locationId: "dongbaekseom",
  },
  {
    title: "Explore Busan’s markets",
    korean: "국제시장 · 자갈치시장",
    when: "January 8 · Busan",
    category: "Culture",
    status: "Planned",
    description:
      "The afternoon plan includes Gukje and Jagalchi markets, with time to explore the stalls and waterfront.",
    detail:
      "The group’s meal arrangements and free-time schedule will be confirmed separately.",
    locationId: "jagalchi",
  },
  {
    title: "Stay at Bulguksa",
    korean: "불국사 템플스테이",
    when: "January 9–10 · Gyeongju",
    category: "Culture",
    status: "Planned",
    description:
      "An overnight temple stay is followed by time in Gyeongju before the group returns to Seoul.",
    detail:
      "The exact temple program, packing guidance, and sleeping arrangements are still to be confirmed.",
    locationId: "bulguksa",
  },
  {
    title: "Choose an optional evening",
    korean: "부산의 밤",
    when: "January 8 · Busan",
    category: "Free time",
    status: "Optional · under consideration",
    description:
      "The draft lists a spa / jjimjilbang or Bupyeong Kkangtong night market as possible evening options.",
    detail: "These are alternatives under discussion, not booked activities.",
    locationId: null,
  },
];
export const foods = [
  {
    title: "Samgyetang",
    korean: "삼계탕",
    label: "Named lunch stop",
    when: "January 4 · Tosokchon, Seoul",
    description:
      "Korean ginseng chicken soup. The working itinerary names Tosokchon for lunch after the morning policy conversation.",
    note: "The group reservation and final menu are not confirmed.",
  },
  {
    title: "Korean tea at Osulloc",
    korean: "오설록 · 차",
    label: "Planned tea experience",
    when: "January 3 · Seoul",
    description:
      "The opening-day plan includes an Osulloc tea stop alongside the traditional liquor gallery.",
    note: "The exact branch, tasting format, and menu will be confirmed.",
  },
  {
    title: "Traditional Korean drinks",
    korean: "전통주",
    label: "Planned gallery visit",
    when: "January 3 · Seoul",
    description:
      "A traditional liquor gallery is part of the draft cultural program, offering a chance to learn about Korean drinks.",
    note: "A tasting or particular drink is not yet confirmed. Ask the organizers about non-alcoholic options.",
  },
  {
    title: "A Korean dinner together",
    korean: "함께하는 저녁",
    label: "Planned group meal",
    when: "January 4 · Seoul",
    description:
      "The working plan names “탉” for dinner after the Gangnam activities.",
    note: "The final venue, dishes, and dietary alternatives will be shared by the team.",
  },
  {
    title: "Jagalchi’s seafood culture",
    korean: "자갈치시장",
    label: "Market exploration",
    when: "January 8 · Busan",
    description:
      "Explore Busan’s seafood market as part of the afternoon program.",
    note: "A specific seafood meal or tasting is not included as a confirmed booking.",
  },
  {
    title: "Market snacks & local finds",
    korean: "시장 먹거리",
    label: "Explore at your own pace",
    when: "January 8 · Busan",
    description:
      "Gukje Market is on the draft route, while Bupyeong Kkangtong night market is an optional evening idea.",
    note: "Individual purchases and meal coverage should be checked with the organizers.",
  },
];
