const properties = [
  {
    id: 1,
    title: "Appartement de caractère",
    location: "Lyon 5e",
    type: "Appartement",
    mode: "acheter",
    price: 465000,
    area: 89,
    rooms: 4,
    beds: 3,
    image: "appart.jpg",
    tag: "Coup de cœur",
    description:
      "Un appartement lumineux à l'esprit contemporain, avec de beaux volumes et une atmosphère chaleureuse. Une adresse pensée pour profiter pleinement du quartier.",
  },
  {
    id: 2,
    title: "Maison contemporaine avec jardin",
    location: "Écully",
    type: "Maison",
    mode: "acheter",
    price: 895000,
    area: 175,
    rooms: 6,
    beds: 4,
    image: "maison.jpg",
    tag: "Exclusivité",
    description:
      "Une maison familiale ouverte sur l'extérieur, avec de généreux espaces de vie et un jardin propice aux moments de détente.",
  },
  {
    id: 3,
    title: "Élégant duplex rénové",
    location: "Lyon 4e",
    type: "Appartement",
    mode: "acheter",
    price: 549000,
    area: 112,
    rooms: 4,
    beds: 3,
    image: "duplex.jpg",
    tag: "Nouveauté",
    description:
      "Un duplex de charme aux finitions soignées, où les matières naturelles rencontrent une architecture contemporaine.",
  },
  {
    id: 4,
    title: "Appartement lumineux et cosy",
    location: "Lyon 7e",
    type: "Appartement",
    mode: "louer",
    price: 1150,
    area: 56,
    rooms: 2,
    beds: 1,
    image: "location.jpg",
    tag: "À louer",
    description:
      "Un espace accueillant et fonctionnel, idéal pour profiter de la vie de quartier et des commerces.",
  },
  {
    id: 5,
    title: "Appartement au cœur de la Presqu'île",
    location: "Lyon 2e",
    type: "Appartement",
    mode: "louer",
    price: 1480,
    area: 74,
    rooms: 3,
    beds: 2,
    image: "studio.jpg",
    tag: "À louer",
    description:
      "Un appartement confortable au style épuré, avec des pièces lumineuses et une belle distribution.",
  },
  {
    id: 6,
    title: "Villa aux lignes épurées",
    location: "Lyon 6e",
    type: "Maison",
    mode: "acheter",
    price: 1120000,
    area: 210,
    rooms: 7,
    beds: 5,
    image: "villa.jpg",
    tag: "Bien d'exception",
    description:
      "Une propriété contemporaine offrant des espaces généreux, une belle luminosité et une architecture au caractère affirmé.",
  },
];
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const fmt = (n) => new Intl.NumberFormat("fr-FR").format(n) + " €";
let mode = "acheter",
  filters = { location: "", type: "", budget: 0, minArea: 0, minBeds: 0 },
  onlyFav = false,
  showAll = true;
let saved = [];
try {
  saved = JSON.parse(localStorage.getItem("ecrin-favorites") || "[]");
  if (!Array.isArray(saved)) saved = [];
} catch {}
const price = (p) => fmt(p.price) + (p.mode === "louer" ? " / mois" : "");
function setBudget() {
  const options =
    mode === "acheter"
      ? [250000, 400000, 500000, 600000, 900000, 1200000]
      : [800, 1200, 1500, 2000, 3000];
  $("#budget").innerHTML =
    '<option value="">Sans limite</option>' +
    options
      .map(
        (v) =>
          '<option value="' +
          v +
          '">' +
          fmt(v) +
          (mode === "louer" ? " / mois" : "") +
          "</option>",
      )
      .join("");
}
function setMode(m) {
  mode = m;
  $$("[data-tab]").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === m);
    b.setAttribute("aria-pressed", String(b.dataset.tab === m));
  });
  setBudget();
}
function clearFilter() {
  filters = { location: "", type: "", budget: 0, minArea: 0, minBeds: 0 };
  $("#location").value = "";
  $("#type").value = "";
  $("#minArea").value = "0";
  $("#minBeds").value = "0";
  $("#budget").value = "";
  $("#sort").value = "default";
  showAll = true;
  onlyFav = false;
  render();
}
function applyMode(m) {
  setMode(m);
  filters = { location: "", type: "", budget: 0, minArea: 0, minBeds: 0 };
  $("#location").value = "";
  $("#type").value = "";
  $("#minArea").value = "0";
  $("#minBeds").value = "0";
  showAll = false;
  onlyFav = false;
  render();
}
const mobileList = matchMedia("(max-width: 760px)");
let expandedList = false;

const showMore = document.createElement("button");
showMore.type = "button";
showMore.className = "outline";
showMore.style.margin = "24px auto 0";
showMore.setAttribute("aria-controls", "grid");

$("#grid").after(showMore);

showMore.onclick = () => {
    expandedList = true;
    render();
    $("#grid .property:nth-child(4) button")?.focus();
};

mobileList.addEventListener("change", () => render());
function render() {
  let list = properties.filter((p) =>
    onlyFav
      ? saved.includes(p.id)
      : (showAll || p.mode === mode) &&
        (!filters.location || p.location === filters.location) &&
        (!filters.type || p.type === filters.type) &&
        (!filters.budget || p.price <= filters.budget) &&
        (!filters.minArea || p.area >= filters.minArea) &&
        (!filters.minBeds || p.beds >= filters.minBeds),
  );
  const sort = $("#sort").value;
  if (sort === "asc") list.sort((a, b) => a.price - b.price);
  if (sort === "desc") list.sort((a, b) => b.price - a.price);
  if (sort === "area") list.sort((a, b) => b.area - a.area);
  $("#resultCount").textContent =
    list.length +
    " bien" +
    (list.length !== 1 ? "s" : "") +
    (onlyFav
      ? " en favoris"
      : showAll
        ? " à découvrir"
        : mode === "louer"
          ? " à louer"
          : " à vendre");
  $("#favCount").textContent = saved.length;
  $("#favNav").setAttribute("aria-pressed", String(onlyFav));
  $("#empty").hidden = !!list.length;
  const limited = mobileList.matches &&
    !expandedList && showAll && !onlyFav &&
    sort === "default" && list.length > 3;

showMore.style.display = limited ? "block" : "none";
showMore.textContent = `Voir les ${list.length - 3} autres biens`;

$("#grid").innerHTML = (limited ? list.slice(0, 3) : list)
    .map(
      (p) =>
        `<article class="property"><div class="property-image"><button class="property-photo-link" data-detail="${p.id}" aria-label="Voir ${p.title}"><img src="images/${p.image}" alt="${p.title}" loading="lazy"></button><span class="tag">${p.tag}</span><button class="heart ${saved.includes(p.id) ? "saved" : ""}" data-fav="${p.id}" aria-label="${saved.includes(p.id) ? "Retirer des" : "Ajouter aux"} favoris : ${p.title}" aria-pressed="${saved.includes(p.id)}">${saved.includes(p.id) ? "♥" : "♡"}</button></div><div class="property-body"><p class="where">${p.location.toUpperCase()} · ${p.type.toUpperCase()}</p><p class="price">${price(p)}</p><h3>${p.title}</h3><div class="features"><span>${p.area} m²</span><span>·</span><span>${p.rooms} pièces</span><span>·</span><span>${p.beds} ch.</span></div><button class="detail-btn" data-detail="${p.id}">Découvrir le bien</button></div></article>`,
    )
    .join("");
}
function toggleFav(id) {
  saved = saved.includes(id) ? saved.filter((v) => v !== id) : [...saved, id];
  try {
    localStorage.setItem("ecrin-favorites", JSON.stringify(saved));
  } catch {}
  render();
}
    const galleryData = {
    "1": [
        {
            "id": 1,
            "index": 1,
            "file": "1-1.jpg",
            "label": "Séjour et cuisine",
            "page": "https://unsplash.com/photos/a-living-room-filled-with-furniture-and-a-kitchen-DS9Xc7AWmwQ",
            "source": "https://images.unsplash.com/photo-1680416124510-5eae1beca412",
            "author": "Christian (axcreativeagency)"
        },
        {
            "id": 1,
            "index": 2,
            "file": "1-2.jpg",
            "label": "Autre vue du salon",
            "page": "https://unsplash.com/photos/a-living-room-with-a-couch-a-table-and-some-chairs-B5EPQVhBD70",
            "source": "https://images.unsplash.com/photo-1680416124536-22b16c411402",
            "author": "Christian (axcreativeagency)"
        }
    ],
    "2": [
        {
            "id": 2,
            "index": 1,
            "file": "2-1.jpg",
            "label": "Pièce de vie",
            "page": "https://unsplash.com/photos/a-living-room-filled-with-furniture-and-a-kitchen-PE4pFgcYzoQ",
            "source": "https://images.unsplash.com/photo-1649083048337-4aeb6dda80bb",
            "author": "Bailey Alexander"
        },
        {
            "id": 2,
            "index": 2,
            "file": "2-2.jpg",
            "label": "Cuisine",
            "page": "https://unsplash.com/photos/a-large-kitchen-with-a-center-island-and-bar-stools-cYeCxtKpTTQ",
            "source": "https://images.unsplash.com/photo-1649083048597-d7b4f1e8a386",
            "author": "Bailey Alexander"
        },
        {
            "id": 2,
            "index": 3,
            "file": "2-3.jpg",
            "label": "Chambre",
            "page": "https://unsplash.com/photos/a-bedroom-with-a-bed-and-a-ceiling-fan-ia45picKwhY",
            "source": "https://images.unsplash.com/photo-1649083047855-203d8363d893",
            "author": "Bailey Alexander"
        },
        {
            "id": 2,
            "index": 4,
            "file": "2-4.jpg",
            "label": "Salle de bain",
            "page": "https://unsplash.com/photos/a-bathroom-with-two-sinks-and-a-bathtub-iLyLHokKEEc",
            "source": "https://images.unsplash.com/photo-1649083047668-e57d682e5749",
            "author": "Bailey Alexander"
        }
    ],
    "3": [
        {
            "id": 3,
            "index": 1,
            "file": "3-1.jpg",
            "label": "Séjour et cuisine",
            "page": "https://unsplash.com/photos/a-living-room-filled-with-furniture-and-a-kitchen--E2-jiwSthQ",
            "source": "https://images.unsplash.com/photo-1738748444626-ed333be8afc7",
            "author": "Alexey Aladashvili"
        },
        {
            "id": 3,
            "index": 2,
            "file": "3-2.jpg",
            "label": "Chambre",
            "page": "https://unsplash.com/photos/a-bed-sitting-in-a-bedroom-next-to-a-closet-etIFTz0LhFQ",
            "source": "https://images.unsplash.com/photo-1738748444659-f8975b12ce57",
            "author": "Alexey Aladashvili"
        },
        {
            "id": 3,
            "index": 3,
            "file": "3-3.jpg",
            "label": "Détail de chambre",
            "page": "https://unsplash.com/photos/a-bed-sitting-next-to-a-night-stand-with-a-light-on-it-AGKDFnYxSYQ",
            "source": "https://images.unsplash.com/photo-1738748444662-7fddb55f58dd",
            "author": "Alexey Aladashvili"
        }
    ],
    "4": [
        {
            "id": 4,
            "index": 1,
            "file": "4-1.jpg",
            "label": "Séjour et cuisine",
            "page": "https://unsplash.com/photos/stylish-interior-with-kitchen-living-area-and-hallway-QLxwC1Z-ceM",
            "source": "https://images.unsplash.com/photo-1781249144315-8db5ee041f7d",
            "author": "Irena Oze"
        },
        {
            "id": 4,
            "index": 2,
            "file": "4-2.jpg",
            "label": "Salon",
            "page": "https://unsplash.com/photos/modern-living-room-with-sofa-coffee-table-and-open-book-XA8q0WPQVk0",
            "source": "https://images.unsplash.com/photo-1781249144372-e76e32526473",
            "author": "Irena Oze"
        },
        {
            "id": 4,
            "index": 3,
            "file": "4-3.jpg",
            "label": "Entrée et circulation",
            "page": "https://unsplash.com/photos/modern-white-hallway-with-arched-doorways-and-dark-flooring-laazSoSwtsE",
            "source": "https://images.unsplash.com/photo-1781249144283-454f5fb2c348",
            "author": "Irena Oze"
        }
    ],
    "5": [
        {
            "id": 5,
            "index": 1,
            "file": "5-1.jpg",
            "label": "Pièce de vie",
            "page": "https://unsplash.com/photos/a-kitchen-and-living-room-in-a-one-bedroom-apartment-OqZaRVv3_zE",
            "source": "https://images.unsplash.com/photo-1723641285881-31d001a0dc4b",
            "author": "Lisa Anna"
        },
        {
            "id": 5,
            "index": 3,
            "file": "5-3.jpg",
            "label": "Chambre",
            "page": "https://unsplash.com/photos/a-bedroom-with-a-bed-dresser-and-television-I3_-cKKdEdI",
            "source": "https://images.unsplash.com/photo-1723641281371-47936ffecc64",
            "author": "Lisa Anna"
        }
    ],
    "6": [
        {
            "id": 6,
            "index": 1,
            "file": "6-1.jpg",
            "label": "Salon",
            "page": "https://unsplash.com/photos/modern-living-room-with-large-windows-overlooking-nature-aDtv0uDomA0",
            "source": "https://images.unsplash.com/photo-1758565811178-6341e9999f48",
            "author": "Caroline Badran"
        },
        {
            "id": 6,
            "index": 2,
            "file": "6-2.jpg",
            "label": "Salle à manger et terrasse",
            "page": "https://unsplash.com/photos/modern-kitchen-and-dining-area-with-outdoor-seating-WIBUUo5G_ys",
            "source": "https://images.unsplash.com/photo-1758565811522-86b7ba4d5300",
            "author": "Caroline Badran"
        },
        {
            "id": 6,
            "index": 3,
            "file": "6-3.jpg",
            "label": "Cuisine",
            "page": "https://unsplash.com/photos/modern-kitchen-with-island-and-bar-stools-BaKdrhCvn0E",
            "source": "https://images.unsplash.com/photo-1758565811438-23e44c7c65fa",
            "author": "Caroline Badran"
        },
        {
            "id": 6,
            "index": 4,
            "file": "6-4.jpg",
            "label": "Cuisine et salle à manger",
            "page": "https://unsplash.com/photos/modern-kitchen-and-dining-area-with-large-windows-8FIqK2J7jSc",
            "source": "https://images.unsplash.com/photo-1758565810954-7c97ad680715",
            "author": "Caroline Badran"
        }
    ]
};

    const dialog = $("#detail");
    const content = $("#detailContent");
    properties.forEach(p => { p.image = "galeries/" + galleryData[p.id][0].file; });
    // Plans originaux, fictifs, non à l'échelle.
    // Chaque enregistrement : nom, surface, mobilier, x, y, largeur, hauteur, porte.
    const R = (name, area, type, x, y, w, h, door = "") => ({name, area, type, x, y, w, h, door});
    const H = (name, x, y, w, h, area = null) => R(name, area, "hall", x, y, w, h);

    const levels = {
        1: [
            ["Niveau unique", [
                R("Séjour",29,"living",0,0,6.1,4.1,"B"),
                R("Cuisine",11,"kitchen",6.1,0,3.4,4.1,"B"),
                R("Salle de bain",6,"bath",9.5,0,2.5,4.1,"B"),
                H("Entrée / dégagement",0,4.1,12,1.35,7),
                R("Chambre 1",13,"bed",0,5.45,4.3,3.55,"T"),
                R("Chambre 2",12,"bed",4.3,5.45,4,3.55,"T"),
                R("Chambre 3",11,"bed",8.3,5.45,3.7,3.55,"T")
            ]]
        ],
        2: [
            ["Rez-de-chaussée", [
                R("Salon",40,"living",0,0,6.4,4.5,"B"),
                R("Salle à manger",18,"dining",6.4,0,3.1,4.5,"B"),
                R("Cuisine",18,"kitchen",9.5,0,3.5,4.5,"B"),
                H("Entrée / escalier",0,4.5,13,1.4,9),
                R("Chambre 1",15,"bed",0,5.9,5.2,3.1,"T"),
                R("Salle d'eau",6,"bath",5.2,5.9,3.3,3.1,"T"),
                R("Escalier",null,"stairs",8.5,5.9,4.5,3.1,"T")
            ]],
            ["Étage", [
                R("Chambre 2",16,"bed",0,0,5.1,3.9,"B"),
                R("Chambre 3",14,"bed",5.1,0,4.2,3.9,"B"),
                R("Rangements",8,"storage",9.3,0,2.7,3.9,"B"),
                H("Palier / escalier",0,3.9,12,1.35,8),
                R("Chambre 4",14,"bed",0,5.25,4.8,3.2,"T"),
                R("Salle de bain",9,"bath",4.8,5.25,4,3.2,"T"),
                R("Escalier",null,"stairs",8.8,5.25,3.2,3.2,"T")
            ]]
        ],
        3: [
            ["Niveau inférieur", [
                R("Séjour",31,"living",0,0,7.2,4.4,"B"),
                R("Cuisine",12,"kitchen",7.2,0,4.8,4.4,"B"),
                H("Entrée / escalier",0,4.4,12,1.4,9),
                R("Chambre 1",13,"bed",0,5.8,7.2,3.2,"T"),
                R("Escalier",null,"stairs",7.2,5.8,4.8,3.2,"T")
            ]],
            ["Niveau supérieur", [
                R("Chambre 2",14,"bed",0,0,5.1,4.2,"B"),
                R("Chambre 3",14,"bed",5.1,0,5.1,4.2,"B"),
                H("Palier / escalier",0,4.2,10.2,1.3,10),
                R("Salle de bain",9,"bath",0,5.5,5.5,3,"T"),
                R("Escalier",null,"stairs",5.5,5.5,4.7,3,"T")
            ]]
        ],
        4: [
            ["Niveau unique", [
                R("Séjour",23,"living",0,0,6.3,5,"B"),
                R("Cuisine",8,"kitchen",6.3,0,3.7,3,"B"),
                H("Entrée",6.3,3,3.7,2),
                H("Dégagement",0,5,10,1.15,5),
                R("Chambre",14,"bed",0,6.15,6.5,3.35,"T"),
                R("Salle de bain",6,"bath",6.5,6.15,3.5,3.35,"T")
            ]]
        ],
        5: [
            ["Niveau unique", [
                R("Séjour",25,"living",0,0,6.4,4.5,"B"),
                R("Cuisine",10,"kitchen",6.4,0,5.6,2.6,"B"),
                H("Entrée",6.4,2.6,5.6,1.9),
                H("Dégagement",0,4.5,12,1.15,7),
                R("Chambre 1",14,"bed",0,5.65,4.9,3.35,"T"),
                R("Chambre 2",12,"bed",4.9,5.65,4.3,3.35,"T"),
                R("Salle de bain",6,"bath",9.2,5.65,2.8,3.35,"T")
            ]]
        ],
        6: [
            ["Rez-de-chaussée", [
                R("Séjour",48,"living",0,0,6.5,4.8,"B"),
                R("Salle à manger",24,"dining",6.5,0,3.6,4.8,"B"),
                R("Cuisine",20,"kitchen",10.1,0,3.9,4.8,"B"),
                H("Entrée / circulation",0,4.8,14,1.35,12),
                R("Chambre 1",18,"bed",0,6.15,6.2,3.35,"T"),
                R("Salle d'eau",7,"bath",6.2,6.15,3.5,3.35,"T"),
                R("Escalier",null,"stairs",9.7,6.15,4.3,3.35,"T")
            ]],
            ["Étage", [
                R("Chambre 2",16,"bed",0,0,4.9,4,"B"),
                R("Chambre 3",14,"bed",4.9,0,4.2,4,"B"),
                R("Salle de bain",12,"bath",9.1,0,3.9,4,"B"),
                H("Palier / rangements",0,4,13,1.35,12),
                R("Chambre 4",14,"bed",0,5.35,4.9,3.8,"T"),
                R("Chambre 5",13,"bed",4.9,5.35,4.2,3.8,"T"),
                R("Escalier",null,"stairs",9.1,5.35,3.9,3.8,"T")
            ]]
        ]
    };

    const palette = {
        living:"#f0eee7", dining:"#f0eee7", kitchen:"#eeece5",
        bed:"#f4f0e9", bath:"#e9efed", hall:"#faf9f5",
        stairs:"#eeede8", storage:"#eeede8"
    };

    function icon(type) {
        const s = 'stroke="#778079" stroke-width="1.6" fill="#e1dfd5"';
        if (type === "bed") return `
            <rect x="-32" y="-35" width="64" height="76" rx="3" ${s}/>
            <rect x="-27" y="-30" width="24" height="16" rx="3" fill="white" stroke="#929993"/>
            <rect x="3" y="-30" width="24" height="16" rx="3" fill="white" stroke="#929993"/>
            <rect x="-28" y="-10" width="56" height="46" rx="2" fill="#c6cec3" stroke="#929993"/>
            <rect x="-49" y="-34" width="13" height="17" ${s}/>
            <rect x="36" y="-34" width="13" height="17" ${s}/>
        `;
        if (type === "living") return `
            <rect x="-58" y="-40" width="116" height="75" rx="3" fill="#ece7dc" stroke="#c9c4b8"/>
            <rect x="-52" y="-37" width="104" height="27" rx="3" ${s}/>
            <path d="M-46 -29H46M-15 -28V-12M15 -28V-12" fill="none" stroke="#929993"/>
            <rect x="-27" y="2" width="54" height="25" rx="8" fill="#d0bc9e" stroke="#8b8b7b"/>
            <rect x="-48" y="38" width="96" height="8" fill="#c8c2b5" stroke="#a2a59c"/>
        `;
        if (type === "dining") return `
            <rect x="-36" y="-19" width="72" height="38" rx="7" fill="#d0bc9e" stroke="#8b8b7b"/>
            ${[-23,0,23].map(x=>`<rect x="${x-8}" y="-33" width="16" height="12" rx="3" ${s}/><rect x="${x-8}" y="21" width="16" height="12" rx="3" ${s}/>`).join("")}
        `;
        if (type === "kitchen") return `
            <path d="M-56 -38H56V-15H-34V35H-56Z" ${s}/>
            <rect x="12" y="-34" width="27" height="15" rx="2" fill="white" stroke="#929993"/>
            <path d="M-44 -13V22M-50 0H-38" stroke="#929993" fill="none"/>
            ${[-25,-10].map(x=>`<circle cx="${x}" cy="-27" r="5" fill="#444d48"/>`).join("")}
            <rect x="-3" y="8" width="47" height="21" rx="2" ${s}/>
        `;
        if (type === "bath") return `
            <rect x="-46" y="-33" width="30" height="68" rx="4" fill="white" stroke="#778079"/>
            <rect x="-41" y="-27" width="20" height="55" rx="9" fill="#e9efed" stroke="#a0aeaa"/>
            <rect x="10" y="-31" width="28" height="18" rx="3" fill="white" stroke="#778079"/>
            <ellipse cx="24" cy="-22" rx="9" ry="5" fill="#e9efed" stroke="#a0aeaa"/>
            <rect x="14" y="4" width="19" height="12" rx="2" fill="white" stroke="#778079"/>
            <ellipse cx="23.5" cy="21" rx="11" ry="15" fill="white" stroke="#778079"/>
        `;
        if (type === "stairs") return `
            <rect x="-30" y="-40" width="60" height="80" fill="#f3f1e9" stroke="#778079" stroke-width="1.6"/>
            ${Array.from({length:9},(_,i)=>`<path d="M-30 ${-32+i*8}H30" stroke="#a0a49b"/>`).join("")}
            <path d="M0 29V-29L-5 -21M0 -29L5 -21" stroke="#59625a" stroke-width="1.5" fill="none"/>
        `;
        if (type === "storage") return `
            <rect x="-33" y="-27" width="66" height="54" ${s}/>
            <path d="M-11 -27V27M11 -27V27" stroke="#929993"/>
        `;
        return "";
    }

    function drawPlan(rooms, totalArea, entranceAllowed=true) {
        const U = 56;
        const maxX = Math.max(...rooms.map(r=>r.x+r.w))*U;
        const maxY = Math.max(...rooms.map(r=>r.y+r.h))*U;
        const doors = [];
        const roomDraw = rooms.map(r => {
            const x=r.x*U, y=r.y*U, w=r.w*U, h=r.h*U;
            const hall=r.type==="hall";
            const labelY = hall ? y+h/2-(r.area!==null?4:-5) : r.door==="T" ? y+h-33 : y+23;
            const smallTop = r.door==="B" && h<180;
            const scale=Math.min(1.05, (w-15)/125, (h-(smallTop?80:48))/100);
            let d="";
            if (r.door) {
                const px=x+w/2-17, py=r.door==="T"?y:y+h;
                const sign=r.door==="T"?1:-1;
                d=`<path d="M${px} ${py}h34" stroke="#fff" stroke-width="7"/>
                   <path d="M${px} ${py}v${sign*34}M${px+34} ${py}A34 34 0 0 ${sign===1?1:0} ${px} ${py+sign*34}" fill="none" stroke="#707970" stroke-width="1.4"/>`;
            }
            doors.push(d);
            return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${palette[r.type]}" stroke="#303b35" stroke-width="5"/>
                ${!hall?`<g transform="translate(${x+w/2} ${y+h*(smallTop ? .56 : .49)}) scale(${Math.max(.35,scale)})">${icon(r.type)}</g>`:""}
                <text x="${x+w/2}" y="${labelY}" text-anchor="middle" font-size="${w<160?12:14}" font-weight="600" fill="#29332c">${r.name}</text>
                ${r.area!==null?`<text x="${x+w/2}" y="${labelY+17}" text-anchor="middle" font-size="12" fill="#657269">${r.area} m²</text>`:""}
                `;
        }).join("");
        // Les zones de circulation adjacentes communiquent.
        const halls=rooms.filter(room=>room.type==="hall");
        halls.forEach(a=>halls.forEach(b=>{
            if(a!==b && Math.abs(a.y+a.h-b.y)<0.001){
                const left=Math.max(a.x,b.x)*U,right=Math.min(a.x+a.w,b.x+b.w)*U;
                if(right-left>20) doors.push(`<path d="M${left+8} ${b.y*U}H${right-8}" stroke="#faf9f5" stroke-width="7"/>`);
            }
        }));
        // Windows only on outer top/bottom walls, away from doors.
        const windows = rooms.filter(r=>r.type!=="hall" && r.type!=="stairs" && r.type!=="storage").map(r=>{
            const x=r.x*U+r.w*U/2, y=r.y===0?0:Math.abs((r.y+r.h)*U-maxY)<.01?maxY:null;
            if(y===null) return "";
            const half=Math.min(36,r.w*U*.25);
            return `<path d="M${x-half} ${y}H${x+half}" stroke="white" stroke-width="8"/><path d="M${x-half} ${y-2}H${x+half}M${x-half} ${y+2}H${x+half}" stroke="#88a8ac" stroke-width="1.7"/>`;
        }).join("");
        const entrance=rooms.find(r=>r.type==="hall"&&r.x===0);
        const ey=entrance?(entrance.y+entrance.h/2)*U:0;
        const entry=entrance&&entranceAllowed?`<path d="M0 ${ey-16}v32" stroke="#fff" stroke-width="8"/><path d="M0 ${ey-16}h32M0 ${ey+16}A32 32 0 0 0 32 ${ey-16}" fill="none" stroke="#707970" stroke-width="1.4"/><text x="0" y="${maxY+28}" font-size="12" fill="#536358">Entrée côté circulation</text>`:"";
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 ${maxX+40} ${maxY+62}" width="${maxX+40}" height="${maxY+62}" role="img" aria-label="Plan indicatif du logement de ${totalArea} mètres carrés" style="width:100%;height:auto;display:block;font-family:Arial,sans-serif">
          <rect x="-20" y="-20" width="${maxX+40}" height="${maxY+62}" fill="#fff"/>
          ${roomDraw}${doors.join("")}${windows}${entry}
          <text x="${maxX}" y="${maxY+28}" text-anchor="end" font-size="11" fill="#657269">Schéma non coté · Non à l’échelle</text>
        </svg>`;
    }


    function floorPlan(p) {
        return '<div class="plans-pro-container">' + levels[p.id].map(([title,rooms],i) =>
            `<section class="plans-pro-level"><h4>${title}</h4><div class="plan-drawing">${drawPlan(rooms,p.area,i===0)}</div></section>`
        ).join("") + '</div>';
    }
    const energyById = {1:["D","D"],2:["B","A"],3:["C","C"],4:["C","B"],5:["D","C"],6:["B","B"]};
    const energyColors = {A:"#287c4d",B:"#438b52",C:"#769744",D:"#a68c2c",E:"#ba7535",F:"#bf5539",G:"#a83936"};
    function energyScale(label, grade) {
      return `<div class="energy-row"><div class="energy-label"><span>${label}</span><strong>Classe ${grade}</strong></div><div class="energy-scale" aria-label="${label} : classe ${grade}, illustrative">${Object.keys(energyColors).map(letter=>`<span class="${letter===grade?"current":""}" style="--energy-color:${energyColors[letter]}">${letter}</span>`).join("")}</div></div>`;
    }
    // Remplace uniquement la fenêtre de détail, sans toucher aux filtres.
    function openDetail(id) {
        const p = properties.find(x => x.id === id);
        if (!p) return;
        const photos = galleryData[id] || [];
        if (!photos.length) return;
        let current = 0;

        content.innerHTML = `
            <div class="gallery-column"><div class="gallery-stage">
                <img id="galleryCurrent" src="images/galeries/${photos[0].file}" alt="${photos[0].label}">
                <button class="gallery-arrow gallery-prev" aria-label="Photo précédente">‹</button>
                <button class="gallery-arrow gallery-next" aria-label="Photo suivante">›</button>
                <span class="gallery-count" aria-live="polite"></span>
            </div>
            <div class="gallery-thumbs">${photos.map((photo, i) => `
                <button class="gallery-thumb" data-photo-index="${i}" aria-label="${photo.label}" aria-pressed="false">
                    <img src="images/galeries/${photo.file}" alt="${photo.label}" loading="lazy">
                </button>
            `).join("")}</div>
            <p class="gallery-caption"></p></div>
            <div class="detail-body">
                <p class="eyebrow dark">${p.location} · ${p.mode === "acheter" ? "À vendre" : "À louer"}</p>
                <h2>${p.title}</h2>
                <p class="price">${price(p)}</p>
                ${p.mode==="acheter"?`<p class="unit-price">${fmt(Math.round(p.price/p.area))} / m²</p>`:""}
                <div class="features"><span>${p.area} m²</span><span>${p.rooms} pièce${p.rooms > 1 ? "s" : ""}</span><span>${p.beds} chambre${p.beds > 1 ? "s" : ""}</span></div>
                <p>${p.description}</p>
                <details class="energy-details">
                  <summary>Performance énergétique <span class="energy-grade" style="--energy-color:${energyColors[energyById[id][0]]}">${energyById[id][0]}</span></summary>
                  ${energyScale("Énergie",energyById[id][0])}
                  ${energyScale("Émissions de gaz à effet de serre",energyById[id][1])}
                  <p class="energy-note">Classes fictives pour la démonstration ; aucun diagnostic réel n’a été réalisé.</p>
                </details>
                <div class="gallery-actions">
                    <button class="btn" id="visit">Demander une visite</button>
                    <button class="outline" id="planToggle" aria-controls="propertyPlan" aria-expanded="false">Voir le plan</button>
                </div>
                <p class="demo-info">Annonce fictive. Photographies d’illustration provenant d’Unsplash.</p>
            </div>
                <section id="propertyPlan" class="property-plan" hidden>
                    <h3>Plan du logement — ${p.area} m²</h3>
                    ${floorPlan(p)}
                    <p class="plan-note">Schéma fictif, non à l'échelle, sans valeur architecturale. Il ne représente pas le plan réel des lieux photographiés.</p>
                </section>

        `;

        function showPhoto(index) {
            current = (index + photos.length) % photos.length;
            const photo = photos[current];
            const img = content.querySelector("#galleryCurrent");
            img.src = "images/galeries/" + photo.file;
            img.parentElement.style.setProperty("--photo-bg", `url("${img.src}")`);
            img.alt = photo.label;
            content.querySelector(".gallery-count").textContent = (current + 1) + " / " + photos.length;
            const caption = content.querySelector(".gallery-caption");
            caption.replaceChildren(document.createTextNode(photo.label + " · "));
            const link = document.createElement("a");
            link.href = photo.page;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = photo.author + " · Unsplash";
            caption.append(link);
            content.querySelectorAll(".gallery-thumb").forEach((thumb, i) => {
                thumb.setAttribute("aria-pressed", String(i === current));
            });
        }

        content.querySelector(".gallery-prev").onclick = () => showPhoto(current - 1);
        content.querySelector(".gallery-next").onclick = () => showPhoto(current + 1);
        content.querySelectorAll(".gallery-thumb").forEach(btn => {
            btn.onclick = () => showPhoto(Number(btn.dataset.photoIndex));
        });
        dialog.onkeydown = e => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                showPhoto(current + (e.key === "ArrowLeft" ? -1 : 1));
            }
        };
        content.querySelector("#planToggle").onclick = e => {
            const panel = content.querySelector("#propertyPlan");
            panel.hidden = !panel.hidden;
            e.target.setAttribute("aria-expanded", String(!panel.hidden));
            e.target.textContent = panel.hidden ? "Voir le plan" : "Masquer le plan";
            if (!panel.hidden) panel.scrollIntoView({block:"nearest", behavior:"smooth"});
        };
        content.querySelector("#visit").onclick = () => {
            dialog.close();
            contact("Demande de visite", "Je souhaite en savoir plus sur le bien : " + p.title + " (" + p.location + ").");
        };

const galleryStage = content.querySelector(".gallery-stage");

let swipeStartX = 0;
let swipeStartY = 0;

galleryStage.addEventListener("touchstart", (e) => {
    swipeStartX = e.changedTouches[0].clientX;
    swipeStartY = e.changedTouches[0].clientY;
}, { passive: true });

galleryStage.addEventListener("touchend", (e) => {
    const deltaX = e.changedTouches[0].clientX - swipeStartX;
    const deltaY = e.changedTouches[0].clientY - swipeStartY;

    if (Math.abs(deltaX) > 50 &&
        Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
        showPhoto(current + (deltaX < 0 ? 1 : -1));
    }
}, { passive: true });


content.querySelectorAll(".plan-drawing").forEach(drawing => {
    const svg = drawing.querySelector("svg");
    if (!svg) return;

    let zoom = 1;

    const toolbar = document.createElement("div");
    toolbar.className = "plan-toolbar";
    toolbar.innerHTML = `
        <button type="button" data-zoom="out" aria-label="Dézoomer">−</button>
        <span class="zoom-value">100 %</span>
        <button type="button" data-zoom="in" aria-label="Zoomer">+</button>
        <button type="button" data-zoom="reset">Réinitialiser</button>
    `;

    drawing.before(toolbar);

drawing.tabIndex = 0;
drawing.setAttribute("role", "region");
drawing.setAttribute("aria-label", "Plan immobilier interactif");

toolbar.setAttribute("role", "group");
toolbar.setAttribute("aria-label", "Contrôles du zoom");

toolbar.querySelector(".zoom-value")
    .setAttribute("aria-live", "polite");

   function updateZoom() {
    svg.style.width = `${zoom * 100}%`;
    svg.style.minWidth = `${zoom * 100}%`;
    svg.style.maxWidth = "none";
    svg.style.maxHeight = "none";

    drawing.style.cursor = zoom > 1 ? "grab" : "default";

    toolbar.querySelector(".zoom-value").textContent =
        `${Math.round(zoom * 100)} %`;

    toolbar.querySelector('[data-zoom="out"]').disabled =
        zoom <= 1;

    toolbar.querySelector('[data-zoom="in"]').disabled =
        zoom >= 3;

    toolbar.querySelector('[data-zoom="reset"]').disabled =
        zoom === 1;
}

    toolbar.addEventListener("click", e => {
        const action = e.target.dataset.zoom;

        if (action === "in") zoom = Math.min(3, zoom + 0.25);
        if (action === "out") zoom = Math.max(1, zoom - 0.25);
        if (action === "reset") {
            zoom = 1;
            drawing.scrollLeft = 0;
            drawing.scrollTop = 0;
        }

        updateZoom();
    });

    let dragging = false;
    let startX, startY, scrollX, scrollY;

    drawing.addEventListener("pointerdown", e => {
        if (e.pointerType !== "mouse" || e.button !== 0 || zoom === 1) return;

        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        scrollX = drawing.scrollLeft;
        scrollY = drawing.scrollTop;
        drawing.setPointerCapture(e.pointerId);
        drawing.classList.add("dragging");
    });

    drawing.addEventListener("pointermove", e => {
        if (!dragging) return;

        drawing.scrollLeft = scrollX - (e.clientX - startX);
        drawing.scrollTop = scrollY - (e.clientY - startY);
    });

    function stopDragging() {
        dragging = false;
        drawing.classList.remove("dragging");
    }

    drawing.addEventListener("pointerup", stopDragging);
    drawing.addEventListener("pointercancel", stopDragging);
    drawing.addEventListener("lostpointercapture", stopDragging);

    updateZoom();
});

        showPhoto(0);
        dialog.showModal();
        dialog.scrollTop = 0;
    };

function syncVisitFields() {
  const active = $("#project").value === "Demande de visite";
  $("#visitFields").hidden = !active;
  for (const id of ["#visitDate", "#visitTime"]) {
    $(id).disabled = !active;
    $(id).required = active;
    if (!active) $(id).value = "";
  }
}
function contact(type, message) {
  $("#project").value = type;
  syncVisitFields();
  if (message) $("#contactForm textarea").value = message;
  $("#contact").scrollIntoView({ behavior: "smooth" });
  $("#contactForm input").focus({ preventScroll: true });
}
$$("[data-tab]").forEach((b) => (b.onclick = () => applyMode(b.dataset.tab)));
$$("[data-mode]").forEach((a) =>
  a.addEventListener("click", () => applyMode(a.dataset.mode)),
);
$$("[data-contact]").forEach(
  (b) => (b.onclick = () => contact(b.dataset.contact)),
);
$("#searchForm").onsubmit = (e) => {
  e.preventDefault();
  filters = {
    location: $("#location").value,
    type: $("#type").value,
    budget: +$("#budget").value,
    minArea: +$("#minArea").value,
    minBeds: +$("#minBeds").value,
  };
  showAll = false;
  onlyFav = false;
  render();
  $("#biens").scrollIntoView({ behavior: "smooth" });
};
$("#sort").onchange = render;
$("#reset").onclick = () => {
    expandedList = true;
    clearFilter();
};
$("#emptyReset").onclick = clearFilter;
$("#favNav").onclick = () => {
  onlyFav = !onlyFav;
  render();
  $("#biens").scrollIntoView({ behavior: "smooth" });
};
$("#grid").onclick = (e) => {
  const f = e.target.closest("[data-fav]"),
    d = e.target.closest("[data-detail]");
  if (f) toggleFav(+f.dataset.fav);
  else if (d) openDetail(+d.dataset.detail);
};
$("#closeDetail").onclick = () => $("#detail").close();
$("#detail").onclick = (e) => {
  if (e.target === $("#detail")) $("#detail").close();
};
$("#menu").onclick = () => {
  const open = $("#nav").classList.toggle("open");
  $("#menu").setAttribute("aria-expanded", String(open));
};
$$("#nav a").forEach((a) =>
  a.addEventListener("click", () => {
    $("#nav").classList.remove("open");
    $("#menu").setAttribute("aria-expanded", "false");
  }),
);
$("#project").addEventListener("change", syncVisitFields);
const earliestVisit = new Date();
earliestVisit.setDate(earliestVisit.getDate() + 1);
const localDate = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
$("#visitDate").min = localDate(earliestVisit);
const latestVisit = new Date(earliestVisit);
latestVisit.setDate(latestVisit.getDate() + 90);
$("#visitDate").max = localDate(latestVisit);
syncVisitFields();
$("#contactForm").onsubmit = (e) => {
  e.preventDefault();
  const isVisit = $("#project").value === "Demande de visite";
  if (isVisit) {
    const date = $("#visitDate").value;
    if (!date || date < $("#visitDate").min || date > $("#visitDate").max || !$("#visitTime").value) {
      $("#formStatus").textContent = "Veuillez sélectionner une date et un horaire valides.";
      return;
    }
    const display = new Date(date+"T12:00:00").toLocaleDateString("fr-FR");
    $("#formStatus").textContent = "Demande de visite simulée pour le "+display+" ("+$("#visitTime").value+"). Aucun créneau n’est réservé et aucun message n’a été envoyé.";
  } else {
    $("#formStatus").textContent = "Votre demande a été validée en mode démonstration. Aucun message n’a été envoyé.";
  }
  e.target.reset();
  syncVisitFields();
};
setBudget();
render();

// Animations discrètes, désactivées selon les préférences d'accessibilité.
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        reveal.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  function observeReveals() {
    document.querySelectorAll(".property,.service-grid article,.about-copy,.contact-form").forEach(el => {
      if (!el.classList.contains("reveal")) {
        el.classList.add("reveal");
        reveal.observe(el);
      }
    });
  }
  observeReveals();
  new MutationObserver(observeReveals).observe($("#grid"), { childList: true });
}

// =========================================
// OPTIMISATION FINALE — ÉCRIN IMMOBILIER
// =========================================

(() => {
    const menuButton = document.querySelector("#menu");
    const navigation = document.querySelector("#nav");
    const detailDialog = document.querySelector("#detail");
    const propertyGrid = document.querySelector("#grid");

    // Accessibilité du menu
    menuButton.setAttribute("aria-controls", "nav");

    function closeMenu() {
        navigation.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Ouvrir le menu");
    }

    menuButton.addEventListener("click", () => {
        const open = navigation.classList.contains("open");

        menuButton.setAttribute(
            "aria-label",
            open ? "Fermer le menu" : "Ouvrir le menu"
        );
    });

    document.addEventListener("click", event => {
        if (
            !navigation.contains(event.target) &&
            !menuButton.contains(event.target)
        ) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            navigation.classList.contains("open")
        ) {
            closeMenu();
            menuButton.focus();
        }
    });

    window.matchMedia("(min-width: 761px)")
        .addEventListener("change", event => {
            if (event.matches) closeMenu();
        });

    // Optimisation des images
    function optimizeImages(root = document) {
        root.querySelectorAll("img").forEach(img => {

            if (img.closest(".hero-image")) return;

            img.decoding = "async";

            if (
                !img.matches("#galleryCurrent") &&
                !img.hasAttribute("loading")
            ) {
                img.loading = "lazy";
            }
        });
    }

    optimizeImages();

    // Optimisation des annonces générées
    const gridObserver = new MutationObserver(() => {
        optimizeImages(propertyGrid);
    });

    gridObserver.observe(propertyGrid, {
        childList: true,
        subtree: true
    });

    // Optimisation des galeries
    const detailObserver = new MutationObserver(() => {
        optimizeImages(detailDialog);
    });

    detailObserver.observe(
        document.querySelector("#detailContent"),
        {
            childList: true,
            subtree: true
        }
    );

    // Accessibilité des filtres
    function updateTabs() {
        document.querySelectorAll("[data-tab]").forEach(tab => {
            tab.setAttribute(
                "aria-pressed",
                String(tab.classList.contains("active"))
            );
        });
    }

    document.querySelectorAll("[data-tab], [data-mode]")
        .forEach(element => {
            element.addEventListener("click", updateTabs);
        });

    updateTabs();

    // Restaurer le focus après fermeture
    let previousFocus = null;
let openingVisit = false;

detailDialog.addEventListener("click", event => {
    if (event.target.closest("#visit")) {
        openingVisit = true;
    }
}, true);
    propertyGrid.addEventListener("click", event => {
        const trigger = event.target.closest("[data-detail]");

        if (trigger) previousFocus = trigger;
    }, true);

   
detailDialog.addEventListener("close", () => {
    if (
        !openingVisit &&
        previousFocus &&
        previousFocus.isConnected
    ) {
        previousFocus.focus({ preventScroll: true });
    }

    openingVisit = false;
});


    // Respect de la navigation au clavier
    detailDialog.addEventListener("keydown", event => {
        if (
            event.target.closest(".plan-toolbar, .plan-drawing") &&
            ["ArrowLeft", "ArrowRight"].includes(event.key)
        ) {
            event.stopImmediatePropagation();
        }
    }, true);

})();
