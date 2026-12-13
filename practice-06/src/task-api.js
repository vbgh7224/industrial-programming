import { ApiError } from "./api-client.js";
const priorities=new Set(["low","medium","high"]),filtersAllowed=new Set(["completed","priority","categoryId","q"]);
const idOk=v=>Number.isSafeInteger(v)&&v>0;
const isTask=v=>v&&typeof v==="object"&&idOk(v.id)&&typeof v.title==="string"&&v.title.trim().length>0&&v.title.trim().length<=100&&typeof v.completed==="boolean"&&priorities.has(v.priority)&&idOk(v.categoryId);
const isCategory=v=>v&&idOk(v.id)&&typeof v.name==="string"&&v.name.trim().length>0&&v.name.trim().length<=100;
const invalid=()=>new ApiError("Ответ API не соответствует контракту",{kind:"invalid-response"});
export function createTaskApi(client){if(!client||typeof client.requestJson!=="function")throw new TypeError("Требуется requestJson");
 function normalize(filters={}){if(!filters||typeof filters!=="object"||Array.isArray(filters))throw new TypeError("Некорректные фильтры");for(const k of Object.keys(filters))if(!filtersAllowed.has(k))throw new TypeError(`Неизвестный фильтр ${k}`);const q={};if(filters.completed!==undefined){if(typeof filters.completed!=="boolean")throw new TypeError("completed должен быть boolean");q.completed=filters.completed;}if(filters.priority!==undefined){if(!priorities.has(filters.priority))throw new TypeError("Некорректный priority");q.priority=filters.priority;}if(filters.categoryId!==undefined){if(!idOk(filters.categoryId))throw new TypeError("Некорректный categoryId");q.categoryId=filters.categoryId;}if(filters.q!==undefined){if(typeof filters.q!=="string"||filters.q.trim().length>100)throw new TypeError("Некорректный q");if(filters.q.trim())q.q=filters.q.trim();}return q;}
 function collection(p){if(!p||!Array.isArray(p.data)||!p.meta||p.meta.total!==p.data.length||!p.meta.filters||p.data.some(t=>!isTask(t))||new Set(p.data.map(t=>t.id)).size!==p.data.length)throw invalid();return {tasks:p.data,meta:p.meta};}
 async function getTasks(filters={},options={}){const query=normalize(filters);return collection(await client.requestJson("/tasks",{...(Object.keys(query).length?{query}:{}),...options}));}
 async function getCategories(options={}){const p=await client.requestJson("/categories",options);if(!p||!Array.isArray(p.data)||!p.meta||p.meta.total!==p.data.length||p.data.some(c=>!isCategory(c))||new Set(p.data.map(c=>c.id)).size!==p.data.length)throw invalid();return p.data;}
 async function loadInitialData(filters={},options={}){const [r,categories]=await Promise.all([getTasks(filters,options),getCategories(options)]);return {...r,categories};}
 async function getTaskById(id,options={}){if(!idOk(id))throw new TypeError("Некорректный id");const p=await client.requestJson(`/tasks/${id}`,options);if(!p||!isTask(p.data))throw invalid();return p.data;}
 async function createTask(draft,options={}){const p=await client.requestJson("/tasks",{method:"POST",body:draft,...options});if(!p||!isTask(p.data))throw invalid();return p.data;}
 async function updateTask(id,changes,options={}){if(!idOk(id))throw new TypeError("Некорректный id");const p=await client.requestJson(`/tasks/${id}`,{method:"PATCH",body:changes,...options});if(!p||!isTask(p.data))throw invalid();return p.data;}
 async function setTaskCompleted(id,completed,options={}){if(typeof completed!=="boolean")throw new TypeError("completed должен быть boolean");return updateTask(id,{completed},options);}
 async function deleteTask(id,options={}){if(!idOk(id))throw new TypeError("Некорректный id");return client.requestJson(`/tasks/${id}`,{method:"DELETE",...options});}
 async function resetDemoData(options={}){const p=await client.requestJson("/debug/reset",{method:"POST",...options});if(!p?.data||p.data.reset!==true||!Number.isSafeInteger(p.data.total))throw invalid();return p.data;}
 return {getTasks,getCategories,loadInitialData,getTaskById,createTask,updateTask,setTaskCompleted,deleteTask,resetDemoData};
}
