import type { NormalizedEvent } from "./eventsAPI";
import type { Studio } from "./chicagoDates";
import { localDateAndTime } from "./askccf/schedule";

const names: Record<number,string> = {
  94930972:"date-night-pottery", 101441454:"clay-bird-house", 101695652:"tea-cup-and-saucer",
  100467655:"face-mugs", 100738872:"ceramic-horse-planter", 97904101:"date-night-chix",
  96474464:"fat-belly-mugs", 79186489:"bunny-cup", 94782610:"plate-set", 98323116:"pet-in-clay",
  98139196:"wheel-thrown-jar", 100075983:"art-flight-pottery", 100076094:"art-flight-bonsai",
  101137400:"van-gogh", 101574106:"gingerbread-house", 101142705:"spring-blossoms",
  101379179:"parent-child-bunny-cups", 101379213:"parent-child-terrariums",
  101379230:"parent-child-cat-vases", 101143700:"first-spin",
};
export function workshopPath(city:Studio,id:number,title:string) {
  const key = /^wheel club\b/i.test(title) ? "wheel-club" : (city==="chicago" && names[id]) || "class-"+id;
  return "/workshops/"+city+"/"+key;
}
export const guides = {
  today:"Today", tomorrow:"Tomorrow", weekend:"This weekend", week:"This week",
  pottery:"Pottery classes", "date-night":"Date nights", kids:"Kids and family classes"
};
export function sessionLabel(e:NormalizedEvent) {
  return new Date(e.startDate).toLocaleString("en-US",{timeZone:e.timeZone,month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"});
}
export function sessionTitle(e:NormalizedEvent) {
  return [e.title,e.city==="Chicago"?"Pilsen, Chicago":e.city,sessionLabel(e)].join(" · ");
}
export function matchesGuide(e:NormalizedEvent,city:Studio,key:string,now:Date) {
  if(e.city.toLowerCase()!==city || Date.parse(e.startDate)<=now.getTime()) return false;
  const local=localDateAndTime(now.toISOString(),city).date;
  const days=(Date.parse(localDateAndTime(e.startDate,city).date)-Date.parse(local))/86400000;
  const weekday=(new Date(local).getUTCDay()+6)%7;
  switch(key) {
    case "today":return days===0;
    case "tomorrow":return days===1;
    case "week":return days+weekday<=6;
    case "weekend":return days+weekday>=5 && days+weekday<=6;
    case "kids":return !!e.kidsFamily || /\bkids?\b|parent (?:&|and) me/i.test(e.title);
    case "date-night":return /date night|for two|couples/i.test(e.title);
    case "pottery":return /pottery|wheel|handbuilding|ceramic|clay|tea cup|mug|vase/i.test(e.category+" "+e.title);
    default:return false;
  }
}
