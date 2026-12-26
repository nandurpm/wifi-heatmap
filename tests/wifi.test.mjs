import assert from "node:assert/strict";
import { mkdtemp,rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { addMeasurement,createSurvey,interpolateRssi,qualityForRssi,surveyCsv,validateMeasurement,weakAreas } from "../src/model.mjs";
import { loadSurvey,saveSurvey } from "../src/store.mjs";
import { reportHtml } from "../src/report.mjs";

test("validates manual measurements within the declared floor grid",()=>{const survey=createSurvey({name:"Office",width:10,height:8});assert.equal(validateMeasurement({x:2,y:3,rssi:-63,ssid:"Test"},survey).quality,"good");assert.throws(()=>validateMeasurement({x:11,y:3,rssi:-63},survey),/within/);assert.throws(()=>validateMeasurement({x:2,y:3,rssi:-101},survey),/between/);});
test("classifies RSSI thresholds consistently",()=>{assert.equal(qualityForRssi(-50).key,"strong");assert.equal(qualityForRssi(-67).key,"good");assert.equal(qualityForRssi(-75).key,"fair");assert.equal(qualityForRssi(-76).key,"weak");});
test("interpolates a bounded point value and flags weak grid areas",()=>{let survey=createSurvey({name:"Office",width:10,height:10});survey=addMeasurement(survey,{x:0,y:0,rssi:-45});survey=addMeasurement(survey,{x:10,y:10,rssi:-90});const estimate=interpolateRssi(survey.measurements,5,5);assert.ok(estimate<-45&&estimate>-90);assert.ok(weakAreas(survey,{columns:4,rows:4,threshold:-75}).length>0);});
test("persists, imports, and exports saved local surveys",async()=>{const root=await mkdtemp(join(tmpdir(),"wifi-")),file=join(root,"nested","survey.json"),survey=addMeasurement(createSurvey({name:"Office",width:8,height:6}),{x:1,y:2,rssi:-60,ssid:"Local"});await saveSurvey(file,survey);const loaded=await loadSurvey(file);assert.equal(loaded.measurements.length,1);assert.match(surveyCsv(loaded),/rssi_dbm/);await rm(root,{recursive:true,force:true});});
test("HTML workspace includes floor interaction, filters, legend, and local JSON export",()=>{const survey=addMeasurement(createSurvey({name:"Office",width:8,height:6}),{x:1,y:2,rssi:-60});const html=reportHtml(survey);assert.match(html,/id="floor"/);assert.match(html,/id="quality-filter"/);assert.match(html,/id="legend"/);assert.match(html,/Download survey JSON/);assert.match(html,/does not infer precise indoor positioning/);});

test('manual input requires explicit numbers and does not confuse blank coordinates with zero',()=>{
  const survey=createSurvey({name:'Synthetic',width:10,height:8});
  for(const x of ['', ' ', null, false, []])assert.throws(()=>validateMeasurement({x,y:0,rssi:-60},survey),/explicit decimal/);
  assert.equal(validateMeasurement({x:'0',y:0,rssi:-60},survey).x,0);
  assert.throws(()=>validateMeasurement({x:0,y:0,rssi:-60,channel:' '},survey),/explicit decimal/);
});
test('CSV escapes synthetic labels and retains numerical measurements',()=>{
  const survey=addMeasurement(createSurvey({name:'Synthetic',width:8,height:6}),{x:0,y:2,rssi:-60,ssid:'=fixture',label:'a,"b"'});
  const csv=surveyCsv(survey);
  assert.match(csv,/"\'=fixture"/);
  assert.match(csv, /"a,""b"""/);
  assert.match(csv, /,0,2,-60,/);
});
test('browser channel validation and exact synthetic host report paths',async()=>{
  const html=reportHtml(createSurvey({name:'Synthetic',width:8,height:6}));
  assert.match(html,/Channel must be an integer from 1 to 233/);
  const {Script}=await import('node:vm');
  const script=html.match(/<script>\(function\(\)[\s\S]*?<\/script>/)[0].slice(8,-9);
  assert.doesNotThrow(()=>new Script(script));
  const {reportRoute}=await import('../src/report-route.mjs');
  assert.equal(reportRoute('GET','/wifi-survey.json').name,'wifi-survey.json');
  assert.equal(reportRoute('GET','/private.json'),null);
  assert.equal(reportRoute('POST','/'),null);
  const {readFile}=await import('node:fs/promises');
  const source=await readFile(new URL('../src/render.mjs',import.meta.url),'utf8');
  assert.match(source,/fixtures\/demo-survey.json/);
  assert.doesNotMatch(source,/readdir|findHtml|createReadStream/);
});
