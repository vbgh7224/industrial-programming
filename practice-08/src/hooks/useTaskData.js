import {useCallback,useEffect,useRef,useState} from 'react';
export function useTaskData({api,filters}){
 const [snapshot,setSnapshot]=useState({tasks:[],categories:[],meta:{total:0}}),[status,setStatus]=useState('loading'),[error,setError]=useState(null),[mutationError,setMutationError]=useState(null),[pending,setPending]=useState(false),[refreshKey,setRefreshKey]=useState(0);
 const mutationLock=useRef(false),mutationController=useRef(null),mounted=useRef(true);
 const refresh=useCallback(()=>setRefreshKey(x=>x+1),[]);
 useEffect(()=>{mounted.current=true;const controller=new AbortController();let active=true;setStatus('loading');api.loadInitialData(filters,{signal:controller.signal}).then(data=>{if(!active)return;setSnapshot(data);setError(null);setStatus('ready');}).catch(e=>{if(!active||e?.kind==='aborted')return;setError(e);setStatus('error');});return()=>{active=false;controller.abort();};},[api,filters,refreshKey]);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;mutationController.current?.abort();};},[]);
 const mutate=useCallback(async(method,args)=>{if(mutationLock.current||!mounted.current)return false;mutationLock.current=true;const controller=new AbortController();mutationController.current=controller;setPending(true);setMutationError(null);try{await api[method](...args,{signal:controller.signal});if(!mounted.current||controller.signal.aborted)return false;refresh();return true;}catch(e){if(mounted.current&&!controller.signal.aborted)setMutationError(e);return false;}finally{mutationLock.current=false;if(mutationController.current===controller)mutationController.current=null;if(mounted.current)setPending(false);}},[api,refresh]);
 const saveTask=useCallback((id,value)=>mutate(id===null?'createTask':'updateTask',id===null?[value]:[id,value]),[mutate]);
 const toggleTask=useCallback(task=>mutate('setTaskCompleted',[task.id,!task.completed]),[mutate]);
 const deleteTask=useCallback(id=>mutate('deleteTask',[id]),[mutate]);
 const resetData=useCallback(()=>mutate('resetDemoData',[]),[mutate]);
 return {snapshot,status,error,mutationError,pending,refresh,saveTask,toggleTask,deleteTask,resetData};
}
