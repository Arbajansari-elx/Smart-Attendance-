import React, { useState } from 'react';
import { useAppContext } from '@/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { Student } from '@/types';
import { Pencil, UserPlus, Trash2 } from 'lucide-react';

export function Students() {
  const { students, addStudent, updateStudent, deleteStudent, showToast } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  
  const [rollNo, setRollNo] = useState('');
  const [name, setName] = useState('');

  const openAddModal = () => {
    setEditingStudent(null);
    const nextSrNo = (students.length + 1).toString().padStart(2, '0');
    setRollNo(nextSrNo);
    setName('');
    setIsModalOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setRollNo(student.rollNo);
    setName(student.name);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Student Name is required', 'error');
      return;
    }

    if (editingStudent) {
      // In edit mode, we preserve their current SR No
      updateStudent({ ...editingStudent, name });
      showToast('Student updated successfully', 'success');
    } else {
      // In add mode, rollNo will be safely auto-calculated by store.tsx
      addStudent({ rollNo: '', name });
      showToast('Student added successfully', 'success');
    }
    setIsModalOpen(false);
  };

  const requestDelete = (student: Student) => {
    setStudentToDelete(student);
  };

  const confirmDelete = () => {
    if (studentToDelete) {
      deleteStudent(studentToDelete.id);
      showToast('Student removed successfully', 'success');
      setStudentToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">Student Management</h2>
        </div>
        <Button onClick={openAddModal}>
          + ADD STUDENT
        </Button>
      </div>

      <Card className="min-h-[500px]">
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>Class Roster</CardTitle>
          <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-1 rounded">Total: {students.length}</span>
        </CardHeader>
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase w-20">SR.</th>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase">Student Name</th>
                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase text-right w-40">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-8 text-center text-slate-500">
                    <p className="font-bold uppercase text-xs">No students added</p>
                    <p className="text-[10px] mt-1">Add students to begin taking attendance.</p>
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm text-slate-500 font-medium">{student.rollNo}</td>
                    <td className="px-6 py-3 text-sm font-semibold text-slate-800 uppercase">{student.name}</td>
                    <td className="px-6 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEditModal(student)}>
                          Edit
                        </Button>
                        <Button variant="danger" size="icon" className="h-8 w-8 text-xs" onClick={() => requestDelete(student)}>
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={!!studentToDelete}
        onClose={() => setStudentToDelete(null)}
        title="Confirm Deletion"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to remove <strong>{studentToDelete?.name}</strong> from the roster? This action cannot be undone.
          </p>
          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <Button variant="danger" onClick={confirmDelete} className="flex-1">
              Delete Student
            </Button>
            <Button variant="outline" onClick={() => setStudentToDelete(null)} className="flex-1">
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingStudent ? 'Edit Student' : 'Add Student'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rollNo">SR No. (Auto-assigned)</Label>
            <Input 
              id="rollNo" 
              placeholder="e.g. 01" 
              value={rollNo}
              disabled
              className="bg-gray-100 cursor-not-allowed"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Student Name</Label>
            <Input 
              id="name" 
              placeholder="e.g. Rahul Kumar" 
              value={name}
              onChange={e => setName(e.target.value)}
              autoFocus
            />
          </div>
          <div className="flex gap-3 pt-4 border-t border-slate-100">
            <Button type="submit" className="flex-1">
              {editingStudent ? 'Save Changes' : 'Save Student'}
            </Button>
            <Button type="button" variant="outline" className="flex-1" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
