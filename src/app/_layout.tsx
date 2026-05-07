import Header from '@/components/common/header';
import { theme } from "@/theme/theme";
import { Stack } from "expo-router";
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.background,
          },
          headerShadowVisible: false,
          headerTitleAlign: "left",
          headerTitle: () => <Header />,
        }}
      >
        <Stack.Screen name='(tabs)' />
      </Stack>
    </GestureHandlerRootView>
  );
}
