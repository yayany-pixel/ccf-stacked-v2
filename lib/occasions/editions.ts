// Each poster has its own type scale, print colors and pair of cutouts.
// The month names describe themes. The studio sets actual dates in Acuity.
export const hubPath = "/special-occasions";
export const valentines = "/valentines-night/specials";
export type Edition = {
  slug: string; title: string; line1: string; line2: string; when: string; subtitle: string;
  canvas: string; accent: string; headline: string; punch: string; mat: string;
  texture: string; sheet: string; pair: number; size: number; night: boolean; link: string;
};
const sheets = ["early", "late", "festive", "studio"];
const themes: [string,string,string,string,string,string,string,string,string,number,string?][] = [
  ["new-year","New Year,|New Mess","January","A fresh start looks good with fingerprints.","fff0c9","9c262a","ffb0b7","ffdc50","check",10],
  ["galentines","The Department|of Friendship","Galentine’s Day · February","Boys are optional. Inside jokes are mandatory.","ffcee2","a31745","ffe88c","ff91b6","grid",7.15],
  ["st-patricks-day","Chicago|Turns Green","St. Patrick’s Day · March","The river gets one day. Your mug gets forever.","d9f6c9","00543e","a7dfc6","ffd361","dot",9.7],
  ["secret-garden","The Secret|Garden","Easter · March & April","Something’s sprouting in Pilsen.","f9e8cb","285437","ffc6cb","ffd961","gingham",10.2],
  ["mothers-day","The Museum|of Mom","Mother’s Day · May","Every mother deserves an exhibition.","fce4e2","872144","cdf0da","ffce77","stripe",9.2],
  ["fathers-day","The Dad|Museum","Father’s Day · June","Questionable jokes. Excellent craftsmanship.","cfdef6","193f78","ffdf9e","ffb27e","grid",11.8],
  ["pride","Love in|Every Color","Pride · June","The whole color wheel is invited.","ffe6a1","592894","f5b9e9","a4ecce","rainbow",9.4],
  ["chicago-summer","A Chicago|Summer Night","July","Meet at the lake, in paint and clay.","163665","1a4783","ffcbad","ffd85f","night",7.85,"ffdf82"],
  ["last-days-of-summer","The Last Days|of Summer","August","One last afternoon in the sun.","fff2bc","174898","c8e7ff","ffdb41","stripe",8.25],
  ["sweater-weather","Sweater Weather|Studio","September","Bring your coziest sweater. We’ve got the clay.","f7ddbf","86321d","f9b79a","ffca74","gingham",6.7],
  ["halloween","The Haunted|Factory","Halloween · October","Something strange is happening in Pilsen.","241630","6a246d","e4d2ff","c6f568","night",9.15,"dbfc75"],
  ["friendsgiving","Friendsgiving|at the Factory","November","Save a place at the table for your people.","fadbb7","803b19","ffe991","e6ed8f","gingham",7.85],
  ["christmas","The Christmas|Gift Factory","December","This year, give them something they can’t reorder.","ffefcf","9b2025","bce1c5","ffce69","stripe",7.65],
  ["new-years-eve","The Last Kiln|of the Year","New Year’s Eve · December","A little glitter before the clock strikes twelve.","182546","3a3573","f8d694","fbcde8","night",8.6,"ffdb77"],
  ["breakup","The Breakup|Factory","Fresh starts","Turn a terrible date into a pretty good vase.","fbc4c6","9d1934","ffefae","dbf373","check",9.1],
  ["first-date","The First Date|Factory","First dates","Let the clay handle the awkward silences.","ffe1cd","ad262c","beddf3","ffde67","gingham",7.75],
  ["birthdays","The Birthday|Factory","Birthday parties","Another trip around the sun. Another spin at the wheel.","fce8b5","7130a0","ffbddb","9de7d3","dot",8.7],
  ["midnight","The Midnight|Factory","Late nights","The studio keeps its best colors for last.","142c4b","373888","d2ccff","f6db84","night",8.45,"bce4fa"],
  ["divorce-party","The Divorce|Party","New chapters","Something new for a place that’s all yours.","e9daff","532b87","ffbfcb","f8de67","stripe",9.45],
  ["museum-of-us","The Museum|of Us","Anniversaries & milestones","Your story belongs on a pedestal.","ffe3d4","822234","edc0ce","f9cc5a","grid",9.1],
  ["dog-art-school","Bring Your Dog|to Art School","For dog people","Your dog is the muse. You do the homework.","d4f2e4","164d5e","ffdc85","ffb292","dot",7.4],
  ["doing-nothing","The Art of|Doing Nothing","Quiet afternoons","No rush. The clay can wait.","ebefd6","345439","d1e7c3","f9d182","grid",7.35],
  ["bad-art","The Bad Art|Society","Gloriously bad art","Good taste is taking the night off.","e4f889","3c2779","ffafe3","78decf","check",9.5],
  ["chicago-after-dark","Chicago|After Dark","Adults only · 21+","A little cheek, a lot of clay.","291937","82204c","f4bfdd","c7f076","night",10.25,"ff96c9"],
];
export const editions: Edition[] = themes.map(([slug,title,when,subtitle,base,accent,mat,punch,texture,size,bright],index)=>{
  const [line1,line2]=title.split("|");
  return {slug,title:title.replace("|"," "),line1,line2,when,subtitle,canvas:"#"+base,accent:"#"+accent,
    headline:"#"+(bright||accent),punch:"#"+punch,mat:"#"+mat,texture,sheet:sheets[Math.floor(index/6)],
    pair:index%6,size,night:!!bright,link:hubPath+"/"+slug};
});
export const hub: Edition = {...editions[16],slug:"all",title:"Special Occasions",line1:"Special",line2:"Occasions",when:"Color Cocktail Factory",
  subtitle:"Find a good excuse to make something.",canvas:"#fff0d8",accent:"#263c86",headline:"#263c86",punch:"#ffda55",mat:"#ffbdb0",size:10.8,texture:"dots",link:hubPath};
export const heart: Edition = {...editions[1],slug:"valentines",title:"Valentine’s Night",line1:"Valentine’s",line2:"Night",when:"February 14",
 subtitle:"The night Chicago fell in love.",link:valentines,mat:"#ffc3d1",accent:"#b01838"};
