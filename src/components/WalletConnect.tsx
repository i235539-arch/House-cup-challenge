import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { useReadContract } from 'wagmi';
import { Button } from '@/components/ui/button';
import { Wallet, LogOut, Coins } from 'lucide-react';
import { motion } from 'framer-motion';
import { GALLEON_ADDRESS, GALLEON_ABI } from '@/config/contracts';
import { formatUnits } from 'viem';

export const WalletConnect = () => {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  
  const { data: balance } = useReadContract({
    address: GALLEON_ADDRESS,
    abi: GALLEON_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
  });

  if (isConnected && address) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 parchment px-6 py-3 rounded-xl border-2 border-primary/30"
      >
        <div className="flex items-center gap-2 text-sm">
          <Coins className="w-4 h-4 text-primary animate-glow" />
          <span className="font-semibold text-primary">
            {balance ? formatUnits(balance, 18) : '0'} GAL
          </span>
        </div>
        <div className="h-6 w-px bg-border" />
        <div className="text-sm font-medium">
          {address.slice(0, 6)}...{address.slice(-4)}
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => disconnect()}
          className="gap-2"
        >
          <LogOut className="w-4 h-4" />
          Disconnect
        </Button>
      </motion.div>
    );
  }

  return (
    <Button
      size="lg"
      onClick={() => connect({ connector: connectors[0] })}
      className="gap-2 animate-glow"
    >
      <Wallet className="w-5 h-5" />
      Connect Wallet
    </Button>
  );
};
