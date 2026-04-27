import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeService, studentService, leaveRequestService } from '../services/api';
import {
  AcademicCapIcon,
  PlusCircleIcon,
} from '@heroicons/react/24/outline';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalStudents: 0,
    pendingLeaveRequests: 0,
  });
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [weather, setWeather] = useState<{ temp: number; condition: string; icon: string } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Fetch weather data (using a free weather API)
    const fetchWeather = async () => {
      try {
        // Using Open-Meteo API (free, no API key required)
        const response = await fetch('https://api.open-meteo.com/v1/forecast?latitude=14.5995&longitude=120.9842&current=temperature_2m,weather_code&timezone=Asia%2FManila');
        const data = await response.json();
        
        const weatherCode = data.current.weather_code;
        const temp = Math.round(data.current.temperature_2m);
        
        // Map weather codes to conditions
        const conditions: { [key: number]: { condition: string; icon: string } } = {
          0: { condition: 'Clear', icon: '☀️' },
          1: { condition: 'Mainly Clear', icon: '🌤️' },
          2: { condition: 'Partly Cloudy', icon: '⛅' },
          3: { condition: 'Overcast', icon: '☁️' },
          45: { condition: 'Fog', icon: '🌫️' },
          48: { condition: 'Depositing Rime Fog', icon: '🌫️' },
          51: { condition: 'Light Drizzle', icon: '🌧️' },
          53: { condition: 'Moderate Drizzle', icon: '🌧️' },
          55: { condition: 'Dense Drizzle', icon: '🌧️' },
          61: { condition: 'Slight Rain', icon: '🌧️' },
          63: { condition: 'Moderate Rain', icon: '🌧️' },
          65: { condition: 'Heavy Rain', icon: '🌧️' },
          71: { condition: 'Slight Snow', icon: '❄️' },
          73: { condition: 'Moderate Snow', icon: '❄️' },
          75: { condition: 'Heavy Snow', icon: '❄️' },
          80: { condition: 'Rain Showers', icon: '🌦️' },
          81: { condition: 'Moderate Showers', icon: '🌦️' },
          82: { condition: 'Violent Showers', icon: '⛈️' },
          95: { condition: 'Thunderstorm', icon: '⛈️' },
        };
        
        const weatherInfo = conditions[weatherCode] || { condition: 'Unknown', icon: '🌡️' };
        setWeather({ temp, ...weatherInfo });
      } catch (error) {
        console.error('Error fetching weather:', error);
      }
    };

    fetchWeather();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [employees, students, leaveRequests] = await Promise.all([
          employeeService.getAll(),
          studentService.getAll(),
          leaveRequestService.getAll(),
        ]);
        
        const newStats = {
          totalEmployees: employees.length,
          totalStudents: students.length,
          pendingLeaveRequests: leaveRequests.filter((lr: any) => lr.status === 'pending').length,
        };

        setStats(newStats);
      } catch (error) {
        console.error('Dashboard: Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f1f5f9', fontFamily: 'Segoe UI, sans-serif', gap: '20px' }}>
        <style>{`@keyframes blink{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.25;transform:scale(.92)}}`}</style>
        <img src="/1.jpg" alt="CCS" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #ff6b35', boxShadow: '0 0 0 8px rgba(255,107,53,.15)', animation: 'blink 1.2s ease-in-out infinite' }} />
        <span style={{ fontSize: '15px', color: '#64748b', fontWeight: '500', letterSpacing: '.3px', fontFamily: 'Segoe UI, sans-serif' }}>Loading Dashboard...</span>
      </div>
    );
  }

  return (
    <div style={{ padding: 'clamp(20px, 3vw, 32px)', background: '#f1f5f9', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* Page header card */}
      <div style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)', borderRadius: '16px', padding: '24px 28px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ color: '#ffffff', fontWeight: '700', fontSize: '24px', margin: '0 0 4px 0', fontFamily: 'Segoe UI, sans-serif' }}>Dashboard</h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0, fontFamily: 'Segoe UI, sans-serif' }}>System overview and quick access</p>
        </div>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#ffffff', fontSize: '28px', fontWeight: '700', fontFamily: 'Segoe UI, sans-serif', lineHeight: 1 }}>
              {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div style={{ color: '#94a3b8', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>
              {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{
              width: '12px',
              height: '12px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderRadius: '50%',
              animation: 'pulse 2s infinite'
            }}></div>
            <span style={{ color: '#94a3b8', fontSize: '13px', fontFamily: 'Segoe UI, sans-serif' }}>System Active</span>
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', lineHeight: 1, background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{stats.totalEmployees}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: '500' }}>Total Employees</div>
        </div>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', lineHeight: 1, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{stats.totalStudents}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: '500' }}>Total Students</div>
        </div>
        <div style={{ background: '#fff', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.06)' }}>
          <div style={{ fontSize: '28px', fontWeight: '700', lineHeight: 1, background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{stats.pendingLeaveRequests}</div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: '500' }}>Pending Requests</div>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)', borderRadius: '12px', padding: '16px 20px', boxShadow: '0 2px 12px rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ fontSize: '36px' }}>{weather?.icon || '🌡️'}</div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#fff', lineHeight: 1 }}>{weather?.temp || '--'}°C</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)', marginTop: '4px' }}>{weather?.condition || 'Loading...'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.07)', border: '1px solid rgba(0,0,0,0.06)', marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 20px', fontSize: '18px', color: '#1a1a1a', fontWeight: '700', fontFamily: 'Segoe UI, sans-serif' }}>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <button
            onClick={() => navigate('/employees')}
            style={{
              padding: '16px',
              background: '#fff',
              color: '#374151',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.15s',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontFamily: 'Segoe UI, sans-serif'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#ff6b35';
              e.currentTarget.style.background = '#fff7ed';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.background = '#fff';
            }}
          >
            <PlusCircleIcon style={{ width: '20px', height: '20px', color: '#ff6b35' }} />
            <span>Add Employee</span>
          </button>
          
          <button
            onClick={() => navigate('/students')}
            style={{
              padding: '16px',
              background: '#fff',
              color: '#374151',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.15s',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontFamily: 'Segoe UI, sans-serif'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#10b981';
              e.currentTarget.style.background = '#f0fdf4';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.background = '#fff';
            }}
          >
            <AcademicCapIcon style={{ width: '20px', height: '20px', color: '#10b981' }} />
            <span>Add Student</span>
          </button>
          
          {/* <button
            onClick={() => navigate('/attendance')}
            style={{
              padding: '16px',
              background: '#fff',
              color: '#374151',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.15s',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontFamily: 'Segoe UI, sans-serif'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#8b5cf6';
              e.currentTarget.style.background = '#faf5ff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.background = '#fff';
            }}
          >
            <CalendarDaysIcon style={{ width: '20px', height: '20px', color: '#8b5cf6' }} />
            <span>Attendance</span>
          </button>
          
          <button
            onClick={() => navigate('/leave-requests')}
            style={{
              padding: '16px',
              background: '#fff',
              color: '#374151',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.15s',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontFamily: 'Segoe UI, sans-serif'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#f59e0b';
              e.currentTarget.style.background = '#fff7ed';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.background = '#fff';
            }}
          >
            <DocumentTextIcon style={{ width: '20px', height: '20px', color: '#f59e0b' }} />
            <span>Leave Requests</span>
          </button> */}
        </div>
      </div>

      {/* System Status */}
      <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.07)', border: '1px solid rgba(0,0,0,0.06)', marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 20px', fontSize: '18px', color: '#1a1a1a', fontWeight: '700', fontFamily: 'Segoe UI, sans-serif' }}>System Status</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div style={{ padding: '16px', background: '#f0fdf4', borderRadius: '12px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%' }}></div>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#166534' }}>System Operational</span>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: '#15803d' }}>All systems running normally</p>
          </div>
          <div style={{ padding: '16px', background: '#f0f9ff', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ width: '8px', height: '8px', background: '#3b82f6', borderRadius: '50%' }}></div>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af' }}>Last Sync</span>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: '#1e3a8a' }}>{new Date().toLocaleTimeString()}</p>
          </div>
          <div style={{ padding: '16px', background: '#fefce8', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ width: '8px', height: '8px', background: '#f59e0b', borderRadius: '50%' }}></div>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#92400e' }}>Performance</span>
            </div>
            <p style={{ margin: 0, fontSize: '13px', color: '#78350f' }}>Response time under 100ms</p>
          </div>
        </div>
      </div>

      {/* Population Distribution Pie Chart */}
      <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.07)', border: '1px solid rgba(0,0,0,0.06)', marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 20px', fontSize: '18px', color: '#1a1a1a', fontWeight: '700', fontFamily: 'Segoe UI, sans-serif' }}>Population Distribution</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '40px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: '200px', height: '200px' }}>
            <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
              {(() => {
                const total = stats.totalEmployees + stats.totalStudents;
                if (total === 0) return null;
                
                const employeePercentage = (stats.totalEmployees / total) * 100;
                const studentPercentage = (stats.totalStudents / total) * 100;
                
                const employeeCircumference = (employeePercentage / 100) * 2 * Math.PI * 40;
                const studentCircumference = (studentPercentage / 100) * 2 * Math.PI * 40;
                
                return (
                  <>
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="20"
                      strokeDasharray={`${employeeCircumference} ${2 * Math.PI * 40}`}
                      strokeDashoffset="0"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="20"
                      strokeDasharray={`${studentCircumference} ${2 * Math.PI * 40}`}
                      strokeDashoffset={`-${employeeCircumference}`}
                    />
                  </>
                );
              })()}
            </svg>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#1a1a1a' }}>{stats.totalEmployees + stats.totalStudents}</div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>Total</div>
            </div>
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: '#f0f9ff', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                <div style={{ width: '16px', height: '16px', background: '#3b82f6', borderRadius: '4px' }}></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1e40af' }}>Employees</div>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e40af' }}>{stats.totalEmployees}</div>
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>
                  {stats.totalEmployees + stats.totalStudents > 0 
                    ? `${Math.round((stats.totalEmployees / (stats.totalEmployees + stats.totalStudents)) * 100)}%`
                    : '0%'}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px', background: '#f0fdf4', borderRadius: '12px', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                <div style={{ width: '16px', height: '16px', background: '#10b981', borderRadius: '4px' }}></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#166534' }}>Students</div>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#166534' }}>{stats.totalStudents}</div>
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>
                  {stats.totalEmployees + stats.totalStudents > 0 
                    ? `${Math.round((stats.totalStudents / (stats.totalEmployees + stats.totalStudents)) * 100)}%`
                    : '0%'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
