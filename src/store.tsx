import React, { createContext, useContext, useState, useEffect } from 'react';
import { Student, AttendanceRecord, ActivityLog, User } from './types';
import { Toast, ToastType } from './components/ui/toast';
import { collection, doc, setDoc, deleteDoc, onSnapshot, query, where, getDocs, writeBatch, getDoc, updateDoc } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { db, auth } from './lib/firebase';

interface ToastState {
  message: string;
  type: ToastType;
}

interface AppState {
  user: User | null;
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  activityLogs: ActivityLog[];
  login: (email: string, name: string) => void;
  logout: () => void;
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  saveAttendance: (record: Omit<AttendanceRecord, 'id' | 'timestamp'>) => void;
  addActivity: (action: string, details: string, type: ActivityLog['type']) => void;
  showToast: (message: string, type: ToastType) => void;
  isLoading: boolean;
}

const AppContext = createContext<AppState | undefined>(undefined);

const initialStudents: Student[] = [
  { id: '1', rollNo: '01', name: 'Sakshi Varma' },
  { id: '2', rollNo: '02', name: 'Manshi Pathak' },
  { id: '3', rollNo: '03', name: 'Baby Gupta' },
  { id: '4', rollNo: '04', name: 'Anuj Kushawa' },
  { id: '5', rollNo: '05', name: 'Jitendra Kumar' },
  { id: '6', rollNo: '06', name: 'Asish Kumar Nishad' },
  { id: '7', rollNo: '07', name: 'Rohit Kumar Rai' },
  { id: '8', rollNo: '08', name: 'Pankaj Kumar' },
  { id: '9', rollNo: '09', name: 'Anil Kumar' },
  { id: '10', rollNo: '10', name: 'Amit Kumar' },
  { id: '11', rollNo: '11', name: 'Akash Bharti' },
  { id: '12', rollNo: '12', name: 'Vivek Gupta' },
  { id: '13', rollNo: '13', name: 'Vineet Kumar Maurya' },
  { id: '14', rollNo: '14', name: 'Vinay Kumar Maurya' },
  { id: '15', rollNo: '15', name: 'Akash Paswan' },
  { id: '16', rollNo: '16', name: 'Pradeep Gond' },
  { id: '17', rollNo: '17', name: 'Prithvi Raj Chauhan' },
  { id: '18', rollNo: '18', name: 'Gaurav Verma' },
  { id: '19', rollNo: '19', name: 'Arbaj Ansari' },
  { id: '20', rollNo: '20', name: 'Manish' },
  { id: '21', rollNo: '21', name: 'Prashant Paswan' },
  { id: '22', rollNo: '22', name: 'Karthikey Shukla' },
  { id: '23', rollNo: '23', name: 'Sangam Rao' },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Monitor Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const email = firebaseUser.email || '';
        
        // Fetch or create auth settings document
        const authDocRef = doc(db, 'appSettings', 'auth');
        let allowedList: string[] = [];
        
        try {
          const authDoc = await getDoc(authDocRef);
          if (authDoc.exists()) {
            allowedList = authDoc.data().allowed || [];
          } else {
            // First ever login becomes the first allowed email
            allowedList = [email];
            await setDoc(authDocRef, { allowed: allowedList });
          }
          
          if (!allowedList.includes(email)) {
            if (allowedList.length < 2) {
              // Add the new email as the second allowed user
              allowedList.push(email);
              await updateDoc(authDocRef, { allowed: allowedList });
            } else {
              // Limit reached! Not allowed.
              await signOut(auth);
              setUser(null);
              setFirebaseUid(null);
              setToast({ message: 'Login limit reached. Only 2 authorized CRs allowed.', type: 'error' });
              return;
            }
          }
          
          setUser({ email: email, name: 'Admin/CR' });
          setFirebaseUid(firebaseUser.uid);
        } catch (error) {
          console.error("Auth rule error:", error);
          await signOut(auth);
          setUser(null);
          setFirebaseUid(null);
        }
      } else {
        setUser(null);
        setFirebaseUid(null);
        setStudents([]);
        setAttendanceRecords([]);
        setActivityLogs([]);
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch Firestore Data when authenticated
  useEffect(() => {
    if (!firebaseUid) return;

    let unsubStudents: () => void;
    let unsubRecords: () => void;
    let unsubLogs: () => void;

    const setupData = async () => {
      setIsLoading(true);
      try {
        // Students
        const qStudents = query(collection(db, 'students'), where('userId', '==', firebaseUid));
        
        // Initial setup for students if empty
        const snapshot = await getDocs(qStudents);
        if (snapshot.empty) {
          const batch = writeBatch(db);
          initialStudents.forEach((student) => {
            const docRef = doc(collection(db, 'students'));
            batch.set(docRef, { ...student, id: docRef.id, userId: firebaseUid });
          });
          await batch.commit();
        }

        unsubStudents = onSnapshot(qStudents, (snap) => {
          const data = snap.docs.map(doc => doc.data() as Student);
          // Sort by rollNo natively since they are strings like "01", "02"
          data.sort((a, b) => parseInt(a.rollNo) - parseInt(b.rollNo));
          setStudents(data);
        });

        // Attendance Records
        const qRecords = query(collection(db, 'attendanceRecords'), where('userId', '==', firebaseUid));
        unsubRecords = onSnapshot(qRecords, (snap) => {
          const data = snap.docs.map(doc => doc.data() as AttendanceRecord);
          data.sort((a, b) => b.timestamp - a.timestamp);
          setAttendanceRecords(data);
        });

        // Activity Logs
        const qLogs = query(collection(db, 'activityLogs'), where('userId', '==', firebaseUid));
        unsubLogs = onSnapshot(qLogs, (snap) => {
          const data = snap.docs.map(doc => doc.data() as ActivityLog);
          data.sort((a, b) => b.timestamp - a.timestamp);
          setActivityLogs(data);
        });
      } catch (error) {
        console.error("Error setting up listeners:", error);
      } finally {
        setIsLoading(false);
      }
    };

    setupData();

    return () => {
      if (unsubStudents) unsubStudents();
      if (unsubRecords) unsubRecords();
      if (unsubLogs) unsubLogs();
    };
  }, [firebaseUid]);

  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type });
  };

  const login = (email: string, name: string) => {
    // This function will now be handled internally in Login.tsx
    // However, keeping this signature for AppContext completeness
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Error signing out', error);
    }
  };

  const addStudent = async (student: Omit<Student, 'id'>) => {
    if (!firebaseUid) return;
    
    // Auto-calculate the next SR No based on current length
    const nextRollNo = (students.length + 1).toString().padStart(2, '0');

    const docRef = doc(collection(db, 'students'));
    const newStudent = { ...student, rollNo: nextRollNo, id: docRef.id, userId: firebaseUid };
    await setDoc(docRef, newStudent);
    
    addActivity('Student added', `SR No. ${nextRollNo} — ${student.name}`, 'success');
  };

  const updateStudent = async (updatedStudent: Student) => {
    if (!firebaseUid) return;
    const docRef = doc(db, 'students', updatedStudent.id);
    await setDoc(docRef, { ...updatedStudent, userId: firebaseUid });
    addActivity('Student updated', `SR No. ${updatedStudent.rollNo} — ${updatedStudent.name}`, 'info');
  };

  const deleteStudent = async (id: string) => {
    if (!firebaseUid) return;
    const student = students.find(s => s.id === id);
    if (student) {
      const deletedRollNo = parseInt(student.rollNo);
      const batch = writeBatch(db);
      
      // Delete the selected student
      batch.delete(doc(db, 'students', id));
      
      // Shift all students that have a higher SR No. down by 1
      students.forEach(s => {
        const currentRollNo = parseInt(s.rollNo);
        if (currentRollNo > deletedRollNo) {
          const newRollNoStr = (currentRollNo - 1).toString().padStart(2, '0');
          batch.update(doc(db, 'students', s.id), { rollNo: newRollNoStr });
        }
      });
      
      await batch.commit();
      addActivity('Student removed', `SR No. ${student.rollNo} — ${student.name}`, 'info');
    }
  };

  const saveAttendance = async (record: Omit<AttendanceRecord, 'id' | 'timestamp'>) => {
    if (!firebaseUid) return;
    const docRef = doc(collection(db, 'attendanceRecords'));
    const newRecord = { ...record, id: docRef.id, timestamp: Date.now(), userId: firebaseUid };
    await setDoc(docRef, newRecord);
    addActivity('Attendance saved', `Attendance saved for: ${record.subject}`, 'success');
  };

  const addActivity = async (action: string, details: string, type: ActivityLog['type']) => {
    if (!firebaseUid) return;
    const docRef = doc(collection(db, 'activityLogs'));
    const log = { id: docRef.id, action, timestamp: Date.now(), details, type, userId: firebaseUid };
    await setDoc(docRef, log);
  };

  return (
    <AppContext.Provider value={{
      user, students, attendanceRecords, activityLogs,
      login, logout, addStudent, updateStudent, deleteStudent, saveAttendance, addActivity, showToast, isLoading
    }}>
      {children}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
};
