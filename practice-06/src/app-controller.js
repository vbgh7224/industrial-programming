import { ApiError } from "./api-client.js";
import { validateTaskDraft } from "./form-validation.js";
export function messageForError(error){if(!(error instanceof ApiError))return "Не удалось выполнить операцию.";if(error.kind==="timeout")return "Сервер не ответил вовремя. Попробуйте ещё раз.";if(error.kind==="network")return "Нет соединения с учебным API. Проверьте, запущен ли npm start.";if(error.kind==="invalid-response")return "Сервер вернул ответ неожиданного формата.";if(error.kind==="http"&&error.status===404)return "Запись уже отсутствует на сервере. Обновите список.";if(error.kind==="http")return error.message||`Сервер вернул ошибку ${error.status}.`;return "Не удалось выполнить операцию.";}
export function createAppController({api,view,validateDraft=validateTaskDraft}={}){
 const requiredApi=["loadInitialData","getTasks","createTask","updateTask","setTaskCompleted","deleteTask","resetDemoData"];
 if(!api||requiredApi.some(k=>typeof api[k]!=="function")||!view||["setListState","setTasks","setCategories","setTotal","setFormTask","showFormErrors","setMutationPending","notify"].some(k=>typeof view[k]!=="function"))throw new TypeError("Некорректные зависимости контроллера");
 let tasks=[],categories=[],filters={},editingId=null,loadController=null,loadVersion=0,mutationPending=false,destroyed=false,hasCategories=false;
 function display(result){tasks=result.tasks;view.setTasks(tasks,categories);view.setTotal(result.meta.total);view.setListState(tasks.length?"ready":"empty");}
 async function load(initial=false){if(destroyed)return;loadController?.abort();const controller=new AbortController();loadController=controller;const version=++loadVersion;view.setListState("loading");try{const result=initial||!hasCategories?await api.loadInitialData(filters,{signal:controller.signal}):await api.getTasks(filters,{signal:controller.signal});if(destroyed||version!==loadVersion)return;if(result.categories){categories=result.categories;hasCategories=true;view.setCategories(categories);}display(result);}catch(error){if(destroyed||version!==loadVersion||error?.kind==="aborted")return;view.setListState("error",messageForError(error));}finally{if(loadController===controller)loadController=null;}}
 async function refresh(){await load(!hasCategories);}
 async function start(initialFilters={}){filters={...initialFilters};await load(true);}
 async function applyFilters(next={}){filters={...next};await load(!hasCategories);}
 async function mutate(action,success){if(mutationPending||destroyed)return;mutationPending=true;view.setMutationPending(true);try{await action();editingId=null;view.setFormTask(null);view.showFormErrors({});view.notify(success,"success");await load(false);}catch(error){if(error?.kind!=="aborted")view.notify(messageForError(error),"error");}finally{mutationPending=false;view.setMutationPending(false);}}
 async function submit(draft){if(mutationPending)return;const result=validateDraft(draft,categories);if(!result.valid){view.showFormErrors(result.errors);return;}view.showFormErrors({});const value=result.value;if(editingId===null)await mutate(()=>api.createTask(value),"Задача добавлена.");else{const id=editingId;await mutate(()=>api.updateTask(id,value),"Изменения сохранены.");}}
 function beginEdit(id){const task=tasks.find(t=>t.id===id);if(!task)return;editingId=id;view.setFormTask(task);view.showFormErrors({});}
 function cancelEdit(){editingId=null;view.setFormTask(null);view.showFormErrors({});}
 async function toggleTask(id){const task=tasks.find(t=>t.id===id);if(!task)return;await mutate(()=>api.setTaskCompleted(id,!task.completed),"Статус задачи обновлён.");}
 async function deleteTask(id){if(!tasks.some(t=>t.id===id))return;await mutate(()=>api.deleteTask(id),"Задача удалена.");}
 async function resetData(){await mutate(()=>api.resetDemoData(),"Исходные данные восстановлены.");}
 function destroy(){destroyed=true;loadVersion++;loadController?.abort();}
 return {start,applyFilters,refresh,submit,beginEdit,cancelEdit,toggleTask,deleteTask,resetData,destroy};
}
