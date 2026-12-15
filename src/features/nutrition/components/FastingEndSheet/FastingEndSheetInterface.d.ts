export interface FastingEndSheetProps {
  visible: boolean;
  protocol: string;
  targetHours: number;
  elapsedSeconds: number;
  onContinue: () => void;
  onConfirmEnd: () => void;
}
