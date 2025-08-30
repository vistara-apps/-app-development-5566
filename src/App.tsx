import React, { useState } from 'react';
import { AppShell } from './components/Layout/AppShell';
import { Dashboard } from './components/Dashboard/Dashboard';
import { TokenConfigForm } from './components/TokenCreation/TokenConfigForm';
import { DistributionManager } from './components/Distribution/DistributionManager';
import { StakingManager } from './components/Staking/StakingManager';
import { AppProvider } from './context/AppContext';

type View = 'dashboard' | 'create-token' | 'distribute' | 'staking';

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const renderCurrentView = () => {
    switch (currentView) {
      case 'create-token':
        return <TokenConfigForm />;
      case 'distribute':
        return <DistributionManager />;
      case 'staking':
        return <StakingManager />;
      default:
        return (
          <Dashboard
            onCreateToken={() => setCurrentView('create-token')}
            onDistribute={() => setCurrentView('distribute')}
            onStaking={() => setCurrentView('staking')}
          />
        );
    }
  };

  return (
    <AppProvider>
      <AppShell>
        <div className="animate-fade-in">
          {currentView !== 'dashboard' && (
            <div className="mb-6">
              <button
                onClick={() => setCurrentView('dashboard')}
                className="text-text-secondary hover:text-text-primary transition-colors text-sm"
              >
                ← Back to Dashboard
              </button>
            </div>
          )}
          {renderCurrentView()}
        </div>
      </AppShell>
    </AppProvider>
  );
}

export default App;