# Phase 17 — Merchandise, family survivors and daily recreation

| Retailer | Merchandise |
| --- | --- |
| Pixel Planet | Video Game Console $150 and reusable Game Cartridge $25. |
| Electronic Horizons | Existing shared Color Television $200 and existing electronics. This is the directory’s television retailer. |
| Diamond Dugout and Sporting Goods | Baseball Bat $10, Baseball $3 and Baseball & Glove Set $20. |
| Model Makers | Model Car $8, Model Airplane $12, Model Train $65, Model Ship $20, Miniature Building $25, Glue $3, Sandpaper $2, Craft Knife $5 and Model Building Tools $10. Hobby Workshop shares the applicable definitions. |
| Arts & Crafts | Sewing Kit $6, Fabric $5, Yarn $3, Arts & Crafts Kit $15, Painting Easel & Supplies $30, Glue $3, Craft Knife $5 and Knitting Kit $10. |
| Little Sprouts | Crib $40, Baby Blanket $5, Stuffed Animal $5 and Children’s Storybook $3. |
| Computer Connection | Home Computer $350, Software Collection $25, Computer Desk $45, Dot Matrix Printer $100 and Floppy Disk Collection $10. |
| The Waterbed Gallery | Waterbed $150. |
| Sugar & Swirl | Cone $1.50, Double Scoop $2.50, Sundae $3, Milkshake $2.50, Banana Split $4 and Family Tub $6. The saved day selects the 25% special. The daily free sample remains available. |
| Gifts & Novelties | Greeting Card $1, Gift Basket $8, Stuffed Animal $5, Decorative Figurine $10, Snow Globe $12 and Novelty Lamp $20. |
| Watches & Accessories | Offers $25 for the Wristwatch and $31.25 for the Pocket Watch. No retail stock or haggling. |

Recreational consumables use one item per action, grant daily Happiness immediately, and advance the game clock by zero minutes. The existing daily reset clears the benefit. Food and beverages retain their five-minute use time. Instructional books retain their 90-minute survivor study assignments. Installed model and craft kits from older saves return to inventory once.

A console adds 8 Happiness when a TV, cartridge and working electricity are present in the same room. The TV's existing 8-point VHS contribution still works with a VCR and movie collection. Console playback contributes through the console only. Home Computers provide 5 Happiness and their Software Collection adds 1 when both share a powered room. Model trains and novelty lamps need working electricity. A baseball bat contributes at most 1 Security per occupied room.

## Families and housing

Arrival cadence remains one offer per 50 RP with a two-day window. Two of the 30 existing roster slots are family offers. Margaret and infant Lucy remain the third offer for new games at 150 RP. Mia arrives with school-age Theo at the eleventh offer, 550 RP. Each family has one adult and one dependent. Existing offers and recruited survivor records remain intact. The family accepts, declines, moves and departs together. Each member counts as one person and consumes the standard daily Food and Water. Only the adults appear in work assignments.

A crib reserves one Bedding space for an infant. Adults and older children use regular Bedding. Housing assignments require the appropriate mix of both kinds of Bedding and sufficient room occupancy. Unhoused families and legacy infant assignments without a crib display housing needs. Existing assignments are retained when a save loads.

The Waterbed uses 10 Water when installed and provides 2 Bedding and 3 Happiness. It provides 1 additional Warmth with working electricity. Moving it within the same room keeps it filled. Removing it returns one Waterbed, drains the original fill and requires 10 fresh Water for reinstallation. It uses no Water in daily operation. The arcade is eligible.

## Future development

Original retro games may eventually appear in the 1986 arcade, as cartridges and on restored entertainment systems. Concepts include Route 127, Neon Invaders, Mall Madness, Midnight Racer and Brick Breaker. Computer possibilities include offline community records, inventory and maintenance tracking, and printable notices. Glue, sandpaper, sewing tools, fabric, yarn, printing and disk-related gameplay are reserved for future phases.

## Verification

The local regression suite covers shared stock and prices, bulk purchases, daily specials, watch offers, instant consumable benefits, instructional study, family admission and needs, crib separation, power and media checks, and Waterbed placement and relocation. Chromium checks at 1440 × 900 and 390 × 844 verified that closing merchandise with X leaves the save unchanged, using a puzzle applies the correct daily Happiness without advancing the clock, and the Waterbed can be placed and displayed inside the arcade.

The hosted DEVTEST cloud service accepted a synthetic Phase 17 save and restored both family records, the installed arcade Waterbed and daily Happiness. The local save and recovery paths retain the existing wire format. The deployment workflow maps the new transparent Waterbed sprite and three replacement Model Makers scenes to content-addressed R2 objects. The Model Makers originals, cleaned interior and the five previously corrected Pixel Planet scenes are retained.
