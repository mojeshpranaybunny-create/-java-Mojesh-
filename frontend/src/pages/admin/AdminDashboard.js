import { useEffect, useState } from 'react';
import { useNavigate, Routes, Route } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Calendar,
  GitBranch,
  BookOpen,
  FileText,
  Upload,
  LogOut,
  Plus,
  Trash2,
  GraduationCap,
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';

export default function AdminDashboard() {
  const { isAuthenticated, logout, username } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('years');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-display font-bold text-slate-900">Admin Panel</h2>
              <p className="text-xs text-slate-600">{username}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'years', icon: Calendar, label: 'Years' },
            { id: 'branches', icon: GitBranch, label: 'Branches' },
            { id: 'subjects', icon: BookOpen, label: 'Subjects' },
            { id: 'units', icon: FileText, label: 'Units' },
            { id: 'documents', icon: Upload, label: 'Documents' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === item.id
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              data-testid={`nav-${item.id}`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-all"
            data-testid="logout-button"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {activeTab === 'years' && <YearsManager />}
          {activeTab === 'branches' && <BranchesManager />}
          {activeTab === 'subjects' && <SubjectsManager />}
          {activeTab === 'units' && <UnitsManager />}
          {activeTab === 'documents' && <DocumentsManager />}
        </div>
      </div>
    </div>
  );
}

// Years Manager
function YearsManager() {
  const [years, setYears] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({ name: '', display_name: '', order: 1 });

  useEffect(() => {
    fetchYears();
  }, []);

  const fetchYears = async () => {
    const res = await api.get('/years');
    setYears(res.data);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/years', formData);
      toast.success('Year created');
      setShowDialog(false);
      setFormData({ name: '', display_name: '', order: 1 });
      fetchYears();
    } catch (error) {
      toast.error('Failed to create year');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this year?')) return;
    try {
      await api.delete(`/years/${id}`);
      toast.success('Year deleted');
      fetchYears();
    } catch (error) {
      toast.error('Failed to delete year');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900">Manage Years</h1>
        <Button onClick={() => setShowDialog(true)} data-testid="add-year-button" className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Year
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {years.map((year) => (
          <div key={year.id} className="bg-white border border-slate-200 rounded-xl p-6" data-testid={`year-item-${year.id}`}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-slate-900">{year.display_name}</h3>
                <p className="text-sm text-slate-600">Order: {year.order}</p>
              </div>
              <button
                onClick={() => handleDelete(year.id)}
                className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                data-testid={`delete-year-${year.id}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Year</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., first_year"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Display Name</label>
              <Input
                value={formData.display_name}
                onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                placeholder="e.g., 1st Year"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Order</label>
              <Input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                required
              />
            </div>
            <Button type="submit" className="w-full">Create Year</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Branches Manager
function BranchesManager() {
  const [branches, setBranches] = useState([]);
  const [years, setYears] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    year_id: '',
    name: '',
    display_name: '',
    description: '',
    order: 1,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [branchRes, yearRes] = await Promise.all([api.get('/branches'), api.get('/years')]);
    setBranches(branchRes.data);
    setYears(yearRes.data);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/branches', formData);
      toast.success('Branch created');
      setShowDialog(false);
      setFormData({ year_id: '', name: '', display_name: '', description: '', order: 1 });
      fetchData();
    } catch (error) {
      toast.error('Failed to create branch');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this branch?')) return;
    try {
      await api.delete(`/branches/${id}`);
      toast.success('Branch deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete branch');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900">Manage Branches</h1>
        <Button onClick={() => setShowDialog(true)} data-testid="add-branch-button">
          <Plus className="w-4 h-4 mr-2" /> Add Branch
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {branches.map((branch) => (
          <div key={branch.id} className="bg-white border border-slate-200 rounded-xl p-6" data-testid={`branch-item-${branch.id}`}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-semibold text-slate-900">{branch.display_name}</h3>
                <p className="text-sm text-slate-600">{branch.description}</p>
                <p className="text-xs text-slate-500 mt-1">Order: {branch.order}</p>
              </div>
              <button
                onClick={() => handleDelete(branch.id)}
                className="text-red-600 hover:bg-red-50 p-2 rounded-lg"
                data-testid={`delete-branch-${branch.id}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Branch</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Year</label>
              <Select value={formData.year_id} onValueChange={(val) => setFormData({ ...formData, year_id: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Year" />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year.id} value={year.id}>
                      {year.display_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., CSE"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Display Name</label>
              <Input
                value={formData.display_name}
                onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                placeholder="e.g., Computer Science Engineering"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Order</label>
              <Input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                required
              />
            </div>
            <Button type="submit" className="w-full">Create Branch</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Subjects Manager
function SubjectsManager() {
  const [subjects, setSubjects] = useState([]);
  const [branches, setBranches] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    branch_id: '',
    name: '',
    display_name: '',
    code: '',
    order: 1,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [subjectRes, branchRes] = await Promise.all([api.get('/subjects'), api.get('/branches')]);
    setSubjects(subjectRes.data);
    setBranches(branchRes.data);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/subjects', formData);
      toast.success('Subject created');
      setShowDialog(false);
      setFormData({ branch_id: '', name: '', display_name: '', code: '', order: 1 });
      fetchData();
    } catch (error) {
      toast.error('Failed to create subject');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this subject?')) return;
    try {
      await api.delete(`/subjects/${id}`);
      toast.success('Subject deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete subject');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900">Manage Subjects</h1>
        <Button onClick={() => setShowDialog(true)} data-testid="add-subject-button">
          <Plus className="w-4 h-4 mr-2" /> Add Subject
        </Button>
      </div>

      <div className="space-y-3">
        {subjects.map((subject) => (
          <div key={subject.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between" data-testid={`subject-item-${subject.id}`}>
            <div>
              <h3 className="font-semibold text-slate-900">{subject.display_name}</h3>
              {subject.code && <p className="text-sm text-slate-600">{subject.code}</p>}
            </div>
            <button
              onClick={() => handleDelete(subject.id)}
              className="text-red-600 hover:bg-red-50 p-2 rounded-lg"
              data-testid={`delete-subject-${subject.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Subject</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Branch</label>
              <Select value={formData.branch_id} onValueChange={(val) => setFormData({ ...formData, branch_id: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Branch" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((branch) => (
                    <SelectItem key={branch.id} value={branch.id}>
                      {branch.display_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., mathematics"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Display Name</label>
              <Input
                value={formData.display_name}
                onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                placeholder="e.g., Mathematics"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Code (Optional)</label>
              <Input
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="e.g., MATH101"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Order</label>
              <Input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                required
              />
            </div>
            <Button type="submit" className="w-full">Create Subject</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Units Manager
function UnitsManager() {
  const [units, setUnits] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    subject_id: '',
    name: '',
    display_name: '',
    order: 1,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [unitRes, subjectRes] = await Promise.all([api.get('/units'), api.get('/subjects')]);
    setUnits(unitRes.data);
    setSubjects(subjectRes.data);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/units', formData);
      toast.success('Unit created');
      setShowDialog(false);
      setFormData({ subject_id: '', name: '', display_name: '', order: 1 });
      fetchData();
    } catch (error) {
      toast.error('Failed to create unit');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this unit?')) return;
    try {
      await api.delete(`/units/${id}`);
      toast.success('Unit deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete unit');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900">Manage Units</h1>
        <Button onClick={() => setShowDialog(true)} data-testid="add-unit-button">
          <Plus className="w-4 h-4 mr-2" /> Add Unit
        </Button>
      </div>

      <div className="space-y-3">
        {units.map((unit) => (
          <div key={unit.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between" data-testid={`unit-item-${unit.id}`}>
            <h3 className="font-semibold text-slate-900">{unit.display_name}</h3>
            <button
              onClick={() => handleDelete(unit.id)}
              className="text-red-600 hover:bg-red-50 p-2 rounded-lg"
              data-testid={`delete-unit-${unit.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Unit</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Subject</label>
              <Select value={formData.subject_id} onValueChange={(val) => setFormData({ ...formData, subject_id: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      {subject.display_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., unit_1"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Display Name</label>
              <Input
                value={formData.display_name}
                onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                placeholder="e.g., Unit 1"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Order</label>
              <Input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                required
              />
            </div>
            <Button type="submit" className="w-full">Create Unit</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Documents Manager
function DocumentsManager() {
  const [documents, setDocuments] = useState([]);
  const [units, setUnits] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState({
    unit_id: '',
    title: '',
    type: 'pdf_notes',
    external_url: '',
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [docRes, unitRes] = await Promise.all([api.get('/documents'), api.get('/units')]);
    setDocuments(docRes.data);
    setUnits(unitRes.data);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const formDataObj = new FormData();
      formDataObj.append('unit_id', formData.unit_id);
      formDataObj.append('title', formData.title);
      formDataObj.append('doc_type', formData.type);
      if (formData.external_url) {
        formDataObj.append('external_url', formData.external_url);
      }
      if (file) {
        formDataObj.append('file', file);
      }

      await api.post('/documents', formDataObj, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Document uploaded');
      setShowDialog(false);
      setFormData({ unit_id: '', title: '', type: 'pdf_notes', external_url: '' });
      setFile(null);
      fetchData();
    } catch (error) {
      toast.error('Failed to upload document');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      toast.success('Document deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete document');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold text-slate-900">Manage Documents</h1>
        <Button onClick={() => setShowDialog(true)} data-testid="add-document-button">
          <Plus className="w-4 h-4 mr-2" /> Add Document
        </Button>
      </div>

      <div className="space-y-3">
        {documents.map((doc) => (
          <div key={doc.id} className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between" data-testid={`document-item-${doc.id}`}>
            <div>
              <h3 className="font-semibold text-slate-900">{doc.title}</h3>
              <p className="text-sm text-slate-600">{doc.type}</p>
            </div>
            <button
              onClick={() => handleDelete(doc.id)}
              className="text-red-600 hover:bg-red-50 p-2 rounded-lg"
              data-testid={`delete-document-${doc.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Document</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Unit</label>
              <Select value={formData.unit_id} onValueChange={(val) => setFormData({ ...formData, unit_id: val })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Unit" />
                </SelectTrigger>
                <SelectContent>
                  {units.map((unit) => (
                    <SelectItem key={unit.id} value={unit.id}>
                      {unit.display_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Title</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Chapter 1 Notes"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Type</label>
              <Select value={formData.type} onValueChange={(val) => setFormData({ ...formData, type: val })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf_notes">PDF Notes</SelectItem>
                  <SelectItem value="ppt">PPT</SelectItem>
                  <SelectItem value="question_bank">Question Bank</SelectItem>
                  <SelectItem value="previous_papers">Previous Papers</SelectItem>
                  <SelectItem value="external_link">External Link</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {formData.type === 'external_link' ? (
              <div>
                <label className="block text-sm font-medium mb-2">External URL</label>
                <Input
                  value={formData.external_url}
                  onChange={(e) => setFormData({ ...formData, external_url: e.target.value })}
                  placeholder="https://example.com"
                  required
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium mb-2">Upload File</label>
                <Input type="file" onChange={(e) => setFile(e.target.files[0])} required />
              </div>
            )}
            <Button type="submit" className="w-full">Upload Document</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
