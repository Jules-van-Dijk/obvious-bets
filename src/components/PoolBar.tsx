import { motion } from 'framer-motion';
import { eur } from '../lib/format';

interface Props {
  yesPool: number;
  noPool: number;
  yesCount: number;
  noCount: number;
}

// Live view of the forming pot: proportional split bar plus each side's total.
export function PoolBar({ yesPool, noPool, yesCount, noCount }: Props) {
  const total = yesPool + noPool;
  const yesPct = total > 0 ? (yesPool / total) * 100 : 50;

  return (
    <div>
      <div className="flex justify-between items-end mb-1.5">
        <div className="text-left">
          <div className="num text-lg font-bold text-yes leading-none">{eur(yesPool)}</div>
          <div className="text-[10px] text-text-dim mt-0.5">YES · {yesCount} in</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-widest text-text-faint">Pot</div>
          <div className="num text-sm text-text font-semibold">{eur(total)}</div>
        </div>
        <div className="text-right">
          <div className="num text-lg font-bold text-no leading-none">{eur(noPool)}</div>
          <div className="text-[10px] text-text-dim mt-0.5">{noCount} in · NO</div>
        </div>
      </div>
      <div className="h-2.5 rounded-full overflow-hidden bg-no flex">
        <motion.div
          className="h-full bg-yes"
          animate={{ width: `${yesPct}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}
