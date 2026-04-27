/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Hash, 
  Trash2, 
  X, 
  Calendar, 
  Tag as TagIcon,
  Layout,
  ChevronRight,
  MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

type FormData = {
  title: string;
  body: string;
  tags: string;
};

// --- Constants ---

const STORAGE_KEY = 'mymemo.notes';

const INITIAL_NOTES: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "브랜딩 가이드라인에 따른 컬러 팔레트와 타이포그래피 규칙을 준수해야 합니다. 특히 여백 시스템(8px grid) 유지가 중요합니다.",
    tags: ["디자인", "가이드"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 클린 코드\n2. 리팩터링 2판\n3. 테스트 주도 개발\n4. 실용주의 프로그래머\n내년 상반기까지 모두 완독하는 것이 목표입니다.",
    tags: ["독서", "자기개발"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "AI를 활용한 개인 비서 앱 개발. 일정 관리뿐만 아니라 감정 분석을 통한 하루 회고 기능 포함 예정.",
    tags: ["업무", "개발"],
    updatedAt: new Date().toISOString()
  }
];

// --- Styles ---

const GLASS_STYLE = "bg-white/50 backdrop-blur-sm border border-[#e5e5df]";
const BUTTON_STYLE = "flex items-center justify-center gap-2 px-6 py-2.5 rounded-full font-medium transition-all active:scale-95";

// --- Main Component ---

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse notes", e);
        setNotes(INITIAL_NOTES);
      }
    } else {
      setNotes(INITIAL_NOTES);
    }
    setIsLoading(false);
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes, isLoading]);

  // Derived state: Tags
  const allTags = useMemo(() => {
    const tagMap = new Map<string, number>();
    notes.forEach(note => {
      note.tags.forEach(tag => {
        tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
      });
    });
    return Array.from(tagMap.entries()).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  // Filtered notes
  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesTag = selectedTag ? note.tags.includes(selectedTag) : true;
      
      return matchesSearch && matchesTag;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, searchQuery, selectedTag]);

  // Actions
  const handleSaveNote = (data: FormData) => {
    const tagsArray = data.tags
      .split(',')
      .map(t => t.trim())
      .filter(t => t !== '');

    if (editingNote) {
      setNotes(prev => prev.map(n => 
        n.id === editingNote.id 
          ? { ...n, title: data.title, body: data.body, tags: tagsArray, updatedAt: new Date().toISOString() }
          : n
      ));
    } else {
      const newNote: Note = {
        id: Date.now(),
        title: data.title,
        body: data.body,
        tags: tagsArray,
        updatedAt: new Date().toISOString()
      };
      setNotes(prev => [newNote, ...prev]);
    }
    closeModal();
  };

  const handleDeleteNote = (id: number) => {
    if (confirm("이 메모를 삭제하시겠습니까?")) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const openModal = (note?: Note) => {
    if (note) setEditingNote(note);
    else setEditingNote(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingNote(null);
  };

  return (
    <div className="min-h-screen bg-[#fdfcf9] text-[#2d2d2a] font-sans selection:bg-[#5A5A40]/10 selection:text-[#5A5A40]">
      {/* Header */}
      <header className={`sticky top-0 z-10 h-20 ${GLASS_STYLE} border-b px-8 py-4 flex items-center`}>
        <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-center gap-4">
          <div className="flex items-center gap-4 mr-auto">
            <div className="bg-[#5A5A40] w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#5A5A40]/10">
              <Layout size={20} />
            </div>
            <h1 className="text-2xl font-serif font-bold tracking-tight text-[#2d2d2a]">
              MyMemo
            </h1>
          </div>

          <div className="flex-1 w-full md:max-w-md mx-4 md:mx-12 relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a1a196] transition-colors group-focus-within:text-[#5A5A40]" size={18} />
            <input 
              type="text" 
              placeholder="Search notes..."
              className="w-full bg-[#f5f5f0] hover:bg-[#f2f2eb] focus:bg-white px-11 py-2.5 rounded-full border border-transparent focus:ring-2 focus:ring-[#5A5A40]/10 focus:outline-none transition-all placeholder:text-[#a1a196] text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#a1a196] hover:text-[#5A5A40] p-1 rounded-md"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <button 
            onClick={() => openModal()}
            className={`${BUTTON_STYLE} bg-[#5A5A40] text-white shadow-lg shadow-[#5A5A40]/10 hover:bg-[#4a4a35]`}
          >
            <Plus size={18} strokeWidth={2.5} />
            <span>New Note</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row min-h-[calc(100-5rem)]">
        {/* Sidebar */}
        <aside className="w-full md:w-64 bg-[#f5f5f0] border-r border-[#e5e5df] p-6 flex flex-col gap-8 flex-shrink-0">
          <div>
            <h2 className="text-[11px] uppercase tracking-[0.2em] text-[#a1a196] font-bold mb-4 px-2">Folders</h2>
            <nav className="space-y-1">
              <button
                onClick={() => setSelectedTag(null)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-all ${!selectedTag ? 'bg-white text-[#5A5A40] font-medium shadow-sm' : 'text-[#707066] hover:bg-white/50'}`}
              >
                <div className="flex items-center gap-3">
                  <Layout size={18} />
                  <span>All Notes</span>
                </div>
                <span className="text-xs opacity-60">{notes.length}</span>
              </button>
            </nav>
          </div>

          {allTags.length > 0 && (
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.2em] text-[#a1a196] font-bold mb-4 px-2">Tags</h2>
              <div className="flex flex-wrap gap-2 px-2">
                {allTags.map(([tag, count]) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${selectedTag === tag ? 'bg-[#5A5A40] text-white shadow-md' : 'bg-[#e5e5df] text-[#5a5a40] hover:bg-[#d5d5cd]'}`}
                  >
                    <span>{tag}</span>
                    <span className={`text-[10px] px-1 rounded-full ${selectedTag === tag ? 'bg-white/20 text-white' : 'bg-[#5a5a40]/10 text-[#5a5a40]'}`}>
                      {count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 min-w-0">
          <div className="flex items-center justify-between mb-8 px-2">
            <h3 className="text-xl font-serif font-bold text-[#1a1a17]">
              {selectedTag ? `# ${selectedTag}` : 'All Notes'}
              <span className="ml-2 text-sm font-sans font-normal text-[#a1a196] lowercase tracking-wide">{filteredNotes.length} notes</span>
            </h3>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-[#a1a196] border-2 border-dashed border-[#e5e5df] rounded-[32px] bg-white/30">
              <div className="bg-[#f5f5f0] p-4 rounded-full mb-4">
                <Search size={32} strokeWidth={1.2} />
              </div>
              <p className="text-sm font-medium">No results found.</p>
              <button 
                onClick={() => { setSearchQuery(''); setSelectedTag(null); }}
                className="mt-4 text-xs text-[#5A5A40] font-bold uppercase tracking-wider hover:underline"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredNotes.map((note) => (
                  <NoteCard 
                    key={note.id} 
                    note={note} 
                    onEdit={() => openModal(note)}
                    onDelete={() => handleDeleteNote(note.id)}
                  />
                ))}
                {/* Add Card Placeholder */}
                {!searchQuery && !selectedTag && (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={() => openModal()}
                    className="border-2 border-dashed border-[#e5e5df] rounded-[32px] p-8 flex flex-col items-center justify-center text-[#a1a196] hover:border-[#5A5A40] hover:text-[#5A5A40] cursor-pointer transition-all group min-h-[220px]"
                  >
                    <Plus size={32} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
                    <span className="mt-4 font-medium uppercase text-[11px] tracking-[0.2em]">Create new note</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </main>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <NoteModal 
            onClose={closeModal} 
            onSave={handleSaveNote}
            initialData={editingNote ? {
              title: editingNote.title,
              body: editingNote.body,
              tags: editingNote.tags.join(', ')
            } : undefined}
            isEditing={!!editingNote}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Subcomponents ---

function NoteCard({ note, onEdit, onDelete }: { note: Note; onEdit: () => void; onDelete: () => void; key?: React.Key }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      className={`group relative flex flex-col h-full bg-white p-8 rounded-[32px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-[#f0f0eb] hover:shadow-xl hover:shadow-[#5A5A40]/5 transition-all cursor-pointer`}
      onClick={onEdit}
    >
      <div className="flex items-start justify-between mb-3">
        <h4 className="font-serif font-bold text-2xl leading-snug text-[#1a1a17] group-hover:text-[#5A5A40] transition-colors line-clamp-2">
          {note.title}
        </h4>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="opacity-0 group-hover:opacity-40 hover:!opacity-100 p-2 -mr-2 -mt-2 text-[#a1a196] hover:text-red-500 rounded-lg transition-all"
        >
          <Trash2 size={20} />
        </button>
      </div>

      <p className="text-[#707066] text-sm leading-relaxed line-clamp-3 mb-6">
        {note.body}
      </p>

      <div className="mt-auto space-y-6">
        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {note.tags.map(tag => (
              <span key={tag} className="text-[11px] font-bold uppercase tracking-wider text-[#5A5A40] bg-[#f5f5f0] px-3 py-1 rounded-full uppercase tracking-wider">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="pt-4 border-t border-[#f5f5f0] text-[10px] text-[#a1a196] font-medium flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Calendar size={12} />
            {new Date(note.updatedAt).toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </div>
          <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>
    </motion.div>
  );
}

function NoteModal({ onClose, onSave, initialData, isEditing }: { 
  onClose: () => void; 
  onSave: (data: FormData) => void;
  initialData?: FormData;
  isEditing: boolean;
}) {
  const [formData, setFormData] = useState<FormData>(initialData || { title: '', body: '', tags: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-xl bg-[#fdfcf9] rounded-[40px] shadow-2xl overflow-hidden shadow-[#5A5A40]/20 border border-[#e5e5df]"
      >
        <div className="flex items-center justify-between p-8 border-b border-[#e5e5df] bg-[#f5f5f0]/50">
          <div className="flex items-center gap-4">
            <div className="bg-[#5A5A40] p-2.5 rounded-2xl text-white">
              {isEditing ? <Edit3 size={20} /> : <Plus size={20} />}
            </div>
            <h2 className="font-serif font-bold text-2xl text-[#1a1a17]">
              {isEditing ? 'Edit Note' : 'New Note'}
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-[#e5e5df] rounded-full transition-colors text-[#a1a196]"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          <div className="space-y-2 focus-within:text-[#5A5A40] transition-colors font-serif">
            <label className="text-[11px] font-bold uppercase tracking-[0.2em] pl-1 block text-inherit opacity-60">Title</label>
            <input
              autoFocus
              type="text"
              placeholder="Give it a title..."
              className="w-full text-3xl font-bold bg-transparent border-none p-0 focus:ring-0 placeholder:text-[#e5e5df] transition-all text-[#1a1a17]"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2 focus-within:text-[#5A5A40] transition-colors">
            <label className="text-[11px] font-bold uppercase tracking-[0.2em] pl-1 block text-inherit opacity-60">Content</label>
            <textarea
              placeholder="Write your thoughts..."
              rows={10}
              className="w-full text-[#707066] bg-transparent border-none p-0 focus:ring-0 placeholder:text-[#e5e5df] resize-none leading-relaxed text-lg"
              value={formData.body}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
            />
          </div>

          <div className="space-y-2 focus-within:text-[#5A5A40] transition-colors">
            <label className="text-[11px] font-bold uppercase tracking-[0.2em] pl-1 block text-inherit opacity-60">Tags</label>
            <div className="relative group flex items-center gap-3 bg-[#f5f5f0] px-4 py-2 rounded-full">
              <TagIcon className="text-[#a1a196] group-focus-within:text-[#5A5A40]" size={18} />
              <input
                type="text"
                placeholder="Separate with commas (e.g. Design, Guide)"
                className="w-full bg-transparent border-none focus:ring-0 placeholder:text-[#a1a196] text-[#5a5a40] font-medium text-sm"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className={`${BUTTON_STYLE} flex-1 bg-transparent text-[#a1a196] hover:bg-[#f5f5f0] border border-[#e5e5df]`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`${BUTTON_STYLE} flex-[2] bg-[#5A5A40] text-white hover:bg-[#4a4a35] shadow-lg shadow-[#5A5A40]/20`}
            >
              {isEditing ? 'Save Changes' : 'Create Note'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// Helper icons
const Edit3 = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
);
