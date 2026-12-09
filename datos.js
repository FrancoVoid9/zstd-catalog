/* Fuente única de aportes: ITEMS en index.html (contrato del bot y del generador JSON).
   Este archivo contiene solo la lógica de lectura y el mapa de agrupación visual. */
const ROOT_CATALOG_URL = new URL(document.body.dataset.page === 'detail' ? '../index.html' : './index.html', location.href);
const GAME_ALIASES = {
  "PPSA08560": {
    "id": "split-fiction",
    "title": "Split Fiction"
  },
  "PPSA05389": {
    "id": "uncharted-legacy-of-thieves-collection",
    "title": "Uncharted Legacy of Thieves Collection"
  },
  "PPSA94004": {
    "id": "grand-theft-auto-iv",
    "title": "Grand Theft Auto IV"
  },
  "PPSA14453": {
    "id": "tiebreak-official-game-of-the-atp-and-wta",
    "title": "TIEBREAK Official game of the ATP and WTA"
  },
  "CUSA02429": {
    "id": "battlefield-1",
    "title": "Battlefield 1"
  },
  "PPSA05732": {
    "id": "way-of-the-hunter",
    "title": "Way of the Hunter"
  },
  "PPSA18605": {
    "id": "ready-or-not",
    "title": "Ready or Not"
  },
  "PPSA34056": {
    "id": "rayman-legends-retold-edicion-deluxe",
    "title": "Rayman Legends Retold Edición Deluxe"
  },
  "PPSA32193": {
    "id": "the-adventures-of-elliot-the-millennium-tales",
    "title": "The Adventures of Elliot: The Millennium Tales"
  },
  "PPSA32309": {
    "id": "the-adventures-of-elliot-the-millennium-tales",
    "title": "The Adventures of Elliot: The Millennium Tales"
  },
  "PPSA05925": {
    "id": "anno-mutationem",
    "title": "Anno Mutationem"
  },
  "PPSA06899": {
    "id": "topspin-2k25",
    "title": "TopSpin 2K25"
  },
  "PPSA15508": {
    "id": "the-last-of-us-part-ii-remastered",
    "title": "The Last of Us Part II Remastered"
  },
  "PPSA10662": {
    "id": "the-last-of-us-part-ii-remastered",
    "title": "The Last of Us Part II Remastered"
  },
  "PPSA06732": {
    "id": "teenage-mutant-ninja-turtles-shredder-s-revenge",
    "title": "Teenage Mutant Ninja Turtles Shredder's Revenge"
  },
  "PPSA21567": {
    "id": "astro-bot",
    "title": "ASTRO BOT"
  },
  "PPSA26344": {
    "id": "ghost-of-yotei",
    "title": "Ghost of Yotei"
  },
  "PPSA01411": {
    "id": "marvel-s-spider-man-miles-morales",
    "title": "Marvel's Spider-Man: Miles Morales"
  },
  "PPSA01467": {
    "id": "marvel-s-spider-man-remastered",
    "title": "Marvel's Spider-Man Remastered"
  },
  "PPSA28416": {
    "id": "star-wars-galactic-racer",
    "title": "STAR WARS: Galactic Racer"
  },
  "PPSA14299": {
    "id": "mafia-the-old-country",
    "title": "Mafia: The Old Country"
  },
  "PPSA25991": {
    "id": "senua-s-saga-hellblade-ii",
    "title": "Senua's Saga: Hellblade II"
  },
  "PPSA03016": {
    "id": "marvel-s-spider-man-2",
    "title": "Marvel's Spider-Man 2"
  },
  "PPSA07783": {
    "id": "star-wars-jedi-survivor",
    "title": "STAR WARS Jedi: Survivor"
  },
  "PPSA15210": {
    "id": "dragon-ball-sparking-zero",
    "title": "DRAGON BALL Sparking! ZERO"
  },
  "PPSA34547": {
    "id": "control-resonant",
    "title": "CONTROL Resonant"
  },
  "PPSA04609": {
    "id": "elden-ring-deluxe-edition",
    "title": "ELDEN RING Deluxe Edition"
  },
  "PPSA10665": {
    "id": "final-fantasy-xvi-complete-edition",
    "title": "Final Fantasy XVI Complete Edition"
  },
  "PPSA08668": {
    "id": "final-fantasy-vii-rebirth-deluxe-edition",
    "title": "Final Fantasy VII Rebirth Deluxe Edition"
  },
  "PPSA13428": {
    "id": "horizon-zero-dawn-remastered",
    "title": "Horizon Zero Dawn Remastered"
  },
  "PPSA17905": {
    "id": "horizon-forbidden-west",
    "title": "Horizon Forbidden West"
  },
  "PPSA04540": {
    "id": "rise-of-the-ronin",
    "title": "Rise of the Ronin"
  },
  "PPSA01969": {
    "id": "death-stranding-director-s-cut",
    "title": "Death Stranding Director's Cut"
  },
  "PPSA01982": {
    "id": "doom-eternal",
    "title": "DOOM Eternal"
  },
  "PPSA34299": {
    "id": "wwe-2k26",
    "title": "WWE 2K26"
  },
  "PPSA25642": {
    "id": "clive-barker-s-hellraiser-revival",
    "title": "Clive Barker's Hellraiser: Revival"
  },
  "PPSA99200": {
    "id": "donkey-kong-bananza",
    "title": "Donkey Kong Bananza"
  },
  "PPSA07411": {
    "id": "resident-evil-4",
    "title": "Resident Evil 4"
  },
  "PPSA28488": {
    "id": "the-legend-of-zelda-ocarina-of-time-remake",
    "title": "The Legend of Zelda Ocarina of Time Remake"
  },
  "PPSA28465": {
    "id": "trails-in-the-sky-1st-chapter",
    "title": "Trails in the sky 1st chapter"
  },
  "PPSA01556": {
    "id": "resident-evil-village",
    "title": "Resident Evil Village"
  },
  "PPSA01285": {
    "id": "returnal",
    "title": "Returnal"
  },
  "PPSA07632": {
    "id": "saros",
    "title": "SAROS"
  },
  "PPSA01412": {
    "id": "no-mans-sky",
    "title": "No Mans Sky"
  },
  "PPSA38500": {
    "id": "grand-theft-auto-vi",
    "title": "Grand Theft Auto VI"
  },
  "PPSA08329": {
    "id": "god-of-war-ragnarok",
    "title": "God Of War Ragnarok"
  },
  "PPSA17985": {
    "id": "starfox-remake",
    "title": "Starfox Remake"
  },
  "PPSA99193": {
    "id": "mario-kart-world-pit-stop",
    "title": "Mario Kart World: Pit Stop"
  },
  "PPSA11307": {
    "id": "the-legend-of-heroes-trails-into-reverie",
    "title": "The Legend of Heroes: Trails into Reverie"
  },
  "PPSA03396": {
    "id": "the-last-of-us",
    "title": "The Last Of Us"
  },
  "PPSA31246": {
    "id": "resident-evil-requiem",
    "title": "Resident Evil Requiem"
  },
  "PPSA30803": {
    "id": "resident-evil-requiem",
    "title": "Resident Evil Requiem"
  },
  "PPSA01473": {
    "id": "ratchet-clank-rift-apart",
    "title": "Ratchet & Clank: Rift Apart"
  },
  "PPSA01474": {
    "id": "ratchet-clank-rift-apart",
    "title": "Ratchet & Clank: Rift Apart"
  },
  "PPSA07148": {
    "id": "the-outer-worlds-spacer-s-choice-edition",
    "title": "The Outer Worlds : Spacer's Choice Edition"
  },
  "PPSA10595": {
    "id": "tekken-8",
    "title": "Tekken 8"
  },
  "PPSA15595": {
    "id": "marvel-tokon-fighting-sov01-003-000-uls",
    "title": "MARVEL Tokon Fighting Sov01.003.000)uls"
  },
  "PPSA07809": {
    "id": "crisis-core-final-fantasy-vii-reunion",
    "title": "CRISIS CORE -FINAL FANTASY VII- REUNION"
  },
  "PPSA28336": {
    "id": "s-t-a-l-k-e-r-2-heart-of-chornobyl",
    "title": "S.T.A.L.K.E.R. 2: Heart of Chornobyl"
  },
  "PPSA35245": {
    "id": "godzilla-destroy-all-monsters-melee-remastered",
    "title": "Godzilla Destroy All Monsters Melee Remastered"
  },
  "PPSA02457": {
    "id": "subnautica-below-zero",
    "title": "Subnautica Below Zero"
  },
  "PPSA32457": {
    "id": "ys-x-proud-nordics",
    "title": "Ys X: Proud Nordics"
  },
  "PPSA06812": {
    "id": "ys-viii-lacrimosa-of-dana",
    "title": "Ys VIII: Lacrimosa of Dana"
  },
  "PPSA07528": {
    "id": "ys-ix-monstrum-nox",
    "title": "Ys IX: Monstrum Nox"
  },
  "PPSA04264": {
    "id": "grand-theft-auto-v",
    "title": "Grand theft Auto V"
  },
  "PPSA02453": {
    "id": "subnautica",
    "title": "SUBNAUTICA"
  },
  "PPSA31977": {
    "id": "darksiders-warmastered-edition",
    "title": "Darksiders Warmastered Edition"
  },
  "PPSA02572": {
    "id": "alan-wake-2",
    "title": "Alan Wake 2"
  },
  "PPSA02343": {
    "id": "it-takes-two",
    "title": "It Takes Two"
  },
  "PPSA05110": {
    "id": "persona-5-royal",
    "title": "PERSONA 5 ROYAL"
  },
  "PPSA06981": {
    "id": "naruto-x-boruto-ultimate-ninja-storm-connections",
    "title": "NARUTO X BORUTO Ultimate Ninja Storm Connections"
  },
  "PPSA10872": {
    "id": "persona-3-reload",
    "title": "PERSONA 3 RELOAD"
  },
  "PPSA03098": {
    "id": "dead-island-2",
    "title": "Dead Island 2"
  },
  "PPSA26528": {
    "id": "code-violet",
    "title": "Code Violet"
  },
  "PPSA08804": {
    "id": "sonic-racing-cross-worlds",
    "title": "Sonic Racing Cross Worlds"
  },
  "PPSA15493": {
    "id": "atomfall",
    "title": "Atomfall"
  },
  "PPSA34502": {
    "id": "call-of-duty-black-ops-ii",
    "title": "Call of Duty®: Black Ops II"
  },
  "PPSA01317": {
    "id": "gran-turismo-7",
    "title": "Gran Turismo® 7"
  },
  "PPSA21006": {
    "id": "forward-to-the-sky",
    "title": "Forward To The Sky"
  },
  "PPSA01949": {
    "id": "control-ultimate-edition",
    "title": "Control Ultimate Edition"
  },
  "PPSA15319": {
    "id": "the-plucky-squire",
    "title": "The Plucky Squire"
  },
  "PPSA29264": {
    "id": "duskfade",
    "title": "Duskfade"
  },
  "PPSA18152": {
    "id": "legacy-of-kain-soul-reaver-1-2-remastered",
    "title": "Legacy of Kain Soul Reaver 1&2 Remastered"
  },
  "PPSA03639": {
    "id": "bleach-rebirth-of-souls",
    "title": "Bleach: Rebirth of Souls"
  },
  "PPSA23000": {
    "id": "double-dragon-revive",
    "title": "Double Dragon Revive"
  },
  "PPSA21607": {
    "id": "los-pitufos-dreams",
    "title": "Los Pitufos - Dreams"
  },
  "PPSA32557": {
    "id": "motogptm26",
    "title": "MotoGP™26"
  },
  "PPSA18697": {
    "id": "the-bearer-the-last-flame",
    "title": "The Bearer & The Last Flame"
  },
  "PPSA13446": {
    "id": "aphelion",
    "title": "Aphelion"
  },
  "PPSA16626": {
    "id": "achilles-legends-untold",
    "title": "Achilles: Legends Untold"
  },
  "PPSA30601": {
    "id": "resonance-a-plague-tale-legacy",
    "title": "Resonance: A Plague Tale Legacy"
  },
  "PPSA08709": {
    "id": "silent-hill-2",
    "title": "Silent Hill 2"
  },
  "PPSA28180": {
    "id": "days-gone-remastered",
    "title": "Days Gone Remastered"
  },
  "PPSA09663": {
    "id": "dragon-s-dogma-2",
    "title": "Dragon's Dogma 2"
  },
  "PPSA30391": {
    "id": "alien-rogue-incursion-evolved-edition",
    "title": "Alien: Rogue Incursion Evolved Edition"
  },
  "PPSA03026": {
    "id": "the-forgotten-city",
    "title": "The Forgotten City"
  },
  "PPSA04479": {
    "id": "quantum-error",
    "title": "Quantum Error"
  },
  "PPSA19534": {
    "id": "battlefieldtm-6",
    "title": "Battlefield™ 6"
  },
  "PPSA18986": {
    "id": "the-legend-of-heroes-trails-through-daybreak",
    "title": "The Legend of Heroes: Trails through Daybreak"
  },
  "PPSA24326": {
    "id": "the-legend-of-heroes-trails-through-daybreak-ii",
    "title": "The Legend of Heroes: Trails through Daybreak II"
  },
  "PPSA17675": {
    "id": "the-legend-of-heroes-trails-of-cold-steel-iv",
    "title": "The Legend of Heroes: Trails of Cold Steel IV"
  },
  "PPSA17672": {
    "id": "the-legend-of-heroes-trails-of-cold-steel-iii",
    "title": "The Legend of Heroes: Trails of Cold Steel III"
  },
  "PPSA12544": {
    "id": "hollow-knight-silksong",
    "title": "Hollow Knight: Silksong"
  },
  "PPSA07570": {
    "id": "mortal-kombat-1",
    "title": "Mortal Kombat 1"
  },
  "PPSA34501": {
    "id": "call-of-duty-black-ops-1",
    "title": "Call of duty Black OPS 1"
  },
  "PPSA02015": {
    "id": "death-stranding-2-on-the-beach",
    "title": "Death Stranding 2: On the Beach"
  },
  "PPSA15368": {
    "id": "contra-operation-galuga",
    "title": "Contra - Operation Galuga"
  },
  "PPSA25872": {
    "id": "terminator-2d-no-fate",
    "title": "Terminator 2D NO FATE"
  },
  "PPSA24381": {
    "id": "the-thing-remastered",
    "title": "The Thing Remastered"
  },
  "PPSA28002": {
    "id": "ninja-gaiden-ragebound",
    "title": "Ninja Gaiden Ragebound"
  },
  "PPSA18194": {
    "id": "metal-gear-solid-4-guns-of-the-patriots-master-collection",
    "title": "METAL GEAR SOLID 4: Guns of the Patriots - Master Collection"
  },
  "PPSA30528": {
    "id": "red-dead-redemption-1",
    "title": "Red Dead Redemption 1"
  },
  "PPSA25258": {
    "id": "ninja-gaiden-4",
    "title": "Ninja gaiden 4"
  },
  "PPSA06693": {
    "id": "remnant-ii",
    "title": "Remnant II"
  },
  "PPSA28997": {
    "id": "god-of-war-sons-of-sparta",
    "title": "God of War: Sons of Sparta"
  },
  "PPSA26786": {
    "id": "indiana-jones-and-the-great-circle",
    "title": "Indiana Jones and the Great Circle"
  },
  "PPSA01494": {
    "id": "borderlands-4",
    "title": "Borderlands 4"
  },
  "PPSA07370": {
    "id": "madison",
    "title": "MADiSON"
  },
  "PPSA18189": {
    "id": "pac-man-world-2-re-pac",
    "title": "Pac-Man World 2 Re-Pac"
  },
  "PPSA34015": {
    "id": "ea-sports-fc-27",
    "title": "EA SPORTS FC 27"
  },
  "PPSA21783": {
    "id": "final-fantasy-tactics-the-ivalice-chronicles",
    "title": "FINAL FANTASY TACTICS - The Ivalice Chronicles"
  },
  "PPSA35399": {
    "id": "castlevania-belmont-s-curse",
    "title": "Castlevania: Belmont's Curse"
  },
  "PPSA24096": {
    "id": "cronos-the-new-dawn",
    "title": "Cronos: The New Dawn"
  },
  "PPSA11386": {
    "id": "007-first-light",
    "title": "007 First Light"
  },
  "PPSA21159": {
    "id": "silent-hill-f",
    "title": "Silent Hill f"
  },
  "PPSA03671": {
    "id": "marvel-s-wolverine",
    "title": "Marvel's Wolverine"
  },
  "PPSA23566": {
    "id": "ea-sports-ufc-6",
    "title": "EA Sports UFC 6"
  },
  "PPSA02530": {
    "id": "pragmata",
    "title": "Pragmata"
  },
  "PPSA28155": {
    "id": "the-rogue-prince-of-persia",
    "title": "The Rogue Prince of Persia"
  },
  "PPSA36082": {
    "id": "hades-ii",
    "title": "Hades II"
  },
  "PPSA23372": {
    "id": "reanimal",
    "title": "REANIMAL"
  },
  "PPSA07230": {
    "id": "assassin-s-creed-mirage",
    "title": "Assassin's Creed Mirage"
  },
  "PPSA34884": {
    "id": "ratatan",
    "title": "Ratatan"
  },
  "PPSA02019": {
    "id": "tennis-world-tour-2",
    "title": "Tennis World Tour 2"
  },
  "PPSA28000": {
    "id": "the-blood-of-dawnwalker",
    "title": "The Blood of Dawnwalker"
  },
  "PPSA36136": {
    "id": "the-legend-of-heroes-trails-from-zero",
    "title": "The Legend of Heroes Trails from Zero"
  },
  "PPSA36140": {
    "id": "the-legend-of-heroes-trails-to-azure",
    "title": "The Legend of Heroes Trails to Azure"
  },
  "PPSA02801": {
    "id": "new-joe-mac-caveman-ninja",
    "title": "New Joe & Mac: Caveman Ninja"
  },
  "PPSA20800": {
    "id": "metaphor-refantazio",
    "title": "Metaphor: ReFantazio"
  },
  "PPSA29802": {
    "id": "plants-vs-zombies-replanted",
    "title": "Plants vs. Zombies Replanted"
  },
  "PPSA31162": {
    "id": "super-meat-boy-3d",
    "title": "Super Meat Boy 3D"
  },
  "PPSA09518": {
    "id": "wuchang-fallen-feathers",
    "title": "Wuchang: Fallen Feathers"
  },
  "PPSA25427": {
    "id": "demon-slayer-the-hinokami-chronicles",
    "title": "Demon Slayer: The Hinokami Chronicles"
  },
  "PPSA28038": {
    "id": "halo-campaign-evolved",
    "title": "Halo: Campaign Evolved"
  },
  "PPSA02594": {
    "id": "the-dark-pictures-anthology-house-of-ashes",
    "title": "The Dark Pictures Anthology: House of Ashes"
  },
  "PPSA04288": {
    "id": "resident-evil-2",
    "title": "Resident Evil 2"
  },
  "PPSA03952": {
    "id": "resident-evil-3",
    "title": "Resident Evil 3"
  },
  "PPSA01649": {
    "id": "call-of-duty-modern-warefare-iii",
    "title": "Call Of Duty Modern Warefare III"
  },
  "PPSA31544": {
    "id": "final-fantasy-resonance",
    "title": "FINAL FANTASY RESONANCE"
  },
  "PPSA33286": {
    "id": "silent-hill-townfall",
    "title": "Silent Hill: Townfall"
  },
  "PPSA23226": {
    "id": "black-myth-wukong",
    "title": "Black Myth: Wukong"
  },
  "PPSA26578": {
    "id": "mouse-p-i-for-hire",
    "title": "MOUSE P.I. For Hire"
  },
  "PPSA05510": {
    "id": "minecraft-legends",
    "title": "Minecraft Legends"
  },
  "PPSA02633": {
    "id": "street-fighter-6",
    "title": "Street Fighter 6"
  },
  "PPSA13524": {
    "id": "morbid-the-lords-of-ire",
    "title": "Morbid: The Lords of Ire"
  },
  "PPSA26873": {
    "id": "monster-hunter-stories-3-twisted-reflection",
    "title": "Monster Hunter Stories 3: Twisted Reflection"
  },
  "PPSA01603": {
    "id": "hogwarts-legacy",
    "title": "Hogwarts Legacy"
  },
  "PPSA33802": {
    "id": "my-little-puppy",
    "title": "My Little Puppy"
  },
  "PPSA04404": {
    "id": "resident-evil-7-biohazardt",
    "title": "Resident Evil 7: Biohazardt"
  },
  "PPSA16833": {
    "id": "lego-batman-legacy-of-the-dark-knight",
    "title": "Lego Batman: Legacy of the Dark Knight"
  },
  "PPSA21837": {
    "id": "lollipop-chainsaw-repop",
    "title": "LOLLIPOP CHAINSAW RePOP"
  },
  "PPSA22728": {
    "id": "captain-tsubasa-2-world-fighters",
    "title": "Captain Tsubasa 2: World Fighters"
  },
  "PPSA13197": {
    "id": "stellar-blade-complete-edition",
    "title": "Stellar Blade Complete Edition"
  }
}
;

function parseCatalogItems(html) {
  // Misma gramática que generar-json.js; no ejecutar HTML ni JavaScript remoto.
  const match = html.match(/^[ \t]*const ITEMS\s*=\s*(\[[\s\S]*?^[ \t]*\])[ \t]*;/m);
  if (!match) throw new Error('No se encontró la lista ITEMS del catálogo.');
  const jsonItems = match[1]
    .replace(/"(?:\\[\s\S]|[^"\\])*"|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|([A-Za-z_$][\w$]*)(?=\s*:)/g,(token,key)=>token.startsWith('"')?token:key?JSON.stringify(key):' ')
    .replace(/"(?:\\[\s\S]|[^"\\])*"|,(?=\s*[}\]])/g,token=>token===','?'':token);
  const result=JSON.parse(jsonItems);
  if (!Array.isArray(result)) throw new Error('Lista de aportes inválida.');
  return result;
}
async function loadCatalogItems(){
  if(document.body.dataset.page!=='detail') {
    if(typeof ITEMS==='undefined'||!Array.isArray(ITEMS))throw new Error('No se encontró ITEMS.');
    return ITEMS;
  }
  const response=await fetch(ROOT_CATALOG_URL,{cache:'no-cache'});
  if(!response.ok)throw new Error('No se pudo leer el catálogo (HTTP '+response.status+').');
  return parseCatalogItems(await response.text());
}
function buildGroups(items){
  const groups=new Map();
  items.forEach((item,index)=>{
    const base=String(item.id??'').trim().toUpperCase().replace(/-\d+$/,'');
    // Nuevos IDs: grupo independiente hasta revisar si comparten título con otro ID.
    const known=Object.hasOwn(GAME_ALIASES,base)?GAME_ALIASES[base]:null;
    const key=known?.id || ('id-'+encodeURIComponent(base.toLowerCase()));
    if(!groups.has(key))groups.set(key,{id:key,title:known?.title||item.title,indices:[]});
    groups.get(key).indices.push(index);
  });
  return [...groups.values()];
}
