import { StyleSheet } from 'react-native';

export const theme = {
    colors: {
        primary: '#2ECC71',
        secondary: '#276b3c',
        danger: '#E74C3C',
        info: '#3498DB',

        background: '#F8F9FA',
        surface: '#FFFFFF',

        text: '#111827',
        textMuted: '#6B7280',

        border: '#E5E7EB',
    },

    spacing: (n: number) => n * 8,

    radius: {
        sm: 8,
        md: 12,
        lg: 16,
        xl: 20,
    },

    typography: {
        heading: {
            fontSize: 22,
            fontWeight: '700',
        },
        body: {
            fontSize: 16,
            fontWeight: '400',
        },
        label: {
            fontSize: 14,
            fontWeight: '500',
        },
    },
};

export const globalStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingTop: 10,
        paddingHorizontal: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.colors.text,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: theme.colors.textMuted,
        marginTop: 30,
        marginBottom: 16,
    },
    empty: {
        color: theme.colors.textMuted,
        fontSize: 14,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
});