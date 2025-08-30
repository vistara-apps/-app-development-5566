export interface Founder {
  founderId: string;
  name: string;
  email: string;
  walletAddress: string;
}

export interface Project {
  projectId: string;
  founderId: string;
  tokenName: string;
  tokenSymbol: string;
  tokenSupply: number;
  contractAddress?: string;
  chain: string;
  status: 'draft' | 'deploying' | 'deployed' | 'distributed';
  createdAt: Date;
  description?: string;
  logoUrl?: string;
}

export interface Distribution {
  distributionId: string;
  projectId: string;
  investorWalletAddress: string;
  tokenAmount: number;
  type: 'airdrop' | 'vesting' | 'private_sale';
  vestingScheduleId?: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
}

export interface VestingSchedule {
  vestingScheduleId: string;
  projectId: string;
  totalAmount: number;
  startDate: Date;
  cliffDuration: number; // in days
  vestingDuration: number; // in days
  tokensPerPeriod: number;
}

export interface StakingPool {
  poolId: string;
  projectId: string;
  stakingToken: string;
  rewardToken: string;
  apy: number;
  totalStaked: number;
  minimumStake: number;
  status: 'active' | 'paused' | 'ended';
}