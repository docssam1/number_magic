/* Cosmetic purchases use the same student wallet and rarity prices as the closet. */
(function(root){
  const prices=root.NM_COSMETICS?.prices;
  if(!prices||!root.NM_AVATAR)return;
  root.NM_AVATAR.decors=[
    ['pinwheel','바람개비','Pinwheel','风车','common'],
    ['star-lamp','별빛 등불','Star lantern','星灯','common'],
    ['blossom','벚꽃나무','Cherry tree','樱花树','rare'],
    ['balloon','열기구','Hot-air balloon','热气球','rare'],
    ['rainbow','구름 무지개','Cloud rainbow','彩虹云','rare'],
    ['moon-gem','초승달 보석','Crescent jewel','月牙宝石','epic'],
    ['telescope','별을 보는 망원경','Telescope','天文望远镜','epic'],
    ['baby-dragon','아기 용','Baby dragon','小龙','legendary']
  ].map(([id,ko,en,zh,rarity])=>({id,ko,en,zh,rarity,price:prices[rarity],free:false,src:'assets/characters/decor/'+id+'.webp'}));
})(typeof window!=='undefined'?window:globalThis);
