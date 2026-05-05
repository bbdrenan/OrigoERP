import { Stack } from 'expo-router';

export default function BusinessLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="dre" />
      <Stack.Screen name="pricing" />
      <Stack.Screen name="goals" />
      <Stack.Screen name="expenses" />
    </Stack>
  );
}
