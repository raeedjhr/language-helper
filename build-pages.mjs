import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const stage = mkdtempSync(".pages-");
const write = (path, text) => writeFileSync(join(stage,path), text);
try {
  for (const file of ["tsconfig.json","postcss.config.mjs","package.json","src"]) {
    cpSync(file,join(stage,file),{recursive:true, filter: path => !path.endsWith("app/api") && !path.endsWith("app\\api")});
  }
  // Use the same validated request handlers in the browser, without server routes.
  for (const action of ["chat","hint","recap"]) {
    const handler = readFileSync("src/app/api/"+action+"/route.ts","utf8")
      .replace(/import .* from "next\/server";/, "")
      .replaceAll("NextRequest","Request").replaceAll("NextResponse","Response");
    write("src/lib/"+action+".ts",handler);
  }
  write("src/lib/request.ts",`import { POST as chat } from "./chat";
import { POST as hint } from "./hint";
import { POST as recap } from "./recap";
export async function request(path:string, init?: RequestInit) {
  if(path.startsWith("/api/status")) return Response.json({
    defaultProvider:"gemini", gemini:{ configuredOnServer:false,defaultModel:"gemini-2.5-flash" },
    ollama:{reachable:false,baseUrl:"",defaultModel:"",availableModels:[]}
  });
  const action = path === "/api/chat" ? chat : path === "/api/hint" ? hint : recap;
  return action(new Request(location.href,init));
}`);
  write("next.config.mjs",'export default { output:"export",basePath:"/language-helper",trailingSlash:true,devIndicators:false }');
  execFileSync(process.execPath,[require.resolve("next/dist/bin/next"),"build"],{
    cwd:stage,stdio:"inherit",env:{...process.env,NEXT_PUBLIC_PAGES:"1",NEXT_TELEMETRY_DISABLED:"1"}
  });
  const output = join(stage,"out");
  if (!readFileSync(join(output,"index.html"),"utf8").includes("/language-helper/_next/")) throw Error("Invalid Pages paths");
  cpSync(output,"out",{recursive:true});
  writeFileSync("out/.nojekyll","");
} finally {
  rmSync(stage,{recursive:true,force:true});
}

