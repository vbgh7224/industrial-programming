import {useState} from 'react';
import {tasks as initialTasks,categories} from './data.js';
import {createInitialFilters,variant} from './variant.js';
import {addTask,updateTask,toggleTask,removeTask,selectTasks,getTaskStats,validateTaskDraft} from './domain/task-service.js';
import TaskForm from './components/TaskForm.jsx';import TaskFilters from './components/TaskFilters.jsx';import TaskList from './components/TaskList.jsx';import TaskStats from './components/TaskStats.jsx';
export default function App(){const [tasks,setTasks]=useState(()=>initialTasks.map(t=>({...t})));const [filters,setFilters]=useState(createInitialFilters);const [editingId,setEditingId]=useState(null);const visibleTasks=selectTasks(tasks,filters);const stats=getTaskStats(tasks);const editingTask=tasks.find(t=>t.id===editingId)??null;
 function save(draft){const checked=validateTaskDraft(draft,categories);if(!checked.valid){window.alert(Object.values(checked.errors).join('\n'));return;}try{if(editingId===null)setTasks(old=>addTask(old,checked.value,Math.max(0,...old.map(t=>t.id))+1));else setTasks(old=>updateTask(old,editingId,checked.value));setEditingId(null);}catch(e){window.alert(e.message);}}
 function toggle(id){setTasks(old=>toggleTask(old,id));}function remove(id){setTasks(old=>removeTask(old,id));if(editingId===id)setEditingId(null);}
 return <main><h1>Задачи на React</h1><p>ПР7: вариант {variant}; данные хранятся в памяти.</p><TaskStats stats={stats}/><TaskFilters filters={filters} categories={categories} onChange={setFilters}/><TaskForm categories={categories} initialTask={editingTask} onSave={save} onCancel={()=>setEditingId(null)}/><TaskList tasks={visibleTasks} categories={categories} onToggle={toggle} onEdit={setEditingId} onDelete={remove}/></main>;}
