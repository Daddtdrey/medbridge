'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../utils/supabaseClient';
import AuthForm from '../components/AuthForm';
import DoctorPrescription from '../components/DoctorPrescription';
import VerifyPrescription from '../components/VerifyPrescription';
import ChatWindow from '../components/ChatWindow';
import { 
  Bell, 
  Calendar, 
  Search, 
  MessageCircle, 
  Moon, 
  Sun, 
  LogOut, 
  User as UserIcon,
  Stethoscope,
  Activity,
  ChevronRight,
  X
} from 'lucide-react';

// --- CONFIGURATION ---
// PASTE YOUR IDs HERE!
const DEMO_DOCTOR_ID = "PASTE_DOCTOR_ID_HERE";
const DEMO_PATIENT_ID = "PASTE_PATIENT_ID_HERE";
// ---------------------

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  
  // UI States
  const [darkMode, setDarkMode] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [activeTab, setActiveTab] = useState('home'); // 'home', 'calendar', 'notifications'

  useEffect(() => {
    // 1. Check Session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchRole(session.user.id);
      else setLoading(false);
    });

    // 2. Auth Listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchRole(session.user.id);
      else {
        setRole(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchRole = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (data) setRole(data.role);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setRole(null);
    setShowProfileMenu(false);
  };

  // Helper to connect Doctor <-> Patient
  const getTargetId = () => {
    if (role === 'doctor') return DEMO_PATIENT_ID;
    if (role === 'patient') return DEMO_DOCTOR_ID;
    return "";
  };

  // Toggle Dark Mode Class
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-purple-50">
      <div className="animate-pulse text-purple-600 font-bold text-xl">Loading MedBridge...</div>
    </div>
  );

  // --- LOGIN SCREEN (Clean & Centered) ---
  if (!session) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-gradient-to-br from-purple-50 to-white">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-purple-700 tracking-tight">MedBridge</h1>
            <p className="text-gray-500 mt-2">Healthcare on the Blockchain</p>
          </div>
          <AuthForm />
        </div>
      </main>
    );
  }

  // --- MAIN APP UI ---
  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      
      {/* MOBILE CONTAINER (Simulates a phone app) */}
      <div className="max-w-md mx-auto min-h-screen bg-white dark:bg-gray-900 shadow-2xl overflow-hidden relative flex flex-col">
        
        {/* 1. HEADER */}
        <header className="px-6 pt-12 pb-6 bg-gradient-to-r from-purple-100 to-white dark:from-gray-800 dark:to-gray-900">
          <div className="flex justify-between items-center">
            
            {/* User Profile (Clickable) */}
            <div 
              className="flex items-center gap-3 cursor-pointer" 
              onClick={() => setShowProfileMenu(!showProfileMenu)}
            >
              <div className="h-12 w-12 rounded-full bg-purple-200 border-2 border-white dark:border-gray-700 flex items-center justify-center overflow-hidden">
                 {/* Placeholder Avatar */}
                 <UserIcon className="text-purple-600 w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Good Morning 👋</p>
                <h2 className="text-lg font-bold text-gray-800 dark:text-white capitalize">
                  {session.user.email?.split('@')[0]}
                </h2>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex gap-3">
              <button onClick={toggleDarkMode} className="p-2 rounded-full bg-white dark:bg-gray-800 shadow-sm">
                {darkMode ? <Sun size={20} className="text-yellow-400"/> : <Moon size={20} className="text-gray-600"/>}
              </button>
              <button className="p-2 rounded-full bg-white dark:bg-gray-800 shadow-sm relative">
                <Bell size={20} className="text-gray-600 dark:text-gray-300" />
                <span className="absolute top-0 right-0 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white dark:border-gray-800"></span>
              </button>
            </div>
          </div>

          {/* Profile Dropdown Menu */}
          {showProfileMenu && (
            <div className="absolute top-24 left-6 z-20 bg-white dark:bg-gray-800 rounded-xl shadow-xl p-4 w-48 border border-gray-100 dark:border-gray-700 animate-in fade-in slide-in-from-top-2">
              <div className="text-xs text-gray-400 mb-2 uppercase tracking-wider">Account</div>
              <div className="text-sm font-medium text-purple-600 mb-4 bg-purple-50 dark:bg-gray-700 p-2 rounded">
                Role: {role?.toUpperCase()}
              </div>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 text-red-500 hover:text-red-600 text-sm w-full"
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}

          {/* Search Bar (Visual Only) */}
          <div className="mt-6 relative">
            <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search doctor, medicines..." 
              className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white dark:bg-gray-800 border-none shadow-sm text-sm focus:ring-2 focus:ring-purple-500 dark:text-white"
            />
          </div>
        </header>

        {/* 2. MAIN SCROLLABLE CONTENT */}
        <div className="flex-1 overflow-y-auto px-6 pb-24 scroll-smooth">
          
          {/* Categories / Pills */}
          <div className="flex gap-3 overflow-x-auto no-scrollbar py-4">
            {['Specialist', 'Labs & Test', 'Online Consult', 'Pharmacy'].map((item, i) => (
              <button key={i} className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                i === 0 
                  ? 'bg-purple-600 text-white shadow-purple-200 shadow-lg' 
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-100 dark:border-gray-700'
              }`}>
                {item}
              </button>
            ))}
          </div>

          {/* DYNAMIC DASHBOARD CONTENT BASED ON ROLE */}
          
          {/* --- DOCTOR VIEW --- */}
          {role === 'doctor' && (
            <div className="space-y-6 mt-2">
              <div className="bg-purple-50 dark:bg-gray-800/50 p-6 rounded-3xl border border-purple-100 dark:border-gray-700">
                 <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Issue Prescription</h3>
                 <p className="text-sm text-gray-500 mb-4">Securely stamp new records to the blockchain.</p>
                 <DoctorPrescription />
              </div>

              <div className="flex justify-between items-end">
                <h3 className="font-bold text-lg dark:text-white">Recent Patients</h3>
                <span className="text-purple-600 text-sm font-medium">See all</span>
              </div>
              
              {/* Dummy Patient List */}
              {[1, 2].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-50 dark:border-gray-700 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                      {i === 0 ? 'JD' : 'AS'}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 dark:text-white">{i === 0 ? 'John Doe' : 'Alice Smith'}</h4>
                      <p className="text-xs text-gray-400">General Checkup</p>
                    </div>
                  </div>
                  <ChevronRight className="text-gray-300" />
                </div>
              ))}
            </div>
          )}

          {/* --- PATIENT VIEW --- */}
          {role === 'patient' && (
            <div className="space-y-6 mt-2">
              
              {/* Verification Card */}
              <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-4">
                   <div className="p-2 bg-green-100 rounded-lg text-green-600"><Activity size={20}/></div>
                   <h3 className="font-bold text-gray-800 dark:text-white">Verify Records</h3>
                </div>
                <VerifyPrescription />
              </div>

              {/* Top Doctors Section (Visual Only) */}
              <div className="flex justify-between items-end">
                <h3 className="font-bold text-lg dark:text-white">Top Doctors</h3>
                <span className="text-purple-600 text-sm font-medium">See all</span>
              </div>

              {/* Doctor Cards (Matches your image) */}
              <div className="space-y-4">
                 <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm flex gap-4">
                    <div className="w-20 h-20 bg-gray-200 rounded-xl overflow-hidden">
                      {/* Using a placeholder image service */}
                      <img src="https://ui-avatars.com/api/?name=Dr+Omara&background=random" alt="Dr" className="w-full h-full object-cover"/>
                    </div>
                    <div className="flex-1">
                       <h4 className="font-bold text-lg dark:text-white">Dr. Omara</h4>
                       <p className="text-purple-600 text-xs font-medium bg-purple-50 dark:bg-purple-900/30 w-max px-2 py-1 rounded mb-2">Orthopedic Specialist</p>
                       <div className="flex items-center justify-between">
                         <div className="flex items-center gap-1 text-yellow-500 text-sm">
                           <span>★ 4.8</span>
                           <span className="text-gray-300 text-xs">(120 Reviews)</span>
                         </div>
                         <button className="text-purple-600 font-bold text-sm">Book</button>
                       </div>
                    </div>
                 </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. FLOATING CHAT BUTTON */}
        <div className="absolute bottom-24 right-6 z-30">
          <button 
            onClick={() => setShowChat(!showChat)}
            className="h-14 w-14 rounded-full bg-purple-600 text-white shadow-lg shadow-purple-300 flex items-center justify-center hover:bg-purple-700 transition-transform hover:scale-105"
          >
             {showChat ? <X size={24} /> : <MessageCircle size={24} />}
          </button>
        </div>

        {/* CHAT MODAL OVERLAY */}
        {showChat && (
          <div className="absolute bottom-40 right-6 left-6 z-40 animate-in slide-in-from-bottom-5">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
               <div className="bg-purple-600 p-4 text-white flex justify-between items-center">
                 <div className="flex items-center gap-2">
                   <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                   <span className="font-bold text-sm">Live Support</span>
                 </div>
               </div>
               {/* Reuse your existing Chat Logic */}
               <ChatWindow currentUserId={session.user.id} targetUserId={getTargetId()} />
            </div>
          </div>
        )}

        {/* 4. BOTTOM NAVIGATION (Visual only mostly) */}
        <div className="absolute bottom-0 w-full bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 py-4 px-8 flex justify-between items-center z-20">
           <button 
             onClick={() => setActiveTab('home')}
             className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-purple-600' : 'text-gray-400'}`}
           >
             <div className="p-1"><div className="w-6 h-6"><div className="w-full h-full border-2 border-current rounded-lg border-b-0 border-r-0 transform rotate-45 translate-y-1"></div></div></div> {/* Custom Home Icon or Lucide */}
             <span className="text-[10px] font-medium">Home</span>
           </button>
           
           <button 
             onClick={() => setActiveTab('calendar')}
             className={`flex flex-col items-center gap-1 ${activeTab === 'calendar' ? 'text-purple-600' : 'text-gray-400'}`}
           >
             <Calendar size={24} />
             <span className="text-[10px] font-medium">Schedule</span>
           </button>

           <button 
             onClick={() => setActiveTab('notifications')}
             className={`flex flex-col items-center gap-1 ${activeTab === 'notifications' ? 'text-purple-600' : 'text-gray-400'}`}
           >
             <Bell size={24} />
             <span className="text-[10px] font-medium">Alerts</span>
           </button>
           
           <button className="flex flex-col items-center gap-1 text-gray-400">
             <UserIcon size={24} />
             <span className="text-[10px] font-medium">Profile</span>
           </button>
        </div>

      </div>
    </div>
  );
}