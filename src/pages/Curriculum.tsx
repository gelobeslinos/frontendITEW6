import React, { useState, useEffect } from 'react';
import { subjectService } from '../services/api';
import { useToast } from '../components/ToastProvider';
import {
  BookOpenIcon,
  PlusCircleIcon,
  PencilIcon,
  TrashIcon,
  AcademicCapIcon,
  DocumentTextIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

interface Subject {
  id: number;
  code: string;
  name: string;
  description: string;
  credits: number;
}

interface Curriculum {
  id: number;
  name: string;
  description: string;
  subjects: Subject[];
  totalCredits: number;
  duration: string;
  level: string;
}

const Curriculum: React.FC = () => {
  const [curriculum, setCurriculum] = useState<Curriculum[]>([]);
  const [availableSubjects, setAvailableSubjects] = useState<Subject[]>([]);
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [showCurriculumForm, setShowCurriculumForm] = useState(false);
  const [showSubjectsModal, setShowSubjectsModal] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<Curriculum | null>(null);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editingCurriculum, setEditingCurriculum] = useState<Curriculum | null>(null);
  const [subjectFormData, setSubjectFormData] = useState({ code: '', name: '', description: '' });
  const [curriculumFormData, setCurriculumFormData] = useState({ 
    name: '', 
    description: '', 
    totalCredits: 0, 
    duration: '', 
    level: 'Undergraduate',
    selectedSubjectIds: [] as number[]
  });
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch available subjects from the API
      const subjectsData = await subjectService.getAll();
      setAvailableSubjects(subjectsData || []);
      
      // Start with empty curriculum array - let users create their own programs
      let userCurriculum: Curriculum[] = [];
      
      // Try to load saved curriculum from localStorage (if any)
      const savedCurriculum = localStorage.getItem('userCurriculum');
      if (savedCurriculum) {
        try {
          userCurriculum = JSON.parse(savedCurriculum);
        } catch (error) {
          console.error('Error loading saved curriculum:', error);
        }
      }
      
      setCurriculum(userCurriculum);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!subjectFormData.code || !subjectFormData.name) {
      toast.error('Please fill in both subject code and name');
      return;
    }

    try {
      if (editingSubject) {
        await subjectService.update(editingSubject.id, subjectFormData);
      } else {
        await subjectService.create(subjectFormData);
      }
      
      setSubjectFormData({ code: '', name: '', description: '' });
      setEditingSubject(null);
      setShowSubjectForm(false);
      fetchData();
    } catch (error) {
      console.error('Error saving subject:', error);
      toast.error('Error saving subject. Please try again.');
    }
  };

  const handleCurriculumSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!curriculumFormData.name || !curriculumFormData.description) {
      toast.error('Please fill in curriculum name and description');
      return;
    }

    try {
      // Get selected subjects from availableSubjects
      const selectedSubjects = availableSubjects.filter(subject => 
        curriculumFormData.selectedSubjectIds.includes(subject.id)
      );

      if (editingCurriculum) {
        // Update existing curriculum
        const updatedCurriculum = curriculum.map(program => 
          program.id === editingCurriculum.id 
            ? { ...program, ...curriculumFormData, subjects: selectedSubjects }
            : program
        );
        setCurriculum(updatedCurriculum);
        localStorage.setItem('userCurriculum', JSON.stringify(updatedCurriculum));
        console.log('Updated curriculum:', editingCurriculum.id, curriculumFormData);
      } else {
        // Create new curriculum
        const newCurriculum = {
          id: Date.now(), // Generate unique ID
          name: curriculumFormData.name,
          description: curriculumFormData.description,
          totalCredits: curriculumFormData.totalCredits,
          duration: curriculumFormData.duration,
          level: curriculumFormData.level,
          subjects: selectedSubjects,
        };
        
        const updatedCurriculum = [...curriculum, newCurriculum];
        setCurriculum(updatedCurriculum);
        localStorage.setItem('userCurriculum', JSON.stringify(updatedCurriculum));
        console.log('Created new curriculum:', newCurriculum);
      }
      
      setCurriculumFormData({ 
        name: '', 
        description: '', 
        totalCredits: 0, 
        duration: '', 
        level: 'Undergraduate',
        selectedSubjectIds: []
      });
      setEditingCurriculum(null);
      setShowCurriculumForm(false);
      
      toast.success('Curriculum saved successfully!');
    } catch (error) {
      console.error('Error saving curriculum:', error);
      toast.error('Error saving curriculum. Please try again.');
    }
  };

  const handleEditSubject = (subject: Subject) => {
    setEditingSubject(subject);
    setSubjectFormData({
      code: subject.code,
      name: subject.name,
      description: subject.description
    });
    setShowSubjectForm(true);
  };

  const handleEditCurriculum = (curriculumItem: Curriculum) => {
    setEditingCurriculum(curriculumItem);
    setCurriculumFormData({
      name: curriculumItem.name,
      description: curriculumItem.description,
      totalCredits: curriculumItem.totalCredits,
      duration: curriculumItem.duration,
      level: curriculumItem.level,
      selectedSubjectIds: curriculumItem.subjects.map(s => s.id)
    });
    setShowCurriculumForm(true);
  };

  const handleDeleteSubject = async (id: number) => {
    if (confirm('Are you sure you want to delete this subject?')) {
      try {
        await subjectService.delete(id);
        fetchData();
      } catch (error) {
        console.error('Error deleting subject:', error);
        toast.error('Error deleting subject. Please try again.');
      }
    }
  };

  const handleDeleteCurriculum = (id: number) => {
    if (confirm('Are you sure you want to delete this curriculum?')) {
      // Remove from actual curriculum array
      const updatedCurriculum = curriculum.filter(c => c.id !== id);
      setCurriculum(updatedCurriculum);
      localStorage.setItem('userCurriculum', JSON.stringify(updatedCurriculum));
      
      console.log('Deleted curriculum:', id);
      toast.success('Curriculum deleted successfully!');
    }
  };

  const handleViewSubjects = (program: Curriculum) => {
    setSelectedProgram(program);
    setShowSubjectsModal(true);
  };

  const handleCloseSubjectsModal = () => {
    setShowSubjectsModal(false);
    setSelectedProgram(null);
  };

  const handleCancelSubject = () => {
    setSubjectFormData({ code: '', name: '', description: '' });
    setEditingSubject(null);
    setShowSubjectForm(false);
  };

  const handleCancelCurriculum = () => {
    setCurriculumFormData({ 
      name: '', 
      description: '', 
      totalCredits: 0, 
      duration: '', 
      level: 'Undergraduate',
      selectedSubjectIds: []
    });
    setEditingCurriculum(null);
    setShowCurriculumForm(false);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f1f5f9', fontFamily: 'Segoe UI, sans-serif', gap: '20px' }}>
        <style>{`@keyframes blink{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.25;transform:scale(.92)}}`}</style>
        <img src="/1.jpg" alt="CCS" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #ff6b35', boxShadow: '0 0 0 8px rgba(255,107,53,.15)', animation: 'blink 1.2s ease-in-out infinite' }} />
        <span style={{ fontSize: '15px', color: '#64748b', fontWeight: '500', letterSpacing: '.3px', fontFamily: 'Segoe UI, sans-serif' }}>Loading Curriculum...</span>
      </div>
    );
  }

  return (
    <div style={{ padding: 'clamp(20px,3vw,32px)', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Header card */}
      <div style={{ background: 'linear-gradient(135deg,#1a1a1a 0%,#2d2d2d 100%)', borderRadius: '16px', padding: '24px 28px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ color: '#fff', fontWeight: '700', fontSize: '24px', margin: '0 0 4px 0', fontFamily: 'Segoe UI, sans-serif' }}>Curriculum Management</h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0, fontFamily: 'Segoe UI, sans-serif' }}>Manage academic programs and subjects</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => setShowSubjectForm(true)}
            style={{ background: 'linear-gradient(135deg,#ff6b35 0%,#e55a2b 100%)', color: '#fff', padding: '11px 20px', borderRadius: '10px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', fontFamily: 'Segoe UI, sans-serif', boxShadow: '0 4px 14px rgba(255,107,53,0.35)', transition: 'all 0.2s', whiteSpace: 'nowrap' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(255,107,53,0.45)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(255,107,53,0.35)'; }}
          >
            <PlusCircleIcon style={{ width: '18px', height: '18px' }} />
            Add Subject
          </button>
          <button
            onClick={() => setShowCurriculumForm(true)}
            style={{ background: 'linear-gradient(135deg,#10b981 0%,#059669 100%)', color: '#fff', padding: '11px 20px', borderRadius: '10px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', fontFamily: 'Segoe UI, sans-serif', boxShadow: '0 4px 14px rgba(16,185,129,0.35)', transition: 'all 0.2s', whiteSpace: 'nowrap' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(16,185,129,0.45)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(16,185,129,0.35)'; }}
          >
            <AcademicCapIcon style={{ width: '18px', height: '18px' }} />
            Add Curriculum
          </button>
        </div>
      </div>

      {/* Subject Modal */}
      {showSubjectForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '20px' }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ background: '#1a1a1a', borderRadius: '16px 16px 0 0', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 1 }}>
              <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: '700', margin: 0, fontFamily: 'Segoe UI, sans-serif' }}>
                {editingSubject ? 'Edit Subject' : 'Add New Subject'}
              </h2>
              <button onClick={handleCancelSubject} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer', lineHeight: 1, padding: '0 4px', opacity: 0.7, transition: 'opacity 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.opacity = '1'; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '0.7'; }}>×</button>
            </div>
            <form onSubmit={handleSubjectSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Subject Code *
                  </label>
                  <input
                    type="text"
                    value={subjectFormData.code}
                    onChange={(e) => setSubjectFormData({...subjectFormData, code: e.target.value})}
                    placeholder="e.g., CS101"
                    required
                    style={{ width: '100%', padding: '10px 14px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                    onFocus={e => { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Subject Name *
                  </label>
                  <input
                    type="text"
                    value={subjectFormData.name}
                    onChange={(e) => setSubjectFormData({...subjectFormData, name: e.target.value})}
                    placeholder="e.g., Computer Science 101"
                    required
                    style={{ width: '100%', padding: '10px 14px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                    onFocus={e => { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Description
                  </label>
                  <textarea
                    value={subjectFormData.description}
                    onChange={(e) => setSubjectFormData({...subjectFormData, description: e.target.value})}
                    placeholder="Brief description of the subject"
                    rows={4}
                    style={{ width: '100%', padding: '10px 14px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff', resize: 'vertical' }}
                    onFocus={e => { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', padding: '16px 24px', borderTop: '1px solid #f1f5f9' }}>
                <button type="button" onClick={handleCancelSubject}
                  style={{ padding: '9px 18px', background: '#fff', color: '#374151', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', fontFamily: 'Segoe UI, sans-serif', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#fff'; }}
                >Cancel</button>
                <button type="submit"
                  style={{ padding: '9px 18px', background: 'linear-gradient(135deg,#ff6b35 0%,#e55a2b 100%)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', fontFamily: 'Segoe UI, sans-serif', boxShadow: '0 4px 14px rgba(255,107,53,0.35)', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(255,107,53,0.45)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(255,107,53,0.35)'; }}
                >{editingSubject ? 'Update Subject' : 'Save Subject'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Curriculum Modal */}
      {showCurriculumForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '20px' }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '90%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ background: '#1a1a1a', borderRadius: '16px 16px 0 0', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 1 }}>
              <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: '700', margin: 0, fontFamily: 'Segoe UI, sans-serif' }}>
                {editingCurriculum ? 'Edit Curriculum' : 'Add New Curriculum'}
              </h2>
              <button onClick={handleCancelCurriculum} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer', lineHeight: 1, padding: '0 4px', opacity: 0.7, transition: 'opacity 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.opacity = '1'; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '0.7'; }}>×</button>
            </div>
            <form onSubmit={handleCurriculumSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Curriculum Name *
                  </label>
                  <input
                    type="text"
                    value={curriculumFormData.name}
                    onChange={(e) => setCurriculumFormData({...curriculumFormData, name: e.target.value})}
                    placeholder="e.g., Bachelor of Science in Computer Science"
                    required
                    style={{ width: '100%', padding: '10px 14px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                    onFocus={e => { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Description *
                  </label>
                  <textarea
                    value={curriculumFormData.description}
                    onChange={(e) => setCurriculumFormData({...curriculumFormData, description: e.target.value})}
                    placeholder="Comprehensive description of the curriculum program"
                    rows={4}
                    style={{ width: '100%', padding: '10px 14px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff', resize: 'vertical' }}
                    onFocus={e => { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                      Total Credits
                    </label>
                    <input
                      type="number"
                      value={curriculumFormData.totalCredits}
                      onChange={(e) => setCurriculumFormData({...curriculumFormData, totalCredits: parseInt(e.target.value) || 0})}
                      placeholder="120"
                      style={{ width: '100%', padding: '10px 14px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                      onFocus={e => { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; }}
                      onBlur={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                      Duration
                    </label>
                    <input
                      type="text"
                      value={curriculumFormData.duration}
                      onChange={(e) => setCurriculumFormData({...curriculumFormData, duration: e.target.value})}
                      placeholder="4 Years"
                      style={{ width: '100%', padding: '10px 14px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                      onFocus={e => { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; }}
                      onBlur={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                      Level
                    </label>
                    <select
                      value={curriculumFormData.level}
                      onChange={(e) => setCurriculumFormData({...curriculumFormData, level: e.target.value})}
                      style={{ width: '100%', padding: '10px 14px', border: '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                      onFocus={e => { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; }}
                      onBlur={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; }}
                    >
                      <option value="Undergraduate">Undergraduate</option>
                      <option value="Graduate">Graduate</option>
                      <option value="Postgraduate">Postgraduate</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Select Subjects
                  </label>
                  <div style={{ 
                    border: '2px solid #e5e7eb', 
                    borderRadius: '8px', 
                    maxHeight: '200px', 
                    overflowY: 'auto', 
                    padding: '8px',
                    background: '#fff'
                  }}>
                    {availableSubjects.length === 0 ? (
                      <div style={{ padding: '20px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>
                        No subjects available. Please add subjects first.
                      </div>
                    ) : (
                      availableSubjects.map(subject => (
                        <div key={subject.id} style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          padding: '8px',
                          borderBottom: '1px solid #f3f4f6',
                          cursor: 'pointer',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f9fafb'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        onClick={() => {
                          const newSelectedIds = curriculumFormData.selectedSubjectIds.includes(subject.id)
                            ? curriculumFormData.selectedSubjectIds.filter(id => id !== subject.id)
                            : [...curriculumFormData.selectedSubjectIds, subject.id];
                          setCurriculumFormData({...curriculumFormData, selectedSubjectIds: newSelectedIds});
                        }}
                        >
                          <input
                            type="checkbox"
                            checked={curriculumFormData.selectedSubjectIds.includes(subject.id)}
                            onChange={() => {}}
                            style={{ marginRight: '12px', cursor: 'pointer' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>{subject.code}</div>
                            <div style={{ fontSize: '12px', color: '#6b7280' }}>{subject.name}</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div style={{ marginTop: '8px', fontSize: '12px', color: '#6b7280' }}>
                    {curriculumFormData.selectedSubjectIds.length} subject(s) selected
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', padding: '16px 24px', borderTop: '1px solid #f1f5f9' }}>
                <button type="button" onClick={handleCancelCurriculum}
                  style={{ padding: '9px 18px', background: '#fff', color: '#374151', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', fontFamily: 'Segoe UI, sans-serif', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#fff'; }}
                >Cancel</button>
                <button type="submit"
                  style={{ padding: '9px 18px', background: 'linear-gradient(135deg,#10b981 0%,#059669 100%)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', fontFamily: 'Segoe UI, sans-serif', boxShadow: '0 4px 14px rgba(16,185,129,0.35)', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(16,185,129,0.45)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(16,185,129,0.35)'; }}
                >{editingCurriculum ? 'Update Curriculum' : 'Save Curriculum'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '16px', marginBottom: '20px' }}>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', lineHeight: 1, background: 'linear-gradient(135deg,#3b82f6 0%,#2563eb 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{curriculum.length}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: '500' }}>Total Programs</div>
        </div>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', lineHeight: 1, background: 'linear-gradient(135deg,#10b981 0%,#059669 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{curriculum.reduce((acc, prog) => acc + prog.subjects.length, 0)}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: '500' }}>Total Subjects</div>
        </div>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', lineHeight: 1, background: 'linear-gradient(135deg,#8b5cf6 0%,#7c3aed 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{curriculum.reduce((acc, prog) => acc + prog.totalCredits, 0)}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: '500' }}>Total Credits</div>
        </div>
      </div>

      {/* Curriculum Overview */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.07)',
        border: '1px solid rgba(0,0,0,0.06)',
        marginBottom: '24px'
      }}>
        <h2 style={{
          margin: '0 0 20px 0',
          color: '#1a1a1a',
          fontSize: '18px',
          fontWeight: '700',
          fontFamily: 'Segoe UI, sans-serif'
        }}>
          Academic Programs ({curriculum.length})
        </h2>
        
        {curriculum.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: '#64748b'
          }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', margin: '0 auto 16px' }}>📚</div>
            <h3 style={{ margin: '0 0 10px 0', color: '#1a1a1a', fontSize: '16px', fontWeight: '700', fontFamily: 'Segoe UI, sans-serif' }}>
              No Curriculum Programs Yet
            </h3>
            <p style={{ margin: 0, fontSize: '14px', fontFamily: 'Segoe UI, sans-serif' }}>
              Start by adding your first academic curriculum program.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {curriculum.map(program => (
              <div key={program.id} style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #f1f5f9',
                borderRadius: '12px',
                padding: '20px',
                transition: 'all 0.15s'
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = '#e2e8f0'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = '#f1f5f9'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '16px'
                }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{
                      margin: '0 0 8px 0',
                      color: '#1a1a1a',
                      fontSize: '16px',
                      fontWeight: '700',
                      fontFamily: 'Segoe UI, sans-serif'
                    }}>
                      {program.name}
                    </h3>
                    <p style={{
                      margin: '0 0 12px 0',
                      color: '#64748b',
                      fontSize: '13px',
                      fontFamily: 'Segoe UI, sans-serif',
                      lineHeight: '1.5'
                    }}>
                      {program.description}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleViewSubjects(program)}
                      style={{
                        padding: '7px 14px',
                        backgroundColor: '#ff6b35',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        fontWeight: '500',
                        fontFamily: 'Segoe UI, sans-serif',
                        transition: 'all 0.15s'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(255,107,53,0.3)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                    >
                      <BookOpenIcon style={{ width: '14px', height: '14px' }} />
                      View Subjects
                    </button>
                    <button
                      onClick={() => handleEditCurriculum(program)}
                      style={{
                        padding: '7px 14px',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        fontWeight: '500',
                        fontFamily: 'Segoe UI, sans-serif',
                        transition: 'all 0.15s'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(59,130,246,0.3)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                    >
                      <PencilIcon style={{ width: '14px', height: '14px' }} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteCurriculum(program.id)}
                      style={{
                        padding: '7px 14px',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '13px',
                        fontWeight: '500',
                        fontFamily: 'Segoe UI, sans-serif',
                        transition: 'all 0.15s'
                      }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(239,68,68,0.3)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                    >
                      <TrashIcon style={{ width: '14px', height: '14px' }} />
                      Delete
                    </button>
                  </div>
                </div>
                
                <div style={{
                  display: 'flex',
                  gap: '20px',
                  padding: '16px',
                  backgroundColor: 'white',
                  borderRadius: '10px',
                  border: '1px solid #f1f5f9'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <DocumentTextIcon style={{ width: '18px', height: '18px', color: '#ff6b35' }} />
                    <div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontFamily: 'Segoe UI, sans-serif', fontWeight: '500' }}>Total Credits</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#1a1a1a', fontFamily: 'Segoe UI, sans-serif' }}>{program.totalCredits}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ClockIcon style={{ width: '18px', height: '18px', color: '#ff6b35' }} />
                    <div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontFamily: 'Segoe UI, sans-serif', fontWeight: '500' }}>Duration</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#1a1a1a', fontFamily: 'Segoe UI, sans-serif' }}>{program.duration}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AcademicCapIcon style={{ width: '18px', height: '18px', color: '#ff6b35' }} />
                    <div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontFamily: 'Segoe UI, sans-serif', fontWeight: '500' }}>Level</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#1a1a1a', fontFamily: 'Segoe UI, sans-serif' }}>{program.level}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BookOpenIcon style={{ width: '18px', height: '18px', color: '#ff6b35' }} />
                    <div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontFamily: 'Segoe UI, sans-serif', fontWeight: '500' }}>Subjects</div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#1a1a1a', fontFamily: 'Segoe UI, sans-serif' }}>{program.subjects.length}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Subjects Modal */}
      {showSubjectsModal && selectedProgram && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '20px' }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '90%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ background: '#1a1a1a', borderRadius: '16px 16px 0 0', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 1 }}>
              <div>
                <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: '700', margin: '0 0 4px 0', fontFamily: 'Segoe UI, sans-serif' }}>
                  {selectedProgram.name}
                </h2>
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0, fontFamily: 'Segoe UI, sans-serif' }}>
                  Subjects ({selectedProgram.subjects.length})
                </p>
              </div>
              <button onClick={handleCloseSubjectsModal} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer', lineHeight: 1, padding: '0 4px', opacity: 0.7, transition: 'opacity 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.opacity = '1'; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '0.7'; }}>×</button>
            </div>

            <div style={{ padding: '24px' }}>
              {selectedProgram.subjects.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', margin: '0 auto 16px' }}>📖</div>
                  <h3 style={{ margin: '0 0 10px 0', color: '#1a1a1a', fontSize: '16px', fontWeight: '700', fontFamily: 'Segoe UI, sans-serif' }}>
                    No Subjects Yet
                  </h3>
                  <p style={{ margin: 0, fontSize: '14px', fontFamily: 'Segoe UI, sans-serif' }}>
                    This curriculum program doesn't have any subjects assigned yet.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {selectedProgram.subjects.map(subject => (
                    <div key={subject.id} style={{
                      backgroundColor: '#f8fafc',
                      border: '1px solid #f1f5f9',
                      borderRadius: '12px',
                      padding: '16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      transition: 'all 0.15s'
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = '#e2e8f0'; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = '#f1f5f9'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ marginBottom: '8px' }}>
                          <strong style={{ color: '#1a1a1a', fontSize: '15px', fontWeight: '700', fontFamily: 'Segoe UI, sans-serif' }}>{subject.code}</strong>
                          <span style={{ marginLeft: '8px', color: '#64748b', fontSize: '15px', fontFamily: 'Segoe UI, sans-serif' }}>{subject.name}</span>
                        </div>
                        {subject.description && (
                          <p style={{
                            margin: 0,
                            color: '#64748b',
                            fontSize: '13px',
                            lineHeight: '1.5',
                            fontFamily: 'Segoe UI, sans-serif'
                          }}>
                            {subject.description}
                          </p>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
                        <button
                          onClick={() => handleEditSubject(subject)}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#3b82f6',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '13px',
                            fontWeight: '500',
                            fontFamily: 'Segoe UI, sans-serif',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(59,130,246,0.3)'; }}
                          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                        >
                          <PencilIcon style={{ width: '14px', height: '14px' }} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteSubject(subject.id)}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#ef4444',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '13px',
                            fontWeight: '500',
                            fontFamily: 'Segoe UI, sans-serif',
                            transition: 'all 0.15s'
                          }}
                          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(239,68,68,0.3)'; }}
                          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                        >
                          <TrashIcon style={{ width: '14px', height: '14px' }} />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '24px',
                paddingTop: '20px',
                borderTop: '1px solid #f1f5f9'
              }}>
                <button
                  onClick={handleCloseSubjectsModal}
                  style={{
                    padding: '9px 18px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    fontFamily: 'Segoe UI, sans-serif',
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Curriculum;
