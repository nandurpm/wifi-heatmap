import { randomUUID } from "node:crypto";

export function explicitNumber(value,label){if(typeof value!=="number"&&(typeof value!=="string"||!value.trim()||!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(value.trim())))throw new Error(label+" must be an explicit decimal number.");const result=Number(value);if(!Number.isFinite(result))throw new Error(label+" must be finite.");return result;}

export const QUALITY_BANDS=[
  {minimum:-55,key:"strong",label:"Strong",color:"#14836b"},
  {minimum:-67,key:"good",label:"Good",color:"#2f78b7"},
  {minimum:-75,key:"fair",label:"Fair",color:"#c58a20"},
  {minimum:-100,key:"weak",label:"Weak",color:"#c84f4f"}
];

export function qualityForRssi(rssi){
  const value=explicitNumber(rssi,"RSSI");
  if(!Number.isFinite(value)||value>-1||value<-100)throw new Error("RSSI must be a number between -100 and -1 dBm.");
  return QUALITY_BANDS.find(band=>value>=band.minimum);
}

export function createSurvey({name,width,height,unit="m",createdAt=new Date().toISOString()}){
  const safeName=String(name??"").trim(),safeWidth=explicitNumber(width,"Width"),safeHeight=explicitNumber(height,"Height");
  if(!safeName)throw new Error("Survey name is required.");
  if(!Number.isFinite(safeWidth)||safeWidth<=0||safeWidth>1000)throw new Error("Survey width must be greater than zero and no more than 1000.");
  if(!Number.isFinite(safeHeight)||safeHeight<=0||safeHeight>1000)throw new Error("Survey height must be greater than zero and no more than 1000.");
  if(!/^(m|ft|grid)$/i.test(unit))throw new Error("Unit must be m, ft, or grid.");
  return {version:1,id:randomUUID(),name:safeName,width:safeWidth,height:safeHeight,unit:unit.toLowerCase(),createdAt,measurements:[]};
}

export function validateMeasurement(input,survey){
  const x=explicitNumber(input.x,"X"),y=explicitNumber(input.y,"Y"),rssi=explicitNumber(input.rssi,"RSSI");
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>survey.width||y>survey.height)throw new Error("Measurement coordinates must be within the survey area.");
  const quality=qualityForRssi(rssi);
  const channel=input.channel==null||input.channel===""?null:explicitNumber(input.channel,"Channel"),frequency=input.frequency==null||input.frequency===""?null:explicitNumber(input.frequency,"Frequency");
  if(channel!==null&&(!Number.isInteger(channel)||channel<1||channel>233))throw new Error("Channel must be an integer from 1 to 233 when supplied.");
  if(frequency!==null&&(!Number.isFinite(frequency)||frequency<2000||frequency>8000))throw new Error("Frequency must be between 2000 and 8000 MHz when supplied.");
  return {id:input.id??randomUUID(),x,y,rssi,quality:quality.key,ssid:String(input.ssid??"").trim()||null,channel,frequency,label:String(input.label??"").trim()||null,observedAt:input.observedAt??new Date().toISOString(),source:input.source??"manual"};
}

export function addMeasurement(survey,input){
  const measurement=validateMeasurement(input,survey);
  return {...survey,measurements:[...survey.measurements,measurement]};
}

export function interpolateRssi(measurements,x,y){
  if(!measurements.length)return null;
  let totalWeight=0,totalSignal=0;
  for(const point of measurements){
    const distance=Math.hypot(point.x-x,point.y-y);
    if(distance<0.0001)return point.rssi;
    const weight=1/(distance*distance);
    totalWeight+=weight;totalSignal+=point.rssi*weight;
  }
  return totalSignal/totalWeight;
}

export function weakAreas(survey,{columns=12,rows=8,threshold=-75}={}){
  const cells=[];
  for(let row=0;row<rows;row+=1)for(let column=0;column<columns;column+=1){
    const x=(column+.5)*survey.width/columns,y=(row+.5)*survey.height/rows,rssi=interpolateRssi(survey.measurements,x,y);
    if(rssi!==null&&rssi<threshold)cells.push({column,row,x,y,rssi,quality:qualityForRssi(rssi).key});
  }
  return cells;
}

export function surveyCsv(survey){
  const header=["id","x","y","rssi_dbm","quality","ssid","channel","frequency_mhz","label","observed_at","source"];
  const cell=value=>{if(typeof value==='number'&&Number.isFinite(value))return String(value);let text=String(value??'');if(/^[\s\uFEFF]*[=+\-@]/u.test(text)||/^[\t\r\n]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';};
  return [header.join(","),...survey.measurements.map(point=>[point.id,point.x,point.y,point.rssi,point.quality,point.ssid,point.channel,point.frequency,point.label,point.observedAt,point.source].map(cell).join(","))].join("\n");
}

export function validateSurvey(value){
  if(!value||value.version!==1||!Array.isArray(value.measurements))throw new Error("Unsupported survey schema.");
  const survey=createSurvey(value);
  return {...survey,id:String(value.id??survey.id),createdAt:value.createdAt??survey.createdAt,measurements:(value.measurements??[]).map(point=>validateMeasurement(point,survey))};
}
