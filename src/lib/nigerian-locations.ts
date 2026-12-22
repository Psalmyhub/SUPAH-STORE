export type NigerianLocation = { state: string; capital: string; cities: string[] };

export const NIGERIAN_LOCATIONS: NigerianLocation[] = [
  { state: "Abia", capital: "Umuahia", cities: ["Aba", "Umuahia", "Arochukwu", "Ohafia"] },
  { state: "Adamawa", capital: "Yola", cities: ["Yola", "Mubi", "Numan", "Jimeta"] },
  { state: "Akwa Ibom", capital: "Uyo", cities: ["Uyo", "Eket", "Ikot Ekpene", "Oron"] },
  { state: "Anambra", capital: "Awka", cities: ["Awka", "Onitsha", "Nnewi", "Ekwulobia"] },
  { state: "Bauchi", capital: "Bauchi", cities: ["Bauchi", "Azare", "Misau", "Jama'are"] },
  { state: "Bayelsa", capital: "Yenagoa", cities: ["Yenagoa", "Ogbia", "Brass", "Nembe"] },
  { state: "Benue", capital: "Makurdi", cities: ["Makurdi", "Gboko", "Otukpo", "Katsina-Ala"] },
  { state: "Borno", capital: "Maiduguri", cities: ["Maiduguri", "Biu", "Bama", "Dikwa"] },
  { state: "Cross River", capital: "Calabar", cities: ["Calabar", "Ikom", "Ogoja", "Ugep"] },
  { state: "Delta", capital: "Asaba", cities: ["Asaba", "Warri", "Sapele", "Ughelli", "Agbor"] },
  { state: "Ebonyi", capital: "Abakaliki", cities: ["Abakaliki", "Afikpo", "Onueke"] },
  { state: "Edo", capital: "Benin City", cities: ["Benin City", "Auchi", "Ekpoma", "Uromi"] },
  { state: "Ekiti", capital: "Ado-Ekiti", cities: ["Ado-Ekiti", "Ikere-Ekiti", "Iworoko", "Ijero-Ekiti"] },
  { state: "Enugu", capital: "Enugu", cities: ["Enugu", "Nsukka", "Agbani", "Udi"] },
  { state: "Gombe", capital: "Gombe", cities: ["Gombe", "Kumo", "Billiri", "Bajoga"] },
  { state: "Imo", capital: "Owerri", cities: ["Owerri", "Orlu", "Okigwe", "Mbaise"] },
  { state: "Jigawa", capital: "Dutse", cities: ["Dutse", "Hadejia", "Kazaure", "Gumel"] },
  { state: "Kaduna", capital: "Kaduna", cities: ["Kaduna", "Zaria", "Kafanchan", "Kachia"] },
  { state: "Kano", capital: "Kano", cities: ["Kano", "Wudil", "Gwarzo", "Bichi"] },
  { state: "Katsina", capital: "Katsina", cities: ["Katsina", "Daura", "Funtua", "Malumfashi"] },
  { state: "Kebbi", capital: "Birnin Kebbi", cities: ["Birnin Kebbi", "Argungu", "Yauri", "Zuru"] },
  { state: "Kogi", capital: "Lokoja", cities: ["Lokoja", "Okene", "Idah", "Kabba"] },
  { state: "Kwara", capital: "Ilorin", cities: ["Ilorin", "Offa", "Omu-Aran", "Jebba"] },
  { state: "Lagos", capital: "Ikeja", cities: ["Ikeja", "Lagos Island", "Lekki", "Epe", "Badagry", "Ikorodu", "Surulere"] },
  { state: "Nasarawa", capital: "Lafia", cities: ["Lafia", "Keffi", "Karu", "Nasarawa"] },
  { state: "Niger", capital: "Minna", cities: ["Minna", "Suleja", "Bida", "Kontagora"] },
  { state: "Ogun", capital: "Abeokuta", cities: ["Abeokuta", "Ijebu-Ode", "Sagamu", "Ota"] },
  { state: "Ondo", capital: "Akure", cities: ["Akure", "Ondo", "Owo", "Ikare-Akoko"] },
  { state: "Osun", capital: "Osogbo", cities: ["Osogbo", "Ile-Ife", "Ilesa", "Ede"] },
  { state: "Oyo", capital: "Ibadan", cities: ["Ibadan", "Ogbomoso", "Oyo", "Iseyin"] },
  { state: "Plateau", capital: "Jos", cities: ["Jos", "Bukuru", "Pankshin", "Shendam"] },
  { state: "Rivers", capital: "Port Harcourt", cities: ["Port Harcourt", "Obio-Akpor", "Bonny", "Eleme", "Okrika", "Oyigbo"] },
  { state: "Sokoto", capital: "Sokoto", cities: ["Sokoto", "Tambuwal", "Wurno", "Gwadabawa"] },
  { state: "Taraba", capital: "Jalingo", cities: ["Jalingo", "Wukari", "Bali", "Serti"] },
  { state: "Yobe", capital: "Damaturu", cities: ["Damaturu", "Potiskum", "Gashua", "Nguru"] },
  { state: "Zamfara", capital: "Gusau", cities: ["Gusau", "Kaura Namoda", "Talata Mafara", "Anka"] },
  { state: "FCT", capital: "Abuja", cities: ["Abuja", "Garki", "Wuse", "Maitama", "Gwarinpa", "Kubwa", "Bwari", "Kuje"] }
];

export const NIGERIAN_STATES = NIGERIAN_LOCATIONS.map((item) => item.state);
export const NIGERIAN_CITIES = NIGERIAN_LOCATIONS.flatMap((item) =>
  [...new Set([item.capital, ...item.cities])].map((city) => ({ state: item.state, city }))
);
