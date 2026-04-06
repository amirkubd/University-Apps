import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Student, Job, DashboardStats } from '../types';
import { Users, Briefcase, TrendingUp, MapPin, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    totalJobs: 0,
    sectorBreakdown: {},
    departmentBreakdown: {},
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const studentsUnsubscribe = onSnapshot(
      collection(db, 'students'),
      (snapshot) => {
        const students = snapshot.docs.map(doc => doc.data() as Student);
        const deptBreakdown: Record<string, number> = {};
        students.forEach(s => {
          deptBreakdown[s.department] = (deptBreakdown[s.department] || 0) + 1;
        });
        
        setStats(prev => ({
          ...prev,
          totalStudents: snapshot.size,
          departmentBreakdown: deptBreakdown,
        }));
        setLoading(false);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'students')
    );

    const jobsUnsubscribe = onSnapshot(
      collection(db, 'jobs'),
      (snapshot) => {
        const jobs = snapshot.docs.map(doc => doc.data() as Job);
        const sectorBreakdown: Record<string, number> = {};
        jobs.forEach(j => {
          sectorBreakdown[j.sector] = (sectorBreakdown[j.sector] || 0) + 1;
        });

        setStats(prev => ({
          ...prev,
          totalJobs: snapshot.size,
          sectorBreakdown: sectorBreakdown,
        }));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'jobs')
    );

    return () => {
      studentsUnsubscribe();
      jobsUnsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const statCards = [
    { 
      label: 'Total Students', 
      value: stats.totalStudents, 
      icon: Users, 
      color: 'bg-blue-500',
      action: () => navigate('/search')
    },
    { 
      label: 'Total Job Records', 
      value: stats.totalJobs, 
      icon: Briefcase, 
      color: 'bg-green-500',
      action: () => navigate('/search')
    },
    { 
      label: 'Active Sectors', 
      value: Object.keys(stats.sectorBreakdown).length, 
      icon: TrendingUp, 
      color: 'bg-purple-500',
      action: () => navigate('/search')
    },
    { 
      label: 'Departments', 
      value: Object.keys(stats.departmentBreakdown).length, 
      icon: GraduationCap, 
      color: 'bg-orange-500',
      action: () => navigate('/search')
    },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Summary</h1>
        <p className="text-gray-600">Overview of student records and career progression.</p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <button
            key={card.label}
            onClick={card.action}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow text-left group"
          >
            <div className={`${card.color} p-3 rounded-lg text-white group-hover:scale-110 transition-transform`}>
              <card.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{card.label}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Department Breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-indigo-600" />
            Students by Department
          </h2>
          <div className="space-y-4">
            {Object.entries(stats.departmentBreakdown).length > 0 ? (
              Object.entries(stats.departmentBreakdown).map(([dept, count]) => (
                <div key={dept}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{dept}</span>
                    <span className="text-gray-500">{count as number} students</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div 
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-1000" 
                      style={{ width: `${((count as number) / stats.totalStudents) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No data available</p>
            )}
          </div>
        </div>

        {/* Sector Breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-600" />
            Employment Sectors
          </h2>
          <div className="space-y-4">
            {Object.entries(stats.sectorBreakdown).length > 0 ? (
              Object.entries(stats.sectorBreakdown).map(([sector, count]) => (
                <div key={sector}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{sector}</span>
                    <span className="text-gray-500">{count as number} records</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-1000" 
                      style={{ width: `${((count as number) / stats.totalJobs) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No data available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
