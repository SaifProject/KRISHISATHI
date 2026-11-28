import React, { useState } from 'react';
import { CheckSquare, Plus, Trash2, MessageSquare } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import type { WorkflowTask } from '../../types/workspace';

interface WorkflowPanelProps {
  tasks: WorkflowTask[];
  onAddTask: (task: Omit<WorkflowTask, 'id' | 'completed' | 'createdAt'>) => Promise<void>;
  onToggleTask: (id: string) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
}

export function WorkflowPanel({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}: WorkflowPanelProps) {
  const { t } = useLang();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WorkflowTask['category']>('irrigation');
  const [priority, setPriority] = useState<WorkflowTask['priority']>('medium');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10)
  );
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');
  const [smsLog, setSmsLog] = useState<string[]>([]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await onAddTask({
      titleBn: title.trim(),
      titleEn: title.trim(),
      category,
      priority,
      dueDate,
      source: 'Farmer Workflow Planner',
    });
    setTitle('');
  }

  function simulateSms(task: WorkflowTask) {
    const msg = t(
      `[ডেমো SMS সিমুলেশন -> কৃষক] কৃষিসাথী রিমাইন্ডার (${task.dueDate}): ${task.titleBn}`,
      `[DEMO SMS SIMULATION -> Farmer] KrishiSathi Reminder (${task.dueDate}): ${task.titleEn}`
    );
    setSmsLog((prev) => [msg, ...prev.slice(0, 4)]);
  }

  const visibleTasks = tasks.filter((item) => {
    if (filterStatus === 'pending') return !item.completed;
    if (filterStatus === 'completed') return item.completed;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#1B241E]">
              {t('কৃষকের কাজের তালিকা ও অটোমেশন', 'Farmer Workflow & Task Manager')}
            </h1>
            <p className="text-sm text-[#57635A] mt-0.5">
              {t(
                'সেচ, সার, আবহাওয়া প্রস্তুতি, রোগ ফলো-আপ, ফসল সংগ্রহ ও খরচের রিমাইন্ডার পরিচালনা করুন।',
                'Plan irrigation, fertilization, weather preparedness, crop diagnosis follow-ups, harvest, and expense checks.'
              )}
            </p>
          </div>

          <div className="flex items-center p-1 bg-stone-100 border border-stone-200 rounded-lg shrink-0">
            {(['all', 'pending', 'completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  filterStatus === st ? 'bg-white text-[#1B241E] shadow-xs' : 'text-[#57635A]'
                }`}
              >
                {st === 'all'
                  ? t('সবগুলো', 'All')
                  : st === 'pending'
                    ? t('চলমান', 'Pending')
                    : t('সম্পন্ন', 'Completed')}
              </button>
            ))}
          </div>
        </div>

        {/* Add Task Form */}
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl bg-[#FAF9F5] border border-stone-200">
          <div className="md:col-span-5">
            <label htmlFor="wf-title" className="block text-xs font-medium text-[#57635A] mb-1">
              {t('নতুন কাজের বিবরণ', 'New Task Description')}
            </label>
            <input
              id="wf-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('যেমন: ধানের জমিতে পটাশ ও সেচ পরীক্ষা', 'e.g., Check AWD water pipe and bund drainage')}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="wf-cat" className="block text-xs font-medium text-[#57635A] mb-1">
              {t('ধরন', 'Category')}
            </label>
            <select
              id="wf-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as WorkflowTask['category'])}
              className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm"
            >
              <option value="irrigation">{t('সেচ', 'Irrigation')}</option>
              <option value="fertilizer">{t('সার', 'Fertilizer')}</option>
              <option value="weather">{t('আবহাওয়া', 'Weather')}</option>
              <option value="diagnosis">{t('রোগ ফলো-আপ', 'Follow-up')}</option>
              <option value="harvest">{t('ফসল কাটা', 'Harvest')}</option>
              <option value="expense">{t('ব্যয় হিসাব', 'Expense')}</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="wf-prio" className="block text-xs font-medium text-[#57635A] mb-1">
              {t('গুরুত্ব', 'Priority')}
            </label>
            <select
              id="wf-prio"
              value={priority}
              onChange={(e) => setPriority(e.target.value as WorkflowTask['priority'])}
              className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm"
            >
              <option value="high">{t('জরুরি', 'High')}</option>
              <option value="medium">{t('মাঝারি', 'Medium')}</option>
              <option value="low">{t('সাধারণ', 'Low')}</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="wf-due" className="block text-xs font-medium text-[#57635A] mb-1">
              {t('তারিখ', 'Due Date')}
            </label>
            <input
              id="wf-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm tabular-nums"
            />
          </div>
          <div className="md:col-span-1 flex items-end">
            <button
              type="submit"
              aria-label={t('কাজ যোগ করুন', 'Add task')}
              className="w-full py-2 px-3 bg-[#15613B] hover:bg-[#0F4C2D] text-white rounded-lg flex items-center justify-center cursor-pointer min-h-[38px]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Task List */}
        {visibleTasks.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#57635A] border border-dashed border-stone-300 rounded-xl">
            {t('এই ফিল্টারে কোনো কাজ নেই।', 'No tasks in this view.')}
          </div>
        ) : (
          <div className="space-y-2.5">
            {visibleTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-stone-200 bg-white"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    aria-label={t(`সম্পন্ন চিহ্নিত করুন: ${task.titleBn}`, `Mark task: ${task.titleEn}`)}
                    className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                      task.completed ? 'bg-[#15613B] border-[#15613B] text-white' : 'border-stone-400 bg-white'
                    }`}
                  >
                    {task.completed && <CheckSquare className="w-3.5 h-3.5" />}
                  </button>
                  <div>
                    <div className={`text-sm font-medium ${task.completed ? 'line-through text-[#57635A]' : 'text-[#1B241E]'}`}>
                      {t(task.titleBn, task.titleEn)}
                    </div>
                    <div className="text-xs text-[#57635A] mt-0.5 tabular-nums">
                      {task.category} · {task.dueDate} · {task.source} ·{' '}
                      <span className={task.priority === 'high' ? 'text-red-700 font-semibold' : ''}>
                        {task.priority === 'high' ? t('জরুরি', 'High') : task.priority === 'medium' ? t('মাঝারি', 'Medium') : t('সাধারণ', 'Low')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => simulateSms(task)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 hover:bg-stone-50 text-[#1B241E] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#15613B]" />
                    {t('SMS ডেমো পাঠান', 'Simulate SMS')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={t(`মুছুন: ${task.titleBn}`, `Delete: ${task.titleEn}`)}
                    className="p-2 text-stone-500 hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interactive SMS / Messaging Notification Simulator (Explicitly Labeled Demo) */}
      <div className="bg-[#F4F2EC] border border-stone-200 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#1B241E]">
            {t('ইন্টারঅ্যাক্টিভ SMS ও নোটিফিকেশন সিমুলেটর (ডেমো)', 'Interactive SMS & Messaging Simulator (Demo Only)')}
          </h2>
          <span className="text-xs text-[#57635A]">
            {t('বাস্তব টেলিকম SMS গেটওয়ে সংযুক্ত নয়', 'No live telecom SMS gateway connected')}
          </span>
        </div>
        {smsLog.length === 0 ? (
          <p className="text-xs text-[#57635A]">
            {t(
              'উপরের যেকোনো কাজের পাশে "SMS ডেমো পাঠান" বাটনে ক্লিক করে কৃষকের ফোনে বাংলা রিমাইন্ডার কেমন দেখাবে তা পরীক্ষা করুন।',
              'Click "Simulate SMS" on any task above to preview how a bilingual farmer alert renders.'
            )}
          </p>
        ) : (
          <ul className="space-y-2">
            {smsLog.map((line, i) => (
              <li key={i} className="p-3 rounded-lg bg-white border border-stone-200 text-xs font-mono text-[#1B241E]">
                {line}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
