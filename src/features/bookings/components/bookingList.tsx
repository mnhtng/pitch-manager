import EmptyState from '@/components/common/emptyState';
import BookingItemCard from '@/features/bookings/components/bookingItem';
import { Booking as BookingItem } from '@/features/bookings/types/type';
import { theme } from '@/theme/theme';
import {
    FlatList,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

interface BookingListProps {
    data?: BookingItem[];
    onEdit: (booking: BookingItem) => void;
    onDelete: (id: string) => void;
    headerTitle?: string;
    headerSubtitle?: string;
}

export default function BookingList({
    data = [],
    onEdit,
    onDelete,
    headerTitle = "Today's Schedule",
    headerSubtitle,
}: BookingListProps) {
    return (
        <GestureHandlerRootView style={styles.root}>
            <FlatList
                data={data}
                keyExtractor={(item) => item.id}
                renderItem={({ item, index }) => (
                    <BookingItemCard
                        item={item}
                        onEdit={onEdit}
                        onDelete={onDelete}
                        isFirst={index === 0}
                        isLast={index === data.length - 1}
                    />
                )}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={<EmptyState title="bookings" />}
                ListHeaderComponent={
                    <View style={styles.listHeader}>
                        <Text style={styles.headerTitle}>{headerTitle}</Text>
                        {headerSubtitle && (
                            <Text style={styles.headerSubtitle}>{headerSubtitle}</Text>
                        )}
                    </View>
                }
                initialNumToRender={5}
                maxToRenderPerBatch={5}
            />
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    listContent: {
        paddingBottom: 60,
    },
    // Header
    listHeader: {
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 16,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: theme.colors.text,
        letterSpacing: -0.5,
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 13,
        color: theme.colors.textMuted,
        marginBottom: 14,
    },
});