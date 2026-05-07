import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router';
import { theme } from '@/theme/theme';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: theme.colors.background,
                    borderTopColor: theme.colors.border,
                },
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: theme.colors.textMuted,
            }}
        >
            <Tabs.Screen
                name='index'
                options={{
                    title: 'Pitches',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialIcons name='stadium' size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name='bookings'
                options={{
                    title: 'Bookings',
                    tabBarIcon: ({ color, size }) => (
                        <MaterialIcons name='event-available' size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    )
}