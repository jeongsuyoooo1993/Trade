import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Home, BarChart3, Briefcase, Building2, MessageSquare, Save, LogOut, Plus, Trash2, Upload, Mail, Clock, CheckCircle, XCircle, Loader2, Eye } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';
import { useNavigate } from 'react-router-dom';
import { useContent, AppContent } from '../context/ContentContext';
import { supabase } from '../../../utils/supabase/client';

const ImageField = ({ label, value, onChange, onUpload }: { label: string, value: string, onChange: (val: string) => void, onUpload: (file: File) => Promise<string> }) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await onUpload(file);
      onChange(url);
    } catch (error) {
      alert("이미지 업로드 실패: " + error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
      <div className="flex gap-2 mb-2">
        <input 
          type="text" 
          className="flex-1 p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          value={value} 
          onChange={(e) => onChange(e.target.value)} 
          placeholder="이미지 URL 입력"
        />
        <label className={`flex items-center justify-center px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-200 transition-colors ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}>
          <Upload size={16} className="mr-2 text-slate-500" />
          <span className="text-sm font-medium text-slate-600">
            {isUploading ? '업로드 중...' : '파일 선택'}
          </span>
          <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} disabled={isUploading} />
        </label>
      </div>
      {value && (
        <div className="h-40 w-full bg-slate-100 rounded-lg overflow-hidden border border-slate-200 relative">
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
        </div>
      )}
    </div>
  );
};

interface Lead {
  id: number;
  created_at: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  message: string;
  source: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  updated_at?: string;
}

const SERVER_URL = `https://${projectId}.supabase.co/functions/v1/make-server-900d9680`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { content, updateContent, uploadImage } = useContent();
  const [activeTab, setActiveTab] = useState('overview');
  
  // Local state for editing
  const [editedContent, setEditedContent] = useState<AppContent>(content);

  // Leads state
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // Sync local state when content changes (initial load)
  useEffect(() => {
    setEditedContent(content);
  }, [content]);

  // Fetch leads when leads tab is active
  useEffect(() => {
    if (activeTab === 'leads') {
      fetchLeads();
    }
  }, [activeTab]);

  const fetchLeads = async () => {
    setLeadsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      if (!accessToken) return;

      const res = await fetch(`${SERVER_URL}/leads`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLeads(data);
      }
    } catch (error) {
      console.error('Failed to fetch leads:', error);
    } finally {
      setLeadsLoading(false);
    }
  };

  const updateLeadStatus = async (id: number, status: Lead['status']) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      if (!accessToken) return;

      const res = await fetch(`${SERVER_URL}/leads/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        setLeads(prev => prev.map(l => l.id === id ? { ...l, status } : l));
        if (selectedLead?.id === id) {
          setSelectedLead(prev => prev ? { ...prev, status } : null);
        }
      }
    } catch (error) {
      console.error('Failed to update lead:', error);
    }
  };

  const deleteLead = async (id: number) => {
    if (!confirm('정말 이 문의를 삭제하시겠습니까?')) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      if (!accessToken) return;

      const res = await fetch(`${SERVER_URL}/leads/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });

      if (res.ok) {
        setLeads(prev => prev.filter(l => l.id !== id));
        if (selectedLead?.id === id) {
          setSelectedLead(null);
        }
      }
    } catch (error) {
      console.error('Failed to delete lead:', error);
    }
  };

  const getStatusBadge = (status: Lead['status']) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      in_progress: 'bg-blue-100 text-blue-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-slate-100 text-slate-600'
    };
    const labels = {
      pending: '대기중',
      in_progress: '진행중',
      completed: '완료',
      cancelled: '취소'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin');
  };

  const handleSave = async () => {
    await updateContent(editedContent);
    alert('변경사항이 저장되었습니다.');
  };

  // Helper to update simple fields
  const updateField = (section: keyof AppContent, field: string, value: any) => {
    setEditedContent(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // --- Hero Handlers ---
  const handleHeroChange = (field: keyof AppContent['hero'], value: string) => {
    updateField('hero', field, value);
  };

  // --- Stats Handlers ---
  const handleStatChange = (index: number, field: 'label' | 'value', value: string) => {
    const newItems = [...editedContent.stats.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setEditedContent(prev => ({
      ...prev,
      stats: { ...prev.stats, items: newItems }
    }));
  };

  // --- Services Handlers ---
  const handleServiceChange = (field: string, value: string) => {
    updateField('services', field, value);
  };

  const handleServiceItemChange = (index: number, field: 'title' | 'desc' | 'image', value: string) => {
    const newItems = [...editedContent.services.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setEditedContent(prev => ({
      ...prev,
      services: { ...prev.services, items: newItems }
    }));
  };

  // --- Industries Handlers ---
  const handleIndustryChange = (field: string, value: string) => {
    updateField('industries', field, value);
  };

  const handleIndustryItemChange = (index: number, value: string) => {
    const newItems = [...editedContent.industries.items];
    newItems[index] = value;
    setEditedContent(prev => ({
      ...prev,
      industries: { ...prev.industries, items: newItems }
    }));
  };

  const addIndustryItem = () => {
    setEditedContent(prev => ({
      ...prev,
      industries: { ...prev.industries, items: [...prev.industries.items, "New Industry"] }
    }));
  };

  const removeIndustryItem = (index: number) => {
    const newItems = editedContent.industries.items.filter((_, i) => i !== index);
    setEditedContent(prev => ({
      ...prev,
      industries: { ...prev.industries, items: newItems }
    }));
  };

  // --- FAQ Handlers ---
  const handleFAQChange = (field: string, value: string) => {
    updateField('faq', field, value);
  };

  const handleFAQItemChange = (index: number, field: 'q' | 'a', value: string) => {
    const newItems = [...editedContent.faq.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setEditedContent(prev => ({
      ...prev,
      faq: { ...prev.faq, items: newItems }
    }));
  };

  const addFAQItem = () => {
    setEditedContent(prev => ({
      ...prev,
      faq: { ...prev.faq, items: [...prev.faq.items, { q: "새로운 질문", a: "답변을 입력하세요." }] }
    }));
  };

  const removeFAQItem = (index: number) => {
    const newItems = editedContent.faq.items.filter((_, i) => i !== index);
    setEditedContent(prev => ({
      ...prev,
      faq: { ...prev.faq, items: newItems }
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-xl font-bold text-[#2763ab]">APEX ADMIN</h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <SidebarItem icon={<LayoutDashboard size={20} />} label="대시보드" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
          <SidebarItem icon={<Home size={20} />} label="Hero 섹션" active={activeTab === 'hero'} onClick={() => setActiveTab('hero')} />
          <SidebarItem icon={<BarChart3 size={20} />} label="Stats 섹션" active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} />
          <SidebarItem icon={<Briefcase size={20} />} label="Our Expertise" active={activeTab === 'services'} onClick={() => setActiveTab('services')} />
          <SidebarItem icon={<Building2 size={20} />} label="Who We Serve" active={activeTab === 'industries'} onClick={() => setActiveTab('industries')} />
          <SidebarItem icon={<MessageSquare size={20} />} label="FAQ 관리" active={activeTab === 'faq'} onClick={() => setActiveTab('faq')} />
          <SidebarItem icon={<Mail size={20} />} label="문의 관리" active={activeTab === 'leads'} onClick={() => setActiveTab('leads')} />
        </nav>
        
        <div className="p-4 border-t border-slate-100">
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 w-full text-slate-600 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer">
            <LogOut size={20} />
            <span className="font-medium">로그아웃</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 md:ml-64 bg-slate-50 min-h-screen">
        <header className="bg-white border-b border-slate-200 p-6 flex justify-between items-center md:hidden sticky top-0 z-20 shadow-sm">
           <h1 className="text-xl font-bold text-[#2763ab]">APEX ADMIN</h1>
           <button onClick={handleLogout}><LogOut size={20} /></button>
        </header>

        <main className="p-8">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <h2 className="text-2xl font-bold text-slate-800">
                {activeTab === 'overview' && '대시보드 개요'}
                {activeTab === 'hero' && 'Hero 섹션 관리'}
                {activeTab === 'stats' && 'Stats 섹션 관리'}
                {activeTab === 'services' && 'Our Expertise 관리'}
                {activeTab === 'industries' && 'Who We Serve 관리'}
                {activeTab === 'faq' && 'FAQ 관리'}
                {activeTab === 'leads' && '문의 관리'}
              </h2>
              {activeTab !== 'overview' && activeTab !== 'leads' && (
                <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2.5 bg-[#2763ab] text-white rounded-lg hover:bg-[#1e4c85] transition-colors shadow-sm cursor-pointer">
                  <Save size={18} />
                  <span>변경사항 저장</span>
                </button>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 min-h-[500px] p-8">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="text-center py-20">
                  <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <LayoutDashboard size={32} />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">환영합니다!</h3>
                  <p className="text-slate-500 max-w-md mx-auto">
                    좌측 메뉴를 통해 각 섹션의 컨텐츠를 수정할 수 있습니다.
                  </p>
                </div>
              )}

              {/* Hero Tab */}
              {activeTab === 'hero' && (
                <div className="space-y-6">
                  <div className="grid gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">메인 타이틀 (HTML 태그 사용 가능)</label>
                      <input type="text" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                        value={editedContent.hero.title} onChange={(e) => handleHeroChange('title', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">서브 타이틀</label>
                      <textarea className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24 transition-all resize-none" 
                        value={editedContent.hero.subtitle} onChange={(e) => handleHeroChange('subtitle', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">버튼 텍스트</label>
                      <input type="text" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" 
                        value={editedContent.hero.buttonText} onChange={(e) => handleHeroChange('buttonText', e.target.value)} />
                    </div>
                    <ImageField 
                        label="배경 이미지" 
                        value={editedContent.hero.bgImage} 
                        onChange={(val) => handleHeroChange('bgImage', val)} 
                        onUpload={uploadImage}
                    />
                  </div>
                </div>
              )}

              {/* Stats Tab */}
              {activeTab === 'stats' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {editedContent.stats.items.map((item, index) => (
                    <div key={index} className="p-4 border border-slate-100 rounded-lg bg-slate-50/50">
                      <label className="block text-xs font-medium text-slate-500 mb-1">Label {index + 1}</label>
                      <input type="text" className="w-full p-2 border border-slate-200 rounded mb-2 text-sm" 
                        value={item.label} onChange={(e) => handleStatChange(index, 'label', e.target.value)} />
                      <label className="block text-xs font-medium text-slate-500 mb-1">Value {index + 1}</label>
                      <input type="text" className="w-full p-2 border border-slate-200 rounded text-sm font-bold" 
                        value={item.value} onChange={(e) => handleStatChange(index, 'value', e.target.value)} />
                    </div>
                  ))}
                </div>
              )}

              {/* Services Tab */}
              {activeTab === 'services' && (
                <div className="space-y-8">
                  <div className="grid gap-6 p-4 border border-slate-100 rounded-lg bg-slate-50/30">
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">섹션 타이틀 (Small)</label>
                      <input type="text" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        value={editedContent.services.sectionTitle} onChange={(e) => handleServiceChange('sectionTitle', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">헤드라인 (Large)</label>
                      <input type="text" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        value={editedContent.services.headline} onChange={(e) => handleServiceChange('headline', e.target.value)} />
                    </div>
                  </div>

                  <div className="space-y-6">
                    {editedContent.services.items.map((item, index) => (
                      <div key={index} className="p-6 border border-slate-200 rounded-xl">
                        <h4 className="font-medium text-slate-800 mb-4">서비스 아이템 {index + 1}</h4>
                        <div className="grid gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-500 mb-1">제목</label>
                            <input type="text" className="w-full p-2 border border-slate-200 rounded" 
                              value={item.title} onChange={(e) => handleServiceItemChange(index, 'title', e.target.value)} />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-500 mb-1">설명</label>
                            <textarea className="w-full p-2 border border-slate-200 rounded h-20 resize-none" 
                              value={item.desc} onChange={(e) => handleServiceItemChange(index, 'desc', e.target.value)} />
                          </div>
                          <ImageField 
                            label="아이템 이미지" 
                            value={item.image} 
                            onChange={(val) => handleServiceItemChange(index, 'image', val)}
                            onUpload={uploadImage}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Industries Tab */}
              {activeTab === 'industries' && (
                <div className="space-y-8">
                  <div className="grid gap-6 p-4 border border-slate-100 rounded-lg bg-slate-50/30">
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">섹션 타이틀</label>
                      <input type="text" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        value={editedContent.industries.sectionTitle} onChange={(e) => handleIndustryChange('sectionTitle', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">헤드라인</label>
                      <input type="text" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        value={editedContent.industries.headline} onChange={(e) => handleIndustryChange('headline', e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1">설명</label>
                      <textarea className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none" 
                        value={editedContent.industries.description} onChange={(e) => handleIndustryChange('description', e.target.value)} />
                    </div>
                    <ImageField 
                        label="메인 이미지" 
                        value={editedContent.industries.image} 
                        onChange={(val) => handleIndustryChange('image', val)}
                        onUpload={uploadImage}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-medium text-slate-800">산업 리스트</h4>
                      <button onClick={addIndustryItem} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 cursor-pointer">
                        <Plus size={16} /> 추가
                      </button>
                    </div>
                    <div className="space-y-3">
                      {editedContent.industries.items.map((item, index) => (
                        <div key={index} className="flex gap-2">
                          <input type="text" className="flex-1 p-2 border border-slate-200 rounded" 
                            value={item} onChange={(e) => handleIndustryItemChange(index, e.target.value)} />
                          <button onClick={() => removeIndustryItem(index)} className="p-2 text-red-500 hover:bg-red-50 rounded cursor-pointer">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* FAQ Tab */}
              {activeTab === 'faq' && (
                <div className="space-y-8">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1">섹션 타이틀</label>
                    <input type="text" className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                      value={editedContent.faq.title} onChange={(e) => handleFAQChange('title', e.target.value)} />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-medium text-slate-800">질문 및 답변 목록</h4>
                      <button onClick={addFAQItem} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 cursor-pointer">
                        <Plus size={16} /> 질문 추가
                      </button>
                    </div>
                    <div className="space-y-4">
                      {editedContent.faq.items.map((item, index) => (
                        <div key={index} className="p-4 border border-slate-200 rounded-xl relative group">
                          <button onClick={() => removeFAQItem(index)} className="absolute top-4 right-4 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                            <Trash2 size={18} />
                          </button>
                          <div className="mb-3 pr-8">
                            <label className="block text-xs font-medium text-slate-500 mb-1">질문 (Q)</label>
                            <input type="text" className="w-full p-2 border border-slate-200 rounded font-medium" 
                              value={item.q} onChange={(e) => handleFAQItemChange(index, 'q', e.target.value)} />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">답변 (A)</label>
                            <textarea className="w-full p-2 border border-slate-200 rounded h-20 resize-none text-sm" 
                              value={item.a} onChange={(e) => handleFAQItemChange(index, 'a', e.target.value)} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Leads Tab */}
              {activeTab === 'leads' && (
                <div className="space-y-6">
                  {leadsLoading ? (
                    <div className="flex items-center justify-center py-20">
                      <Loader2 className="w-8 h-8 animate-spin text-[#2763ab]" />
                    </div>
                  ) : leads.length === 0 ? (
                    <div className="text-center py-20">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Mail className="w-8 h-8 text-slate-400" />
                      </div>
                      <h3 className="text-lg font-medium text-slate-700 mb-2">아직 문의가 없습니다</h3>
                      <p className="text-slate-500">새로운 문의가 들어오면 여기에 표시됩니다.</p>
                    </div>
                  ) : (
                    <div className="flex gap-6">
                      {/* Leads List */}
                      <div className="flex-1 space-y-3 max-h-[600px] overflow-y-auto pr-2">
                        {leads.map((lead) => (
                          <div
                            key={lead.id}
                            onClick={() => setSelectedLead(lead)}
                            className={`p-4 border rounded-xl cursor-pointer transition-all ${
                              selectedLead?.id === lead.id
                                ? 'border-[#2763ab] bg-blue-50/50'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h4 className="font-medium text-slate-900">{lead.name}</h4>
                                <p className="text-sm text-slate-500">{lead.email}</p>
                              </div>
                              {getStatusBadge(lead.status)}
                            </div>
                            <p className="text-sm text-slate-600 line-clamp-2 mb-2">{lead.message}</p>
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <Clock size={12} />
                              {new Date(lead.created_at).toLocaleDateString('ko-KR', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Lead Detail */}
                      {selectedLead && (
                        <div className="w-96 border border-slate-200 rounded-xl p-6 bg-white sticky top-0">
                          <div className="flex justify-between items-start mb-6">
                            <h3 className="text-lg font-semibold text-slate-900">문의 상세</h3>
                            <button
                              onClick={() => setSelectedLead(null)}
                              className="text-slate-400 hover:text-slate-600"
                            >
                              <XCircle size={20} />
                            </button>
                          </div>

                          <div className="space-y-4">
                            <div>
                              <label className="block text-xs font-medium text-slate-500 mb-1">이름</label>
                              <p className="text-slate-900 font-medium">{selectedLead.name}</p>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-500 mb-1">이메일</label>
                              <a href={`mailto:${selectedLead.email}`} className="text-[#2763ab] hover:underline">
                                {selectedLead.email}
                              </a>
                            </div>
                            {selectedLead.company && (
                              <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">회사명</label>
                                <p className="text-slate-900">{selectedLead.company}</p>
                              </div>
                            )}
                            {selectedLead.phone && (
                              <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">연락처</label>
                                <a href={`tel:${selectedLead.phone}`} className="text-[#2763ab] hover:underline">
                                  {selectedLead.phone}
                                </a>
                              </div>
                            )}
                            <div>
                              <label className="block text-xs font-medium text-slate-500 mb-1">문의 내용</label>
                              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded-lg">
                                {selectedLead.message}
                              </p>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-500 mb-1">접수일시</label>
                              <p className="text-slate-600 text-sm">
                                {new Date(selectedLead.created_at).toLocaleString('ko-KR')}
                              </p>
                            </div>

                            <div className="pt-4 border-t border-slate-100">
                              <label className="block text-xs font-medium text-slate-500 mb-2">상태 변경</label>
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => updateLeadStatus(selectedLead.id, 'pending')}
                                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                                    selectedLead.status === 'pending'
                                      ? 'bg-yellow-100 text-yellow-700 ring-2 ring-yellow-300'
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                  }`}
                                >
                                  대기중
                                </button>
                                <button
                                  onClick={() => updateLeadStatus(selectedLead.id, 'in_progress')}
                                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                                    selectedLead.status === 'in_progress'
                                      ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-300'
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                  }`}
                                >
                                  진행중
                                </button>
                                <button
                                  onClick={() => updateLeadStatus(selectedLead.id, 'completed')}
                                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                                    selectedLead.status === 'completed'
                                      ? 'bg-green-100 text-green-700 ring-2 ring-green-300'
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                  }`}
                                >
                                  완료
                                </button>
                                <button
                                  onClick={() => updateLeadStatus(selectedLead.id, 'cancelled')}
                                  className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                                    selectedLead.status === 'cancelled'
                                      ? 'bg-slate-200 text-slate-700 ring-2 ring-slate-400'
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                  }`}
                                >
                                  취소
                                </button>
                              </div>
                            </div>

                            <button
                              onClick={() => deleteLead(selectedLead.id)}
                              className="w-full mt-4 px-4 py-2 text-sm text-red-600 hover:bg-red-50 border border-red-200 rounded-lg transition-colors flex items-center justify-center gap-2"
                            >
                              <Trash2 size={16} />
                              문의 삭제
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const SidebarItem = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all cursor-pointer ${
      active 
        ? 'bg-blue-50 text-[#2763ab] font-medium' 
        : 'text-slate-600 hover:bg-slate-50'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default AdminDashboard;
