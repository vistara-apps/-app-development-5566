import { Project, Distribution, VestingSchedule } from '../types';

// Mock API service to simulate backend interactions
class MockApiService {
  private delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  async deployToken(tokenData: Partial<Project>): Promise<{ contractAddress: string; transactionHash: string }> {
    await this.delay(2000); // Simulate deployment time
    
    // Mock contract address generation
    const contractAddress = `0x${Math.random().toString(16).substr(2, 40)}`;
    const transactionHash = `0x${Math.random().toString(16).substr(2, 64)}`;
    
    return { contractAddress, transactionHash };
  }

  async distributeTokens(distributions: Partial<Distribution>[]): Promise<{ transactionHash: string }> {
    await this.delay(1500); // Simulate distribution time
    
    const transactionHash = `0x${Math.random().toString(16).substr(2, 64)}`;
    return { transactionHash };
  }

  async createVestingSchedule(schedule: Partial<VestingSchedule>): Promise<{ scheduleId: string }> {
    await this.delay(1000);
    
    const scheduleId = `vs_${Math.random().toString(36).substr(2, 9)}`;
    return { scheduleId };
  }

  async uploadToIPFS(file: File): Promise<{ ipfsHash: string; url: string }> {
    await this.delay(800);
    
    const ipfsHash = `Qm${Math.random().toString(36).substr(2, 44)}`;
    const url = `https://ipfs.io/ipfs/${ipfsHash}`;
    
    return { ipfsHash, url };
  }

  async getGasEstimate(chain: string): Promise<{ gasPrice: string; estimatedCost: string }> {
    await this.delay(500);
    
    const gasPrices = {
      ethereum: { gasPrice: '30', estimatedCost: '0.012' },
      polygon: { gasPrice: '35', estimatedCost: '0.0004' },
      bsc: { gasPrice: '5', estimatedCost: '0.0008' },
      arbitrum: { gasPrice: '0.5', estimatedCost: '0.003' },
      base: { gasPrice: '0.8', estimatedCost: '0.002' },
    };
    
    return gasPrices[chain as keyof typeof gasPrices] || gasPrices.ethereum;
  }
}

export const mockApi = new MockApiService();