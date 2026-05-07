import Avatar from '@/components/ui/avatar';
import { Booking as BookingItemType } from '@/features/bookings/types/type';
import { theme } from '@/theme/theme';
import { formatPrice } from '@/utils/currency';
import { Ionicons as Icon } from '@expo/vector-icons';
import React, { useRef } from 'react';
import {
    Alert,
    Animated,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';

// ─── Left action (Edit) ────────────────────────────────────────────────────────
function LeftAction(
    progress: Animated.AnimatedInterpolation<number>,
    _drag: Animated.AnimatedInterpolation<number>,
    onEdit: () => void,
) {
    const trans = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [-80, 0],
    });

    return (
        <Animated.View style={[styles.swipeAction, styles.editAction, { transform: [{ translateX: trans }] }]}>
            <TouchableOpacity style={styles.swipeActionInner} onPress={onEdit}>
                <Icon name='pencil' size={20} color={theme.colors.background} />
                <Text style={styles.swipeLabel}>Edit</Text>
            </TouchableOpacity>
        </Animated.View>
    );
}

// ─── Right action (Delete) ─────────────────────────────────────────────────────
function RightAction(
    progress: Animated.AnimatedInterpolation<number>,
    _drag: Animated.AnimatedInterpolation<number>,
    onDelete: () => void,
) {
    const trans = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [80, 0],
    });

    return (
        <Animated.View style={[styles.swipeAction, styles.deleteAction, { transform: [{ translateX: trans }] }]}>
            <TouchableOpacity style={styles.swipeActionInner} onPress={onDelete}>
                <Icon name="trash" size={20} color={theme.colors.background} />
                <Text style={styles.swipeLabel}>Delete</Text>
            </TouchableOpacity>
        </Animated.View>
    );
}


// ─── TimeColumn ───────────────────────────────────────────────────────────────
interface TimeColumnProps {
    startTime: string;
    endTime: string;
    dotColor: string;
    isFirst: boolean;
    isLast: boolean;
    lineWidth?: number;
    dotCenterY?: number;
}

function TimeColumn({
    startTime,
    endTime,
    dotColor,
    isFirst,
    isLast,
    lineWidth = 1.5,
    dotCenterY = 43,
}: TimeColumnProps) {
    // Horizontal centre of the 52px column
    const lineLeft = 52 / 2 - lineWidth / 2;

    return (
        <View style={styles.timeCol}>
            {/* Line segment ABOVE the dot — not rendered for the first item */}
            {!isFirst && (
                <View
                    style={[
                        styles.lineSegmentBase,
                        { left: lineLeft, top: 0, width: lineWidth, height: dotCenterY },
                    ]}
                />
            )}

            {/* Line segment BELOW the dot — not rendered for the last item */}
            {!isLast && (
                <View
                    style={[
                        styles.lineSegmentBase,
                        { left: lineLeft, top: dotCenterY, bottom: -12, width: lineWidth },
                    ]}
                />
            )}

            {/* Readable content — sits above the line via zIndex */}
            <Text style={styles.timeText}>{startTime}</Text>
            <View style={[styles.timeDot, { borderColor: dotColor }]} />
            <Text style={styles.timeText}>{endTime}</Text>
        </View>
    );
}

// ─── BookingItem ──────────────────────────────────────────────────────────
interface Props {
    item: BookingItemType;
    onEdit: (booking: BookingItemType) => void;
    onDelete: (id: string) => void;
    isFirst?: boolean;
    isLast?: boolean;
}

export default function BookingItemCard({ item, onEdit, onDelete, isFirst = false, isLast = false }: Props) {
    const swipeRef = useRef<Swipeable>(null);
    const teamName = item.teamBooking?.name || 'Team';
    const teamMembers = item.teamBooking?.members;

    const handleEdit = () => {
        swipeRef.current?.close();
        onEdit(item);
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete Booking',
            'Are you sure you want to delete this booking?',
            [
                { text: 'Cancel', style: 'cancel', onPress: () => swipeRef.current?.close() },
                { text: 'Delete', style: 'destructive', onPress: onDelete ? () => onDelete(item.id) : undefined },
            ]
        );
    };

    return (
        <View style={styles.rowWrapper}>
            {/* ── Time column ── */}
            <TimeColumn
                startTime={item.startTime}
                endTime={item.endTime}
                dotColor={theme.colors.primary}
                isFirst={isFirst}
                isLast={isLast}
            />

            {/* ── Swipeable card ── */}
            <Swipeable
                ref={swipeRef}
                friction={2}
                leftThreshold={50}
                rightThreshold={50}
                renderLeftActions={(progress, drag) => LeftAction(progress, drag, handleEdit)}
                renderRightActions={(progress, drag) => RightAction(progress, drag, handleDelete)}
                overshootLeft={false}
                overshootRight={false}
                containerStyle={styles.swipeContainer}
            >
                <View style={styles.card}>
                    {/* ── Card header ── */}
                    <View style={styles.cardHeader}>
                        <View style={styles.headerLeft}>
                            <Text style={styles.pitchName}>
                                {item.pitch.name}
                            </Text>
                        </View>
                        <View style={styles.statusBadge}>
                            <Text style={styles.statusText}>{item.pitch.type}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* ── Team booking ── */}
                    <View style={styles.teamRow}>
                        <Avatar name={teamName} />
                        <View style={styles.teamInfo}>
                            <Text style={styles.teamName} numberOfLines={1}>
                                {teamName}
                            </Text>
                            {teamMembers ? (
                                <Text style={styles.teamMeta}>{teamMembers} players</Text>
                            ) : null}
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* ── Footer ── */}
                    <View style={styles.cardFooter}>
                        <Text style={styles.priceText}>{formatPrice(item.pitch.price)}</Text>
                    </View>
                </View>
            </Swipeable>
        </View>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    rowWrapper: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    // Time column
    timeCol: {
        width: 52,
        alignItems: 'center',
        paddingTop: 14,
        marginRight: 10,
        position: 'relative',
        alignSelf: 'stretch',
    },
    lineSegmentBase: {
        position: 'absolute',
        backgroundColor: theme.colors.primary,
        opacity: 0.55,
    },
    timeText: {
        fontSize: 13,
        fontWeight: '700',
        color: theme.colors.text,
        letterSpacing: -0.3,
        zIndex: 1,
    },
    timeDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: theme.colors.primary,
        marginVertical: 5,
    },
    // Swipeable
    swipeContainer: {
        flex: 1,
        borderRadius: 14,
        overflow: 'hidden',
    },
    swipeAction: {
        justifyContent: 'center',
        alignItems: 'center',
        width: 80,
    },
    swipeActionInner: {
        flex: 1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 4,
    },
    editAction: {
        backgroundColor: theme.colors.info,
        borderTopLeftRadius: 14,
        borderBottomLeftRadius: 14,
    },
    deleteAction: {
        backgroundColor: theme.colors.danger,
        borderTopRightRadius: 14,
        borderBottomRightRadius: 14,
    },
    swipeLabel: {
        color: theme.colors.background,
        fontSize: 11,
        fontWeight: '600',
        marginTop: 2,
    },
    // Card
    card: {
        backgroundColor: theme.colors.background,
        borderRadius: 14,
        padding: 14,
        shadowColor: theme.colors.textMuted,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    // Card header
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    pitchName: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.text,
        letterSpacing: -0.3,
    },
    statusBadge: {
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderWidth: 1,
        backgroundColor: theme.colors.background,
        borderColor: theme.colors.secondary,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '600',
        color: theme.colors.secondary,
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.border,
        marginVertical: 8,
    },
    teamRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 2,
    },
    teamInfo: {
        alignItems: 'center',
        maxWidth: '70%',
    },
    teamName: {
        fontSize: 13,
        fontWeight: '700',
        color: theme.colors.text,
    },
    teamMeta: {
        fontSize: 11,
        fontWeight: '600',
        color: theme.colors.textMuted,
        marginTop: 2,
    },
    // Footer
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    priceText: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.secondary,
    },
});