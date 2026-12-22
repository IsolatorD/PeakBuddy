import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { type MindfulMode, MindfulSessionView } from '@/features/mindful/components/MindfulSessionView';

export default function MindfulScreen() {
  const { mode } = useLocalSearchParams<{ mode?: MindfulMode }>();
  return <MindfulSessionView initialMode={mode} />;
}
