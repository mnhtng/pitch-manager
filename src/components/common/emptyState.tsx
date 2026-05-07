import { View, Text, StyleSheet } from 'react-native'
import { theme } from '@/theme/theme'
import { Ionicons } from '@expo/vector-icons'

export default function EmptyState({
    title
}: {
    title?: string
}) {
    if (title && title === 'bookings') {
        return (
            <View style={styles.container}>
                <Ionicons name="calendar-number-outline" size={100} color={theme.colors.textMuted} />

                <Text style={styles.title}>No bookings today</Text>
                <Text style={styles.subtitle}>All pitches are available</Text>
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <Ionicons name="football-outline" size={100} color={theme.colors.textMuted} />

            <Text style={styles.title}>
                No pitches found
            </Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        marginTop: 100,
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 30,
        fontWeight: '700',
        color: theme.colors.textMuted,
        textAlign: 'center',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 20,
        color: theme.colors.textMuted,
    },
})