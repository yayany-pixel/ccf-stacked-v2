import { eventBookingUrl } from "./booking";

export const framePath = "/online-mosaic-frame-workshop";
export const frameOrigin = "https://colorcocktailfactory.com" + framePath;
export const frameCalendar = 14907891;
export const frameShipping = 6.83;
export const frameLead = 336 * 60 * 60 * 1000;
export const framePrice = (cost:number) => Math.round(2 * (cost + frameShipping) * 100) / 100;
export const frameMoney = (value:number) => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value);
export const frameCutoff = (s:FrameSession) => Date.parse(s.start) - frameLead;
export function frameDeadline(s:FrameSession){
 const date=new Date(frameCutoff(s));
 return date.toLocaleDateString("en-US",{timeZone:"America/Chicago",month:"long",day:"numeric"})+" at "+date.toLocaleTimeString("en-US",{timeZone:"America/Chicago",hour:"numeric",hour12:true}).replace(" AM"," a.m.").replace(" PM"," p.m.")+" CT";
}
export function frameBooking(appointment:number,start?:string){
 if(!start) return "https://colorcocktailfactory.as.me/?appointmentType=" + appointment;
 const url=new URL(eventBookingUrl(appointment,start,frameCalendar));
 url.searchParams.set("timezone","America/Chicago");
 return url.toString();
}
export const frameSessions = [
  {start:"2027-02-14T15:00:00-06:00",slug:"february-14-2027"},
  {start:"2027-02-28T15:00:00-06:00",slug:"february-28-2027"},
  {start:"2027-03-14T15:00:00-05:00",slug:"march-14-2027"},
  {start:"2027-03-28T15:00:00-05:00",slug:"march-28-2027"},
  {start:"2027-04-11T15:00:00-05:00",slug:"april-11-2027"},
  {start:"2027-04-25T15:00:00-05:00",slug:"april-25-2027"},
];
export type FrameSession = typeof frameSessions[number];
export const frameDate = (s:FrameSession,year=false) => new Date(s.start).toLocaleDateString("en-US",{timeZone:"America/Chicago",month:"long",day:"numeric",...(year?{year:"numeric"}:{})});
export const frameHref = (s:FrameSession) => framePath+"/"+s.slug;
export const frameKits = [
  {key:"bubble",name:"Ceramic Bubble Frame",appointment:102152776,cost:35,description:"A playful border of colorful ceramic circles. A relaxed introduction to arranging and spacing mosaic tiles.",image:"frame-kit.jpg",alt:"Open kit with a blank wooden photo frame, colorful ceramic circles, adhesive, gloves and finishing supplies"},
  {key:"red",name:"Red Chevron Frame",appointment:102152793,cost:45,description:"Red, black and white glass triangles form a bold geometric border. Learn how to align repeating chevrons and keep even grout lines.",image:null,alt:""},
  {key:"orange",name:"Orange Chevron Frame",appointment:102152802,cost:45,description:"Warm orange, gray and white glass triangles make a bright geometric border. Practice a repeating pattern with careful spacing.",image:"orange-layout.jpg",alt:"Open kit with a blank photo frame, orange gray and white glass tiles, glue, gloves and finishing supplies"},
];
