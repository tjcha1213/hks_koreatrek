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
      "Shared dinners in Seoul and Busan, local market discoveries, and conversations around the table: get to know Korea one flavor at a time.",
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
    profileUrl: "https://www.mofa.go.kr/eng/wpge/m_5740/contents.do",
    profileLabel: "Ministry of Foreign Affairs profile",
  },
  {
    name: "Park Young-sun",
    affiliation: "Policy conversation",
    when: "January 6 · Seoul",
    description:
      "A former Minister of SMEs and Startups, Park Young-sun worked as an MBC journalist and news anchor before entering public life. Her background spans the newsroom, government, and the world of entrepreneurs. The conversation adds a human perspective to our innovation day: how ideas reach the public, how businesses grow, and how policy shapes opportunity.",
    profileUrl:
      "https://www.rockefellerfoundation.org/profiles/young-sun-park/",
    profileLabel: "Rockefeller Foundation biography",
  },
  {
    name: "HKS Alumni in Korea",
    affiliation: "Harvard Kennedy School community",
    when: "January 6 · Seoul · Evening · Tentative",
    description:
      "The tentative alumni dinner offers an evening with the Harvard Kennedy School community in Korea. Around the table, classroom connections can become conversations about careers, public service, and everyday life in the country. If confirmed, it will be a chance to exchange stories from Cambridge and build relationships that extend beyond the trek.",
    profileUrl: "https://www.hks.harvard.edu/alumni",
    profileLabel: "HKS Alumni community",
  },
  {
    name: "Kim Hyun-gyeom",
    affiliation: "Chairman, PanStar Group · Maritime leadership conversation",
    when: "January 7 · Busan",
    description:
      "Kim Hyun-gyeom founded PanStar Enterprise in 1990 and serves as chairman of PanStar Group. His company built passenger and freight networks linking Korea, Japan, and China, then reached a new milestone in 2026 when the PanStar Acro completed a 50-day trial round trip from Busan to Europe through the Northern Sea Route—the first such round trip by a Korean carrier’s container ship. Bring questions about maritime entrepreneurship, Arctic operations, safety, sustainability, and Busan’s changing role in global logistics.",
    profileUrl: "https://www.panstar.co.kr/en/about/ceo",
    profileLabel: "PanStar official profile",
  },
  {
    name: "Park Soo-Young",
    affiliation:
      "HKS MPP ’96 · National Assembly member · Public service conversation",
    when: "January 8 · Busan",
    description:
      "An HKS MPP ’96 alumnus, National Assembly member Park Soo-Young represents a Busan constituency and brings experience from both elected office and public administration. The conversation adds an HKS and local policy perspective to a day spanning the city’s coastline, history, memorial spaces, and markets. Bring questions about regional development, public leadership, and the relationship between Busan and national policy.",
    profileUrl: "https://www.xn--bh3b03i2td.com/user/introduction.action",
    profileLabel: "Official biography",
  },
];
export const institutions = [
  {
    name: "Hanwha Aerospace",
    date: "January 5",
    description:
      "Meet Hanwha Aerospace during a day connecting Korea’s industrial development with its security history. The visit offers a closer look at aerospace and defense technology before the group continues toward Paju and the DMZ.",
    website: "https://www.hanwhaaerospace.com/eng/index.do",
  },
  {
    name: "Samsung Innovation Museum",
    date: "January 6",
    description:
      "Travel to Suwon to explore how electronics transformed daily life. Historical inventions, semiconductors, displays, and mobile technology connect the story of scientific discovery with the products we use every day.",
    website: "https://www.samsunginnovationmuseum.com/",
  },
  {
    name: "Naver AI",
    date: "January 6",
    description:
      "Explore Korea’s digital economy through a visit to Naver AI. Bring questions about the relationship between artificial intelligence, online services, and the people who use them—a contemporary counterpart to the morning’s history of invention.",
    website: "https://clova.ai/en",
  },
  {
    name: "PanStar",
    date: "January 7",
    description:
      "Begin with PanStar’s newest maritime milestone: in 2026, the PanStar Acro completed a 50-day trial round trip from Busan through the Northern Sea Route to European ports and back, the first such round trip by a Korean carrier’s container ship. Then explore the company’s established passenger, freight, cruise, and logistics businesses connecting Korea, Japan, and China, and continue the conversation over dinner.",
    website: "https://www.panstar.co.kr/en",
  },
] as const;
export const activities = [
  {
    title: "Explore royal Seoul and modern memory",
    korean: "경복궁 · 북촌 · 서대문형무소",
    when: "January 3 · Seoul",
    category: "Culture",
    status: "Trek experience",
    description:
      "Begin among Gyeongbokgung’s gates and courtyards, then continue through Bukchon’s historic hanok lanes before visiting Seodaemun Prison History Hall. Together, the three stops connect royal architecture and neighborhood life with the people who resisted colonial rule. The sequence offers a layered introduction to Seoul rather than treating the city’s past as a single story.",
    detail:
      "Wear comfortable shoes and warm layers for a full day on foot. Bukchon remains a residential neighborhood, and the prison museum is a memorial space, so move quietly and respectfully.",
    locationId: "gyeongbokgung",
    links: [
      { label: "Gyeongbokgung", url: "https://www.royalpalace.go.kr/eng/" },
      {
        label: "Seodaemun Prison History Hall",
        url: "https://sphh.sscmc.or.kr/eng/",
      },
    ],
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
    links: [
      {
        label: "War Memorial of Korea",
        url: "https://www.warmemo.or.kr:8443/Eng/index",
      },
      {
        label: "Imjingak destination guide",
        url: "https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?menuSn=351&vcontsId=107397",
      },
    ],
  },
  {
    title: "Go inside the industry conversations",
    korean: "한화 · 삼성 · 네이버",
    when: "January 5–6 · Seoul area",
    category: "Industry",
    status: "Trek experience",
    description:
      "Explore three different sides of Korea’s industrial story: Hanwha Aerospace, Samsung Innovation Museum, and Naver AI. The museum places electronics in a longer history of invention, while the company visits connect that story with organizations working across aerospace, manufacturing, digital platforms, and artificial intelligence today.",
    detail:
      "Bring questions about how technological ideas become products, services, and industries. Follow each host’s guidance on photography and access during the visits.",
    locationId: "samsung",
    links: [
      {
        label: "Hanwha Aerospace",
        url: "https://www.hanwhaaerospace.com/eng/index.do",
      },
      {
        label: "Samsung Innovation Museum",
        url: "https://www.samsunginnovationmuseum.com/",
      },
      { label: "Naver AI", url: "https://clova.ai/en" },
    ],
  },
  {
    title: "See sunrise on the Busan coast",
    korean: "해동용궁사 · 동백섬",
    when: "January 8 · Busan",
    category: "Nature",
    status: "Trek experience",
    description:
      "Start the day at Haedong Yonggungsa, where temple roofs and stone paths meet the rocky shoreline in the first light of morning. Continue around Dongbaekseom as wooded paths open toward the sea and Busan skyline. The two stops reveal contrasting relationships between the coast, spiritual life, and a modern port city before the day turns toward policy and history.",
    detail:
      "The waterfront can feel colder than the streets inland. Bring a windproof outer layer, keep your hands free for the walk, and leave time to enjoy the views.",
    locationId: "dongbaekseom",
    links: [
      {
        label: "Haedong Yonggungsa",
        url: "https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?vcontsId=108618",
      },
      {
        label: "Dongbaekseom",
        url: "https://www.visitbusan.net/en/index.do?lang_cd=en&menuCd=DOM_000000302002001000&uc_seq=284",
      },
    ],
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
    links: [
      {
        label: "Gukje Market",
        url: "https://www.visitbusan.net/en/index.do?lang_cd=en&menuCd=DOM_000000301001001000&uc_seq=399",
      },
      {
        label: "Jagalchi Market",
        url: "https://www.visitbusan.net/index.do?contentsSid=22&lang_cd=en&uc_seq=412",
      },
    ],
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
    links: [
      {
        label: "UNESCO World Heritage",
        url: "https://whc.unesco.org/en/list/736/",
      },
      { label: "Templestay", url: "https://eng.templestay.com/" },
    ],
  },
  {
    title: "Close the trek together",
    korean: "서울 복귀 · 환송 파티",
    when: "January 10 · Seoul",
    category: "Community",
    status: "Trek experience",
    description:
      "Return to Seoul after the Bulguksa temple stay and gather for the farewell party. The final evening creates space to reconnect the trek’s policy conversations, institutional visits, historical sites, coastal landscapes, and shared travel into a wider reflection. Celebrate the group’s journey, compare the moments that stayed with you, and carry new relationships back to Cambridge.",
    detail:
      "Keep the evening open for the group program and follow the organizing team’s final venue and timing instructions.",
    locationId: null,
    links: [
      {
        label: "Haebangchon guide",
        url: "https://english.visitseoul.net/area/Haebangchon-Shinheung-Market/ENP037951",
      },
    ],
  },
];
export const foods = [
  {
    title: "Lunch at Tosokchon Samgyetang",
    korean: "토속촌삼계탕 점심",
    label: "A warming Seoul lunch",
    when: "January 4 · Seochon, Seoul",
    description:
      "Between the Park Jin conversation and the Changdeokgung visit, gather for lunch at Tosokchon Samgyetang near Gyeongbokgung. Operating since 1983 in a traditional hanok setting, the restaurant is known for samgyetang: a whole young chicken simmered with glutinous rice, ginseng, garlic, jujube, and other aromatics. Let the warming bowl provide a quiet pause between the day’s policy conversation and palace walk.",
    note: "The restaurant photo shows Tosokchon itself. Ask the organizing team about the group menu, dietary accommodations, and exact meeting time.",
    links: [
      {
        label: "Restaurant guide",
        url: "https://korean.visitseoul.net/restaurants/TosokchonSamgyetang/KOPywjsmm",
      },
    ],
  },
  {
    title: "Dinner at 탉",
    korean: "탉 · 강남",
    label: "A shared Seoul dinner",
    when: "January 4 · Gangnam, Seoul",
    description:
      "After the Park Jin conversation and Changdeokgung visit, gather for dinner at 탉 in Gangnam. Korean meals are as much about the shared table as the individual plate: contrasting flavors, conversation, and the pleasure of eating together. Use the evening to compare impressions of diplomacy, palace heritage, and contemporary Seoul while getting to know fellow travelers beyond the bus and meeting room.",
    note: "The photo illustrates Korean shared-table dining. Ask the team about the meal’s dishes and dietary arrangements.",
    links: [],
  },
  {
    title: "Dinner with PanStar",
    korean: "팬스타 저녁식사",
    label: "Business & hospitality in Busan",
    when: "January 7 · Busan",
    description:
      "Continue the PanStar company visit over dinner in Busan. The shared meal gives the group time to move beyond presentations and ask how maritime transportation, logistics, passenger travel, and the port shape the company’s work. It is also a first evening in Korea’s principal port city, offering a natural transition from the journey south to the following day’s coastal and historical program.",
    note: "Follow the organizing team’s venue details and share dietary requirements before the trek.",
    links: [{ label: "PanStar", url: "https://www.panstar.co.kr/en" }],
  },
  {
    title: "Jagalchi’s seafood culture",
    korean: "자갈치시장",
    label: "Busan by the sea",
    when: "January 8 · Busan",
    description:
      "At Jagalchi, the harbor and the dining table feel closely connected. Live and dried seafood, busy stalls, and the work of the market’s vendors reveal the rhythms of a port city. Explore with your eyes as well as your appetite: look at the variety of fish and shellfish, the ways they are displayed, and the conversations that animate the market.",
    note: "For individual food purchases, ask about the preparation, portion, and price before ordering.",
    links: [
      {
        label: "Jagalchi Market guide",
        url: "https://www.visitbusan.net/index.do?contentsSid=22&lang_cd=en&uc_seq=412",
      },
    ],
  },
  {
    title: "Market snacks & local finds",
    korean: "시장 먹거리",
    label: "Street-food discoveries",
    when: "January 8 · Busan",
    description:
      "Follow the aromas through Busan’s market lanes. Around Gukje, look out for hotteok, a sweet filled pancake, as well as skewered snacks, eomuk, and gimbap. The visit is an opportunity to see how food, household commerce, migration, and the harbor meet at street level. Choose a small bite if time allows, pause by a stall, and take in the pace of the city around you.",
    note: "Market suggestions are ideas for independent exploring. Let vendors know about allergies and ask what is in each dish.",
    links: [
      {
        label: "Gukje Market Food Street",
        url: "https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=90815",
      },
    ],
  },
  {
    title: "Wrap-up dinner at Shinheung Market",
    korean: "신흥시장 마무리 저녁식사",
    label: "A final evening in Haebangchon",
    when: "January 10 · Haebangchon, Seoul",
    description:
      "After returning from the Bulguksa temple stay, gather for the trek’s wrap-up dinner at Shinheung Market in Haebangchon. The market reflects the neighborhood’s post-liberation history while its compact lanes now bring together Korean cooking, international restaurants, cafés, and small independent businesses. Use the final meal to revisit the trek’s conversations, places, and shared experiences before morning checkout.",
    note: "The market contains many independent businesses. Follow the organizing team’s final restaurant, menu, meeting-point, and dietary guidance.",
    links: [
      {
        label: "Shinheung Market guide",
        url: "https://english.visitseoul.net/area/Haebangchon-Shinheung-Market/ENP037951",
      },
      {
        label: "Haebangchon background",
        url: "https://en.wikipedia.org/wiki/Haebangchon",
      },
    ],
  },
];
