import React from 'react';
import { router } from 'expo-router';
import { Screen, EmptyState, Button } from '@/components/ui';

export default function NotFound() {
  return (
    <Screen>
      <EmptyState emoji="🧭" title="This page wandered off" text="Let's get you back to your feed."
        action={<Button label="Go to Feed" onPress={() => router.replace('/')} />} />
    </Screen>
  );
}
