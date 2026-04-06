import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Student, Job } from '../types';
import { Search, Filter, User, GraduationCap, MapPin, Briefcase, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

export function SearchFilter() {
  const [students, setStudents] = useState<Student[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    gender: '',
    batch: '',
    department: '',
    homeDistrict: '',
    sector: '',
  });

  useEffect(() => {
    const studentsUnsubscribe = onSnapshot(
      collection(db, 'students'),
      (snapshot) => {
        setStudents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student)));
        setLoading(false);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'students')
    );

    const jobsUnsubscribe = onSnapshot(
      collection(db, 'jobs'),
      (snapshot) => {
        setJobs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job)));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'jobs')
    );

    return () => {
      studentsUnsubscribe();
      jobsUnsubscribe();
    };
  }, []);

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         student.studentNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesGender = !filters.gender || student.gender === filters.gender;
    const matchesBatch = !filters.batch || student.batch === filters.batch;
    const matchesDept = !filters.department || student.department === filters.department;
    const matchesDistrict = !filters.homeDistrict || student.homeDistrict === filters.homeDistrict;
    
    // Sector filter is tricky because it's in jobs
    const studentJobs = jobs.filter(j => j.studentId === student.id);
    const matchesSector = !filters.sector || studentJobs.some(j => j.sector === filters.sector);

    return matchesSearch && matchesGender && matchesBatch && matchesDept && matchesDistrict && matchesSector;
  });

  // Get unique values for filters
  const batches = Array.from(new Set(students.map(s => s.batch))).sort();
  const departments = Array.from(new Set(students.map(s => s.department))).sort();
  const districts = Array.from(new Set(students.map(s => s.homeDistrict))).sort();
  const sectors = Array.from(new Set(jobs.map(j => j.sector))).sort();

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Search & Filter</h1>
          <p className="text-gray-600">Find students based on various criteria.</p>
        </div>
      </header>

      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or student number..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <select
            value={filters.gender}
            onChange={e => setFilters({ ...filters, gender: e.target.value })}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={filters.batch}
            onChange={e => setFilters({ ...filters, batch: e.target.value })}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Batches</option>
            {batches.map(b => <option key={b} value={b}>{b}</option>)}
          </select>

          <select
            value={filters.department}
            onChange={e => setFilters({ ...filters, department: e.target.value })}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Departments</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          <select
            value={filters.homeDistrict}
            onChange={e => setFilters({ ...filters, homeDistrict: e.target.value })}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Districts</option>
            {districts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          <select
            value={filters.sector}
            onChange={e => setFilters({ ...filters, sector: e.target.value })}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Sectors</option>
            {sectors.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : filteredStudents.length > 0 ? (
          filteredStudents.map(student => (
            <button
              key={student.id}
              onClick={() => navigate(`/student/${student.id}`)}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md hover:border-indigo-100 transition-all text-left group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 font-bold overflow-hidden">
                  {student.imageUrl ? (
                    <img 
                      src={student.imageUrl} 
                      alt={student.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    student.name.charAt(0)
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{student.name}</h3>
                  <p className="text-sm text-gray-500">{student.studentNumber} • Batch {student.batch}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-gray-400" />
                  {student.department}
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  {student.homeDistrict}
                </div>
                {jobs.some(j => j.studentId === student.id) && (
                  <div className="flex items-center gap-1.5 text-green-600 font-medium">
                    <Briefcase className="w-4 h-4" />
                    Employed
                  </div>
                )}
              </div>

              <ChevronRight className="hidden md:block w-5 h-5 text-gray-300 group-hover:text-indigo-400 transition-colors" />
            </button>
          ))
        ) : (
          <div className="bg-white py-12 rounded-xl border border-dashed border-gray-300 text-center">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No students found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
