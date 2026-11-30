# L2N art prompts (Venice, v2)

_Source of truth: the Claude Doc https://claude.ai/artifact/KMTEYg5cbLK6P9J9mVGaBX (copied here 2026-11-28 so local agents can read it). Style chosen by Aleh on 2026-11-28; trial batch of 7 approved the same day._

Nov 28, 2026 · @Aleh

## Settings and shared blocks

Every prompt below is built as **style block + subject + mood**. Paste the style block first, then the subject line from the section you need, then (for characters and race lands) the race mood line. The negative prompt is the same for everything.

| Setting | Characters, NPCs, mobs | Locations |
| --- | --- | --- |
| Model | Qwen Image 3 Pro | Qwen Image 3 Pro |
| Style preset | None | None |
| Size | 2:3, 1024x1536 (beast mobs 1:1, 1024x1024) | 16:9, 1536x864 (or the largest 16:9 Venice offers) |
| Steps | 30 | 30 |
| CFG | 5 (6 if a detail is ignored) | 5 |
| Seed | one fixed seed per series | one fixed seed per series |

Series and seeds: use one seed for all player portraits, one for NPCs, one for mobs, one for locations. Write the seed into the manifest so a rerun gives the same picture. If one image is bad, change only its seed and note it.

Style: mid-2000s PC MMORPG, like in-game 3D models of that time. Crisp, clean, flat light, few effects. Aleh picked it on 2026-11-28 after the experiment with the two elf mages. There are three style blocks, one per kind of image; every prompt below already starts with the right one.

**Style block, characters and NPCs:**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom
```

**Style block, mobs:**

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom
```

**Style block, locations:**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom
```

**Negative prompt** (always):

```
photorealistic, cinematic lighting, volumetric fog, god rays, bloom, glow, magic particles, lens flare, heavy shadows, dramatic contrast, film grain, anime, manga, big eyes, doll face, childlike face, cartoon, chibi, text, watermark, logo, letters, extra fingers, deformed hands, modern clothing
```

**Add-on for every character, NPC and mob:**

```
full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred
```

**Add-on for every location:**

```
wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

Rules that keep the series consistent: never write names of existing games; runes and inscriptions are always "abstract glyphs, no letters"; keep steps and CFG the same inside a series. If a face still comes out anime, add "realistic adult face" to the subject or try the RPG Fantasy Game preset for that one image, and note it in the manifest.

## Race moods

Each race has one mood line. It goes at the end of that race's portraits and its homeland backdrop, so the background tells the race at a glance. The village and the three zones are human frontier land, so they use the zone moods further down, not these.

| Race | Mood | Who chose it |
| --- | --- | --- |
| Human | neutral, overcast frontier | Aleh |
| Dawn Elf | sunny and bright | Aleh |
| Dusk Elf | depressive, cold twilight | Aleh |
| Orc | half-snowy steppe | Aleh |
| Dwarf | warm forge-lit mountain halls | Claude (change if you like) |

**Human**

```
background: frontier farmland under an overcast grey sky, a wooden palisade and a stone watchtower in the distance, soft neutral daylight, light morning mist, calm everyday mood
```

**Dawn Elf**

```
background: sunlit ancient forest shrine, bright golden sunbeams through huge old broad-leaved trees with mossy roots, warm glowing air with floating pollen, pale stone arches carved with abstract glyphs, no letters, bright hopeful serene mood, high key lighting
```

**Dusk Elf**

```
background: gloomy ruins of black stone at dusk, cold violet-grey fog, bare dead trees, heavy low clouds, a faint cold violet glow, oppressive lonely depressive mood, low key lighting
```

**Orc**

```
background: high windswept steppe half covered in snow, patches of frozen yellow grass between snowdrifts, grey snow clouds, light falling snow, hide tents and carved wooden totems in the distance, cold harsh mood
```

**Dwarf**

```
background: vast underground mountain hall carved from stone, warm orange forge glow, drifting sparks, massive pillars with abstract geometric engravings, no letters, heavy stone and warm firelight, proud steadfast mood
```

For Dawn Elves also add "birch trees" to the negative prompt: white-barked trees tend to come out as a birch grove.

## Player characters (10)

Five races times two classes, one portrait each, size 2:3. Each block below is the whole prompt: style block, subject, framing and race mood. Use one seed for all ten. The client now shows portraits as square head-and-shoulders crops, so a full-body 2:3 image needs a crop or a layout change when it goes in.

**human\_warrior**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A human warrior, weathered man in his thirties with short brown hair and stubble, steel half-plate with engraved pauldrons over riveted mail, a long dark blue tabard, a longsword in one hand and a battered round shield on the other arm, calm determined look. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: frontier farmland under an overcast grey sky, a wooden palisade and a stone watchtower in the distance, soft neutral daylight, light morning mist, calm everyday mood
```

**human\_mage**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A human mage, sharp-eyed woman with dark hair in a long braid, layered wool robe in deep grey and burgundy with an embroidered hem, a hooded mantle, an amber clasp at the throat, holding a tall wooden staff topped with a small caged amber light, faint warm magic around her free hand. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: frontier farmland under an overcast grey sky, a wooden palisade and a stone watchtower in the distance, soft neutral daylight, light morning mist, calm everyday mood
```

**dawn\_elf\_warrior**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A dawn elf warrior, slender woman with fair skin, long pointed ears and golden hair in a tight braid, elegant silver-white plate armor with leaf-shaped engraved plates, a flowing teal and cream cloak, a slim curved sword and a narrow kite shield, graceful poised stance. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: sunlit ancient forest shrine, bright golden sunbeams through huge old broad-leaved trees with mossy roots, warm glowing air with floating pollen, pale stone arches carved with abstract glyphs, no letters, bright hopeful serene mood, high key lighting
```

**dawn\_elf\_mage**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A dawn elf mage, adult woman with fair skin, long pointed ears and long golden hair, a mature realistic face with defined cheekbones, natural eyes and a calm proud look, realistic adult proportions, slim feminine figure with a narrow waist and a small modest bust, fitted white and pale gold robe with a high-cut corset bodice, a side slit and engraved gold trim, a staff of carved pale wood with a small leaf-shaped crystal. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet. background: a sunlit clearing in an ancient elven forest, huge old broad-leaved trees with mossy roots, a mossy pale stone shrine arch, warm golden sunbeams, bright summer day
```

This is the version Aleh approved (2026-11-28). The race now has two women; switch the warrior to a man if you want both.

**dusk\_elf\_warrior**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A dusk elf warrior, a cursed outcast, tall man with a lean athletic build, not bulky, ash-grey skin, long pointed ears and short ragged silver hair, dark curse marks like cracked black veins on his neck and arms, a hard bitter face with an old scar, worn mismatched scavenged armor of dented blackened steel plates strapped over cracked leather, a frayed rust red cloth wrap, a notched long blade held low, tense predatory stance. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: gloomy ruins of black stone at dusk, cold violet-grey fog, bare dead trees, heavy low clouds, a faint cold violet glow, oppressive lonely depressive mood, low key lighting
```

**dusk\_elf\_mage**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A dusk elf mage, cursed outcast woman with ash-grey skin, long pointed ears, pale violet eyes and long white hair over one shoulder, curvy feminine figure, narrow waist, wide hips, confident pose with one hip shifted, sultry gaze, dark curse marks on her shoulders and thighs, a fitted dark violet bodice-style robe with a high side slit, torn hem and tarnished silver trim, a leather corset belt, a crude black wood staff. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet. background: gloomy dead trees under a purple dusk sky, dry grass, bare dark ground
```

This is the version Aleh approved (2026-11-28).

**Dusk Elves only:** add this to the end of the negative prompt, for both portraits and the homeland.

```
, elegant, delicate, noble, aristocratic, ornate jewelry, pristine, fragile, filigree, crown, muscular, bodybuilder, broad shoulders, masculine
```

If the mage's figure still comes out too athletic, raise CFG to 6 or write the figure part as (curvy figure:1.3). Leave the muscular words out of the negative for the warrior.

Lore behind it (Aleh, 2026-11-28): the Dusk Elves lost their nobility. They were punished and cursed, so they look athletic, hard and worn, not refined.

**orc\_warrior**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. An orc warrior of the high steppe, huge muscular man with grey-green skin, short tusks, a broad jaw and braided black hair, heavy iron armor over thick fur and leather, a wolf pelt across the shoulders, a massive two-handed axe, ritual scars on his arms. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: high windswept steppe half covered in snow, patches of frozen yellow grass between snowdrifts, grey snow clouds, light falling snow, hide tents and carved wooden totems in the distance, cold harsh mood
```

**orc\_mage**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. An orc shaman mage of the high steppe, broad woman with grey-green skin, short tusks and a shaved head painted with rust red clan marks, a heavy layered wool and fur robe, strings of bone beads and feathers, a gnarled staff topped with a ram skull, a small flame in her open palm. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: high windswept steppe half covered in snow, patches of frozen yellow grass between snowdrifts, grey snow clouds, light falling snow, hide tents and carved wooden totems in the distance, cold harsh mood
```

**dwarf\_warrior**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A dwarf warrior, short stocky man with a broad nose and a thick braided red beard bound with bronze rings, heavy engraved steel plate armor with brass trim, a round horned helm, a heavy warhammer and a square iron shield, planted wide stance. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: vast underground mountain hall carved from stone, warm orange forge glow, drifting sparks, massive pillars with abstract geometric engravings, no letters, heavy stone and warm firelight, proud steadfast mood
```

**dwarf\_mage**

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A dwarf mage, old short stocky man with a long grey braided beard, bushy brows and small round brass spectacles, a heavy brown and ochre robe with brass clasps stamped with abstract glyphs, no letters, a leather apron of tools, holding a staff with a small brass lantern of intricate make, warm light inside it. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: vast underground mountain hall carved from stone, warm orange forge glow, drifting sparks, massive pillars with abstract geometric engravings, no letters, heavy stone and warm firelight, proud steadfast mood
```

The genders follow the current set, except I alternated them for the elves so each race has both a man and a woman across its two classes. Swap "man" and "woman" freely; keep the seed.

## Town NPCs (5)

These are the people the game text already talks about: the reeve, the trader at the market, the smith, the warehouse keeper and the hermit. None has a picture yet. Size 2:3, one seed for all five. Brackwell is a human village, so the backgrounds use the neutral human mood, set where each NPC works.

**npc\_reeve** (quest giver at the notice board)

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. The village reeve, a stern grey-haired human man in his fifties with a short beard, a long dark green wool coat with a fur collar over a leather jerkin, a heavy iron chain of office, a rolled parchment in one hand, tired but steady look. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: a weathered wooden notice board covered in blank parchment sheets at the edge of a muddy medieval village at dusk, an iron lantern on a hook, overcast sky, neutral light
```

**npc\_trader** (market)

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A travelling trader, a shrewd middle-aged human woman with a weathered face and a headscarf, a patched layered dress and a leather apron with many pouches, a set of brass scales in one hand, a coin purse at her belt, a knowing half smile. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: a small village market stall with a patched cloth awning, crates, sacks and plain weapons, a lantern hanging from the stall, muddy square, overcast dusk
```

**npc\_smith** (smithy, crafting)

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. The village blacksmith, a broad bald human man with a thick black beard and soot on his skin, bare muscular arms with burn scars, a heavy scorched leather apron, a hammer in one hand and tongs holding a glowing blade in the other. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: an open-fronted village smithy, a glowing forge, an anvil on a stump, tools on the wall, sparks in the air, warm orange forge light against grey evening
```

**npc\_warehouse\_keeper** (warehouse)

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. The warehouse keeper, a stout middle-aged dwarf woman with thick red-brown braids wound around her head and a ruddy weathered face, a heavy brown wool dress under a worn leather apron, a thick belt with a big ring of iron keys, a fat leather coin bag in one hand, shrewd careful look. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: the inside of a big timber barn used as a warehouse, rows of wooden stalls full of crates, barrels and sacks, one lantern hanging from a beam, dusty warm lantern light
```

Changed 2026-11-28: the first subject (a thin elderly human man with spectacles, a waistcoat, a ledger and a quill) came out too modern for medieval dark fantasy, so Aleh asked for a dwarf with keys and a coin bag. A dwarf man version (old, bald, long braided grey beard bound with iron rings, brown wool tunic) works with the same seed too.

**npc\_hermit** (Hermit's Rise, profession chain)

```
mid-2000s PC MMORPG character art, in-game 3D character model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. An old hermit, a very old gaunt human man with a long tangled white beard and deep-set wise eyes, a patched hooded brown robe, leaning on a crooked walking staff, holding up a small old oil lamp with a steady warm flame, mysterious knowing look. full body, standing three-quarter view, centered, whole figure in frame with space above the head and below the feet, background softly blurred. background: a steep rocky hilltop at night above a dark forest, a small stone hut with one lit window, cold wind and mist, the lamp the only warm light
```

## Mobs (31)

All 31 mobs from the game, grouped by zone, with the subjects from the current manifest made more lifelike. Mobs face left, because the fight screen puts the player on the left. Size: 1:1 (1024x1024) for beasts, 2:3 for upright figures, marked on each one. One seed for the whole series. The background is the zone's mood, kept soft so the creature reads on the fight screen.

Zone moods used below (all neutral human frontier, darker the further east):

| Zone | Levels | Mood |
| --- | --- | --- |
| Mossgate Fields | 1–7 | wet fields and marsh, grey dusk, low mist |
| Thornwood Hollow | 7–14 | dark thorny forest, green-grey gloom |
| Cinder Barrows | 14–20 | ash waste and burial halls, faint ember red |

### Mossgate Fields

**mire\_rat** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A gaunt ditch rat the size of a cat, wet matted dark fur, a scarred snout, long bared yellow teeth, small mean eyes and a long bare tail, hunched and snarling. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: wet flat fields and a muddy ditch at grey dusk, low mist, overcast sky, neutral cold light
```

**hedge\_crow** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A large ragged black crow with a heavy cracked beak, wings half spread, glossy torn feathers, a stolen brass buckle in its claws, perched on a broken fence post. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: wet flat fields and a muddy ditch at grey dusk, low mist, overcast sky, neutral cold light
```

**mangy\_cur** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. An emaciated feral dog, skin and bones, bald sore patches in its fur, ribs and spine showing, hackles raised, snarling with bared teeth and drool. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: wet flat fields and a muddy ditch at grey dusk, low mist, overcast sky, neutral cold light
```

**mill\_toad** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A huge warty toad the size of a bucket, a wide mouth, bulging amber eyes, wet mottled grey-green skin, squatting in shallow water. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a flooded millrace with reeds at grey dusk, low mist, overcast sky, neutral cold light
```

**silt\_crawler** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A pale giant centipede as long as a man, many legs, a segmented chitin body and curved pincers, dripping with mud, front half raised to strike. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a flooded stone cellar with dark water, dim grey light from above, low mist
```

**drowned\_scavenger** · 2:3

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. The drowned corpse of a looter risen from the river, bloated grey skin, rotten soaked clothes hung with waterweed, milky dead eyes, clutching a rusty knife and a sodden coin purse. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a ruined watermill in a flooded river at grey dusk, dead willows, low mist
```

**burrow\_mole** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A huge blind mole the size of a dog, no visible eyes, a fleshy pink star-shaped snout, filthy matted fur and long hooked digging claws, hunched forward to attack. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a grassy hillside full of dark tunnel mouths and fresh earth, grey dusk, low mist
```

**tusked\_digger** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A squat tunnelling boar with a shovel-like snout, two long curved yellowed tusks, coarse bristles caked with clods of earth, small furious eyes. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a grassy hillside full of dark tunnel mouths and fresh earth, grey dusk, low mist
```

**burrow\_hulk** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. An enormous old mole-like digging beast as big as a bear, scarred grey hide, massive hunched shoulders and claws like spades, tiny blind eyes. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: the mouth of a huge dark tunnel in a hillside, heaps of earth, grey dusk, low mist
```

**burrow\_queen** · 1:1 · elite

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A gigantic bloated queen mole as big as a cart, pale scarred wrinkled hide, a crown of twisted roots grown into her head, enormous digging claws, a wide mouth of yellow teeth, rising out of a collapsed tunnel. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a vast earthen cavern under a hill, hanging roots, a shaft of grey light from above, dust in the air
```

### Thornwood Hollow

**briar\_boar** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A wild boar whose hide is grown through with thorny bramble vines, short sharp tusks, bristling dark fur, head lowered to charge. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: the edge of a dark thorny forest, twisted trees, deep green-grey gloom, damp fog
```

**thicket\_wolf** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A lean grey wolf with a torn ear and scars on its muzzle, crouched low and snarling, yellow eyes. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: the edge of a dark thorny forest, twisted trees, deep green-grey gloom, damp fog
```

**roadside\_cutpurse** · 2:3

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A thin human bandit in a patched hood and ragged dark cloak, face half covered by a scarf, cold eyes, a short knife held low, leaning forward. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a rutted cart track bending along a dark thorny forest, green-grey gloom, damp fog
```

**dell\_spider** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A long-legged forest spider the size of a shield, a striped dark teal abdomen, bristly jointed legs, eight glinting amber eyes, fangs raised. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a sunken forest hollow strung with thick webs, pale cocoons, faint glowing mushrooms, green-grey gloom
```

**web\_lurker** · 2:3

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A dark hairy spider with very long thin legs, hanging upside down from a single thick thread of silk, fangs spread, ready to drop. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a sunken forest hollow strung with thick webs, pale cocoons, faint glowing mushrooms, green-grey gloom
```

**fungal\_shambler** · 2:3

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A shambling humanoid heap of rotting wood, moss and roots, covered in pale glowing mushroom caps, long dragging arms, no face, spores drifting from it. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a sunken forest hollow strung with thick webs, pale cocoons, faint glowing mushrooms, green-grey gloom
```

**brood\_matron** · 1:1 · elite

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. An enormous spider as big as a horse, a hugely swollen pale abdomen covered in egg sacs, thick armoured legs, a cluster of rust red eyes, dripping fangs. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: the heart of a web-choked forest hollow, cocoons hanging everywhere, faint glowing mushrooms, green-grey gloom
```

**crag\_lynx** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A big tufted-eared lynx with a spotted grey coat, leaping from a rock with claws out and teeth bared. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a steep rocky hill above a dark forest, cold wind, grey mist
```

**hollow\_stag** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A gaunt eerie stag, its antlers are living twisted branches with a few dark leaves, bark growing over its flanks and ribs, empty glowing amber eye sockets, head lowered. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a steep rocky hill above a dark forest, cold wind, grey mist
```

**toll\_brigand** · 2:3

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A burly human bandit in a dented iron cap and a stained leather jerkin, a broken nose, a spiked club in one hand, the other hand held out for a toll. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a narrow rocky hill path above a dark forest, cold wind, grey mist
```

**brigand\_captain** · 2:3 · elite

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A scarred human bandit captain in mismatched stolen engraved steel armour, a torn red cloak, a stolen badge on his chest, a heavy sabre resting on one shoulder, arrogant grin. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a narrow rocky hill path above a dark forest, a rough wooden barricade, cold wind, grey mist
```

### Cinder Barrows

**cinder\_hound** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A skeletal burnt black hound, charred cracked skin, glowing embers showing between its ribs, smoke rising from its back, burning eyes. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: flat grey ash-covered ground before a broken stone arch, ash drifting in the air, faint ember red glow, smoky dim light
```

**ashbound\_sentry** · 2:3

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A living guard statue of cracked grey stone in carved armour, holding a stone halberd, a glowing red coal set in its chest, ash falling from its joints. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: flat grey ash-covered ground before a broken stone arch, ash drifting in the air, faint ember red glow, smoky dim light
```

**restless\_bones** · 2:3

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A human skeleton with a rusty sword and a broken round shield, scraps of old mail on its ribs, jaw hanging open, a faint ember glow in the eye sockets. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a long underground stone hall lined with burial niches, cracked flagstones, one guttering torch, ash in the air
```

**ossuary\_crawler** · 1:1

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A monster of many human bones knitted together, shaped like a giant insect, a spine for a body, rib bones for legs and three skulls for a head. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a long underground stone hall lined with burial niches, cracked flagstones, one guttering torch, ash in the air
```

**gallery\_wight** · 2:3

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A pale gaunt ghostly corpse in a tattered burial shroud, long thin clawed hands, hollow cold teal eyes, drifting just above the ground, the shroud fading into mist. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a long underground stone hall lined with burial niches, cracked flagstones, one guttering torch, ash in the air
```

**bone\_colossus** · 2:3 · elite

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A towering giant built from hundreds of stacked human bones and skulls, huge fists of fused bone, a head made of a heap of skulls, ember light deep inside its chest. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a long underground stone hall lined with burial niches, cracked flagstones, one guttering torch, ash in the air
```

**crypt\_keeper** · 2:3

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A hunched undead caretaker in a rotten hooded robe, grey withered face, a ring of iron keys at its belt, gripping an old broom like a weapon. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a deep vaulted stone crypt, ash on the floor, faint ember glow, smoky dim light
```

**ember\_revenant** · 2:3

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A dead knight in scorched blackened engraved plate armour, the helmet empty and burning, flames pouring out of the visor where a face should be, carrying a blackened sword. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a deep vaulted stone crypt, ash on the floor, faint ember glow, smoky dim light
```

**gravebound\_champion** · 2:3 · elite

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A tall undead champion in ornate tarnished engraved steel armour and a tattered teal tabard, holding a greatsword upright in both hands, faint cold teal light in the visor. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a deep vaulted stone crypt, ash on the floor, faint ember glow, smoky dim light
```

**ashen\_warden** · 2:3 · boss

```
mid-2000s PC MMORPG creature art, in-game 3D monster model screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A towering gaunt giant in burnt black plate armour cracked like cooling lava, rust red embers glowing in every crack, a tall crown-like helm with no face, ash and smoke pouring from its shoulders like a cloak, swinging a huge dark iron lantern on a heavy chain like a flail. full body, three-quarter view turned to face the left, the whole creature in frame with a margin on every side, hostile and menacing, realistic anatomy, background softly blurred. background: a throne heaped with grey ash in a deep vaulted crypt, a dead iron lantern on a chain above it, embers on the floor, smoky dim light
```

## Locations (14 scenes, the map, 5 race homelands)

The 14 scenes are every place in the game, size 16:9, one seed for all of them. Each keeps the lower middle calm for the action bar of the new HUD. Their mood follows the zone: Brackwell and Mossgate neutral grey, Thornwood gloomy green, Cinder Barrows ash and ember.

### Brackwell (village)

**brackwell\_square**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A muddy village square at the centre of a small medieval frontier village, a tall dead unlit iron lantern post on a stone plinth in the middle, a stone well, crooked timber-framed cottages with steep thatched roofs around it, a few warm lit windows, overcast dusk sky, chimney smoke. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**brackwell\_market**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A small village market at the edge of a muddy square, three wooden stalls with patched cloth awnings and a loaded hand cart, crates, sacks, bottles and plain weapons laid out, lanterns hanging from the stalls, timber-framed houses behind, overcast dusk. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**brackwell\_smithy**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A village smithy with an open timber front, a glowing forge, an anvil on a stump, hammers and tongs on the wall, a rack of swords and a water trough, sparks in the air, warm orange forge light against a grey evening. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**brackwell\_warehouse**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. The inside of a big timber barn used as a warehouse, rows of wooden stalls full of crates, barrels and sacks, a ledger on a tall desk, one lantern hanging from a beam, dust in the warm lantern light, a swept plank floor. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**brackwell\_notice\_board**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A big weathered wooden notice board under a small shingle roof beside a muddy dirt track at the edge of a medieval village, covered in pinned blank torn parchment sheets with rusty nails, no writing on them, an old iron lantern on a hook beside it, tall weeds around its posts, overcast dusk. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

### Mossgate Fields (1–7)

**mossgate\_old\_road**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A cracked old stone road leading away from a small medieval village of crooked timber-framed cottages and a squat stone watchtower, weeds at the edges, wet ditches on both sides, a leaning wooden post with an old unlit iron lantern on a hook, flat misty fields beyond, grey overcast dusk. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**mossgate\_drowned\_mill**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A ruined stone watermill half sunk in a flooded river, its broken wheel fallen in the reeds, dark water through the open door, dead willows around it, low mist on the water, grey overcast dusk. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**mossgate\_burrows**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A bare grassy hillside riddled with dark tunnel mouths and heaps of fresh earth, one tunnel far larger than the rest at the top, a few broken fence posts, grey overcast dusk, low mist. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

### Thornwood Hollow (7–14)

**thornwood\_bramble\_edge**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. The edge of a dark forest where open fields end at a wall of huge thorny brambles and twisted old trees, a rutted cart track running along it, deep green-grey gloom, damp fog between the trunks. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**thornwood\_spider\_dell**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A sunken forest hollow strung with spider webs as thick as rope between old twisted trees, pale cocoons hanging from the branches, faint glowing mushrooms on the ground, green-grey gloom, damp fog. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**thornwood\_hermits\_rise**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A steep rocky hill above a dark forest, a narrow path winding up to a small stone hut near the top, one warm lamp glowing in its window, cold wind, grey mist, dusk. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

### Cinder Barrows (14–20)

**cinder\_ash\_gate**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A huge broken stone arch standing alone over flat grey ash-covered ground where nothing grows, burnt dead trees, low burial mounds on the horizon, ash drifting in the air, dark smoky night sky, faint ember red glow on the horizon. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**cinder\_bone\_gallery**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A long underground stone hall lined on both sides with rows of burial niches, a few holding skulls and bones, carved pillars, cracked flagstones, one guttering torch, ash in the air, deep shadows. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**cinder\_wardens\_crypt**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A vast vaulted stone crypt with tall carved pillars, a great throne heaped with grey ash at the far end on raised steps, a huge dead unlit iron lantern hanging on a chain above it, embers glowing faintly on the floor, ash falling, deep red-black shadows. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

### World map backdrop

**hollowreach** · 16:9 · its own seed. Skip the location add-on: this prompt has its own framing.

```
mid-2000s PC MMORPG world map art, clean hand-painted textures, crisp clear edges, flat even lighting, no glow, no bloom. A painted fantasy world map seen from high above on aged parchment: in the west a small village among ploughed fields, in the north-west a marsh with a river and a ruined mill, a low hill full of burrows in the north, a wide dark thorny forest across the middle and the south, a rocky hill in the south-east, and in the east grey ash hills with burial mounds and a ruined gate. low contrast, soft edges fading into the parchment, no roads, no text, no labels, no compass rose, no border
```

### Race homelands (new, optional)

The game has no race lands yet. These five give each race its mood as a backdrop, for example behind the character creation screen. Use the location add-on and the locations seed.

**home\_human**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A walled human frontier town on a river, stone keep, timber houses, farmland under an overcast grey sky, soft neutral daylight, light morning mist, calm everyday mood. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**home\_dawn\_elf**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. An ancient elven forest shrine of pale stone arches and slender towers among huge old broad-leaved trees with mossy roots, small lanterns hanging from the branches, bright golden sunbeams, warm glowing air with floating pollen, carved abstract glyphs, no letters, bright hopeful serene mood, high key lighting. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**home\_dusk\_elf**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A cursed dusk elf exile camp inside the shattered ruins of a once grand black stone city in a dead forest, broken spires and fallen arches, rough tents and patched shelters built from the rubble, cold violet-grey fog, bare twisted trees, heavy low clouds, a faint cold violet glow from cracks in the stone, oppressive lonely depressive mood, low key lighting. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**home\_orc**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. An orc clan camp on the high steppe, large hide tents and carved wooden totems, a stone ring with a fire, steppe half covered in snow, patches of frozen yellow grass between snowdrifts, grey snow clouds, light falling snow, cold harsh mood. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

**home\_dwarf**

```
mid-2000s PC MMORPG environment art, in-game 3D world screenshot look, western fantasy style, clean hand-painted textures, crisp clear edges, flat even lighting, soft minimal shadows, no glow, no particles, no bloom. A vast dwarven guild hall carved inside a mountain, massive pillars with abstract geometric engravings, no letters, great forges glowing orange, hanging brass lanterns, drifting sparks, a stone bridge over a deep chasm, heavy stone and warm firelight, proud steadfast mood. wide establishing shot, no people, eye level, the lower center third of the frame kept calm and uncluttered (open ground, path or water) for game interface, main landmark in the upper half
```

## Order of work and the manifest

A total of 66 images: 10 players, 5 NPCs, 31 mobs, 14 scenes, 1 map, 5 homelands.

- [ ] Test batch first: human\_warrior, dusk\_elf\_mage, orc\_warrior, burrow\_queen, brackwell\_square, cinder\_wardens\_crypt. Check that the race moods read and that the lower middle of the scenes stays calm.
- [ ] Lock the four seeds (players, NPCs, mobs, locations) once the test batch looks right.
- [ ] Players and NPCs.
- [ ] Mobs, zone by zone. Redo the ones that were weak last time with extra care: hollow\_stag, burrow\_queen, dell\_spider, ashen\_warden.
- [ ] Locations, map, homelands.
- [ ] Save each image under its id (the bold name above) and write the manifest entry.

Manifest: the repo's art manifest (packages/client/src/assets/art/manifest.json) now describes the old linocut style on Z-Image Turbo. For the new set, put a new style entry with the three style blocks and the negative prompt, set the model to Qwen Image 3 Pro with no preset, and give each image its full prompt, size, steps, CFG and seed. The NPC and homeland ids are new, so the client needs a place to show them before they appear in the game.

If a picture comes out with letters, a frame or a modern object, try seed+1 up to three times, then reword the subject and note why in the manifest.
