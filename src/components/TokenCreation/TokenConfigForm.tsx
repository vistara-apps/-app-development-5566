import React, { useState } from 'react';
import { Button } from '../UI/Button';
import { Input } from '../UI/Input';
import { Card } from '../UI/Card';
import { Coins, Globe, DollarSign } from 'lucide-react';
import { mockApi } from '../../services/mockApi';
import { useApp } from '../../context/AppContext';
import { Project } from '../../types';

const SUPPORTED_CHAINS = [
  { id: 'ethereum', name: 'Ethereum', icon: '🔷' },
  { id: 'polygon', name: 'Polygon', icon: '🟣' },
  { id: 'bsc', name: 'BSC', icon: '🟡' },
  { id: 'arbitrum', name: 'Arbitrum', icon: '🔵' },
  { id: 'base', name: 'Base', icon: '🔴' },
];

export function TokenConfigForm() {
  const { dispatch } = useApp();
  const [formData, setFormData] = useState({
    tokenName: '',
    tokenSymbol: '',
    tokenSupply: '',
    decimals: '18',
    chain: 'polygon',
    description: '',
  });
  const [gasEstimate, setGasEstimate] = useState<{ gasPrice: string; estimatedCost: string } | null>(null);
  const [isDeploying, setIsDeploying] = useState(false);
  const [step, setStep] = useState<'config' | 'review' | 'deploy'>('config');

  const handleInputChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleChainChange = async (chainId: string) => {
    setFormData(prev => ({ ...prev, chain: chainId }));
    try {
      const estimate = await mockApi.getGasEstimate(chainId);
      setGasEstimate(estimate);
    } catch (error) {
      console.error('Failed to get gas estimate:', error);
    }
  };

  const validateForm = () => {
    return formData.tokenName && 
           formData.tokenSymbol && 
           formData.tokenSupply && 
           parseInt(formData.tokenSupply) > 0;
  };

  const handleReview = async () => {
    if (!validateForm()) return;
    
    try {
      const estimate = await mockApi.getGasEstimate(formData.chain);
      setGasEstimate(estimate);
      setStep('review');
    } catch (error) {
      console.error('Failed to get gas estimate:', error);
    }
  };

  const handleDeploy = async () => {
    setIsDeploying(true);
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const { contractAddress, transactionHash } = await mockApi.deployToken({
        tokenName: formData.tokenName,
        tokenSymbol: formData.tokenSymbol,
        tokenSupply: parseInt(formData.tokenSupply),
        chain: formData.chain,
      });

      const newProject: Project = {
        projectId: `proj_${Date.now()}`,
        founderId: 'founder_1', // In real app, get from auth
        tokenName: formData.tokenName,
        tokenSymbol: formData.tokenSymbol,
        tokenSupply: parseInt(formData.tokenSupply),
        contractAddress,
        chain: formData.chain,
        status: 'deployed',
        createdAt: new Date(),
        description: formData.description,
      };

      dispatch({ type: 'ADD_PROJECT', payload: newProject });
      dispatch({ type: 'SET_CURRENT_PROJECT', payload: newProject });
      setStep('deploy');
      
      console.log('Token deployed:', { contractAddress, transactionHash });
    } catch (error) {
      console.error('Deployment failed:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Deployment failed. Please try again.' });
    } finally {
      setIsDeploying(false);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  if (step === 'deploy') {
    return (
      <Card title="🎉 Token Deployed Successfully!" className="text-center">
        <div className="space-y-4">
          <div className="p-4 bg-green-900/20 border border-green-500 rounded-lg">
            <p className="text-green-400 font-medium">
              Your {formData.tokenName} ({formData.tokenSymbol}) token has been deployed!
            </p>
          </div>
          <Button onClick={() => setStep('config')} variant="primary">
            Create Another Token
          </Button>
        </div>
      </Card>
    );
  }

  if (step === 'review') {
    return (
      <Card title="Review Token Configuration">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Token Name</label>
              <p className="text-text-primary">{formData.tokenName}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Symbol</label>
              <p className="text-text-primary">{formData.tokenSymbol}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Total Supply</label>
              <p className="text-text-primary">{parseInt(formData.tokenSupply).toLocaleString()}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Blockchain</label>
              <p className="text-text-primary">{SUPPORTED_CHAINS.find(c => c.id === formData.chain)?.name}</p>
            </div>
          </div>

          {gasEstimate && (
            <div className="p-4 bg-surface border border-gray-600 rounded-lg">
              <h4 className="font-medium text-text-primary mb-2 flex items-center">
                <DollarSign className="w-4 h-4 mr-2" />
                Estimated Deployment Cost
              </h4>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Gas Price:</span>
                <span className="text-text-primary">{gasEstimate.gasPrice} Gwei</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">Total Cost:</span>
                <span className="text-text-primary">~{gasEstimate.estimatedCost} ETH</span>
              </div>
            </div>
          )}

          <div className="flex space-x-3">
            <Button variant="secondary" onClick={() => setStep('config')}>
              Back to Edit
            </Button>
            <Button 
              variant="primary" 
              onClick={handleDeploy}
              loading={isDeploying}
              className="flex-1"
            >
              Deploy Token
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card title="Create Your Token" description="Configure your token parameters and deploy to the blockchain">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Token Name"
            placeholder="e.g., MyAwesome Token"
            value={formData.tokenName}
            onChange={handleInputChange('tokenName')}
            helperText="The full name of your token"
          />
          
          <Input
            label="Token Symbol"
            placeholder="e.g., MAT"
            value={formData.tokenSymbol}
            onChange={handleInputChange('tokenSymbol')}
            helperText="3-5 character symbol"
          />
          
          <Input
            label="Total Supply"
            type="number"
            placeholder="1000000"
            value={formData.tokenSupply}
            onChange={handleInputChange('tokenSupply')}
            helperText="Total number of tokens to create"
          />
          
          <Input
            label="Decimals"
            type="number"
            value={formData.decimals}
            onChange={handleInputChange('decimals')}
            helperText="Token divisibility (18 is standard)"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-2">
            <Globe className="w-4 h-4 inline mr-1" />
            Blockchain Network
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {SUPPORTED_CHAINS.map((chain) => (
              <button
                key={chain.id}
                onClick={() => handleChainChange(chain.id)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  formData.chain === chain.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-gray-600 bg-surface text-text-secondary hover:border-gray-500'
                }`}
              >
                <div className="text-lg mb-1">{chain.icon}</div>
                <div className="text-xs font-medium">{chain.name}</div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1">
            Description (Optional)
          </label>
          <textarea
            className="input h-20 resize-none"
            placeholder="Describe your token project..."
            value={formData.description}
            onChange={handleInputChange('description')}
          />
        </div>

        {gasEstimate && (
          <div className="p-4 bg-blue-900/20 border border-blue-500 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-blue-400 font-medium">Estimated Cost:</span>
              <span className="text-blue-400">~{gasEstimate.estimatedCost} ETH</span>
            </div>
          </div>
        )}

        <Button
          variant="primary"
          onClick={handleReview}
          disabled={!validateForm()}
          className="w-full"
        >
          <Coins className="w-4 h-4 mr-2" />
          Review & Deploy Token
        </Button>
      </div>
    </Card>
  );
}