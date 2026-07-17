import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useLanguage } from "../context/LanguageContext";
import api from "../api/axiosClient";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Calendar, BookOpen, ShieldAlert } from "lucide-react";

export default function HighlightDetail() {
  const { id } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [related, setRelated] = useState([]);

  useEffect(() => {
    setLoading(true);
    // Fetch article detail
    api.get(`/highlights/${id}`)
      .then((res) => {
        setArticle(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load highlight details:", err);
        setLoading(false);
      });

    // Fetch related highlights
    api.get("/highlights")
      .then((res) => {
        // filter out current article and slice first 3
        const filtered = res.data.filter(item => item.id !== id).slice(0, 3);
        setRelated(filtered);
      })
      .catch((err) => {
        console.error("Failed to load related highlights:", err);
      });
  }, [id]);

  const renderContent = (content) => {
    if (!content) return null;
    return (
      <div className="space-y-4 text-gray-700 leading-relaxed font-sans font-medium">
        {content.split("\n\n").map((para, i) => {
          const trimmed = para.trim();
          if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
            return (
              <ul key={i} className="list-disc pl-5 space-y-2">
                {para.split("\n").map((li, j) => (
                  <li key={j}>{li.replace(/^[\s-*]+/, "")}</li>
                ))}
              </ul>
            );
          }
          return <p key={i}>{para}</p>;
        })}
      </div>
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-bg flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full border-4 border-brand-red/20 border-t-brand-red animate-spin" />
            <p className="text-gray-500 text-sm font-semibold">Loading article details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-brand-bg flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 max-w-3xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Article Not Found</h2>
          <p className="text-gray-500 mb-6">The article you are looking for does not exist or has been removed.</p>
          <Link to="/" className="btn-primary py-2.5 px-6 rounded-xl inline-flex items-center gap-1.5 min-h-[44px]">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans selection:bg-brand-red/10 selection:text-brand-red">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        {/* Back navigation */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.back || "Back"}
        </button>

        {/* Hero Section */}
        <article className="bg-white border border-brand-accent/55 rounded-3xl overflow-hidden shadow-card">
          <div className="aspect-[16/9] w-full bg-slate-100 relative overflow-hidden">
            <img
              src={article.featuredImage ? (article.featuredImage.startsWith("http") ? article.featuredImage : `${API_BASE}${article.featuredImage}`) : "/placeholder-highlight.jpg"}
              alt={article.title}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-6 sm:p-10">
            {/* Badges and metadata */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="bg-brand-red/10 border border-brand-red/20 text-brand-red font-bold text-[10px] tracking-wider uppercase px-3 py-1.5 rounded-xl shadow-sm">
                {article.category}
              </span>
              <div className="flex items-center gap-4 text-xs font-semibold text-gray-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(article.publishDate || article.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {article.readingTime || 1} min read
                </span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 font-display leading-tight mb-6">
              {article.title}
            </h1>

            {/* Structured/Summary box */}
            <div className="bg-brand-bg/25 border-l-4 border-brand-red rounded-r-2xl p-5 mb-8">
              <p className="text-gray-700 text-sm font-semibold italic leading-relaxed">
                {article.summary}
              </p>
            </div>

            {/* Article Content */}
            <div className="article-body min-h-[200px] border-b border-slate-100 pb-8 mb-8">
              {renderContent(article.content)}
            </div>

            {/* Additional Images (if any) */}
            {article.additionalImages && article.additionalImages.length > 0 && (
              <div className="mb-8">
                <h3 className="font-bold text-gray-800 text-sm mb-4">Supporting Visuals</h3>
                <div className="grid grid-cols-2 gap-4">
                  {article.additionalImages.map((imgUrl, idx) => (
                    <div key={idx} className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-100 shadow-sm bg-slate-50">
                      <img
                        src={imgUrl.startsWith("http") ? imgUrl : `${API_BASE}${imgUrl}`}
                        alt={`Supporting image ${idx + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Disclaimer */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                This case has been shared for educational purposes. Any identifying patient information has been removed to protect privacy.
              </p>
            </div>
          </div>
        </article>

        {/* Related Cases */}
        {related.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center gap-2 mb-6">
              <BookOpen className="w-5 h-5 text-brand-red" />
              <h2 className="font-extrabold text-xl text-gray-900 font-display">Related Highlight Cases</h2>
            </div>
            <div className="grid sm:grid-cols-3 gap-6">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/highlights/${item.id}`}
                  className="bg-white border border-brand-accent/50 rounded-2xl overflow-hidden shadow-soft hover:shadow-card hover:-translate-y-1 transition-all flex flex-col"
                >
                  <div className="aspect-[16/9] bg-slate-100 relative overflow-hidden flex-shrink-0">
                    <img
                      src={item.featuredImage ? (item.featuredImage.startsWith("http") ? item.featuredImage : `${API_BASE}${item.featuredImage}`) : "/placeholder-highlight.jpg"}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-bold text-brand-red uppercase tracking-wider block mb-1.5">{item.category}</span>
                      <h3 className="font-bold text-sm text-gray-900 leading-snug line-clamp-2 mb-2">{item.title}</h3>
                    </div>
                    <span className="text-[10px] font-semibold text-gray-400">{item.readingTime || 1} min read</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
