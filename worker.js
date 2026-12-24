/* Actual Python 3 via locally bundled Pyodide 0.27.7. */
let runtime;
async function setup(){
  if(runtime) return runtime;
  importScripts("vendor/pyodide/pyodide.js");
  runtime=await loadPyodide({indexURL:new URL("vendor/pyodide/",self.location.href).href});
  const response=await fetch("runner.py?v=case-insensitive-1");
  if(!response.ok) throw Error("Could not load the Python practice harness.");
  await runtime.runPythonAsync(await response.text());
  return runtime;
}
self.onmessage=async ({data})=>{
  try{
    const py=await setup();
    self.postMessage({kind:"ready"});
    py.globals.set("_payload",JSON.stringify(data));
    const result=py.runPython("json.dumps(execute(json.loads(_payload)))");
    self.postMessage({kind:"result",value:JSON.parse(result)});
  }catch(e){self.postMessage({kind:"result",value:{error:String(e),runtimeError:true}})}
};
