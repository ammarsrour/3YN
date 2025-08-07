import React, { useState } from 'react';
import { User, AnalysisResult, AnalysisHistory } from '../../types';
import UploadSection from '../dashboard/UploadSection';
import AnalysisResults from '../dashboard/AnalysisResults';
import AnalysisProgress from '../dashboard/AnalysisProgress';
import AnalysisHistoryComponent from '../dashboard/AnalysisHistory';
import UsageStats from '../dashboard/UsageStats';
import EnterpriseAnalytics from '../enterprise/EnterpriseAnalytics';
import TeamWorkspace from '../enterprise/TeamWorkspace';
import ClientPortal from '../enterprise/ClientPortal';
import { analyzeBillboardWithAI } from '../../services/openai';
import { LocationData } from '../../services/locationService';
import { TeamMember, Organization, Project, ClientPortal as ClientPortalType } from '../../types';

interface DashboardProps {
  user: User;
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);
  const [activeView, setActiveView] = useState<'analysis' | 'analytics' | 'team' | 'client-portal'>('analysis');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStage, setAnalysisStage] = useState<'uploading' | 'analyzing' | 'generating' | 'completed'>('uploading');
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistory[]>([
    {
      id: '1',
      thumbnail: 'https://images.pexels.com/photos/1666021/pexels-photo-1666021.jpeg?auto=compress&cs=tinysrgb&w=400',
      score: 78,
      location: 'Times Square, NYC',
      timestamp: new Date(Date.now() - 86400000),
      status: 'completed'
    },
    {
      id: '2',
      thumbnail: 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg?auto=compress&cs=tinysrgb&w=400',
      score: 65,
      location: 'Hollywood Blvd, LA',
      timestamp: new Date(Date.now() - 172800000),
      status: 'completed'
    }
  ]);

  // Mock enterprise data
  const mockOrganization: Organization = {
    id: '1',
    name: 'Omantel Innovation Labs',
    logo: '/3yn eye.png',
    plan: 'Enterprise',
    members: [
      {
        id: '1',
        name: 'Sarah Al-Rashid',
        email: 'sarah.alrashid@omantel.om',
        role: 'admin',
        avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100',
        status: 'online',
        lastActive: new Date(),
        permissions: ['all']
      },
      {
        id: '2',
        name: 'Ahmed Al-Balushi',
        email: 'ahmed.balushi@omantel.om',
        role: 'analyst',
        avatar: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=100',
        status: 'online',
        lastActive: new Date(),
        permissions: ['analyze', 'view']
      },
      {
        id: '3',
        name: 'Fatima Al-Zahra',
        email: 'fatima.zahra@omantel.om',
        role: 'viewer',
        avatar: 'https://images.pexels.com/photos/3763188/pexels-photo-3763188.jpeg?auto=compress&cs=tinysrgb&w=100',
        status: 'away',
        lastActive: new Date(Date.now() - 3600000),
        permissions: ['view']
      }
    ],
    projects: [],
    settings: {
      branding: {
        logo: '/3yn eye.png',
        primaryColor: '#E30613',
        whiteLabel: true
      },
      compliance: {
        mtcitEnabled: true,
        traEnabled: true,
        customGuidelines: ['Arabic text prominence', 'Cultural sensitivity']
      },
      integrations: {
        ssoEnabled: true,
        apiAccess: true
      }
    }
  };

  const mockClientPortal: ClientPortalType = {
    id: '1',
    clientName: 'Omantel',
    brandedUrl: 'omantel.billboard-analyzer.com',
    accessCode: 'OTL2024',
    projects: ['1', '2'],
    customBranding: {
      logo: '/3yn eye.png',
      colors: {
        primary: '#E30613',
        secondary: '#1E40AF'
      }
    },
    permissions: {
      canComment: true,
      canRequestRevisions: true,
      canViewAnalytics: true
    }
  };

  const handleAnalyze = async (file: File, location: string, distance: number, locationData?: LocationData) => {
    if (user.analysesThisMonth >= user.maxAnalyses) {
      // Show toast notification instead of alert
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
      toast.textContent = 'Monthly analysis limit reached. Please upgrade your plan.';
      document.body.appendChild(toast);
      setTimeout(() => document.body.removeChild(toast), 5000);
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisStage('uploading');
    
    try {
      // Stage 1: Uploading
      setAnalysisProgress(25);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Stage 2: Analyzing
      setAnalysisStage('analyzing');
      setAnalysisProgress(50);
      
      const aiAnalysis = await analyzeBillboardWithAI(file, location, distance, locationData);
      
      // Stage 3: Generating report
      setAnalysisStage('generating');
      setAnalysisProgress(75);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Stage 4: Complete
      setAnalysisStage('completed');
      setAnalysisProgress(100);
      
      const analysis: AnalysisResult = {
        id: Date.now().toString(),
        score: aiAnalysis.overallScore,
        fontScore: aiAnalysis.fontScore,
        contrastScore: aiAnalysis.contrastScore,
        layoutScore: aiAnalysis.layoutScore,
        ctaScore: aiAnalysis.ctaScore,
        image: URL.createObjectURL(file),
        location,
        distance,
        timestamp: new Date(),
        criticalIssues: aiAnalysis.criticalIssues.map((issue, index) => ({
          id: `critical-${index}`,
          title: issue.split(':')[0] || issue,
          description: issue.split(':')[1] || issue,
          severity: 'critical' as const
        })),
        minorIssues: aiAnalysis.minorIssues.map((issue, index) => ({
          id: `minor-${index}`,
          title: issue.split(':')[0] || issue,
          description: issue.split(':')[1] || issue,
          severity: 'minor' as const
        })),
        quickWins: aiAnalysis.quickWins.map((win, index) => ({
          id: `win-${index}`,
          title: win.split(':')[0] || win,
          description: win.split(':')[1] || win,
          severity: 'improvement' as const
        })),
        distanceAnalysis: aiAnalysis.distanceAnalysis,
        aiAnalysis: aiAnalysis.detailedAnalysis,
        status: 'completed'
      };
      
      setCurrentAnalysis(analysis);
      
      // Add to history
      const historyItem: AnalysisHistory = {
        id: analysis.id,
        thumbnail: analysis.image,
        score: analysis.score,
        location: analysis.location,
        timestamp: analysis.timestamp,
        status: 'completed'
      };
      setAnalysisHistory(prev => [historyItem, ...prev]);
      
    } catch (error) {
      console.error('Analysis failed:', error);
      
      // Show detailed error message
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md';
      toast.innerHTML = `
        <div class="font-semibold mb-1">Analysis Failed</div>
        <div class="text-sm">${error.message || 'Please try again or contact support if the issue persists.'}</div>
        <button onclick="this.parentElement.remove()" class="absolute top-1 right-2 text-white hover:text-gray-200">&times;</button>
      `;
      document.body.appendChild(toast);
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 8000);
    } finally {
      setIsAnalyzing(false);
    }
  };
    
  const handleSelectAnalysis = (id: string) => {
    // In a real app, this would fetch the full analysis from the backend
    console.log('Selected analysis:', id);
  };

  const handleNewAnalysis = () => {
    setCurrentAnalysis(null);
    setAnalysisProgress(0);
    setAnalysisStage('uploading');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex justify-between items-center mt-2">
          <p className="text-gray-600">
            Welcome back, {user.name}! Ready to analyze your billboard?
          </p>
          {(user.plan === 'Enterprise' || user.plan === 'Professional') && (
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveView('analysis')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeView === 'analysis'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Analysis
              </button>
              {user.plan === 'Enterprise' && (
                <button
                  onClick={() => setActiveView('team')}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeView === 'team'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Team Workspace
                </button>
              )}
              <button
                onClick={() => setActiveView('client-portal')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeView === 'client-portal'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Client Portal
              </button>
              <button
                onClick={() => setActiveView('analytics')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeView === 'analytics'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Enterprise Analytics
              </button>
            </div>
          )}
        </div>
      </div>

      <UsageStats user={user} />

      {activeView === 'analytics' && (user.plan === 'Enterprise' || user.plan === 'Professional') ? (
        <EnterpriseAnalytics />
      ) : activeView === 'team' && user.plan === 'Enterprise' ? (
        <TeamWorkspace 
          organization={mockOrganization}
          currentUser={mockOrganization.members[0]}
        />
      ) : activeView === 'client-portal' ? (
        <ClientPortal 
          portal={mockClientPortal}
          projects={[]}
          analyses={analysisHistory.map(h => ({
            id: h.id,
            score: h.score,
            image: h.thumbnail,
            location: h.location,
            distance: 100,
            timestamp: h.timestamp,
            criticalIssues: [],
            minorIssues: [],
            quickWins: [],
            distanceAnalysis: { '50m': 85, '100m': h.score, '150m': h.score - 15 },
            aiAnalysis: 'Mock analysis',
            status: 'completed',
            fontScore: Math.floor(h.score * 0.25),
            contrastScore: Math.floor(h.score * 0.25),
            layoutScore: Math.floor(h.score * 0.25),
            ctaScore: Math.floor(h.score * 0.25)
          }))}
        />
      ) : (
        isAnalyzing ? (
        <AnalysisProgress stage={analysisStage} progress={analysisProgress} />
      ) : currentAnalysis ? (
        <AnalysisResults 
          analysis={currentAnalysis} 
          onNewAnalysis={handleNewAnalysis}
        />
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <UploadSection 
              onAnalyze={handleAnalyze} 
              isAnalyzing={isAnalyzing}
            />
          </div>
          <div className="lg:col-span-1">
            <AnalysisHistoryComponent 
              history={analysisHistory}
              onSelectAnalysis={handleSelectAnalysis}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;