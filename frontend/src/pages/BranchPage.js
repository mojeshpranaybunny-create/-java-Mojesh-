import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Book } from 'lucide-react';
import api from '../lib/api';
import { toast } from 'sonner';

export default function BranchPage() {
  const { branchId } = useParams();
  const [subjects, setSubjects] = useState([]);
  const [branch, setBranch] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [branchId]);

  const fetchData = async () => {
    try {
      const [branchRes, subjectRes] = await Promise.all([
        api.get('/branches'),
        api.get(`/subjects?branch_id=${branchId}`),
      ]);
      setBranch(branchRes.data.find(b => b.id === branchId));
      setSubjects(subjectRes.data);
    } catch (error) {
      toast.error('Failed to load subjects');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-600 hover:text-primary transition-colors"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-4">
            {branch?.display_name}
          </h1>
          <p className="text-lg text-slate-600">Select a subject to view units and study materials</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subjects.map((subject, index) => (
            <motion.button
              key={subject.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => navigate(`/subject/${subject.id}`)}
              className="group bg-white border-2 border-slate-200 rounded-xl p-6 text-left hover:border-primary hover:shadow-xl transition-all active:scale-98"
              data-testid={`subject-card-${subject.id}`}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-primary transition-colors">
                  <Book className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
                </div>
                <div className="flex-1">
                  {subject.code && (
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      {subject.code}
                    </div>
                  )}
                  <h3 className="text-xl font-display font-semibold text-slate-900 group-hover:text-primary transition-colors">
                    {subject.display_name}
                  </h3>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}