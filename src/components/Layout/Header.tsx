import React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Coins, Zap } from 'lucide-react';

export function Header() {
  return (
    <header className="bg-surface border-b border-gray-700">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <Zap className="h-8 w-8 text-accent" />
              <span className="text-xl font-bold text-text-primary">Tokenflow</span>
            </div>
            <div className="hidden md:block text-sm text-text-secondary">
              Launch your crypto fundraising, no code required.
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#" className="text-text-secondary hover:text-text-primary transition-colors">
                Dashboard
              </a>
              <a href="#" className="text-text-secondary hover:text-text-primary transition-colors">
                Create Token
              </a>
              <a href="#" className="text-text-secondary hover:text-text-primary transition-colors">
                Distribute
              </a>
              <a href="#" className="text-text-secondary hover:text-text-primary transition-colors">
                Staking
              </a>
            </nav>
            
            <ConnectButton />
          </div>
        </div>
      </div>
    </header>
  );
}