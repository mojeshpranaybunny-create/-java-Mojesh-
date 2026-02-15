import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, BookOpen, Users, Lock } from 'lucide-react';
import api from '../lib/api';
import { toast } from 'sonner';

export default function HomePage() {
  const [years, setYears] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchYears();
  }, []);

  const fetchYears = async () => {
    try {
      const response = await api.get('/years');
      setYears(response.data);
    } catch (error) {
      toast.error('Failed to load years');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-display font-bold text-slate-900">The New Academy</h1>
            </div>
            <button
              onClick={() => navigate('/admin/login')}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary transition-colors"
              data-testid="admin-login-button"
            >
              <Lock className="w-4 h-4" />
              Admin
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-white opacity-50"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-4xl md:text-6xl font-display font-bold text-slate-900 tracking-tight leading-none mb-6">
              B.Tech Resources
              <span className="block text-primary mt-2">At Your Fingertips</span>
            </h2>
            <p className="text-lg md:text-xl text-slate-600 leading-relaxed mb-8">
              Access comprehensive study materials, notes, question banks, and previous papers for all B.Tech years and branches.
            </p>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mt-12">
            {[
              { icon: BookOpen, label: 'Subjects', value: '100+' },
              { icon: Users, label: 'Students', value: '5K+' },
              { icon: GraduationCap, label: 'Resources', value: '1K+' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + idx * 0.1 }}
                className="bg-white border border-slate-200 rounded-xl p-4 text-center"
              >
                <stat.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
                <div className="text-sm text-slate-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Year Selection */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-display font-semibold text-slate-900 mb-4">
              Select Your Year
            </h3>
            <p className="text-lg text-slate-600">Choose your academic year to explore branches and subjects</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {years.map((year, index) => (
              <motion.button
                key={year.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => navigate(`/year/${year.id}`)}
                className="group bg-white border-2 border-slate-200 rounded-xl p-8 hover:border-primary hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 active:scale-95"
                data-testid={`year-card-${year.name}`}
              >
                <div className="text-5xl font-display font-bold text-primary mb-3 group-hover:scale-110 transition-transform">
                  {year.order}
                </div>
                <div className="text-xl font-semibold text-slate-900">{year.display_name}</div>
                <div className="mt-4 text-sm text-slate-600 group-hover:text-primary transition-colors">
                  Explore →
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-600">
          <p className="text-sm">© 2026 The New Academy. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}