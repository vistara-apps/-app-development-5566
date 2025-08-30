import React from 'react';
import { Card } from '../UI/Card';
import { Button } from '../UI/Button';
import { ProjectCard } from './ProjectCard';
import { Plus, TrendingUp, Users, Coins, DollarSign } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface DashboardProps {
  onCreateToken: () => void;
  onDistribute: () => void;
  onStaking: () => void;
}

export function Dashboard({ onCreateToken, onDistribute, onStaking }: DashboardProps) {
  const { state, dispatch } = useApp();

  const handleSelectProject = (project: any) => {
    dispatch({ type: 'SET_CURRENT_PROJECT', payload: project });
  };

  const stats = [
    {
      title: 'Total Projects',
      value: state.projects.length,
      icon: Coins,
      color: 'text-blue-400',
    },
    {
      title: 'Deployed Tokens',
      value: state.projects.filter(p => p.status === 'deployed').length,
      icon: TrendingUp,
      color: 'text-green-400',
    },
    {
      title: 'Distributions',
      value: state.distributions.length,
      icon: Users,
      color: 'text-purple-400',
    },
    {
      title: 'Total Value',
      value: '$12.5K',
      icon: DollarSign,
      color: 'text-accent',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-text-secondary mt-1">Manage your token projects and fundraising campaigns</p>
        </div>
        <Button variant="primary" onClick={onCreateToken}>
          <Plus className="w-4 h-4 mr-2" />
          Create Token
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-secondary text-sm">{stat.title}</p>
                <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
              </div>
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-text-primary">Your Projects</h2>
            {state.projects.length > 0 && (
              <Button variant="outline" size="sm" onClick={onCreateToken}>
                <Plus className="w-4 h-4 mr-1" />
                New Project
              </Button>
            )}
          </div>

          {state.projects.length === 0 ? (
            <Card className="text-center py-12">
              <Coins className="w-16 h-16 text-text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No Projects Yet</h3>
              <p className="text-text-secondary mb-6">
                Create your first token to start your fundraising journey
              </p>
              <Button variant="primary" onClick={onCreateToken}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Token
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.projects.map((project) => (
                <ProjectCard
                  key={project.projectId}
                  project={project}
                  onSelect={handleSelectProject}
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <Card title="Quick Actions">
            <div className="space-y-3">
              <Button variant="outline" onClick={onDistribute} className="w-full justify-start">
                <Users className="w-4 h-4 mr-2" />
                Distribute Tokens
              </Button>
              <Button variant="outline" onClick={onStaking} className="w-full justify-start">
                <TrendingUp className="w-4 h-4 mr-2" />
                Manage Staking
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <DollarSign className="w-4 h-4 mr-2" />
                View Analytics
              </Button>
            </div>
          </Card>

          <Card title="Recent Activity">
            <div className="space-y-3">
              {state.distributions.slice(0, 3).map((dist, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-text-secondary">Token distributed</span>
                  <span className="text-accent">{dist.tokenAmount}</span>
                </div>
              ))}
              {state.distributions.length === 0 && (
                <p className="text-text-secondary text-sm">No recent activity</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}