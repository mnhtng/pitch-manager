import { theme } from '@/theme/theme';
import { View, Text, StyleSheet } from 'react-native';

export default function Avatar({ name, size = 28 }: { name: string; size?: number }) {
    const initials = name
        .split(' ')
        .map(w => w[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();

    // deterministic hue from name
    const hue = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;

    return (
        <View
            style={[
                styles.teamAvatar,
                { width: size, height: size, borderRadius: size / 2, backgroundColor: `hsl(${hue}, 60%, 50%)` },
            ]}
        >
            <Text style={[styles.teamAvatarText, { fontSize: size * 0.38 }]}>{initials}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    teamAvatar: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    teamAvatarText: {
        color: theme.colors.surface,
        fontWeight: '700',
    },
});
