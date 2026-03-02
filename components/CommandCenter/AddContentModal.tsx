
import React, { useState } from 'react';
import { X, ChevronRight, ChevronLeft, Target, Globe, Calendar, Tag, Check, Youtube, Instagram, Twitter, Linkedin, Mail } from 'lucide-react';
import { ContentPiece, Platform, Priority, ContentType } from '../../types';

interface AddContentModalProps {
  onClose: () => void;
  onSubmit: (piece: Partial<ContentPiece>) => void;
}

const AddContentModal: React.FC<AddContentModalProps> = ({ onClose, onSubmit }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<ContentPiece>>({
    title: '',
    description: '',
    platforms: [],
    // Fix: ContentType requires lowercase values per types.ts
    content_type: 'video',
    priority: 'Medium',
    due_date: new Date().toISOString().split('T')[0],
    scheduled_date: new Date().toISOString().split('T')[0]
  });

  const platforms: Platform[] = ['YouTube', 'Instagram', 'TikTok', 'Twitter', 'LinkedIn', 'Newsletter'];
  // Fix: ContentType requires lowercase values per types.ts
  const types: ContentType[] = ['video', 'short', 'post', 'thread', 'article', 'podcast', 'newsletter'];

  const togglePlatform = (p: Platform) => {
    setFormData(prev => ({
      ...prev,
      platforms: prev.platforms?.includes(p) 
        ? prev.platforms.filter(x => x !== p) 
        : [...(prev.platforms || []), p]
    }));
  };

  const steps = [
    { id: 1, label: 'Basics', icon: Target },
    { id: 2, label: 'Platform', icon: Globe },
    { id: 3, label: 'Schedule', icon: Calendar }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose}></div>
      
      <div className="relative w-full max-w-xl glass rounded-[32px] border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Progress Bar */}
        <div className="flex">
          {steps.map((s, i) => (
            <div 
              key={s.id} 
              className={`flex-1 h-1 transition-all duration-500 ${step >= s.id ? 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-slate-800'}`}
            ></div>
          ))}
        </div>

        <div className="p-8 flex flex-col flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                {React.createElement(steps[step - 1].icon, { size: 20 })}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Create Content</h3>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Step {step} of 3: {steps[step - 1].label}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-500 transition-all">
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 space-y-6">
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Title</label>
                  <input 
                    type="text" 
                    placeholder="Enter viral title..."
                    autoFocus
                    className="w-full px-5 py-4 bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Brief Description</label>
                  <textarea 
                    rows={3}
                    placeholder="What's this piece about?"
                    className="w-full px-5 py-4 bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Priority</label>
                    <select 
                      className="w-full px-5 py-4 bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 transition-all appearance-none"
                      value={formData.priority}
                      onChange={(e) => setFormData({...formData, priority: e.target.value as Priority})}
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Type</label>
                    <select 
                      className="w-full px-5 py-4 bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 transition-all appearance-none"
                      value={formData.content_type}
                      onChange={(e) => setFormData({...formData, content_type: e.target.value as ContentType})}
                    >
                      {/* Fix: Capitalize content types for display while keeping values lowercase */}
                      {types.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <p className="text-sm text-slate-400 mb-4">Select all platforms this content will be adapted for:</p>
                <div className="grid grid-cols-2 gap-4">
                  {platforms.map(p => {
                    const isSelected = formData.platforms?.includes(p);
                    return (
                      <button
                        key={p}
                        onClick={() => togglePlatform(p)}
                        className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                          isSelected ? 'bg-indigo-600/10 border-indigo-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-800'}`}>
                          {p === 'YouTube' && <Youtube size={16} />}
                          {p === 'Instagram' && <Instagram size={16} />}
                          {p === 'Twitter' && <Twitter size={16} />}
                          {p === 'LinkedIn' && <Linkedin size={16} />}
                          {p === 'Newsletter' && <Mail size={16} />}
                          {p === 'TikTok' && <span className="text-xs font-black">T</span>}
                        </div>
                        <span className="font-bold text-sm">{p}</span>
                        {isSelected && <Check size={16} className="ml-auto text-indigo-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Scheduled Date</label>
                  <input 
                    type="date" 
                    className="w-full px-5 py-4 bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 transition-all"
                    value={formData.scheduled_date}
                    onChange={(e) => setFormData({...formData, scheduled_date: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Due Date (Final Deadline)</label>
                  <input 
                    type="date" 
                    className="w-full px-5 py-4 bg-slate-900 border border-slate-800 rounded-2xl text-slate-100 focus:outline-none focus:border-indigo-500 transition-all"
                    value={formData.due_date}
                    onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                  />
                </div>
                <div className="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl">
                  <div className="flex items-center gap-3 mb-2">
                    <Tag size={16} className="text-indigo-400" />
                    <h4 className="text-sm font-bold text-white">Estimated Strategy</h4>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Based on your content type, we estimate 4.5 hours of production time spread across 3 stages.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-12 flex gap-4">
            {step > 1 && (
              <button 
                onClick={() => setStep(step - 1)}
                className="flex-1 py-4 bg-slate-900 hover:bg-slate-800 text-slate-400 rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
              >
                <ChevronLeft size={20} />
                Back
              </button>
            )}
            <button 
              onClick={() => step < 3 ? setStep(step + 1) : onSubmit(formData)}
              disabled={!formData.title}
              className="flex-[2] py-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/20"
            >
              {step < 3 ? 'Continue' : 'Create Project'}
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddContentModal;
