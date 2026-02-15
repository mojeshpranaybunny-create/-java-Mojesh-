import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Cpu, Brain, Zap, Layers } from 'lucide-react';
import api from '../lib/api';
import { toast } from 'sonner';

const branchIcons = {
  CSE: Cpu,
  AIML: Brain,
  IT: Zap,
  ECE: Layers,
  EEE: Layers,
};

export default function YearPage() {
  const { yearId } = useParams();
  const [branches, setBranches] = useState([]);
  const [year, setYear] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [yearId]);

  const fetchData = async () => {
    try {
      const [yearRes, branchRes] = await Promise.all([
        api.get('/years'),
        api.get(`/branches?year_id=${yearId}`),
      ]);
      setYear(yearRes.data.find(y => y.id === yearId));
      setBranches(branchRes.data);
    } catch (error) {
      toast.error('Failed to load branches');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-600 hover:text-primary transition-colors"
            data-testid="back-button"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Home</span>
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-4">
            {year?.display_name}
          </h1>
          <p className="text-lg text-slate-600">Select your branch to view subjects and materials</p>
        </motion.div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {branches.map((branch, index) => {
            const Icon = branchIcons[branch.name] || Cpu;
            return (
              <motion.button
                key={branch.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => navigate(`/branch/${branch.id}`)}
                className="group bg-white border-2 border-slate-200 rounded-xl p-8 text-left hover:border-primary hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 active:scale-95"
                data-testid={`branch-card-${branch.name}`}
              >
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary group-hover:scale-110 transition-all">
                  <Icon className="w-7 h-7 text-primary group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-2xl font-display font-semibold text-slate-900 mb-2">
                  {branch.display_name}
                </h3>
                {branch.description && (
                  <p className="text-slate-600 mb-4">{branch.description}</p>
                )}
                <div className="text-sm text-primary font-medium group-hover:translate-x-2 transition-transform inline-block">
                  View Subjects →
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}