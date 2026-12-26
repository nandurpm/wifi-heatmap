import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { reportHtml } from './report.mjs';
import { validateSurvey } from './model.mjs';
import { reportRoute } from './report-route.mjs';
const port=Number(process.env.PORT||4080);
const fullViewportCss = '<style id="render-full-viewport">html,body{width:100%;min-height:100%;margin:0}body{min-height:100vh}main,.wrap,.app,.container{max-width:none;box-sizing:border-box}@media(max-width:640px){body{min-width:0;overflow-x:hidden}}</style>';
// Read only the bundled illustrative survey, never local report folders.
const survey=validateSurvey(JSON.parse(await readFile(new URL('../fixtures/demo-survey.json',import.meta.url),'utf8')));
const html=reportHtml(survey).replace('</head>',fullViewportCss+'</head>');
const json=JSON.stringify(survey);
createServer((request,response)=>{
  const route=reportRoute(request.method,request.url);
  if(!route){response.writeHead(404);response.end('Report not found');return}
  response.writeHead(200,{'Content-Type':route.type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  response.end(route.name.endsWith('.json')?json:html);
}).listen(port,'0.0.0.0',()=>console.log(JSON.stringify({port,mode:'synthetic-demo-report-host'})));
