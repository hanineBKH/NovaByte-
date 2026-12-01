// Catalogue de démonstration : 34 produits informatiques avec les caractéristiques
// nécessaires au configurateur PC (socket, type de RAM, TDP, puissance, format, longueur GPU...).
const p = (category, brand, name, price, stock, accent, specs, description, extra = {}) => ({
  category,
  brand,
  name,
  price,
  stock,
  accent,
  specs,
  description,
  rating: extra.rating ?? 4.6,
  reviews: extra.reviews ?? 120,
  featured: !!extra.featured,
});

const products = [
  // --- Processeurs ---
  p('cpu', 'AMD', 'AMD Ryzen 7 7800X3D', 399, 14, '#e8553d', { socket: 'AM5', cores: 8, threads: 16, tdp: 120, freq: '4.2 GHz (boost 5.0)' },
    "Le processeur gaming de référence : 96 Mo de cache L3 3D V-Cache pour des fréquences d'images très élevées.", { rating: 4.9, reviews: 612, featured: true }),
  p('cpu', 'AMD', 'AMD Ryzen 5 7600', 219, 25, '#e8553d', { socket: 'AM5', cores: 6, threads: 12, tdp: 65, freq: '3.8 GHz (boost 5.1)' },
    'Six cœurs Zen 4 sobres et rapides, idéal pour une première configuration AM5 équilibrée.', { rating: 4.7, reviews: 341 }),
  p('cpu', 'Intel', 'Intel Core i5-14600K', 319, 18, '#3b82f6', { socket: 'LGA1700', cores: 14, threads: 20, tdp: 125, freq: '3.5 GHz (boost 5.3)' },
    '14 cœurs hybrides déverrouillés pour le jeu et la création, compatible DDR4 et DDR5.', { rating: 4.6, reviews: 287 }),
  p('cpu', 'Intel', 'Intel Core i7-14700K', 409, 9, '#3b82f6', { socket: 'LGA1700', cores: 20, threads: 28, tdp: 125, freq: '3.4 GHz (boost 5.6)' },
    "20 cœurs pour le montage vidéo, le streaming et le jeu en même temps, sans compromis.", { rating: 4.7, reviews: 198 }),

  // --- Cartes mères ---
  p('motherboard', 'ASUS', 'ASUS TUF Gaming B650-PLUS WiFi', 199, 12, '#f0a35e', { socket: 'AM5', ramType: 'DDR5', formFactor: 'ATX', wifi: true },
    'Carte mère ATX AM5 robuste : DDR5, PCIe 5.0, Wi-Fi 6 et double slot M.2.', { rating: 4.6, reviews: 154 }),
  p('motherboard', 'MSI', 'MSI B650M Gaming Plus WiFi', 159, 20, '#f0a35e', { socket: 'AM5', ramType: 'DDR5', formFactor: 'mATX', wifi: true },
    'Format micro-ATX compact pour les petits boîtiers, avec Wi-Fi et DDR5.', { rating: 4.4, reviews: 96 }),
  p('motherboard', 'MSI', 'MSI PRO Z790-P WiFi', 229, 8, '#f0a35e', { socket: 'LGA1700', ramType: 'DDR5', formFactor: 'ATX', wifi: true },
    'Chipset Z790 pour overclocker les Core de 14e génération, avec Wi-Fi 6E et DDR5.', { rating: 4.5, reviews: 112 }),
  p('motherboard', 'Gigabyte', 'Gigabyte B760M DS3H DDR4', 119, 16, '#f0a35e', { socket: 'LGA1700', ramType: 'DDR4', formFactor: 'mATX', wifi: false },
    'Le choix malin pour réutiliser une mémoire DDR4 : micro-ATX, M.2 et USB 3.2.', { rating: 4.3, reviews: 143 }),

  // --- Mémoire ---
  p('ram', 'Corsair', 'Corsair Vengeance 32 Go (2×16) DDR5-6000', 119, 40, '#facc15', { ramType: 'DDR5', capacity: 32, speed: 6000 },
    "Kit DDR5-6000 CL36 avec profil EXPO/XMP, le point idéal performances et stabilité.", { rating: 4.8, reviews: 530, featured: true }),
  p('ram', 'G.Skill', 'G.Skill Ripjaws S5 32 Go (2×16) DDR5-5600', 99, 33, '#facc15', { ramType: 'DDR5', capacity: 32, speed: 5600 },
    'Kit DDR5 économique, profil bas, compatible avec la plupart des refroidisseurs.', { rating: 4.5, reviews: 210 }),
  p('ram', 'Kingston', 'Kingston Fury Beast 16 Go (2×8) DDR4-3200', 45, 60, '#facc15', { ramType: 'DDR4', capacity: 16, speed: 3200 },
    'Le kit DDR4 fiable pour moderniser un PC de bureautique ou de jeu léger.', { rating: 4.6, reviews: 802 }),
  p('ram', 'Corsair', 'Corsair Vengeance LPX 32 Go (2×16) DDR4-3600', 79, 28, '#facc15', { ramType: 'DDR4', capacity: 32, speed: 3600 },
    '32 Go de DDR4-3600 pour le multitâche et les jeux récents.', { rating: 4.7, reviews: 460 }),

  // --- Cartes graphiques ---
  p('gpu', 'ASUS', 'NVIDIA GeForce RTX 4070 SUPER 12 Go (ASUS Dual)', 619, 11, '#76b900', { tdp: 220, length: 267, vram: 12, memory: 'GDDR6X' },
    "Du 1440p ultra et du DLSS 3 dans un format compact : la meilleure carte polyvalente de la gamme.", { rating: 4.8, reviews: 389, featured: true }),
  p('gpu', 'Sapphire', 'AMD Radeon RX 7800 XT 16 Go (Sapphire Pulse)', 519, 2, '#ed1c24', { tdp: 263, length: 280, vram: 16, memory: 'GDDR6' },
    '16 Go de VRAM pour le 1440p à haute fréquence et les textures lourdes.', { rating: 4.7, reviews: 244 }),
  p('gpu', 'MSI', 'NVIDIA GeForce RTX 4060 8 Go (MSI Ventus 2X)', 309, 22, '#76b900', { tdp: 115, length: 199, vram: 8, memory: 'GDDR6' },
    'Silencieuse et sobre, parfaite pour le jeu en 1080p avec DLSS 3.', { rating: 4.4, reviews: 520 }),
  p('gpu', 'Gigabyte', 'NVIDIA GeForce RTX 4080 SUPER 16 Go (Gigabyte Gaming OC)', 1099, 5, '#76b900', { tdp: 320, length: 340, vram: 16, memory: 'GDDR6X' },
    'La puissance du 4K ultra et du ray tracing, pour les boîtiers qui acceptent 340 mm.', { rating: 4.8, reviews: 131 }),

  // --- Stockage ---
  p('storage', 'Samsung', 'Samsung 990 PRO 1 To NVMe PCIe 4.0', 109, 35, '#60a5fa', { type: 'NVMe', capacity: 1000, read: '7 450 Mo/s' },
    "Le SSD NVMe PCIe 4.0 le plus réactif : chargements instantanés et endurance élevée.", { rating: 4.9, reviews: 905, featured: true }),
  p('storage', 'Western Digital', 'WD Black SN850X 2 To NVMe PCIe 4.0', 169, 0, '#60a5fa', { type: 'NVMe', capacity: 2000, read: '7 300 Mo/s' },
    '2 To pour toute votre bibliothèque de jeux, avec un mode Game conçu pour la réactivité.', { rating: 4.8, reviews: 612 }),
  p('storage', 'Crucial', 'Crucial P3 Plus 1 To NVMe PCIe 4.0', 69, 48, '#60a5fa', { type: 'NVMe', capacity: 1000, read: '5 000 Mo/s' },
    "Un SSD NVMe abordable qui change tout par rapport à un disque dur.", { rating: 4.5, reviews: 733 }),
  p('storage', 'Seagate', 'Seagate BarraCuda 4 To 3,5" 5400 tr/min', 89, 15, '#60a5fa', { type: 'HDD', capacity: 4000, read: '190 Mo/s' },
    'Grande capacité pour les archives, les sauvegardes et les photos.', { rating: 4.4, reviews: 389 }),

  // --- Alimentations ---
  p('psu', 'Corsair', 'Corsair RM750e 750 W 80+ Gold', 109, 21, '#a78bfa', { wattage: 750, rating80: 'Gold', modular: 'Full' },
    'Alimentation entièrement modulaire, silencieuse, compatible ATX 3.0 et connecteur 12VHPWR.', { rating: 4.8, reviews: 468 }),
  p('psu', 'be quiet!', 'be quiet! Pure Power 12 M 850 W 80+ Gold', 139, 13, '#a78bfa', { wattage: 850, rating80: 'Gold', modular: 'Full' },
    'De la marge pour les cartes les plus gourmandes, avec un fonctionnement très discret.', { rating: 4.8, reviews: 214 }),
  p('psu', 'MSI', 'MSI MAG A650BN 650 W 80+ Bronze', 59, 30, '#a78bfa', { wattage: 650, rating80: 'Bronze', modular: 'Non' },
    "L'alimentation simple et fiable pour une configuration milieu de gamme.", { rating: 4.3, reviews: 654 }),

  // --- Boîtiers ---
  p('case', 'Fractal Design', 'Fractal Design North (bois de chêne)', 139, 10, '#d6b08a', { formFactors: ['ATX', 'mATX', 'ITX'], maxGpu: 355, color: 'Chêne' },
    'Façade en bois véritable, filtres magnétiques et flux d\u2019air soigné : le boîtier qui se montre.', { rating: 4.9, reviews: 377, featured: true }),
  p('case', 'NZXT', 'NZXT H5 Flow', 99, 17, '#e5e7eb', { formFactors: ['ATX', 'mATX', 'ITX'], maxGpu: 365, color: 'Blanc' },
    'Façade perforée et deux ventilateurs de 120 mm pour garder les composants au frais.', { rating: 4.7, reviews: 290 }),
  p('case', 'Thermaltake', 'Thermaltake Versa H18', 49, 24, '#9ca3af', { formFactors: ['mATX', 'ITX'], maxGpu: 270, color: 'Noir' },
    'Un boîtier micro-ATX compact au prix minimal, pour les cartes graphiques de taille standard.', { rating: 4.2, reviews: 321 }),

  // --- Ordinateurs portables ---
  p('laptop', 'ASUS', 'ASUS Zenbook 14 OLED — Core Ultra 7, 16 Go, 1 To', 1099, 7, '#38bdf8', { screen: '14" OLED 2.8K 120 Hz', cpu: 'Core Ultra 7 155H', ram: '16 Go', weight: '1,2 kg' },
    "Dalle OLED éclatante et 1,2 kg : l'ultraportable pour travailler partout.", { rating: 4.7, reviews: 163, featured: true }),
  p('laptop', 'Lenovo', 'Lenovo LOQ 15 — RTX 4050, Ryzen 5, 16 Go', 899, 9, '#38bdf8', { screen: '15,6" FHD 144 Hz', cpu: 'Ryzen 5 7640HS', ram: '16 Go', weight: '2,4 kg' },
    'Un portable gaming abordable avec RTX 4050 pour jouer en 1080p fluide.', { rating: 4.4, reviews: 242 }),

  // --- Écrans ---
  p('monitor', 'LG', 'LG UltraGear 27" QHD 240 Hz IPS', 349, 12, '#f472b6', { size: '27"', resolution: '2560×1440', refresh: '240 Hz', panel: 'Nano IPS' },
    '1 ms, 240 Hz et des couleurs précises : un écran pensé pour le jeu compétitif.', { rating: 4.7, reviews: 418, featured: true }),
  p('monitor', 'Dell', 'Dell UltraSharp U2723QE 27" 4K USB-C', 549, 6, '#f472b6', { size: '27"', resolution: '3840×2160', refresh: '60 Hz', panel: 'IPS Black' },
    'Écran 4K IPS Black avec hub USB-C, pour la création et le travail de précision.', { rating: 4.8, reviews: 227 }),

  // --- Périphériques ---
  p('peripheral', 'Logitech', 'Logitech MX Master 3S', 99, 45, '#94a3b8', { type: 'Souris', connectivity: 'Bluetooth / Bolt', dpi: 8000 },
    'La souris de productivité : molette MagSpeed silencieuse et clics quasi muets.', { rating: 4.8, reviews: 1204, featured: true }),
  p('peripheral', 'Keychron', 'Keychron K8 Pro (switches Gateron)', 109, 19, '#94a3b8', { type: 'Clavier', connectivity: 'Bluetooth / USB-C', layout: 'TKL' },
    'Clavier mécanique sans pavé numérique, Hot-swap et compatible Mac et Windows.', { rating: 4.6, reviews: 389 }),
  p('peripheral', 'Logitech', 'Logitech G PRO X SUPERLIGHT 2', 159, 3, '#94a3b8', { type: 'Souris', connectivity: 'Lightspeed', dpi: 32000 },
    'Moins de 60 g et un capteur HERO 2 : la souris des joueurs compétitifs.', { rating: 4.7, reviews: 276 }),
  p('peripheral', 'SteelSeries', 'SteelSeries Arctis Nova 7 (casque sans fil)', 149, 14, '#94a3b8', { type: 'Casque', connectivity: 'Sans fil 2,4 GHz', battery: '38 h' },
    "Casque sans fil confortable avec micro rétractable et batterie remplaçable à chaud.", { rating: 4.6, reviews: 312 }),

  // ===== Extension du catalogue =====
  // --- Processeurs (dont plateforme AM4) ---
  p('cpu', 'AMD', 'AMD Ryzen 9 7950X', 579, 6, '#e8553d', { socket: 'AM5', cores: 16, threads: 32, tdp: 170, freq: '4.5 GHz (boost 5.7)' },
    'Seize cœurs Zen 4 pour la création 3D, la compilation et le rendu vidéo sans attendre.', { rating: 4.8, reviews: 144 }),
  p('cpu', 'AMD', 'AMD Ryzen 5 5600', 129, 40, '#e8553d', { socket: 'AM4', cores: 6, threads: 12, tdp: 65, freq: '3.5 GHz (boost 4.4)' },
    "Le processeur AM4 au meilleur rapport qualité-prix, livré avec son ventilateur Wraith Stealth.", { rating: 4.7, reviews: 1022 }),
  p('cpu', 'Intel', 'Intel Core i9-14900K', 589, 4, '#3b82f6', { socket: 'LGA1700', cores: 24, threads: 32, tdp: 125, freq: '3.2 GHz (boost 6.0)' },
    "Le haut de gamme Intel : 24 cœurs et jusqu'à 6 GHz pour les usages les plus exigeants.", { rating: 4.5, reviews: 97 }),

  // --- Cartes mères ---
  p('motherboard', 'ASUS', 'ASUS ROG STRIX Z790-E GAMING WiFi', 399, 5, '#f0a35e', { socket: 'LGA1700', ramType: 'DDR5', formFactor: 'ATX', wifi: true },
    'Alimentation 18+1 phases, PCIe 5.0 et quatre M.2 : une base solide pour overclocker.', { rating: 4.7, reviews: 76 }),
  p('motherboard', 'Gigabyte', 'Gigabyte B550M DS3H', 89, 22, '#f0a35e', { socket: 'AM4', ramType: 'DDR4', formFactor: 'mATX', wifi: false },
    'Carte mère micro-ATX AM4 : DDR4, M.2 NVMe et PCIe 4.0 au prix le plus bas.', { rating: 4.4, reviews: 318 }),
  p('motherboard', 'MSI', 'MSI MAG X670E TOMAHAWK WiFi', 289, 7, '#f0a35e', { socket: 'AM5', ramType: 'DDR5', formFactor: 'ATX', wifi: true },
    'Chipset X670E, 14 phases et refroidissement renforcé pour les Ryzen 7000 les plus puissants.', { rating: 4.6, reviews: 88 }),

  // --- Mémoire ---
  p('ram', 'Corsair', 'Corsair Dominator Platinum 64 Go (2×32) DDR5-6400', 259, 8, '#facc15', { ramType: 'DDR5', capacity: 64, speed: 6400 },
    'Kit 64 Go haute fréquence avec éclairage RGB, pour la création et les machines virtuelles.', { rating: 4.8, reviews: 67 }),
  p('ram', 'Crucial', 'Crucial 16 Go (2×8) DDR5-4800', 59, 45, '#facc15', { ramType: 'DDR5', capacity: 16, speed: 4800 },
    "Le kit DDR5 d'entrée de gamme pour démarrer sur une plateforme récente.", { rating: 4.3, reviews: 231 }),
  p('ram', 'G.Skill', 'G.Skill Ripjaws V 16 Go (2×8) DDR4-3600', 49, 38, '#facc15', { ramType: 'DDR4', capacity: 16, speed: 3600 },
    'DDR4-3600 CL16 : un classique fiable et compatible avec la plupart des cartes mères.', { rating: 4.6, reviews: 590 }),

  // --- Cartes graphiques ---
  p('gpu', 'Gigabyte', 'NVIDIA GeForce RTX 4090 24 Go (Gigabyte Gaming OC)', 1899, 2, '#76b900', { tdp: 450, length: 358, vram: 24, memory: 'GDDR6X' },
    "24 Go de VRAM et la puissance maximale pour le 4K, l'IA et le rendu 3D.", { rating: 4.9, reviews: 118 }),
  p('gpu', 'MSI', 'NVIDIA GeForce RTX 4070 Ti SUPER 16 Go (MSI Gaming X)', 849, 6, '#76b900', { tdp: 285, length: 308, vram: 16, memory: 'GDDR6X' },
    'Le bon compromis pour le 4K à 60 images par seconde avec DLSS 3.', { rating: 4.7, reviews: 164 }),
  p('gpu', 'Sapphire', 'AMD Radeon RX 7600 XT 16 Go (Sapphire Pulse)', 329, 17, '#ed1c24', { tdp: 190, length: 281, vram: 16, memory: 'GDDR6' },
    '16 Go de VRAM à petit prix pour le 1080p ultra et les débuts en 1440p.', { rating: 4.3, reviews: 205 }),

  // --- Stockage ---
  p('storage', 'Kingston', 'Kingston NV2 500 Go NVMe PCIe 4.0', 39, 70, '#60a5fa', { type: 'NVMe', capacity: 500, read: '3 500 Mo/s' },
    "Un SSD NVMe d'appoint pour le système ou un portable à moderniser.", { rating: 4.3, reviews: 811 }),
  p('storage', 'Samsung', 'Samsung 870 EVO 2 To SATA', 159, 20, '#60a5fa', { type: 'SSD SATA', capacity: 2000, read: '560 Mo/s' },
    'SSD SATA 2,5" fiable et endurant, idéal pour donner une seconde vie à un ancien PC.', { rating: 4.8, reviews: 1430 }),
  p('storage', 'Crucial', 'Crucial MX500 1 To SATA', 79, 34, '#60a5fa', { type: 'SSD SATA', capacity: 1000, read: '560 Mo/s' },
    'Le SSD SATA de référence : protection contre les coupures de courant et 5 ans de garantie.', { rating: 4.7, reviews: 2210 }),
  p('storage', 'Western Digital', 'WD Blue 2 To 3,5" 7200 tr/min', 59, 26, '#60a5fa', { type: 'HDD', capacity: 2000, read: '180 Mo/s' },
    'Disque dur 2 To pour le stockage de masse à prix doux.', { rating: 4.4, reviews: 640 }),

  // --- Alimentations ---
  p('psu', 'Corsair', 'Corsair RM1000x 1000 W 80+ Gold', 199, 9, '#a78bfa', { wattage: 1000, rating80: 'Gold', modular: 'Full' },
    'Un kilowatt entièrement modulaire pour les configurations les plus gourmandes.', { rating: 4.9, reviews: 355 }),
  p('psu', 'Seasonic', 'Seasonic FOCUS GX-650 650 W 80+ Gold', 109, 14, '#a78bfa', { wattage: 650, rating80: 'Gold', modular: 'Full' },
    'Le savoir-faire Seasonic dans un format compact, 10 ans de garantie.', { rating: 4.8, reviews: 289 }),
  p('psu', 'be quiet!', 'be quiet! System Power 10 550 W 80+ Bronze', 59, 27, '#a78bfa', { wattage: 550, rating80: 'Bronze', modular: 'Non' },
    "Alimentation silencieuse et abordable pour une configuration de bureautique ou d'entrée de gamme.", { rating: 4.4, reviews: 412 }),

  // --- Boîtiers ---
  p('case', 'Corsair', 'Corsair 4000D Airflow', 109, 15, '#e5e7eb', { formFactors: ['ATX', 'mATX', 'ITX'], maxGpu: 360, color: 'Noir' },
    'Façade perforée, gestion des câbles soignée et deux ventilateurs de 120 mm inclus.', { rating: 4.8, reviews: 1290 }),
  p('case', 'Lian Li', 'Lian Li Lancool 216', 99, 11, '#9ca3af', { formFactors: ['ATX', 'mATX', 'ITX'], maxGpu: 392, color: 'Noir' },
    'Deux ventilateurs de 160 mm et la place pour les cartes graphiques les plus longues.', { rating: 4.8, reviews: 540 }),
  p('case', 'Fractal Design', 'Fractal Design Torrent', 199, 5, '#d6b08a', { formFactors: ['ATX', 'mATX', 'ITX'], maxGpu: 423, color: 'Noir' },
    "Le boîtier qui privilégie le flux d'air, avec ses ventilateurs de 180 mm en façade.", { rating: 4.7, reviews: 201 }),

  // --- Ordinateurs portables ---
  p('laptop', 'Apple', 'Apple MacBook Air 13" M3 — 16 Go, 512 Go', 1299, 8, '#38bdf8', { screen: '13,6" Liquid Retina', cpu: 'Apple M3', ram: '16 Go', weight: '1,24 kg' },
    "Silencieux, sans ventilateur et jusqu'à 18 heures d'autonomie.", { rating: 4.8, reviews: 305 }),
  p('laptop', 'HP', 'HP Victus 16 — RTX 4060, Core i7, 16 Go', 999, 6, '#38bdf8', { screen: '16,1" FHD 144 Hz', cpu: 'Core i7-13700H', ram: '16 Go', weight: '2,3 kg' },
    'Un portable de jeu équilibré avec RTX 4060 et un écran fluide de 144 Hz.', { rating: 4.4, reviews: 176 }),
  p('laptop', 'Lenovo', 'Lenovo ThinkPad E14 — Ryzen 5, 16 Go, 512 Go', 799, 12, '#38bdf8', { screen: '14" WUXGA IPS', cpu: 'Ryzen 5 7530U', ram: '16 Go', weight: '1,41 kg' },
    'Le portable professionnel robuste, avec le clavier ThinkPad et un port Ethernet.', { rating: 4.5, reviews: 138 }),

  // --- Écrans ---
  p('monitor', 'Samsung', 'Samsung Odyssey G5 32" QHD 165 Hz incurvé', 279, 10, '#f472b6', { size: '32"', resolution: '2560×1440', refresh: '165 Hz', panel: 'VA incurvée 1000R' },
    "Grande dalle incurvée pour l'immersion, avec un taux de rafraîchissement de 165 Hz.", { rating: 4.5, reviews: 702 }),
  p('monitor', 'Gigabyte', 'Gigabyte M27Q 27" QHD 170 Hz IPS', 299, 13, '#f472b6', { size: '27"', resolution: '2560×1440', refresh: '170 Hz', panel: 'IPS' },
    'Dalle IPS rapide avec commutateur KVM intégré pour partager clavier et souris.', { rating: 4.6, reviews: 388 }),
  p('monitor', 'AOC', 'AOC 24G2 24" FHD 144 Hz IPS', 149, 29, '#f472b6', { size: '24"', resolution: '1920×1080', refresh: '144 Hz', panel: 'IPS' },
    "L'écran de jeu abordable par excellence : IPS, 1 ms et FreeSync Premium.", { rating: 4.6, reviews: 1893 }),

  // --- Périphériques ---
  p('peripheral', 'Razer', 'Razer BlackWidow V4 (switches verts)', 169, 11, '#94a3b8', { type: 'Clavier', connectivity: 'USB-C', layout: 'Pleine taille' },
    'Clavier mécanique complet avec molette multimédia et éclairage Chroma.', { rating: 4.5, reviews: 264 }),
  p('peripheral', 'Corsair', 'Corsair K70 RGB PRO', 159, 16, '#94a3b8', { type: 'Clavier', connectivity: 'USB', layout: 'Pleine taille' },
    'Châssis en aluminium, switches Cherry MX et polling à 8 000 Hz.', { rating: 4.7, reviews: 487 }),
  p('peripheral', 'Razer', 'Razer DeathAdder V3', 79, 31, '#94a3b8', { type: 'Souris', connectivity: 'Filaire USB', dpi: 30000 },
    'Forme ergonomique éprouvée en version légère de 59 g.', { rating: 4.6, reviews: 372 }),
  p('peripheral', 'HyperX', 'HyperX Cloud II (casque filaire)', 89, 24, '#94a3b8', { type: 'Casque', connectivity: 'Jack 3,5 mm / USB', battery: 'Filaire' },
    'Le casque confortable aux 7.1 canaux virtuels, plébiscité depuis des années.', { rating: 4.6, reviews: 2540 }),
  p('peripheral', 'Sony', 'Sony WH-1000XM5 (réduction de bruit)', 349, 7, '#94a3b8', { type: 'Casque', connectivity: 'Bluetooth', battery: '30 h' },
    'La référence de la réduction de bruit pour travailler au calme partout.', { rating: 4.8, reviews: 1204 }),
];

const slugify = require('../utils/slugify');

module.exports = products.map((x) => ({ ...x, slug: slugify(x.name) }));
