import { Ionicons } from '@expo/vector-icons'
import { StyleSheet, View, Text } from 'react-native'
import { theme } from '@/theme/theme'
import { usePathname } from 'expo-router'
import { getScreenTitle } from '@/utils/string';

export default function Header() {
    const pathname = usePathname();
    const appName = getScreenTitle(pathname);

    return (
        <View style={styles.container}>
            <Ionicons name="football" size={30} color={theme.colors.secondary} />
            <Text style={styles.appName}>{appName}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: 10,
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.background,
    },
    appName: {
        fontSize: 26,
        fontWeight: '900',
        color: theme.colors.secondary,
        marginLeft: 10,
    },
})
