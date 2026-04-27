import React, { useState, useEffect } from 'react';
import { studentService, employeeService, subjectService, deploymentService } from '../services/api';
import { useToast } from '../components/ToastProvider';

interface Student {
  id: number;
  student_id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  year_level: number;
  program: string;
  status: 'active' | 'inactive' | 'graduated';
  date_enrolled: string;
  created_at: string;
  updated_at: string;
}

interface Employee {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone: string;
  position: string;
  status: 'active' | 'inactive' | 'terminated';
  created_at: string;
  updated_at: string;
}

interface Deployment {
  id: number;
  student_id: number;
  professor_id: number;
  subject: string;
  semester: string;
  academic_year: string;
  status: 'active' | 'completed';
  created_at: string;
  updated_at: string;
  student?: Student;
  professor?: Employee;
}

interface Subject {
  id: number;
  code: string;
  name: string;
  description: string;
  credits: number;
}

const Deployments: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [professors, setProfessors] = useState<Employee[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const currentYear = new Date().getFullYear();
  const defaultAcademicYear = `${currentYear}-${currentYear + 1}`;
  const toast = useToast();

  const [formData, setFormData] = useState({
    student_id: '',
    professor_id: '',
    subject: '',
    semester: '',
    academic_year: defaultAcademicYear,
    status: 'active' as 'active' | 'completed',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsData, employeesData, subjectsData, deploymentsData] = await Promise.all([
        studentService.getAll(),
        employeeService.getAll(),
        subjectService.getAll(),
        deploymentService.getAll(),
      ]);
      
      const professorsData = employeesData.filter(emp => 
        emp.position === 'Prof' || emp.position === 'Dept Chair' || emp.position === 'Dean'
      );
      
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setProfessors(professorsData);
      setSubjects(Array.isArray(subjectsData) ? subjectsData : []);
      setDeployments(Array.isArray(deploymentsData) ? deploymentsData : []);
    } catch (error) {
      console.error('Error fetching data:', error);
      setStudents([]);
      setProfessors([]);
      setSubjects([]);
      setDeployments([]);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.student_id) newErrors.student_id = 'Student is required';
    if (!formData.professor_id) newErrors.professor_id = 'Professor is required';
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required';
    if (!formData.semester.trim()) newErrors.semester = 'Semester is required';
    if (!formData.academic_year.trim()) newErrors.academic_year = 'Academic year is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const deploymentData = {
        student_id: parseInt(formData.student_id),
        professor_id: parseInt(formData.professor_id),
        subject: formData.subject,
        semester: formData.semester,
        academic_year: formData.academic_year,
        status: formData.status,
      };

      await deploymentService.create(deploymentData);
      
      toast.success('Deployment created successfully!');
      
      setShowModal(false);
      resetForm();
      setErrors({});
      
      // Refresh deployments list
      fetchData();
    } catch (error: any) {
      console.error('Error saving deployment:', error);
      toast.error('Failed to create deployment. Please try again.');
    }
  };

  const resetForm = () => {
    const currentYear = new Date().getFullYear();
    const defaultAcademicYear = `${currentYear}-${currentYear + 1}`;
    
    setFormData({
      student_id: '',
      professor_id: '',
      subject: '',
      semester: '',
      academic_year: defaultAcademicYear,
      status: 'active' as 'active' | 'completed',
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f1f5f9', fontFamily: 'Segoe UI, sans-serif', gap: '20px' }}>
        <style>{`@keyframes blink{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.25;transform:scale(.92)}}`}</style>
        <img src="/1.jpg" alt="CCS" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #ff6b35', boxShadow: '0 0 0 8px rgba(255,107,53,.15)', animation: 'blink 1.2s ease-in-out infinite' }} />
        <span style={{ fontSize: '15px', color: '#64748b', fontWeight: '500', letterSpacing: '.3px', fontFamily: 'Segoe UI, sans-serif' }}>Loading Deployments...</span>
      </div>
    );
  }

  return (
    <div style={{ padding: 'clamp(20px,3vw,32px)', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Header card */}
      <div style={{ background: 'linear-gradient(135deg,#1a1a1a 0%,#2d2d2d 100%)', borderRadius: '16px', padding: '24px 28px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ color: '#fff', fontWeight: '700', fontSize: '24px', margin: '0 0 4px 0', fontFamily: 'Segoe UI, sans-serif' }}>Student Deployments</h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0, fontFamily: 'Segoe UI, sans-serif' }}>Assign students to professors for specific subjects</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          style={{ background: 'linear-gradient(135deg,#10b981 0%,#059669 100%)', color: '#fff', padding: '11px 20px', borderRadius: '10px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', fontFamily: 'Segoe UI, sans-serif', boxShadow: '0 4px 14px rgba(16,185,129,0.35)', transition: 'all 0.2s', whiteSpace: 'nowrap' }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(16,185,129,0.45)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(16,185,129,0.35)'; }}
        >
          <span style={{ fontSize: '18px', lineHeight: 1, fontWeight: '400' }}>+</span> New Deployment
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '16px', marginBottom: '20px' }}>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', lineHeight: 1, background: 'linear-gradient(135deg,#3b82f6 0%,#2563eb 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{deployments.length}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: '500' }}>Total Deployments</div>
        </div>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', lineHeight: 1, background: 'linear-gradient(135deg,#10b981 0%,#059669 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{deployments.filter(d => d.status === 'active').length}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: '500' }}>Active</div>
        </div>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', lineHeight: 1, background: 'linear-gradient(135deg,#8b5cf6 0%,#7c3aed 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{students.length}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: '500' }}>Total Students</div>
        </div>
      </div>

      {/* Table card */}
      <div style={{ 
        backgroundColor: 'white', 
        borderRadius: '16px', 
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.07)',
        border: '1px solid rgba(0, 0, 0, 0.06)',
        overflow: 'hidden',
        marginBottom: '20px'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '2px solid #f1f5f9' }}>
                {['Student','Professor','Subject','Semester','Academic Year','Status'].map(h => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.8px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {deployments.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '60px 20px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px' }}>🎯</div>
                      <div style={{ fontWeight: '700', fontSize: '16px', color: '#1a1a1a', fontFamily: 'Segoe UI, sans-serif' }}>No deployments found</div>
                      <div style={{ fontSize: '14px', color: '#64748b', fontFamily: 'Segoe UI, sans-serif' }}>Click "New Deployment" to assign students to professors</div>
                    </div>
                  </td>
                </tr>
              ) : (
                deployments.map((deployment) => (
                  <tr key={deployment.id}
                    style={{ background: '#fff', borderBottom: '1px solid #f8fafc', transition: 'background 0.15s' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLTableRowElement).style.background = '#fafafa'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLTableRowElement).style.background = '#fff'; }}
                  >
                    <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '14px', fontWeight: '500', color: '#1a1a1a', fontFamily: 'Segoe UI, sans-serif' }}>
                        {deployment.student ? (
                          <>
                            {deployment.student.student_id} - {deployment.student.first_name} {deployment.student.last_name}
                          </>
                        ) : (
                          `Student ID: ${deployment.student_id}`
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '14px', color: '#374151', fontFamily: 'Segoe UI, sans-serif' }}>
                        {deployment.professor ? (
                          <>
                            {deployment.professor.first_name} {deployment.professor.last_name} ({deployment.professor.position})
                          </>
                        ) : (
                          `Professor ID: ${deployment.professor_id}`
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                      <span style={{ background: 'rgba(99,102,241,0.1)', color: '#6366f1', border: '1px solid rgba(99,102,241,0.2)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', fontFamily: 'Segoe UI, sans-serif' }}>{deployment.subject}</span>
                    </td>
                    <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '14px', color: '#374151', fontFamily: 'Segoe UI, sans-serif' }}>{deployment.semester}</div>
                    </td>
                    <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '14px', color: '#374151', fontFamily: 'Segoe UI, sans-serif' }}>{deployment.academic_year}</div>
                    </td>
                    <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                      <span style={{
                        padding: '4px 10px',
                        fontSize: '12px',
                        fontWeight: '600',
                        borderRadius: '20px',
                        backgroundColor: deployment.status === 'active' ? '#dcfce7' : '#f3f4f6',
                        color: deployment.status === 'active' ? '#16a34a' : '#6b7280',
                        fontFamily: 'Segoe UI, sans-serif',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}>
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: deployment.status === 'active' ? '#16a34a' : '#6b7280', display: 'inline-block', flexShrink: 0 }} />
                        {deployment.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '20px' }}>
          <div style={{ background: '#fff', borderRadius: '16px', width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' }}>
            <div style={{ background: '#1a1a1a', borderRadius: '16px 16px 0 0', padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 1 }}>
              <h2 style={{ color: '#fff', fontSize: '18px', fontWeight: '700', margin: 0, fontFamily: 'Segoe UI, sans-serif' }}>
                New Student Deployment
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '22px', cursor: 'pointer', lineHeight: 1, padding: '0 4px', opacity: 0.7, transition: 'opacity 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.opacity = '1'; }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '0.7'; }}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Student
                  </label>
                  <select
                    required
                    value={formData.student_id}
                    onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', border: errors.student_id ? '2px solid #ef4444' : '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                    onFocus={e => { if (!errors.student_id) { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; } }}
                    onBlur={e => { if (!errors.student_id) { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; } else { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.boxShadow = 'none'; } }}
                  >
                    <option value="">Select Student</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.student_id} - {student.first_name} {student.last_name}
                      </option>
                    ))}
                  </select>
                  {errors.student_id && (
                    <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.student_id}
                    </div>
                  )}
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Professor
                  </label>
                  <select
                    required
                    value={formData.professor_id}
                    onChange={(e) => setFormData({ ...formData, professor_id: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', border: errors.professor_id ? '2px solid #ef4444' : '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                    onFocus={e => { if (!errors.professor_id) { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; } }}
                    onBlur={e => { if (!errors.professor_id) { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; } else { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.boxShadow = 'none'; } }}
                  >
                    <option value="">Select Professor</option>
                    {professors.map((professor) => (
                      <option key={professor.id} value={professor.id}>
                        {professor.first_name} {professor.last_name} ({professor.position})
                      </option>
                    ))}
                  </select>
                  {errors.professor_id && (
                    <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.professor_id}
                    </div>
                  )}
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Subject
                  </label>
                  <select
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', border: errors.subject ? '2px solid #ef4444' : '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                    onFocus={e => { if (!errors.subject) { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; } }}
                    onBlur={e => { if (!errors.subject) { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; } else { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.boxShadow = 'none'; } }}
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.name}>
                        {subject.code} - {subject.name}
                      </option>
                    ))}
                  </select>
                  {errors.subject && (
                    <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.subject}
                    </div>
                  )}
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Semester
                  </label>
                  <select
                    required
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', border: errors.semester ? '2px solid #ef4444' : '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                    onFocus={e => { if (!errors.semester) { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; } }}
                    onBlur={e => { if (!errors.semester) { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; } else { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.boxShadow = 'none'; } }}
                  >
                    <option value="">Select Semester</option>
                    <option value="1st Semester">1st Semester</option>
                    <option value="2nd Semester">2nd Semester</option>
                    <option value="Summer">Summer</option>
                  </select>
                  {errors.semester && (
                    <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.semester}
                    </div>
                  )}
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', color: '#374151', fontWeight: '600', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
                    Academic Year
                  </label>
                  <select
                    required
                    value={formData.academic_year}
                    onChange={(e) => setFormData({ ...formData, academic_year: e.target.value })}
                    style={{ width: '100%', padding: '10px 14px', border: errors.academic_year ? '2px solid #ef4444' : '2px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s', color: '#1a1a1a', background: '#fff' }}
                    onFocus={e => { if (!errors.academic_year) { e.currentTarget.style.borderColor = '#ff6b35'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)'; } }}
                    onBlur={e => { if (!errors.academic_year) { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.boxShadow = 'none'; } else { e.currentTarget.style.borderColor = '#ef4444'; e.currentTarget.style.boxShadow = 'none'; } }}
                  >
                    <option value="">Select Academic Year</option>
                    <option value="2024-2025">2024-2025</option>
                    <option value="2025-2026">2025-2026</option>
                    <option value="2026-2027">2026-2027</option>
                    <option value="2027-2028">2027-2028</option>
                    <option value="2028-2029">2028-2029</option>
                  </select>
                  {errors.academic_year && (
                    <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>
                      {errors.academic_year}
                    </div>
                  )}
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', padding: '16px 24px', borderTop: '1px solid #f1f5f9' }}>
                <button type="button" onClick={() => setShowModal(false)}
                  style={{ padding: '9px 18px', background: '#fff', color: '#374151', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', fontFamily: 'Segoe UI, sans-serif', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#fff'; }}
                >Cancel</button>
                <button type="submit"
                  style={{ padding: '9px 18px', background: 'linear-gradient(135deg,#10b981 0%,#059669 100%)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', fontFamily: 'Segoe UI, sans-serif', boxShadow: '0 4px 14px rgba(16,185,129,0.35)', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(16,185,129,0.45)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(16,185,129,0.35)'; }}
                >Create Deployment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Deployments;
