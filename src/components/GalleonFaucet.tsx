import { useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { Button } from '@/components/ui/button';
import { Droplets, Loader2 } from 'lucide-react';
import { GALLEON_ADDRESS, GALLEON_ABI } from '@/config/contracts';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { parseUnits } from 'viem';

export const GalleonFaucet = () => {
  const { address, isConnected } = useAccount();
  
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  useEffect(() => {
    if (isSuccess) {
      toast.success('100 GAL tokens received!', {
        description: 'Check your wallet balance',
      });
    }
  }, [isSuccess]);

  useEffect(() => {
    if (error) {
      console.error('Faucet error:', error);
      toast.error('Failed to request tokens', {
        description: error.message || 'Transaction failed',
      });
    }
  }, [error]);

  const handleFaucet = async () => {
    if (!address) {
      toast.error('Please connect your wallet first');
      return;
    }

    try {
      const result = writeContract({
        address: GALLEON_ADDRESS,
        abi: GALLEON_ABI,
        functionName: 'faucet',
        args: [address, parseUnits('100', 18)],
      } as any);
      
      toast.success('🎉 Transaction submitted!', {
        description: 'Waiting for confirmation...',
      });
    } catch (err: any) {
      console.error('Faucet error:', err);
      toast.error('Failed to request tokens', {
        description: err.message || 'Transaction failed',
      });
    }
  };

  const isLoading = isPending || isConfirming;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="parchment p-6 rounded-xl border-2 border-primary/30"
    >
      <div className="flex items-center gap-3 mb-4">
        <Droplets className="w-6 h-6 text-primary" />
        <h3 className="text-xl font-bold">Galleon Faucet</h3>
      </div>
      <p className="text-muted-foreground mb-4">
        Get 100 GAL tokens to participate in the House Cup competition
      </p>
      <Button
        onClick={handleFaucet}
        disabled={!isConnected || isLoading}
        className="w-full gap-2"
        size="lg"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            {isConfirming ? 'Confirming...' : 'Requesting...'}
          </>
        ) : (
          <>
            <Droplets className="w-4 h-4" />
            Get 100 GAL
          </>
        )}
      </Button>
    </motion.div>
  );
};
