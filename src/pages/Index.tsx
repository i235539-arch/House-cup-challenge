import { WalletConnect } from '@/components/WalletConnect';
import { GalleonFaucet } from '@/components/GalleonFaucet';
import { SortingHat } from '@/components/SortingHat';
import { Leaderboard } from '@/components/Leaderboard';
import { AwardPoints } from '@/components/AwardPoints';
import { HouseDisplay } from '@/components/HouseDisplay';
import { StarryBackground } from '@/components/StarryBackground';
import { useAccount } from 'wagmi';
import { motion } from 'framer-motion';
import { Wand2 } from 'lucide-react';

const Index = () => {
  const { isConnected } = useAccount();

  return (
    <div className="min-h-screen relative overflow-hidden">
      <StarryBackground />
      
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3"
              >
                <Wand2 className="w-8 h-8 text-primary animate-float" />
                <div>
                  <h1 className="text-2xl font-bold">Hogwarts House Cup</h1>
                  <p className="text-sm text-muted-foreground">Blockchain Competition</p>
                </div>
              </motion.div>
              <WalletConnect />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">
          {!isConnected ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-2xl mx-auto text-center py-20"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="inline-block mb-8"
              >
                <Wand2 className="w-24 h-24 text-primary" />
              </motion.div>
              <h2 className="text-5xl font-bold mb-6">Welcome to Hogwarts</h2>
              <p className="text-xl text-muted-foreground mb-8">
                Connect your wallet to begin your magical journey and compete for the House Cup
              </p>
              <div className="parchment p-8 rounded-xl border-2 border-primary/30 text-left">
                <h3 className="text-2xl font-bold mb-4">📜 How It Works</h3>
                <ol className="space-y-3 text-muted-foreground">
                  <li className="flex gap-3">
                    <span className="font-bold text-primary">1.</span>
                    <span>Connect your MetaMask wallet (Sepolia testnet)</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-primary">2.</span>
                    <span>Get 100 GAL tokens from the faucet</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-primary">3.</span>
                    <span>Undergo the Sorting Hat ceremony to join a house</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-primary">4.</span>
                    <span>Award points to any house (costs 10 GAL)</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-bold text-primary">5.</span>
                    <span>Watch the leaderboard to see which house leads!</span>
                  </li>
                </ol>
              </div>
            </motion.div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-6">
                <HouseDisplay />
                <GalleonFaucet />
                <SortingHat />
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                <Leaderboard />
                <AwardPoints />
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-border/50 backdrop-blur-sm bg-background/80 mt-20">
          <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
            <p>Built on Sepolia Testnet | Powered by Wagmi + Viem</p>
            <p className="mt-2">Galleon Token: {GALLEON_ADDRESS.slice(0, 10)}...</p>
            <p>HogwartsPoints: {HOGWARTS_POINTS_ADDRESS.slice(0, 10)}...</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

// Import contract addresses for footer
import { GALLEON_ADDRESS, HOGWARTS_POINTS_ADDRESS } from '@/config/contracts';

export default Index;
