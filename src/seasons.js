export const seasons={
  spring:{ground:'#85a350',sky:'#fff4e8',exposure:.96,leaves:['#83b448','#a6c85b','#70a440'],density:.34,size:.082,shape:.82,drift:'#ffc1cc',flowers:['#ffadbf','#fff0e4']},
  summer:{ground:'#568431',sky:'#fff2d6',exposure:.88,leaves:['#42792c','#5a922f','#2b6225','#769936'],density:.96,size:.15,shape:1,flowers:['#fff7dd','#436ae2','#e9488b','#8240b3','#ffc12a']},
  autumn:{ground:'#93804b',sky:'#ffdeb6',exposure:.94,leaves:['#a32a29','#b43924','#ce5526','#8d252c','#e49a32'],density:1,size:.155,shape:1.13,drift:'#dd622e'},
  winter:{ground:'#e3eff7',sky:'#dfedff',exposure:.91,leaves:['#915b37'],density:.012,size:.073,shape:.85,drift:'#effaff'}
};
export function lundSeason(date=new Date()){
  const month=Number(new Intl.DateTimeFormat('en',{month:'numeric',timeZone:'Europe/Stockholm'}).format(date));
  return ['winter','spring','summer','autumn'][Math.floor(month%12/3)];
}
