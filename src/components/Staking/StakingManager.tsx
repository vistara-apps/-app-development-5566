import React, { useState } from 'react';
import { Button } from '../UI/Button';
import { Input } from '../UI/Input';
import { Card } from '../UI/Card';
import { TrendingUp, Lock, Coins, Settings } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePaymentContext } from '../../hooks/usePaymentContext';

export function StakingManager() {
  const { state } = useApp();
  const { createSession } = usePaymentContext();
  const [stakingConfig, setStakingConfig] = useState({
    apy: 12,
    minimumStake: 1000,
    lockDuration: 30,
    rewardToken: 'same', // 'same' or 'different'
  });
  const [userStake, setUserStake] = useState({
    amount: '',
    duration: 30,
  });
  const [paid, setPaid] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const handlePayment = async () => {
    try {
      await createSession("$0.005"); // Premium staking feature
      setPaid(true);
    } catch (error) {
      console.error('Payment failed:', error);
    }
  };

  const handleCreateStakingPool = async () => {
    if (!paid) {
      await handlePayment();
      return;
    }

    setIsCreating(true);
    
    // Simulate staking pool creation
    setTimeout(() => {
      console.log('Staking pool created:', stakingConfig);
      setIsCreating(false);
    }, 2000);
  };

  const handleStake = () => {
    if (!paid) {
      handlePayment();
      return;
    }
    
    console.log('Staking tokens:', userStake);
  };

  const calculateRewards = () => {
    const amount = parseFloat(userStake.amount) || 0;
    const dailyRate = stakingConfig.apy / 365 / 100;
    return amount * dailyRate * userStake.duration;
  };

  if (!paid) {
    return (
      <Card title="🔒 Premium Staking Features">
        <div className="text-center space-y-4">
          <Lock className="w-16 h-16 text-text-secondary mx-auto" />
          <div>
            <h3 className="text-xl font-semibold text-text-primary mb-2">Unlock Advanced Staking</h3>
            <p className="text-text-secondary">
              Access staking pool creation and investor rewards for just $0.005
            </p>
          </div>
          <Button variant="accent" onClick={handlePayment} className="w-full">
            Unlock Staking Features - $0.005
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card title="Staking Pool Configuration" description="Create staking mechanisms for your token holders">
        {!state.currentProject ? (
          <div className="text-center py-8">
            <TrendingUp className="w-12 h-12 text-text-secondary mx-auto mb-4" />
            <p className="text-text-secondary">Please create a token first to set up staking.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-4 bg-surface border border-gray-600 rounded-lg">
              <h4 className="font-medium text-text-primary mb-2">Token Information</h4>
              <div className="flex items-center space-x-2">
                <span className="text-accent font-medium">{state.currentProject.tokenName}</span>
                <span className="text-text-secondary">({state.currentProject.tokenSymbol})</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Annual Percentage Yield (APY)"
                type="number"
                value={stakingConfig.apy}
                onChange={(e) => setStakingConfig(prev => ({ ...prev, apy: parseFloat(e.target.value) || 0 }))}
                helperText="Reward rate for stakers"
              />
              
              <Input
                label="Minimum Stake Amount"
                type="number"
                value={stakingConfig.minimumStake}
                onChange={(e) => setStakingConfig(prev => ({ ...prev, minimumStake: parseInt(e.target.value) || 0 }))}
                helperText="Minimum tokens required to stake"
              />
              
              <Input
                label="Lock Duration (days)"
                type="number"
                value={stakingConfig.lockDuration}
                onChange={(e) => setStakingConfig(prev => ({ ...prev, lockDuration: parseInt(e.target.value) || 0 }))}
                helperText="How long tokens are locked"
              />
              
              <div>
                <label className="block text-sm font-medium text-text-primary mb-1">
                  Reward Token
                </label>
                <select
                  className="input"
                  value={stakingConfig.rewardToken}
                  onChange={(e) => setStakingConfig(prev => ({ ...prev, rewardToken: e.target.value }))}
                >
                  <option value="same">Same Token</option>
                  <option value="different">Different Token</option>
                </select>
              </div>
            </div>

            <div className="p-4 bg-green-900/20 border border-green-500 rounded-lg">
              <h4 className="font-medium text-green-400 mb-2">Pool Benefits</h4>
              <ul className="text-green-300 text-sm space-y-1">
                <li>• Incentivize long-term holding</li>
                <li>• Reduce circulating supply</li>
                <li>• Reward early supporters</li>
                <li>• Create additional utility for your token</li>
              </ul>
            </div>

            <Button
              variant="primary"
              onClick={handleCreateStakingPool}
              loading={isCreating}
              className="w-full"
            >
              <Settings className="w-4 h-4 mr-2" />
              Create Staking Pool
            </Button>
          </div>
        )}
      </Card>

      <Card title="Stake Tokens" description="Stake your tokens to earn rewards">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Stake Amount"
              type="number"
              placeholder="1000"
              value={userStake.amount}
              onChange={(e) => setUserStake(prev => ({ ...prev, amount: e.target.value }))}
              helperText={`Minimum: ${stakingConfig.minimumStake} tokens`}
            />
            
            <Input
              label="Stake Duration (days)"
              type="number"
              value={userStake.duration}
              onChange={(e) => setUserStake(prev => ({ ...prev, duration: parseInt(e.target.value) || 0 }))}
              helperText="Longer duration = higher rewards"
            />
          </div>

          {userStake.amount && (
            <div className="p-4 bg-surface border border-gray-600 rounded-lg">
              <h4 className="font-medium text-text-primary mb-2">Reward Calculation</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Stake Amount:</span>
                  <span className="text-text-primary">{parseFloat(userStake.amount).toLocaleString()} tokens</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">APY:</span>
                  <span className="text-text-primary">{stakingConfig.apy}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Duration:</span>
                  <span className="text-text-primary">{userStake.duration} days</span>
                </div>
                <div className="border-t border-gray-600 pt-2 flex justify-between font-medium">
                  <span className="text-text-primary">Estimated Rewards:</span>
                  <span className="text-accent">{calculateRewards().toFixed(2)} tokens</span>
                </div>
              </div>
            </div>
          )}

          <Button
            variant="accent"
            onClick={handleStake}
            disabled={!userStake.amount || parseFloat(userStake.amount) < stakingConfig.minimumStake}
            className="w-full"
          >
            <Coins className="w-4 h-4 mr-2" />
            Stake Tokens
          </Button>
        </div>
      </Card>
    </div>
  );
}