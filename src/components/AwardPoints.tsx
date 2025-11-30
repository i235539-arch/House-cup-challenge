import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Award, Loader2 } from 'lucide-react';
import { GALLEON_ADDRESS, GALLEON_ABI, HOGWARTS_POINTS_ADDRESS, HOGWARTS_POINTS_ABI, HOUSES } from '@/config/contracts';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { parseUnits } from 'viem';

export const AwardPoints = () => {
  const { address, isConnected } = useAccount();
  const [selectedHouse, setSelectedHouse] = useState('');
  const [points, setPoints] = useState('');
  const [reason, setReason] = useState('');
  const [step, setStep] = useState<'idle' | 'approving' | 'awarding'>('idle');
  
  const { writeContract: writeApprove, data: approveHash, isPending: isApprovePending, error: approveError } = useWriteContract();
  const { writeContract: writeAward, data: awardHash, isPending: isAwardPending, error: awardError } = useWriteContract();
  
  const { isSuccess: isApproveSuccess, isLoading: isApproveConfirming } = useWaitForTransactionReceipt({
    hash: approveHash,
  });
  
  const { isSuccess: isAwardSuccess, isLoading: isAwardConfirming } = useWaitForTransactionReceipt({
    hash: awardHash,
  });

  // Handle approval success - auto-proceed to award
  useEffect(() => {
    if (isApproveSuccess && step === 'approving' && approveHash) {
      toast.success('Step 1/2: Tokens approved!', {
        description: 'Now awarding points...',
      });
      setStep('awarding');
      
      const pointsNum = BigInt(parseInt(points));
      
      try {
        writeAward({
          address: HOGWARTS_POINTS_ADDRESS,
          abi: HOGWARTS_POINTS_ABI,
          functionName: 'awardPoints',
          args: [selectedHouse, pointsNum, reason],
        } as any);
      } catch (err: any) {
        console.error('Award error:', err);
        toast.error('Failed to award points', {
          description: err.message || 'Transaction failed',
        });
        setStep('idle');
      }
    }
  }, [isApproveSuccess, step, approveHash, points, selectedHouse, reason, writeAward]);

  // Handle award success
  useEffect(() => {
    if (isAwardSuccess && step === 'awarding' && awardHash) {
      toast.success('Step 2/2: Points awarded!', {
        description: `${points} points awarded to ${selectedHouse}`,
        duration: 5000,
      });
      // Reset form
      setSelectedHouse('');
      setPoints('');
      setReason('');
      setStep('idle');
    }
  }, [isAwardSuccess, step, awardHash, points, selectedHouse]);

  // Handle errors
  useEffect(() => {
    if (approveError) {
      console.error('Approve error:', approveError);
      toast.error('Failed to approve tokens', {
        description: approveError.message || 'Transaction failed',
      });
      setStep('idle');
    }
  }, [approveError]);

  useEffect(() => {
    if (awardError) {
      console.error('Award error:', awardError);
      toast.error('Failed to award points', {
        description: awardError.message || 'Transaction failed',
      });
      setStep('idle');
    }
  }, [awardError]);

  const handleAwardPoints = async () => {
    if (!address) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (!selectedHouse || !points || !reason) {
      toast.error('Please fill in all fields');
      return;
    }

    const pointsNum = parseInt(points);
    if (isNaN(pointsNum) || pointsNum < 1 || pointsNum > 200) {
      toast.error('Points must be between 1 and 200');
      return;
    }

    try {
      // Step 1: Approve GAL tokens
      setStep('approving');
      const approvalAmount = parseUnits('10', 18); // 10 GAL

      writeApprove({
        address: GALLEON_ADDRESS,
        abi: GALLEON_ABI,
        functionName: 'approve',
        args: [HOGWARTS_POINTS_ADDRESS, approvalAmount],
      } as any);
      
      toast.success('Step 1/2: Approval requested', {
        description: 'Please confirm in MetaMask...',
      });
    } catch (err: any) {
      console.error('Award points error:', err);
      toast.error('Failed to approve tokens', {
        description: err.message || 'Transaction failed',
      });
      setStep('idle');
    }
  };

  const isLoading = step !== 'idle' || isApprovePending || isApproveConfirming || isAwardPending || isAwardConfirming;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="parchment p-8 rounded-xl border-2 border-primary/30"
    >
      <div className="flex items-center gap-3 mb-6">
        <Award className="w-8 h-8 text-primary" />
        <h2 className="text-3xl font-bold">Award House Points</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Select House</label>
          <Select value={selectedHouse} onValueChange={setSelectedHouse} disabled={isLoading}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a house..." />
            </SelectTrigger>
            <SelectContent>
              {HOUSES.map((house) => (
                <SelectItem key={house} value={house}>
                  {house}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Points (1-200)</label>
          <Input
            type="number"
            min="1"
            max="200"
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            placeholder="Enter points..."
            disabled={isLoading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Reason</label>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Why are you awarding these points?"
            rows={3}
            disabled={isLoading}
          />
        </div>

        <div className="p-4 rounded-lg bg-muted/50 text-sm">
          <p className="font-semibold mb-1">📝 Transaction Flow:</p>
          <p className="text-muted-foreground">
            1. First: Approve 10 GAL tokens (MetaMask popup)<br />
            2. Then: Award points to house (MetaMask popup)
          </p>
        </div>

        <Button
          onClick={handleAwardPoints}
          disabled={!isConnected || isLoading || !selectedHouse || !points || !reason}
          className="w-full gap-2"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              {step === 'approving' ? 'Step 1/2: Approving...' : 'Step 2/2: Awarding...'}
            </>
          ) : (
            <>
              <Award className="w-4 h-4" />
              Award Points (Costs 10 GAL)
            </>
          )}
        </Button>
      </div>
    </motion.div>
  );
};
