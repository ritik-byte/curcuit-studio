export interface SketchDiagnostic {line:number;column:number;severity:'error'|'warning'|'note';message:string}
export function parseDiagnostics(output:string):SketchDiagnostic[]{
 const result:SketchDiagnostic[]=[];
 for(const line of output.split(/\r?\n/)){
  const m=line.match(/(?:^|[\\/])sketch\.ino:(\d+):(\d+):\s*(fatal error|error|warning|note):\s*(.*)$/);
  if(m&&Number(m[1])>0&&Number(m[2])>0)result.push({line:Number(m[1]),column:Number(m[2]),severity:m[3]==='fatal error'?'error':m[3] as SketchDiagnostic['severity'],message:m[4]});
 }
 return result.slice(0,200);
}
