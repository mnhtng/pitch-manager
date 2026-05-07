import { theme } from '@/theme/theme';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

type Props = {
    label: string;
    selected?: boolean;
    onPress?: () => void;
}

export default function Chip({
    label,
    selected,
    onPress,
}: Props) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[
                styles.chip,
                selected && styles.chipSelected
            ]}
        >
            <Text style={[
                styles.label,
                selected && styles.labelSelected
            ]}>
                {label}
            </Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: theme.colors.background,
        borderRadius: theme.radius.xl,
        borderColor: theme.colors.textMuted,
        borderWidth: 1,
        marginRight: 8,
    },
    chipSelected: {
        backgroundColor: theme.colors.textMuted,
    },
    label: {
        color: theme.colors.text,
    },
    labelSelected: {
        color: theme.colors.background,
    },
});
