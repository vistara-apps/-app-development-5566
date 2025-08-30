import React, { useState } from 'react';
import { Button } from '../UI/Button';
import { Input } from '../UI/Input';
import { Card } from '../UI/Card';
import { Tabs } from '../UI/Tabs';
import { Send, Users, Clock, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { mockApi } from '../../services/mockApi';
import { Distribution, VestingSchedule } from '../../types';

interface Recipient {
  id: string;
  walletAddress: string;
  tokenAmount: number;
}

export function DistributionManager() {
  const { state, dispatch } = useApp();
  const [recipients, setRecipients] = useState<Recipient[]>([{ id: '1', walletAddress: '', tokenAmount: 0 }]);
  const [distributionType, setDistributionType] = useState<'airdrop' | 'vesting' | 'private_sale'>('airdrop');
  const [vestingConfig, setVestingConfig] = useState({
    startDate: '',
    cliffDuration: 30,
    vestingDuration: 365,
    tokensPerPeriod: 100,
  });
  const [isDistributing, setIsDistributing] = useState(false);

  const addRecipient = () => {
    setRecipients(prev => [...prev, { id: Date.now().toString(), walletAddress: '', tokenAmount: 0 }]);
  };

  const removeRecipient = (id: string) => {
    setRecipients(prev => prev.filter(r => r.id !== id));
  };

  const updateRecipient = (id: string, field: 'walletAddress' | 'tokenAmount', value: string | number) => {
    setRecipients(prev =>
      prev.map(r => r.id === id ? { ...r, [field]: value } : r)
    );
  };

  const getTotalTokens = () => {
    return recipients.reduce((sum, r) => sum + (r.tokenAmount || 0), 0);
  };

  const validateDistribution = () => {
    return recipients.every(r => r.walletAddress && r.tokenAmount > 0) &&
           recipients.length > 0 &&
           state.currentProject;
  };

  const handleDistribute = async () => {
    if (!validateDistribution() || !state.currentProject) return;

    setIsDistributing(true);
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      // Create vesting schedule if needed
      let vestingScheduleId;
      if (distributionType === 'vesting') {
        const { scheduleId } = await mockApi.createVestingSchedule({
          projectId: state.currentProject.projectId,
          totalAmount: getTotalTokens(),
          startDate: new Date(vestingConfig.startDate),
          cliffDuration: vestingConfig.cliffDuration,
          vestingDuration: vestingConfig.vestingDuration,
          tokensPerPeriod: vestingConfig.tokensPerPeriod,
        });
        vestingScheduleId = scheduleId;

        const newVestingSchedule: VestingSchedule = {
          vestingScheduleId: scheduleId,
          projectId: state.currentProject.projectId,
          totalAmount: getTotalTokens(),
          startDate: new Date(vestingConfig.startDate),
          cliffDuration: vestingConfig.cliffDuration,
          vestingDuration: vestingConfig.vestingDuration,
          tokensPerPeriod: vestingConfig.tokensPerPeriod,
        };
        dispatch({ type: 'ADD_VESTING_SCHEDULE', payload: newVestingSchedule });
      }

      // Execute distribution
      const distributions = recipients.map(r => ({
        projectId: state.currentProject!.projectId,
        investorWalletAddress: r.walletAddress,
        tokenAmount: r.tokenAmount,
        type: distributionType,
        vestingScheduleId,
      }));

      const { transactionHash } = await mockApi.distributeTokens(distributions);

      // Add distributions to state
      distributions.forEach(d => {
        const newDistribution: Distribution = {
          distributionId: `dist_${Date.now()}_${Math.random()}`,
          projectId: d.projectId,
          investorWalletAddress: d.investorWalletAddress,
          tokenAmount: d.tokenAmount,
          type: d.type,
          vestingScheduleId: d.vestingScheduleId,
          status: 'completed',
          createdAt: new Date(),
        };
        dispatch({ type: 'ADD_DISTRIBUTION', payload: newDistribution });
      });

      console.log('Distribution completed:', { transactionHash });
      
      // Reset form
      setRecipients([{ id: '1', walletAddress: '', tokenAmount: 0 }]);
      
    } catch (error) {
      console.error('Distribution failed:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Distribution failed. Please try again.' });
    } finally {
      setIsDistributing(false);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const airdropTab = (
    <div className="space-y-6">
      <div className="p-4 bg-blue-900/20 border border-blue-500 rounded-lg">
        <h4 className="font-medium text-blue-400 mb-2">Airdrop Distribution</h4>
        <p className="text-blue-300 text-sm">
          Instantly send tokens to multiple recipients. Tokens are immediately available in their wallets.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-text-primary">Recipients</h4>
          <Button variant="outline" size="sm" onClick={addRecipient}>
            <Plus className="w-4 h-4 mr-1" />
            Add Recipient
          </Button>
        </div>

        {recipients.map((recipient, index) => (
          <div key={recipient.id} className="flex gap-3 items-end">
            <Input
              label={index === 0 ? "Wallet Address" : ""}
              placeholder="0x..."
              value={recipient.walletAddress}
              onChange={(e) => updateRecipient(recipient.id, 'walletAddress', e.target.value)}
              className="flex-1"
            />
            <Input
              label={index === 0 ? "Token Amount" : ""}
              type="number"
              placeholder="1000"
              value={recipient.tokenAmount || ''}
              onChange={(e) => updateRecipient(recipient.id, 'tokenAmount', parseInt(e.target.value) || 0)}
              className="w-32"
            />
            {recipients.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeRecipient(recipient.id)}
                className="p-2"
              >
                <Trash2 className="w-4 h-4 text-red-400" />
              </Button>
            )}
          </div>
        ))}
      </div>

      <div className="p-4 bg-surface border border-gray-600 rounded-lg">
        <div className="flex justify-between">
          <span className="text-text-secondary">Total Recipients:</span>
          <span className="text-text-primary">{recipients.length}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-secondary">Total Tokens:</span>
          <span className="text-text-primary">{getTotalTokens().toLocaleString()}</span>
        </div>
      </div>
    </div>
  );

  const vestingTab = (
    <div className="space-y-6">
      <div className="p-4 bg-purple-900/20 border border-purple-500 rounded-lg">
        <h4 className="font-medium text-purple-400 mb-2">Vesting Distribution</h4>
        <p className="text-purple-300 text-sm">
          Create a vesting schedule where tokens are released over time. Perfect for team allocations and investor protection.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Start Date"
          type="date"
          value={vestingConfig.startDate}
          onChange={(e) => setVestingConfig(prev => ({ ...prev, startDate: e.target.value }))}
        />
        <Input
          label="Cliff Duration (days)"
          type="number"
          value={vestingConfig.cliffDuration}
          onChange={(e) => setVestingConfig(prev => ({ ...prev, cliffDuration: parseInt(e.target.value) || 0 }))}
          helperText="Initial lock period"
        />
        <Input
          label="Vesting Duration (days)"
          type="number"
          value={vestingConfig.vestingDuration}
          onChange={(e) => setVestingConfig(prev => ({ ...prev, vestingDuration: parseInt(e.target.value) || 0 }))}
          helperText="Total vesting period"
        />
        <Input
          label="Tokens per Period"
          type="number"
          value={vestingConfig.tokensPerPeriod}
          onChange={(e) => setVestingConfig(prev => ({ ...prev, tokensPerPeriod: parseInt(e.target.value) || 0 }))}
          helperText="Daily release amount"
        />
      </div>

      {airdropTab}
    </div>
  );

  const privateTab = (
    <div className="space-y-6">
      <div className="p-4 bg-green-900/20 border border-green-500 rounded-lg">
        <h4 className="font-medium text-green-400 mb-2">Private Sale Distribution</h4>
        <p className="text-green-300 text-sm">
          Distribute tokens for private sale participants. Includes automatic investor tracking and compliance features.
        </p>
      </div>

      {airdropTab}
    </div>
  );

  const tabs = [
    { id: 'airdrop', label: 'Airdrop', content: airdropTab },
    { id: 'vesting', label: 'Vesting', content: vestingTab },
    { id: 'private_sale', label: 'Private Sale', content: privateTab },
  ];

  return (
    <Card title="Token Distribution" description="Distribute tokens to investors and team members">
      {!state.currentProject ? (
        <div className="text-center py-8">
          <Users className="w-12 h-12 text-text-secondary mx-auto mb-4" />
          <p className="text-text-secondary">Please create a token first to start distributing.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="p-4 bg-surface border border-gray-600 rounded-lg">
            <h4 className="font-medium text-text-primary mb-2">Selected Token</h4>
            <div className="flex items-center space-x-2">
              <span className="text-accent font-medium">{state.currentProject.tokenName}</span>
              <span className="text-text-secondary">({state.currentProject.tokenSymbol})</span>
              <span className="text-text-secondary">•</span>
              <span className="text-text-secondary">
                {state.currentProject.tokenSupply.toLocaleString()} total supply
              </span>
            </div>
          </div>

          <Tabs 
            tabs={tabs} 
            defaultTab="airdrop"
            onChange={(tabId) => setDistributionType(tabId as any)}
          />

          <Button
            variant="primary"
            onClick={handleDistribute}
            disabled={!validateDistribution()}
            loading={isDistributing}
            className="w-full"
          >
            <Send className="w-4 h-4 mr-2" />
            {distributionType === 'airdrop' && 'Execute Airdrop'}
            {distributionType === 'vesting' && 'Create Vesting Schedule'}
            {distributionType === 'private_sale' && 'Distribute Private Sale'}
          </Button>
        </div>
      )}
    </Card>
  );
}