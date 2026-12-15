import type { ReactNode } from 'react';

export interface FormBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
  footer?: ReactNode;
  maxHeightRatio?: number;
  children: ReactNode;
}
