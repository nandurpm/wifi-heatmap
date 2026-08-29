#!/usr/bin/env node
/*
 * ============================================================
 * FILE: cli.mjs
 * PURPOSE: Implements Wi-Fi Dead-Zone Mapper's command-line interface and coordinates validation, persistence, report generation, and local serving.
 * ============================================================
 */

import { createReadStream,existsSync } from "node:fs";
import { mkdir,readFile,stat,writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { basename,dirname,extname,resolve } from "node:path";
import { addMeasurement,createSurvey,surveyCsv } from "./model.mjs";
import { reportHtml,writeReport } from "./report.mjs";
import { loadSurvey,saveSurvey } from "./store.mjs";

const usage=`Wi-Fi Dead-Zone Mapper — local manual signal surveys\n\nUsage:\n  wifi-heatmap create --name NAME --width 12 --height 8 [--unit m] [--out data/survey.json]\n  wifi-heatmap record --survey data/survey.json --x 2 --y 3 --rssi -67 [--ssid NAME] [--channel 36] [--frequency 5180]\n  wifi-heatmap demo [--out reports/demo]\n  wifi-heatmap export --survey data/survey.json --format json|csv|html --out PATH\n  wifi-heatmap serve <report-directory> [--port 4050]`;
function parse(args){const values=new Map(),positional=[];for(let index=0;index<args.length;index+=1){const token=args[index];if(token==="--")continue;if(!token.startsWith("--")){positional.push(token);continue;}const[key,inline]=token.split("=",2);values.set(key,inline??args[++index]);}return{values,positional};}
const get=(input,key,fallback)=>input.values.get(key)??fallback;
const print=value=>process.stdout.write(`${JSON.stringify(value,null,2)}\n`);
async function serve(directory,port){const root=resolve(directory),report=resolve(root,"wifi-heatmap-report.html");if(!existsSync(report))throw new Error("Generate a report before serving it.");createServer(async(req,res)=>{const name=new URL(req.url,"http://localhost").pathname==="/"?"wifi-heatmap-report.html":basename(new URL(req.url,"http://localhost").pathname),file=resolve(root,name);try{if(!file.startsWith(`${root}/`))throw Error();const info=await stat(file);if(!info.isFile())throw Error();const type=extname(file)===".html"?"text/html;charset=utf-8":extname(file)===".json"?"application/json;charset=utf-8":"text/plain;charset=utf-8";res.writeHead(200,{"Content-Type":type,"Cache-Control":"no-store"});createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end("Report not found");}}).listen(port,"127.0.0.1",()=>print({url:`http://127.0.0.1:${port}`,scope:"localhost only"}));}
async function demoSurvey(){return JSON.parse(await readFile(new URL("../fixtures/demo-survey.json",import.meta.url),"utf8"));}
async function main(){const[command,...args]=process.argv.slice(2);if(!command||command==="help"||command==="--help")return process.stdout.write(`${usage}\n`);const input=parse(args);if(command==="serve")return serve(input.positional[0]??"reports/demo",Number(get(input,"--port",process.env.PORT??"4050")));if(command==="create"){const survey=createSurvey({name:get(input,"--name",""),width:get(input,"--width",""),height:get(input,"--height",""),unit:get(input,"--unit","m")}),out=await saveSurvey(get(input,"--out","data/survey.json"),survey);return print({survey:out,id:survey.id});}if(command==="record"){const path=get(input,"--survey","");if(!path)throw new Error("--survey is required.");const next=addMeasurement(await loadSurvey(path),{x:get(input,"--x",""),y:get(input,"--y",""),rssi:get(input,"--rssi",""),ssid:get(input,"--ssid",null),channel:get(input,"--channel",null),frequency:get(input,"--frequency",null)}),out=await saveSurvey(path,next);return print({survey:out,measurements:next.measurements.length});}if(command==="demo"){const survey=await demoSurvey(),out=get(input,"--out","reports/demo"),outputs=await writeReport(survey,out);return print({outputs,mode:"synthetic-demo",note:"Synthetic floor plan and observations; not a real coverage survey."});}if(command==="export"){const survey=await loadSurvey(get(input,"--survey","")),format=get(input,"--format","json"),out=resolve(get(input,"--out",`wifi-survey.${format}`));await mkdir(dirname(out),{recursive:true});if(format==="html"){await writeFile(out,reportHtml(survey));}else if(format==="csv"){await writeFile(out,`${surveyCsv(survey)}\n`);}else if(format==="json"){await writeFile(out,`${JSON.stringify(survey,null,2)}\n`);}else throw new Error("--format must be json, csv, or html.");return print({output:out,format,measurements:survey.measurements.length});}throw new Error(`Unknown command: ${command}`);}
main().catch(error=>{process.stderr.write(`Error: ${error.message}\n`);process.exitCode=1;});
