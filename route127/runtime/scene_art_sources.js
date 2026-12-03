/* Keep scene identities and original assets for layout rules and fallback. */
globalThis.Route127SceneArt=(()=>{
 const root=new URL('../',document.currentScript.src);
 const variants={
  "assets/regions/causeway.png": "causeway-272600e1.webp",
  "assets/regions/central.png": "central-c40a9164.webp",
  "assets/regions/east.png": "east-5f25a051.webp",
  "assets/regions/industrial.png": "industrial-239842ba.webp",
  "assets/regions/lowlands.png": "lowlands-f7556f09.webp",
  "assets/regions/north.png": "north-3490635b.webp",
  "assets/regions/seaport.png": "seaport-a5fcab26.webp",
  "assets/regions/west.png": "west-47e4f438.webp",
  "devtest/assets/locations/abandoned_motel.png": "abandoned_motel-bdbe0169.webp",
  "devtest/assets/locations/factory.png": "factory-dad7b806.webp",
  "devtest/assets/locations/forge_workshop.png": "forge_workshop-0c426ddf.webp",
  "devtest/assets/locations/motel_armory.png": "motel_armory-2e565edd.webp",
  "devtest/assets/locations/motel_general_store.png": "motel_general_store-e7a35e57.webp",
  "devtest/assets/locations/motel_lounge.png": "motel_lounge-917ddb73.webp",
  "devtest/assets/locations/old_man_finn_boat.png": "old_man_finn_boat-cf37f551.webp",
  "devtest/assets/locations/rusty_anchor.png": "rusty_anchor-a96e1e5d.webp",
  "devtest/assets/locations/seaport.png": "seaport-3e5b6cab.webp",
  "devtest/assets/locations/seaport_armory.png": "seaport_armory-bfbe276e.webp",
  "devtest/assets/locations/seaport_general_store.png": "seaport_general_store-ba3681ae.webp",
  "devtest/assets/locations/seaport_market_area.png": "seaport_market_area-792a7cd7.webp",
  "devtest/assets/locations/seaport_town_streets.png": "seaport_town_streets-50be0528.webp",
  "devtest/assets/locations/sheriff_kaiden.png": "sheriff_kaiden-1c6df654.webp",
  "devtest/assets/locations/solace.png": "solace-60653969.webp",
  "devtest/assets/locations/station_nine.png": "station_nine-2dd973ad.webp",
  "playtest/assets/locations/abandoned_house_interior.png": "abandoned_house_interior-05d8a76a.webp",
  "playtest/assets/locations/abandoned_motel.png": "abandoned_motel-bdbe0169.webp",
  "playtest/assets/locations/factory.png": "factory-dad7b806.webp",
  "playtest/assets/locations/rusty_lantern_bar.png": "rusty_lantern_bar-37297f48.webp",
  "playtest/assets/locations/seaport.png": "seaport-3e5b6cab.webp",
  "playtest/assets/locations/solace.png": "solace-60653969.webp",
  "playtest/assets/locations/solace_johnny_shop.png": "solace_johnny_shop-91afc122.webp",
  "playtest/assets/locations/solace_mara_armory.png": "solace_mara_armory-aea08725.webp",
  "playtest/assets/locations/solace_murphy_garage.png": "solace_murphy_garage-b582d599.webp",
  "playtest/assets/locations/solace_town_gate.png": "solace_town_gate-9a8e2618.webp",
  "playtest/assets/locations/station_nine.png": "station_nine-2dd973ad.webp",
  "assets/regions/bayou_overlay.png": "bayou_overlay-835e2436.webp",
  "assets/regions/central_overlay.png": "central_overlay-b7490f43.webp",
  "assets/regions/farmland_overlay.png": "farmland_overlay-3bb18cb7.webp",
  "assets/regions/forest_overlay.png": "forest_overlay-ab8af4c2.webp",
  "assets/regions/industrial_overlay.png": "industrial_overlay-9ebc6a67.webp",
  "assets/regions/northern_ridge_overlay.png": "northern_ridge_overlay-f6ce0b2a.webp",
  "assets/regions/seaport_road_overlay.png": "seaport_road_overlay-1d5970ac.webp",
  "assets/regions/sky_dawn.png": "sky_dawn-13b8fcbc.webp",
  "assets/regions/sky_day.png": "sky_day-6724c8a7.webp",
  "assets/regions/sky_night.png": "sky_night-f2c8e6b2.webp"
};
 const unavailable=new Set();
 function original(source){
  const url=new URL(source,root).href;
  return globalThis.LastLanternArtwork?.resolve(url,root)??url;
 }
 function preferred(source){
  const url=new URL(source,root).href;
  if(!url.startsWith(root.href)||unavailable.has(url))return original(url);

  const file=variants[url.slice(root.href.length)];
  return file?original(new URL('runtime/scene-art/'+file,root)):original(url);
 }
 return Object.freeze({original,preferred,unavailable(source){unavailable.add(new URL(source,root).href);}});
})();
