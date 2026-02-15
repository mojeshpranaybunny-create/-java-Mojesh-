import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText } from 'lucide-react';
import api from '../lib/api';
import { toast } from 'sonner';

export default function SubjectPage() {
  const { subjectId } = useParams();
  const [units, setUnits] = useState([]);
  const [subject, setSubject] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [subjectId]);

  const fetchData = async () => {
    try {
      const [subjectRes, unitRes] = await Promise.all([
        api.get('/subjects'),
        api.get(`/units?subject_id=${subjectId}`),
      ]);
      setSubject(subjectRes.data.find(s => s.id === subjectId));
      setUnits(unitRes.data);
    } catch (error) {
      toast.error('Failed to load units');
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

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-4">
            {subject?.display_name}
          </h1>
          <p className="text-lg text-slate-600">Select a unit to access study materials</p>
        </motion.div>

        <div className="space-y-4">
          {units.map((unit, index) => (
            <motion.button
              key={unit.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => navigate(`/unit/${unit.id}`)}
              className="w-full group bg-white border-2 border-slate-200 rounded-xl p-6 text-left hover:border-primary hover:shadow-xl transition-all active:scale-98 flex items-center gap-4"
              data-testid={`unit-card-${unit.id}`}
            >
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-primary transition-colors">
                <FileText className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-display font-semibold text-slate-900 group-hover:text-primary transition-colors">
                  {unit.display_name}
                </h3>
              </div>
              <div className="text-slate-400 group-hover:text-primary group-hover:translate-x-2 transition-all">→</div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}