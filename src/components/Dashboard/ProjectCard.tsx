import React from 'react';
import { Card } from '../UI/Card';
import { Button } from '../UI/Button';
import { ExternalLink, Users, Clock, TrendingUp } from 'lucide-react';
import { Project } from '../../types';
import { format } from 'date-fns';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
}

export function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'deployed': return 'text-green-400';
      case 'deploying': return 'text-yellow-400';
      case 'distributed': return 'text-blue-400';
      default: return 'text-gray-400';
    }
  };

  const getStatusText = (status: Project['status']) => {
    switch (status) {
      case 'deployed': return 'Deployed';
      case 'deploying': return 'Deploying...';
      case 'distributed': return 'Distributed';
      default: return 'Draft';
    }
  };

  return (
    <Card className="hover:border-primary/50 transition-colors cursor-pointer">
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-text-primary">{project.tokenName}</h3>
            <p className="text-text-secondary text-sm">{project.tokenSymbol}</p>
          </div>
          <span className={`text-xs font-medium px-2 py-1 rounded-full bg-opacity-20 ${getStatusColor(project.status)}`}>
            {getStatusText(project.status)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-text-secondary">Supply:</span>
            <p className="text-text-primary font-medium">{project.tokenSupply.toLocaleString()}</p>
          </div>
          <div>
            <span className="text-text-secondary">Chain:</span>
            <p className="text-text-primary font-medium capitalize">{project.chain}</p>
          </div>
        </div>

        {project.description && (
          <p className="text-text-secondary text-sm line-clamp-2">{project.description}</p>
        )}

        <div className="flex items-center justify-between text-xs text-text-secondary">
          <span>Created {format(project.createdAt, 'MMM dd, yyyy')}</span>
          {project.contractAddress && (
            <div className="flex items-center space-x-1">
              <ExternalLink className="w-3 h-3" />
              <span>Contract</span>
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={() => onSelect(project)} className="flex-1">
            Manage
          </Button>
          {project.status === 'deployed' && (
            <>
              <Button variant="ghost" size="sm">
                <Users className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <TrendingUp className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}