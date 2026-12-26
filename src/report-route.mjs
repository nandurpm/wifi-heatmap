export function reportRoute(method,path){
  if(method!=='GET')return null;
  if(path==='/'||path==='/wifi-heatmap-report.html')return {name:'wifi-heatmap-report.html',type:'text/html;charset=utf-8'};
  if(path==='/wifi-survey.json')return {name:'wifi-survey.json',type:'application/json;charset=utf-8'};
  return null;
}
