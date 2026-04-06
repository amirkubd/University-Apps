import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, onSnapshot, deleteDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Student, Job } from '../types';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Briefcase, 
  GraduationCap, 
  Calendar, 
  MapPin, 
  User,
  Plus,
  Building2,
  Clock
} from 'lucide-react';
import { format } from 'date-fns';

export function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const studentUnsubscribe = onSnapshot(
      doc(db, 'students', id),
      (docSnap) => {
        if (docSnap.exists()) {
          setStudent({ id: docSnap.id, ...docSnap.data() } as Student);
        } else {
          navigate('/search');
        }
        setLoading(false);
      },
      (error) => handleFirestoreError(error, OperationType.GET, `students/${id}`)
    );

    const jobsQuery = query(collection(db, 'jobs'), where('studentId', '==', id));
    const jobsUnsubscribe = onSnapshot(
      jobsQuery,
      (snapshot) => {
        const jobsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job));
        setJobs(jobsData.sort((a, b) => new Date(b.joiningDate).getTime() - new Date(a.joiningDate).getTime()));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'jobs')
    );

    return () => {
      studentUnsubscribe();
      jobsUnsubscribe();
    };
  }, [id, navigate]);

  const handleDeleteStudent = async () => {
    if (!id || !window.confirm('Are you sure you want to delete this student and all their job records?')) return;
    try {
      // Delete all jobs first
      for (const job of jobs) {
        await deleteDoc(doc(db, 'jobs', job.id!));
      }
      await deleteDoc(doc(db, 'students', id));
      navigate('/search');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `students/${id}`);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!window.confirm('Are you sure you want to delete this job record?')) return;
    try {
      await deleteDoc(doc(db, 'jobs', jobId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `jobs/${jobId}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!student) return null;

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>
        <div className="flex gap-3">
          <Link
            to={`/student/edit/${student.id}`}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Edit className="w-4 h-4" />
            Edit Profile
          </Link>
          <button
            onClick={handleDeleteStudent}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-100 rounded-lg text-sm font-medium text-red-600 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Profile Header */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="w-24 h-24 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 text-3xl font-bold overflow-hidden">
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
          <div className="flex-1 space-y-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{student.name}</h1>
              <p className="text-gray-500 font-medium">Student ID: {student.studentNumber}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8">
              <div className="flex items-center gap-3 text-gray-600">
                <GraduationCap className="w-5 h-5 text-indigo-500" />
                <span>{student.department} • Batch {student.batch}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <User className="w-5 h-5 text-indigo-500" />
                <span>{student.gender}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <Calendar className="w-5 h-5 text-indigo-500" />
                <span>Born: {format(new Date(student.dob), 'PPP')}</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <MapPin className="w-5 h-5 text-indigo-500" />
                <span>Home: {student.homeDistrict}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Job History */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-600" />
            Career Progression
          </h2>
          <Link
            to={`/job/new?studentId=${student.id}`}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Job Record
          </Link>
        </div>

        <div className="space-y-4">
          {jobs.length > 0 ? (
            jobs.map((job, index) => (
              <div 
                key={job.id} 
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden group"
              >
                {index === 0 && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-green-500" title="Current/Latest Job" />
                )}
                
                <div className="flex-1 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{job.designation}</h3>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-indigo-600 font-semibold">
                          <Building2 className="w-4 h-4" />
                          {job.companyName}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link
                        to={`/job/edit/${job.id}`}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDeleteJob(job.id!)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      Joined: {format(new Date(job.joiningDate), 'MMMM yyyy')}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="px-2 py-0.5 bg-gray-100 rounded text-xs font-bold uppercase tracking-wider text-gray-500">
                        {job.sector}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-gray-50 py-12 rounded-xl border border-dashed border-gray-300 text-center">
              <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No career records found for this student.</p>
              <Link
                to={`/job/new?studentId=${student.id}`}
                className="text-indigo-600 font-medium hover:underline mt-2 inline-block"
              >
                Add the first job record
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
