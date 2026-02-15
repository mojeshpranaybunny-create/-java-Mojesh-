import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, FileText, Presentation, HelpCircle, FileCheck, ExternalLink, Download } from 'lucide-react';
import api from '../lib/api';
import { toast } from 'sonner';

const docTypeConfig = {
  pdf_notes: { icon: FileText, label: 'PDF Notes', color: 'text-red-600', bg: 'bg-red-50' },
  ppt: { icon: Presentation, label: 'PPT', color: 'text-orange-600', bg: 'bg-orange-50' },
  question_bank: { icon: HelpCircle, label: 'Question Bank', color: 'text-purple-600', bg: 'bg-purple-50' },
  previous_papers: { icon: FileCheck, label: 'Previous Papers', color: 'text-blue-600', bg: 'bg-blue-50' },
  external_link: { icon: ExternalLink, label: 'External Link', color: 'text-green-600', bg: 'bg-green-50' },
};

export default function UnitPage() {
  const { unitId } = useParams();
  const [documents, setDocuments] = useState([]);
  const [unit, setUnit] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [unitId]);

  const fetchData = async () => {
    try {
      const [unitRes, docRes] = await Promise.all([
        api.get('/units'),
        api.get(`/documents?unit_id=${unitId}`),
      ]);
      setUnit(unitRes.data.find(u => u.id === unitId));
      setDocuments(docRes.data);
    } catch (error) {
      toast.error('Failed to load documents');
    }
  };

  const handleDocumentClick = (doc) => {
    if (doc.external_url) {
      window.open(doc.external_url, '_blank');
    } else if (doc.file_path) {
      toast.info('File download feature coming soon');
    }
  };

  const groupedDocs = documents.reduce((acc, doc) => {
    if (!acc[doc.type]) acc[doc.type] = [];
    acc[doc.type].push(doc);
    return acc;
  }, {});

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
            {unit?.display_name}
          </h1>
          <p className="text-lg text-slate-600">Study materials and resources for this unit</p>
        </motion.div>

        {documents.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 rounded-xl" data-testid="no-documents">
            <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-600 text-lg">No documents available yet</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedDocs).map(([type, docs]) => {
              const config = docTypeConfig[type] || docTypeConfig.pdf_notes;
              const Icon = config.icon;

              return (
                <motion.div
                  key={type}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 ${config.bg} rounded-lg flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${config.color}`} />
                    </div>
                    <h2 className="text-2xl font-display font-semibold text-slate-900">{config.label}</h2>
                  </div>

                  <div className="grid gap-3">
                    {docs.map((doc, idx) => (
                      <motion.button
                        key={doc.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => handleDocumentClick(doc)}
                        className="group bg-white border border-slate-200 rounded-xl p-4 text-left hover:border-primary hover:shadow-lg transition-all active:scale-98 flex items-center justify-between"
                        data-testid={`document-${doc.id}`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className={`w-10 h-10 ${config.bg} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                            <Icon className={`w-5 h-5 ${config.color}`} />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-slate-900 group-hover:text-primary transition-colors">
                              {doc.title}
                            </h3>
                            {doc.file_size && (
                              <p className="text-sm text-slate-500">
                                {(doc.file_size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            )}
                          </div>
                        </div>
                        <Download className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}