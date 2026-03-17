"use client";

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getTasks, saveTasks, getCurrentUser, setCurrentUser, Task, User } from './store';

export default function Home() {
  const router = useRouter();
  const [currentUser, setCurrentUserLocal] = useState<User | null>(null);
  const [tasks, setTasksState] = useState<Task[]>([]);
  const [currentFilter, setCurrentFilter] = useState<'inbox'|'today'|'upcoming'>('inbox');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState(4);
  const [taskDate, setTaskDate] = useState('');

  // Drag and drop state
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  useEffect(() => {
    const checkAuth = () => {
      const user = getCurrentUser();
      if (!user) {
        router.push('/login');
      } else {
        setCurrentUserLocal(user);
        loadTasks();
      }
    };
    checkAuth();
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'q' && (e.target as HTMLElement).tagName !== 'INPUT' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
        e.preventDefault();
        openModal();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  const loadTasks = () => {
    setTasksState(getTasks());
  };

  const getTodayString = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const todayStr = getTodayString();

  const handleLogout = () => {
    setCurrentUser(null);
    router.push('/login');
  };

  const saveTask = () => {
    if (!taskTitle.trim() || !currentUser) return;
    let due_date = taskDate;
    if (!due_date && currentFilter === 'today') due_date = todayStr;

    const newTask: Task = {
      id: Date.now(),
      title: taskTitle,
      description: taskDesc,
      priority: taskPriority,
      due_date: due_date,
      completed: false,
      user_id: currentUser.id
    };

    const newTasks = [newTask, ...tasks];
    setTasksState(newTasks);
    saveTasks(newTasks);
    closeModal();
  };

  const completeTask = (id: number) => {
    const newTasks = tasks.map(t => t.id === id ? { ...t, completed: true } : t);
    setTasksState(newTasks);
    saveTasks(newTasks);
  };

  const deleteTask = (id: number) => {
    const newTasks = tasks.filter(t => t.id !== id);
    setTasksState(newTasks);
    saveTasks(newTasks);
  };

  const openModal = () => {
    setTaskTitle('');
    setTaskDesc('');
    setTaskPriority(4);
    setTaskDate(currentFilter === 'today' ? todayStr : '');
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  // Drag logic
  const handleDragStart = (e: React.DragEvent, position: number) => {
    dragItem.current = position;
  };
  const handleDragEnter = (e: React.DragEvent, position: number) => {
    dragOverItem.current = position;
  };
  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null && currentUser) {
      // Reorder only within the filtered view, but conceptually complex for a simple DB.
      // Easiest is to swap tasks in main array.
      const _tasks = [...tasks];
      // Finding real indices
      const draggedTask = currentFilteredTasks[dragItem.current];
      const targetTask = currentFilteredTasks[dragOverItem.current];
      
      const dragIndex = _tasks.findIndex(t => t.id === draggedTask.id);
      const targetIndex = _tasks.findIndex(t => t.id === targetTask.id);

      const draggedContent = _tasks.splice(dragIndex, 1)[0];
      _tasks.splice(targetIndex, 0, draggedContent);
      setTasksState(_tasks);
      saveTasks(_tasks);
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  if (!currentUser) return null; // Avoid hydration flash

  let currentFilteredTasks = tasks.filter(t => !t.completed && t.user_id === currentUser.id);
  if (currentFilter === 'today') {
    currentFilteredTasks = currentFilteredTasks.filter(t => t.due_date === todayStr);
  } else if (currentFilter === 'upcoming') {
    currentFilteredTasks = currentFilteredTasks.filter(t => t.due_date && t.due_date > todayStr);
  }

  const viewTitles = {
    'inbox': '관리함',
    'today': '오늘',
    'upcoming': '다음 예정'
  };

  return (
    <div className="h-screen flex overflow-hidden">
      {/* Sidebar */}
      <aside className={`w-[280px] bg-td-sidebar pt-8 px-4 border-r border-td-border flex flex-col transition-all duration-300 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} fixed md:relative z-20 h-full`}>
        <div className="flex items-center justify-between mb-6 px-2">
            <div className="flex items-center gap-3">
                <div className="w-7 h-7 bg-td-red rounded-full flex items-center justify-center text-white text-xs font-bold font-inter uppercase">
                  {currentUser.username.charAt(0)}
                </div>
                <div className="flex flex-col">
                    <span className="font-bold text-[14px] leading-tight text-td-text">{currentUser.username}</span>
                    <button onClick={handleLogout} className="text-[12px] text-td-text-light hover:text-td-red text-left mt-0.5 transition-colors">로그아웃</button>
                </div>
            </div>
            <button className="md:hidden text-gray-500 hover:bg-gray-200 p-1 rounded" onClick={() => setSidebarOpen(!sidebarOpen)}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
        </div>
        
        <button onClick={openModal} className="flex items-center gap-2 w-full text-td-red font-semibold hover:bg-td-hover p-2 rounded-lg mb-4 transition-colors">
            <div className="w-6 h-6 rounded-full bg-td-red text-white flex items-center justify-center text-xl leading-none pb-[2px] transition-transform hover:scale-110 shadow-sm">+</div>
            작업 추가
        </button>

        <nav className="flex-1">
            <ul className="space-y-1">
                <li><button onClick={() => setCurrentFilter('inbox')} className={`flex w-full items-center gap-3 text-[14px] text-td-text p-2 hover:bg-td-hover rounded-lg transition-colors ${currentFilter==='inbox'?'bg-td-hover font-semibold':''}`}>
                    <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path></svg>
                    관리함
                </button></li>
                <li><button onClick={() => setCurrentFilter('today')} className={`flex w-full items-center gap-3 text-[14px] text-td-text p-2 hover:bg-td-hover rounded-lg transition-colors ${currentFilter==='today'?'bg-td-hover font-semibold':''}`}>
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    오늘
                </button></li>
                <li><button onClick={() => setCurrentFilter('upcoming')} className={`flex w-full items-center gap-3 text-[14px] text-td-text p-2 hover:bg-td-hover rounded-lg transition-colors ${currentFilter==='upcoming'?'bg-td-hover font-semibold':''}`}>
                    <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    다음 예정
                </button></li>
            </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full bg-white relative">
        <header className="p-4 md:hidden flex justify-start items-center border-b border-gray-100">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-600 hover:bg-gray-100 p-2 rounded-md">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
        </header>

        <div className="max-w-[800px] w-full mx-auto px-8 md:px-14 py-8 md:pt-14 overflow-y-auto h-full">
            <h1 className="text-2xl font-bold mb-6 text-[#202020]">{viewTitles[currentFilter]}</h1>
            
            <div className="space-y-[1px]">
                {currentFilteredTasks.map((task, index) => {
                  let cbClass = 'checkbox-custom mt-1 flex-shrink-0';
                  if (task.priority === 1) cbClass += ' checkbox-p1';
                  else if (task.priority === 2) cbClass += ' checkbox-p2';
                  else if (task.priority === 3) cbClass += ' checkbox-p3';
                  
                  let dateColor = 'text-gray-500';
                  let iconColor = 'text-gray-400';
                  if (task.due_date < todayStr) { dateColor = 'text-td-red font-semibold'; iconColor = 'text-td-red'; }
                  else if (task.due_date === todayStr) { dateColor = 'text-green-600 font-semibold'; iconColor = 'text-green-600'; }

                  return (
                    <div 
                      key={task.id} 
                      className="task-item group flex gap-3 p-2.5 hover:bg-td-hover rounded-[5px] transition-colors items-start border-b border-white hover:border-td-hover relative cursor-pointer"
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragEnter={(e) => handleDragEnter(e, index)}
                      onDragEnd={handleDragEnd}
                      onDragOver={(e) => e.preventDefault()}
                    >
                      <div className="drag-handle text-gray-400 opacity-0 group-hover:opacity-100 cursor-grab absolute -left-5 top-3 transition-opacity">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM8 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"/></svg>
                      </div>
                      <input type="checkbox" className={cbClass} checked={task.completed} onChange={() => completeTask(task.id)} />
                      <div className="flex-1 min-w-0 pr-4">
                          <div className="text-[14px] text-td-text leading-tight pt-[2px]">{task.title}</div>
                          {task.description && <div className="text-[13px] text-td-text-light mt-1 line-clamp-1">{task.description}</div>}
                          {task.due_date && (
                            <div className={`flex items-center gap-1.5 text-[12px] mt-1 ${dateColor}`}>
                                <svg className={`w-3.5 h-3.5 ${iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                {task.due_date === todayStr ? '오늘' : task.due_date}
                            </div>
                          )}
                      </div>
                      <div className="task-actions flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }} className="text-gray-400 hover:text-td-red p-1.5 rounded-[5px] hover:bg-gray-200 transition-colors tooltip" title="작업 삭제">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                          </button>
                      </div>
                    </div>
                  );
                })}
            </div>

            {currentFilteredTasks.length === 0 && (
              <div className="flex flex-col items-center justify-center pt-24 text-center">
                  <svg width="220" height="220" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-4">
                      <circle cx="100" cy="100" r="90" fill="#fcfcfc" stroke="#f0f0f0" strokeWidth="2"/>
                      <path d="M70 100L90 120L135 75" stroke="#e0e0e0" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="150" cy="50" r="8" fill="#dc4c3e" opacity="0.2"/>
                      <circle cx="40" cy="140" r="5" fill="#246fe0" opacity="0.2"/>
                      <circle cx="160" cy="150" r="6" fill="#eb8909" opacity="0.2"/>
                  </svg>
                  <h3 className="text-[15px] font-semibold text-td-text">모든 작업이 완료되었습니다</h3>
                  <p className="text-[13px] text-td-text-light mt-1">평화로운 하루를 보내세요!</p>
              </div>
            )}

            <button onClick={openModal} className="flex items-center gap-3 text-td-text-light hover:text-td-red mt-4 py-2 w-full group transition-colors">
                <svg className="w-5 h-5 rounded-full text-td-red group-hover:bg-td-red group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                <span className="text-[14px]">작업 추가</span>
            </button>
        </div>
      </main>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-start justify-center pt-[15vh] z-50 transition-opacity" onClick={(e) => { if(e.target===e.currentTarget) closeModal() }}>
          <div className="bg-white rounded-[10px] shadow-2xl w-full max-w-[550px] mx-4 flex flex-col transform transition-all scale-100 opacity-100 duration-200">
              <div className="p-4 flex-1">
                  <input type="text" autoFocus placeholder="작업 이름 (예: 매일 영어 공부하기)" className="w-full text-lg font-semibold border-none outline-none mb-2 placeholder-gray-400 text-td-text focus:ring-0" value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} />
                  <textarea placeholder="설명" className="w-full text-[13px] resize-none border-none outline-none placeholder-gray-400 h-16 text-td-text focus:ring-0" rows={3} value={taskDesc} onChange={e=>setTaskDesc(e.target.value)}></textarea>
                  
                  <div className="flex flex-wrap gap-2 mt-2">
                      <div className="relative">
                          <input type="date" className="text-[13px] border border-gray-200 rounded-[5px] px-2.5 py-1.5 text-gray-700 outline-none hover:bg-gray-50 cursor-pointer focus:border-gray-300 transition-colors" value={taskDate} onChange={e=>setTaskDate(e.target.value)} />
                      </div>
                      <select className="text-[13px] border border-gray-200 rounded-[5px] px-2.5 py-1.5 text-gray-700 outline-none hover:bg-gray-50 cursor-pointer appearance-none bg-white focus:border-gray-300 transition-colors" value={taskPriority} onChange={e=>setTaskPriority(Number(e.target.value))}>
                          <option value={4}>⚪ 우선순위 4</option>
                          <option value={3}>🔵 우선순위 3</option>
                          <option value={2}>🟠 우선순위 2</option>
                          <option value={1}>🔴 우선순위 1</option>
                      </select>
                  </div>
              </div>
              <div className="border-t border-gray-100 px-4 py-3 flex justify-between items-center bg-[#fafafa] rounded-b-[10px]">
                  <div className="text-[12px] text-gray-400">
                      단축키 <kbd className="bg-gray-200 px-1.5 py-0.5 rounded text-gray-600">Q</kbd> 로 빠른 추가
                  </div>
                  <div className="flex gap-2">
                      <button onClick={closeModal} className="px-3 py-1.5 text-[13px] font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-[5px] transition-colors">취소</button>
                      <button onClick={saveTask} disabled={!taskTitle.trim()} className={`px-3 py-1.5 text-[13px] font-semibold bg-td-red text-white hover:bg-td-red-hover rounded-[5px] transition-colors ${!taskTitle.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}>작업 추가</button>
                  </div>
              </div>
          </div>
        </div>
      )}
    </div>
  );
}
