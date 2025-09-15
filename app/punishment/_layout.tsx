import { Stack } from 'expo-router';

export default function PunishmentLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: 'modal',
        animation: 'slide_from_bottom',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="typing" />
      <Stack.Screen name="memory" />
      <Stack.Screen name="math" />
      <Stack.Screen name="voice" />
    </Stack>
  );
}