import React, { useState, useEffect } from 'react';
import type { Attendance, Employee } from '../types';
import { attendanceService, employeeService } from '../services/api';

const Attendance: React.FC = () => {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState<Attendance | null>(null);
  const [formData, setFormData] = useState({
    employee_id: '',
    date: '',
    check_in: '',
    check_out: '',
    status: 'present' as 'present' | 'absent' | 'late' | 'half_day',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      console.log('Fetching attendance data...');
      const [attendancesData, employeesData] = await Promise.all([
        attendanceService.getAll(),
        employeeService.getAll(),
      ]);
      console.log('Attendance data:', attendancesData);
      console.log('Employees data:', employeesData);
      setAttendances(Array.isArray(attendancesData) ? attendancesData : []);
      setEmployees(Array.isArray(employeesData) ? employeesData : []);
    } catch (error) {
      console.error('Error fetching data:', error);
      setAttendances([]);
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.employee_id) newErrors.employee_id = 'Employee is required';
    if (!formData.date) newErrors.date = 'Date is required';
    if (formData.check_in && formData.check_out && formData.check_in >= formData.check_out) {
      newErrors.check_out = 'Check out must be after check in';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const attendanceData = {
        ...formData,
        employee_id: parseInt(formData.employee_id),
      };

      if (editingAttendance) {
        await attendanceService.update(editingAttendance.id, attendanceData);
      } else {
        await attendanceService.create(attendanceData);
      }

      await fetchData();
      setShowModal(false);
      setEditingAttendance(null);
      resetForm();
      setErrors({});
    } catch (error: any) {
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        console.error('Error saving attendance:', error);
      }
    }
  };

  const handleEdit = (attendance: Attendance) => {
    setEditingAttendance(attendance);
    setFormData({
      employee_id: attendance.employee_id.toString(),
      date: attendance.date,
      check_in: attendance.check_in || '',
      check_out: attendance.check_out || '',
      status: attendance.status,
      notes: attendance.notes || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this attendance record?')) {
      try {
        await attendanceService.delete(id);
        await fetchData();
      } catch (error) {
        console.error('Error deleting attendance:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      employee_id: '',
      date: '',
      check_in: '',
      check_out: '',
      status: 'present' as 'present' | 'absent' | 'late' | 'half_day',
      notes: '',
    });
    setErrors({});
  };

  const getEmployeeName = (employeeId: number) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee ? `${employee.first_name} ${employee.last_name}` : 'Unknown Employee';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return '#dcfce7';
      case 'absent': return '#fee2e2';
      case 'late': return '#fef3c7';
      case 'half_day': return '#e0e7ff';
      default: return '#f3f4f6';
    }
  };

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'present': return '#166534';
      case 'absent': return '#991b1b';
      case 'late': return '#92400e';
      case 'half_day': return '#1e40af';
      default: return '#6b7280';
    }
  };

  const filteredAttendances = Array.isArray(attendances) ? attendances.filter(attendance => {
    const employeeName = getEmployeeName(attendance.employee_id).toLowerCase();
    return employeeName.includes(searchTerm.toLowerCase()) ||
           attendance.date.includes(searchTerm) ||
           attendance.status.toLowerCase().includes(searchTerm.toLowerCase());
  }) : [];

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f1f5f9', fontFamily: 'Segoe UI, sans-serif', gap: '20px' }}>
        <style>{`@keyframes blink{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.25;transform:scale(.92)}}`}</style>
        <img src="/1.jpg" alt="CCS" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #ff6b35', boxShadow: '0 0 0 8px rgba(255,107,53,.15)', animation: 'blink 1.2s ease-in-out infinite' }} />
        <span style={{ fontSize: '15px', color: '#64748b', fontWeight: '500', letterSpacing: '.3px', fontFamily: 'Segoe UI, sans-serif' }}>Loading Attendance...</span>
      </div>
    );
  }

  console.log('Attendance component rendering, loading:', loading, 'attendances length:', attendances.length);

  return (
    <div style={{ padding: 'clamp(20px,3vw,32px)', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' }}>
      {/* Header card */}
      <div style={{ background: 'linear-gradient(135deg,#1a1a1a 0%,#2d2d2d 100%)', borderRadius: '16px', padding: '24px 28px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#ffffff', margin: 0, marginBottom: '4px' }}>Attendance Management</h1>
          <p style={{ fontSize: '14px', color: '#9ca3af', margin: 0 }}>Track and manage employee attendance records</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingAttendance(null);
            setShowModal(true);
          }}
          style={{
            background: 'linear-gradient(135deg,#ff6b35 0%,#ff8c5a 100%)',
            color: 'white',
            padding: '12px 24px',
            borderRadius: '10px',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            fontSize: '14px',
            fontWeight: '600',
            boxShadow: '0 4px 12px rgba(255,107,53,0.3)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(255,107,53,0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(255,107,53,0.3)';
          }}
        >
          <span style={{ marginRight: '8px', fontSize: '18px' }}>+</span>
          Mark Attendance
        </button>
      </div>

      {/* Stats cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '20px', marginBottom: '24px' }}>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Records</div>
          <div style={{ fontSize: '32px', fontWeight: '700', background: 'linear-gradient(135deg,#ff6b35 0%,#ff8c5a 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{attendances.length}</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Present Today</div>
          <div style={{ fontSize: '32px', fontWeight: '700', background: 'linear-gradient(135deg,#10b981 0%,#34d399 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{attendances.filter(a => a.status === 'present').length}</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Absent Today</div>
          <div style={{ fontSize: '32px', fontWeight: '700', background: 'linear-gradient(135deg,#ef4444 0%,#f87171 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{attendances.filter(a => a.status === 'absent').length}</div>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: '1px solid #e5e7eb' }}>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#6b7280', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Late Arrivals</div>
          <div style={{ fontSize: '32px', fontWeight: '700', background: 'linear-gradient(135deg,#f59e0b 0%,#fbbf24 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{attendances.filter(a => a.status === 'late').length}</div>
        </div>
      </div>

      {/* Search bar */}
      <div style={{ background: '#fff', borderRadius: '12px', padding: '14px 16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)', marginBottom: '20px' }}>
        <div style={{ position: 'relative' }}>
          <svg style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', pointerEvents: 'none' }} fill="none" stroke="#ff6b35" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input
            type="text"
            placeholder="Search attendance by employee name, date, or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '11px 16px 11px 44px', border: '2px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', fontFamily: 'Segoe UI, sans-serif', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s', color: '#1a1a1a' }}
            onFocus={e => { e.currentTarget.style.borderColor = '#ff6b35'; }}
            onBlur={e => { e.currentTarget.style.borderColor = '#e5e7eb'; }}
          />
        </div>
      </div>

      {/* Table card */}
      <div style={{ backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f8fafc' }}>
              <tr>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Employee</th>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</th>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Check In</th>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Check Out</th>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Hours</th>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notes</th>
                <th style={{ padding: '16px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</th>
              </tr>
            </thead>
            <tbody style={{ backgroundColor: 'white' }}>
              {filteredAttendances.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '48px', textAlign: 'center' }}>
                    <div style={{ color: '#9ca3af', fontSize: '16px' }}>No attendance records found</div>
                  </td>
                </tr>
              ) : (
                filteredAttendances.map((attendance) => (
                  <tr key={attendance.id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background 0.2s' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}>
                    <td style={{ padding: '20px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>{getEmployeeName(attendance.employee_id)}</div>
                    </td>
                    <td style={{ padding: '20px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '14px', color: '#6b7280' }}>{attendance.date}</div>
                    </td>
                    <td style={{ padding: '20px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '14px', color: '#6b7280' }}>{attendance.check_in || 'N/A'}</div>
                    </td>
                    <td style={{ padding: '20px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '14px', color: '#6b7280' }}>{attendance.check_out || 'N/A'}</div>
                    </td>
                    <td style={{ padding: '20px', whiteSpace: 'nowrap' }}>
                      <span style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        borderRadius: '20px',
                        backgroundColor: getStatusColor(attendance.status),
                        color: getStatusTextColor(attendance.status),
                        textTransform: 'capitalize'
                      }}>
                        {attendance.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '20px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: '500' }}>{attendance.work_hours ? `${attendance.work_hours.toFixed(2)}h` : 'N/A'}</div>
                    </td>
                    <td style={{ padding: '20px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontSize: '14px', color: '#6b7280', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{attendance.notes || 'N/A'}</div>
                    </td>
                    <td style={{ padding: '20px', whiteSpace: 'nowrap', fontSize: '14px' }}>
                      <button
                        onClick={() => handleEdit(attendance)}
                        style={{
                          color: '#ff6b35',
                          backgroundColor: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          marginRight: '12px',
                          padding: '6px',
                          borderRadius: '6px',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(255,107,53,0.1)';
                          e.currentTarget.style.color = '#e55a2b';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = '#ff6b35';
                        }}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(attendance.id)}
                        style={{
                          color: '#ef4444',
                          backgroundColor: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '6px',
                          borderRadius: '6px',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.1)';
                          e.currentTarget.style.color = '#dc2626';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.color = '#ef4444';
                        }}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          backdropFilter: 'blur(4px)',
          overflowY: 'auto',
          zIndex: 50,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          paddingTop: '80px',
          paddingBottom: '40px'
        }}>
          <div style={{
            position: 'relative',
            width: '100%',
            maxWidth: '520px',
            margin: '0 20px',
            padding: '32px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            borderRadius: '16px',
            backgroundColor: 'white'
          }}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '24px' }}>
              {editingAttendance ? 'Edit Attendance' : 'Mark Attendance'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Employee *</label>
                  <select
                    required
                    value={formData.employee_id}
                    onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: errors.employee_id ? '2px solid #ef4444' : '1px solid #d1d5db',
                      borderRadius: '10px',
                      fontSize: '14px',
                      background: 'white',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => {
                      if (!errors.employee_id) {
                        e.currentTarget.style.borderColor = '#ff6b35';
                        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)';
                      }
                    }}
                    onBlur={(e) => {
                      if (!errors.employee_id) {
                        e.currentTarget.style.borderColor = '#d1d5db';
                        e.currentTarget.style.boxShadow = 'none';
                      }
                    }}
                  >
                    <option value="">Select Employee</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.first_name} {employee.last_name}
                      </option>
                    ))}
                  </select>
                  {errors.employee_id && (
                    <div style={{ color: '#ef4444', fontSize: '13px', marginTop: '6px', fontWeight: '500' }}>
                      {errors.employee_id}
                    </div>
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: errors.date ? '2px solid #ef4444' : '1px solid #d1d5db',
                      borderRadius: '10px',
                      fontSize: '14px',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => {
                      if (!errors.date) {
                        e.currentTarget.style.borderColor = '#ff6b35';
                        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)';
                      }
                    }}
                    onBlur={(e) => {
                      if (!errors.date) {
                        e.currentTarget.style.borderColor = '#d1d5db';
                        e.currentTarget.style.boxShadow = 'none';
                      }
                    }}
                  />
                  {errors.date && (
                    <div style={{ color: '#ef4444', fontSize: '13px', marginTop: '6px', fontWeight: '500' }}>
                      {errors.date}
                    </div>
                  )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Check In</label>
                    <input
                      type="time"
                      value={formData.check_in}
                      onChange={(e) => setFormData({ ...formData, check_in: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: errors.check_out ? '2px solid #ef4444' : '1px solid #d1d5db',
                        borderRadius: '10px',
                        fontSize: '14px',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => {
                        if (!errors.check_out) {
                          e.currentTarget.style.borderColor = '#ff6b35';
                          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)';
                        }
                      }}
                      onBlur={(e) => {
                        if (!errors.check_out) {
                          e.currentTarget.style.borderColor = '#d1d5db';
                          e.currentTarget.style.boxShadow = 'none';
                        }
                      }}
                    />
                    {errors.check_out && (
                      <div style={{ color: '#ef4444', fontSize: '13px', marginTop: '6px', fontWeight: '500' }}>
                        {errors.check_out}
                      </div>
                    )}
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Check Out</label>
                    <input
                      type="time"
                      value={formData.check_out}
                      onChange={(e) => setFormData({ ...formData, check_out: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: '1px solid #d1d5db',
                        borderRadius: '10px',
                        fontSize: '14px',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => {
                        e.currentTarget.style.borderColor = '#ff6b35';
                        e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)';
                      }}
                      onBlur={(e) => {
                        e.currentTarget.style.borderColor = '#d1d5db';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Status *</label>
                  <select
                    required
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'present' | 'absent' | 'late' | 'half_day' })}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #d1d5db',
                      borderRadius: '10px',
                      fontSize: '14px',
                      background: 'white',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#ff6b35';
                      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#d1d5db';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="late">Late</option>
                    <option value="half_day">Half Day</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>Notes</label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #d1d5db',
                      borderRadius: '10px',
                      fontSize: '14px',
                      resize: 'vertical',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#ff6b35';
                      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255,107,53,0.1)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#d1d5db';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>
              <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: '12px 24px',
                    border: '1px solid #d1d5db',
                    borderRadius: '10px',
                    color: '#374151',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                    e.currentTarget.style.borderColor = '#9ca3af';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'white';
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '12px 24px',
                    borderRadius: '10px',
                    color: 'white',
                    background: 'linear-gradient(135deg,#ff6b35 0%,#ff8c5a 100%)',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    boxShadow: '0 4px 12px rgba(255,107,53,0.3)',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 6px 16px rgba(255,107,53,0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(255,107,53,0.3)';
                  }}
                >
                  {editingAttendance ? 'Update' : 'Mark Attendance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;
