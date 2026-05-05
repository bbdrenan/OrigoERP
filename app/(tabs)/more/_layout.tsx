import { Stack } from 'expo-router';

export default function MoreLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="reports" />
      <Stack.Screen name="sync" />
      <Stack.Screen name="permissions" />
      <Stack.Screen name="audit" />
      <Stack.Screen name="nfe" />
      <Stack.Screen name="help" />
    </Stack>
  );
}
