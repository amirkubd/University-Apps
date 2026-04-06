import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, User, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { StudentForm } from './components/StudentForm';
import { JobForm } from './components/JobForm';
import { SearchFilter } from './components/SearchFilter';
import { StudentDetails } from './components/StudentDetails';
import { LogIn, GraduationCap } from 'lucide-react';

import { AuthPage } from './components/AuthPage';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './lib/firebase';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Check if user has a profile
        const profileDoc = await getDoc(doc(db, 'users', user.uid));
        setHasProfile(profileDoc.exists());
      } else {
        setHasProfile(false);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  // If user is logged in but has no profile (e.g. Google login for first time)
  // For now, we'll just let them in, but in a real app we'd force profile completion.
  // Given the user request, the primary flow is the registration form.

  return (
    <ErrorBoundary>
      <Router>
        <Layout user={user}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/student/new" element={<StudentForm />} />
            <Route path="/student/edit/:id" element={<StudentForm />} />
            <Route path="/student/:id" element={<StudentDetails />} />
            <Route path="/job/new" element={<JobForm />} />
            <Route path="/job/edit/:id" element={<JobForm />} />
            <Route path="/search" element={<SearchFilter />} />
          </Routes>
        </Layout>
      </Router>
    </ErrorBoundary>
  );
}
