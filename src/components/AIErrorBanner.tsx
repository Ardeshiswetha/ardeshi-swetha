import {AlertCircle} from 'lucide-react';

interface AIErrorBannerProps {
  error: string | null;
  onUseSample?: () => void;
  onDismiss?: () => void;
}

export function AIErrorBanner({
  error,
  onUseSample,
  onDismiss,
}: AIErrorBannerProps) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-950 text-sm">
      <div className="flex items-start gap-2.5 min-w-0">
        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="min-w-0">
          <p className="font-medium text-amber-950">Live AI unavailable</p>
          <p className="text-xs text-amber-800 break-words">{error}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onUseSample && (
          <button
            type="button"
            onClick={onUseSample}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-white border border-amber-300 text-amber-950 hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0">
            Load Sample Output
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="px-2.5 py-1.5 text-xs font-medium text-amber-800 hover:text-amber-950 transition-colors whitespace-nowrap shrink-0">
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}
