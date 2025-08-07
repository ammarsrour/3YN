import React from 'react';
import { useTranslation } from 'react-i18next';
import { AnalysisResult } from '../../types';
import { Download, RefreshCw, AlertTriangle, AlertCircle, Lightbulb, Share2, Eye } from 'lucide-react';
import ScoreCircle from './ScoreCircle';
import ImageAnalysisOverlay from './ImageAnalysisOverlay';
import BeforeAfterComparison from './BeforeAfterComparison';
import DistanceSimulation from './DistanceSimulation';
import CompetitiveBenchmarking from './CompetitiveBenchmarking';
import ComplianceSection from './ComplianceSection';
import SmartComparison from '../dashboard/SmartComparison';
import InteractiveImageOverlay from './InteractiveImageOverlay';
import AdvancedDistanceSimulator from './AdvancedDistanceSimulator';
import ProfessionalBeforeAfter from './ProfessionalBeforeAfter';
import ExecutiveSummary from '../enterprise/ExecutiveSummary';
import TeamCollaboration from '../enterprise/TeamCollaboration';
import { generatePDFReport } from '../../services/pdfGenerator';

interface AnalysisResultsProps {
  analysis: AnalysisResult;
  onNewAnalysis: () => void;
}

const AnalysisResults: React.FC<AnalysisResultsProps> = ({ analysis, onNewAnalysis }) => {
  const { t } = useTranslation();

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-500';
    if (score >= 70) return 'text-orange-500';
    if (score >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Fair';
    return 'Poor';
  };

  const handleDownloadPDF = async () => {
    await generatePDFReport({
      score: analysis.score,
      location: analysis.location,
      distance: analysis.distance,
      timestamp: analysis.timestamp,
      criticalIssues: analysis.criticalIssues.map(issue => `${issue.title}: ${issue.description}`),
      minorIssues: analysis.minorIssues.map(issue => `${issue.title}: ${issue.description}`),
      quickWins: analysis.quickWins.map(win => `${win.title}: ${win.description}`),
      detailedAnalysis: analysis.aiAnalysis,
      fontScore: analysis.fontScore,
      contrastScore: analysis.contrastScore,
      layoutScore: analysis.layoutScore,
      ctaScore: analysis.ctaScore
    });
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/analysis/${analysis.id}`;
    navigator.clipboard.writeText(shareUrl);
    // Show toast notification instead of alert
    const toast = document.createElement('div');
    toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
    toast.textContent = 'Analysis link copied to clipboard!';
    document.body.appendChild(toast);
    setTimeout(() => document.body.removeChild(toast), 3000);
  };

  // Generate mock analysis points for visual overlay
  const analysisPoints = [
    {
      id: '1',
      x: 25,
      y: 30,
      type: 'critical' as const,
      title: 'Font Too Small',
      description: 'Main headline needs to be 40% larger for optimal highway readability'
    },
    {
      id: '2',
      x: 70,
      y: 60,
      type: 'minor' as const,
      title: 'Low Contrast',
      description: 'Text contrast ratio is 3.2:1, recommend increasing to 4.5:1'
    },
    {
      id: '3',
      x: 50,
      y: 80,
      type: 'good' as const,
      title: 'Clear CTA',
      description: 'Call-to-action is well positioned and visible'
    }
  ];

  // Generate mock improvement suggestions
  const improvements = [
    {
      id: 'font',
      type: 'font' as const,
      title: 'Increase Font Size',
      description: 'Increase main headline by 40% to improve readability at highway speeds',
      beforeImage: analysis.image,
      afterImage: analysis.image // In real app, this would be a generated improved version
    },
    {
      id: 'contrast',
      type: 'contrast' as const,
      title: 'Improve Contrast',
      description: 'Use darker text or lighter background to achieve 4.5:1 contrast ratio',
      beforeImage: analysis.image,
      afterImage: analysis.image
    },
    {
      id: 'layout',
      type: 'layout' as const,
      title: 'Simplify Layout',
      description: 'Reduce text elements to focus on key message for faster comprehension',
      beforeImage: analysis.image,
      afterImage: analysis.image
    }
  ];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">{t('dashboard.analysis.title')}</h2>
            <p className="text-gray-600">
              {t('dashboard.upload.location')}: {analysis.location} • {t('dashboard.upload.distance')}: {analysis.distance}m
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {analysis.timestamp.toLocaleDateString()}
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button
              onClick={onNewAnalysis}
              className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-all duration-200"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{t('dashboard.analysis.newAnalysis')}</span>
            </button>
            
            <button
              onClick={handleShare}
              className="flex items-center space-x-2 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-all duration-200"
            >
              <Share2 className="w-4 h-4" />
              <span>{t('common.share')}</span>
            </button>
            
            <button 
              onClick={handleDownloadPDF}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
            >
              <Download className="w-4 h-4" />
              <span>{t('dashboard.analysis.downloadPDF')}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Score Display */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">{t('dashboard.analysis.readabilityScore')}</h3>
            <ScoreCircle score={analysis.score} />
            <div className="mt-6">
              <div className={`text-3xl font-bold ${getScoreColor(analysis.score)} ltr-numbers`}>
                {analysis.score}/100
              </div>
              <div className={`text-lg font-medium ${getScoreColor(analysis.score)} mt-2`}>
                {getScoreLabel(analysis.score)}
              </div>
            </div>
            
            {/* Score Breakdown */}
            <div className="mt-8 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t('dashboard.stats.fontClarity') || 'Font Clarity'}</span>
                <span className="font-semibold ltr-numbers">{analysis.fontScore}/25</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t('dashboard.stats.contrast') || 'Contrast'}</span>
                <span className="font-semibold ltr-numbers">{analysis.contrastScore}/25</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t('dashboard.stats.layout') || 'Layout'}</span>
                <span className="font-semibold ltr-numbers">{analysis.layoutScore}/25</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">{t('dashboard.stats.cta') || 'CTA'}</span>
                <span className="font-semibold ltr-numbers">{analysis.ctaScore}/25</span>
              </div>
            </div>
          </div>
          
          {/* Distance Analysis */}
          <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center ltr-numbers">
              <Eye className="w-5 h-5 mr-2" />
              {t('dashboard.analysis.distanceAnalysis')}
            </h3>
            <div className="space-y-3">
              {Object.entries(analysis.distanceAnalysis).map(([distance, score]) => (
                <div key={distance} className="flex justify-between items-center ltr-numbers">
                  <span className="text-sm text-gray-600 ltr-numbers">{distance}</span>
                  <span className={`font-semibold ${getScoreColor(score)}`}>
                    {score}/100
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* API Status Notice */}
        {analysis.apiNote && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">!</span>
              </div>
              <p className="text-yellow-800 text-sm">{analysis.apiNote}</p>
            </div>
          </div>
        )}

        {/* Issues and Recommendations */}
        <div className="lg:col-span-3 space-y-6">
          {/* Executive Summary */}
          <ExecutiveSummary 
            analysis={{
              score: analysis.score,
              location: analysis.location,
              criticalIssues: analysis.criticalIssues.length,
              quickWins: analysis.quickWins.length,
              roiEstimate: 35
            }}
          />

          {/* Smart Comparison */}
          <SmartComparison 
            originalAnalysis={{
              id: analysis.id,
              image: analysis.image,
              score: analysis.score
            }}
            aiAnalysis={{
              criticalIssues: analysis.criticalIssues,
              minorIssues: analysis.minorIssues,
              quickWins: analysis.quickWins,
              detailedAnalysis: analysis.aiAnalysis,
              arabicTextDetected: analysis.arabicTextDetected,
              culturalCompliance: analysis.culturalCompliance
            }}
          />

          {/* Team Collaboration */}
          <TeamCollaboration analysisId={analysis.id} />

          {/* Visual Analysis Overlay */}
          <InteractiveImageOverlay 
            imageUrl={analysis.image}
            analysisMarkers={analysisPoints}
            aiAnalysis={{
              criticalIssues: analysis.criticalIssues,
              minorIssues: analysis.minorIssues,
              quickWins: analysis.quickWins
            }}
          />

          {/* Distance Simulation */}
          <AdvancedDistanceSimulator 
            imageUrl={analysis.image}
            distanceAnalysis={analysis.distanceAnalysis}
          />

          {/* Before/After Comparison */}
          <ProfessionalBeforeAfter 
            originalImage={analysis.image}
            aiAnalysis={{
              criticalIssues: analysis.criticalIssues,
              minorIssues: analysis.minorIssues,
              quickWins: analysis.quickWins,
              detailedAnalysis: analysis.aiAnalysis
            }}
            currentScore={analysis.score}
          />

          {/* Competitive Benchmarking */}
          <CompetitiveBenchmarking 
            score={analysis.score}
            category={t('dashboard.analysis.category') || 'Highway Billboards'}
          />

          {/* MENA Compliance Section */}
          <ComplianceSection 
            score={analysis.score}
            arabicTextDetected={analysis.arabicTextDetected}
            culturalCompliance={analysis.culturalCompliance}
            location={analysis.location}
          />

          {/* Critical Issues */}
          {analysis.criticalIssues.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-2 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <h3 className="text-xl font-semibold text-gray-900">{t('dashboard.analysis.criticalIssues')}</h3>
              </div>
              <div className="space-y-4">
                {analysis.criticalIssues.map((issue) => (
                  <div key={issue.id} className="border-l-4 border-red-500 pl-4 py-2">
                    <h4 className="font-semibold text-gray-900">{issue.title}</h4>
                    <p className="text-gray-600 text-sm mt-1">{issue.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Minor Issues */}
          {analysis.minorIssues.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center space-x-2 mb-4">
                <AlertCircle className="w-6 h-6 text-yellow-500" />
                <h3 className="text-xl font-semibold text-gray-900">{t('dashboard.analysis.minorIssues')}</h3>
              </div>
              <div className="space-y-4">
                {analysis.minorIssues.map((issue) => (
                  <div key={issue.id} className="border-l-4 border-yellow-500 pl-4 py-2">
                    <h4 className="font-semibold text-gray-900">{issue.title}</h4>
                    <p className="text-gray-600 text-sm mt-1">{issue.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Wins */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Lightbulb className="w-6 h-6 text-blue-500" />
              <h3 className="text-xl font-semibold text-gray-900">{t('dashboard.analysis.quickWins')}</h3>
            </div>
            <div className="space-y-4">
              {analysis.quickWins.map((issue) => (
                <div key={issue.id} className="border-l-4 border-blue-500 pl-4 py-2">
                  <h4 className="font-semibold text-gray-900">{issue.title}</h4>
                  <p className="text-gray-600 text-sm mt-1">{issue.description}</p>
                </div>
              ))}
            </div>
          </div>
          
          {/* AI Detailed Analysis */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">{t('dashboard.analysis.detailedAnalysis')}</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700 whitespace-pre-wrap">{analysis.aiAnalysis}</p>
            </div>
            
            {/* MENA Considerations */}
            {analysis.menaConsiderations && (
              <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">
                  {t('cultural.considerations')}
                </h4>
                <p className="text-blue-800 text-sm">{analysis.menaConsiderations}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResults;