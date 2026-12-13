export class ApiError extends Error { constructor(message,{kind,status=null,code=null,details=null,url=null,cause}={}){super(message,cause===undefined?undefined:{cause});this.name="ApiError";this.kind=kind;this.status=status;this.code=code;this.details=details;this.url=url;} }
export function buildUrl(baseUrl,path,query={}){const url=new URL(String(path).replace(/^\/+/,""),`${String(baseUrl).replace(/\/+$/,"")}/`);for(const [k,v] of Object.entries(query))if(v!==undefined&&v!==null&&v!=="")url.searchParams.set(k,String(v));return url.toString();}
export function createApiClient({baseUrl,fetchFn=globalThis.fetch,timeoutMs=2500}={}){
 if(typeof baseUrl!=="string"||!/^https?:\/\//i.test(baseUrl)||new URL(baseUrl).search||new URL(baseUrl).hash)throw new TypeError("Некорректный baseUrl");
 if(typeof fetchFn!=="function")throw new TypeError("fetchFn должен быть функцией");if(!Number.isSafeInteger(timeoutMs)||timeoutMs<=0)throw new TypeError("Некорректный timeoutMs");
 async function requestJson(path,{method="GET",query={},body,signal,timeoutMs:limit=timeoutMs}={}){
  method=String(method).toUpperCase();if(!["GET","POST","PATCH","DELETE"].includes(method))throw new TypeError("Метод не поддерживается");if(method==="GET"&&body!==undefined)throw new TypeError("GET не принимает body");
  const url=buildUrl(baseUrl,path,query),controller=new AbortController();const abort=()=>controller.abort(signal.reason);signal?.addEventListener("abort",abort,{once:true});let timedOut=false;const timer=setTimeout(()=>{timedOut=true;controller.abort();},limit);
  try{const headers={Accept:"application/json"};const options={method,headers,signal:controller.signal};if(body!==undefined){headers["Content-Type"]="application/json";options.body=JSON.stringify(body);}const response=await fetchFn(url,options);
   if(!response||typeof response.ok!=="boolean"||!response.headers||typeof response.json!=="function")throw new ApiError("Некорректный ответ",{kind:"invalid-response",url});
   if(!response.ok){let payload=null;try{payload=await response.json();}catch{}throw new ApiError(payload?.error?.message??`HTTP ${response.status}`,{kind:"http",status:response.status,code:payload?.error?.code??null,details:payload?.error?.details??null,url});}
   if(response.status===204)return null;const ct=response.headers.get("content-type")??"";if(!ct.toLowerCase().includes("application/json"))throw new ApiError("Неверный Content-Type",{kind:"invalid-response",url});try{return await response.json();}catch(e){throw new ApiError("Некорректный JSON",{kind:"invalid-response",url,cause:e});}
  }catch(e){if(e instanceof ApiError)throw e;if(timedOut)throw new ApiError("Тайм-аут запроса",{kind:"timeout",url,cause:e});if(signal?.aborted)throw new ApiError("Запрос отменён",{kind:"aborted",url,cause:e});throw new ApiError("Сетевая ошибка",{kind:"network",url,cause:e});}finally{clearTimeout(timer);signal?.removeEventListener("abort",abort);}
 }
 return {requestJson};
}
