import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    Animated,
    FlatList,
    Modal,
    PanResponder,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    type ListRenderItemInfo,
} from 'react-native';
import { DAYS, MONTHS } from '@/constants/datetime';
import { addDays, isSameDay, startOfWeek } from '@/utils/datetime';
import { theme } from '@/theme/theme';

interface DayItem {
    date: Date;
    dayLabel: string; // e.g. 'MON'
    dayNum: number;
    isToday: boolean;
    isSelected: boolean;
}

interface CalendarStripProps {
    initialDate?: Date; // defaults to today
    onDateSelected?: (date: Date) => void;
    showNavArrows?: boolean;
    accentColor?: string;
    wrapperStyle?: any;
}

interface DayCellProps {
    item: DayItem;
    accentColor: string;
    onPress: (date: Date) => void;
    onLongPress: (date: Date) => void;
}

function toKey(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ──── DayCell ────────────────────────────────────────────────────────────────

const DayCell: React.FC<DayCellProps> = ({
    item,
    accentColor,
    onPress,
    onLongPress,
}) => {
    const scale = useRef(new Animated.Value(item.isSelected ? 1 : 0.92)).current;
    const shadowOpacity = useRef(
        new Animated.Value(item.isSelected ? 0.22 : 0),
    ).current;

    useEffect(() => {
        Animated.parallel([
            Animated.spring(scale, {
                toValue: item.isSelected ? 1 : 0.92,
                useNativeDriver: false,
                damping: 14,
                stiffness: 200,
            }),
            Animated.timing(shadowOpacity, {
                toValue: item.isSelected ? 0.22 : 0,
                duration: 180,
                useNativeDriver: false, // shadow can't use native driver
            }),
        ]).start();
    }, [item.isSelected, scale, shadowOpacity]);

    return (
        <Pressable
            onPress={() => onPress(item.date)}
            onLongPress={() => onLongPress(item.date)}
            delayLongPress={420}
        >
            <Animated.View
                style={[
                    styles.dayCell,
                    item.isSelected && {
                        backgroundColor: accentColor,
                        transform: [{ scale }],
                        shadowColor: accentColor,
                        shadowOpacity: shadowOpacity as any,
                        shadowRadius: 10,
                        shadowOffset: { width: 0, height: 4 },
                        elevation: 8,
                    },
                    item.isToday &&
                    !item.isSelected && {
                        borderWidth: 1.5,
                        borderColor: accentColor,
                    },
                ]}
            >
                {/* Day letter */}
                <Text
                    style={[
                        styles.dayLabel,
                        item.isSelected && styles.dayLabelSelected,
                        item.isToday && !item.isSelected && { color: accentColor },
                    ]}
                >
                    {item.dayLabel}
                </Text>

                {/* Day number */}
                <Text
                    style={[
                        styles.dayNum,
                        item.isSelected && styles.dayNumSelected,
                        item.isToday && !item.isSelected && { color: accentColor },
                    ]}
                >
                    {item.dayNum}
                </Text>
            </Animated.View>
        </Pressable>
    );
};

// ─── MonthPicker Modal ────────────────────────────────────────────────────────

interface MonthPickerProps {
    visible: boolean;
    currentYear: number;
    currentMonth: number;
    accentColor: string;
    onSelect: (year: number, month: number) => void;
    onClose: () => void;
}

const MonthPicker: React.FC<MonthPickerProps> = ({
    visible,
    currentYear,
    currentMonth,
    accentColor,
    onSelect,
    onClose,
}) => {
    const [year, setYear] = useState(currentYear);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable style={styles.picker} onPress={() => { }}>
                    {/* Year row */}
                    <View style={styles.pickerYearRow}>
                        <TouchableOpacity onPress={() => setYear(y => y - 1)}>
                            <Text style={styles.pickerArrow}>‹</Text>
                        </TouchableOpacity>
                        <Text style={styles.pickerYear}>{year}</Text>
                        <TouchableOpacity onPress={() => setYear(y => y + 1)}>
                            <Text style={styles.pickerArrow}>›</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Month grid */}
                    <View style={styles.monthGrid}>
                        {MONTHS.map((name, idx) => {
                            const isActive = idx === currentMonth && year === currentYear;
                            return (
                                <TouchableOpacity
                                    key={name}
                                    style={[
                                        styles.monthCell,
                                        isActive && {
                                            backgroundColor: accentColor,
                                            borderRadius: 10,
                                        },
                                    ]}
                                    onPress={() => {
                                        onSelect(year, idx);
                                        onClose();
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.monthCellText,
                                            isActive && { color: '#fff', fontWeight: '700' },
                                        ]}
                                    >
                                        {name.slice(0, 3)}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

// ─── CalendarStrip ────────────────────────────────────────────────────────────

export const CalendarStrip: React.FC<CalendarStripProps> = ({
    initialDate,
    onDateSelected,
    showNavArrows = true,
    accentColor = '#1B9B3E',
    wrapperStyle,
}) => {
    const today = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);

    const [selectedDate, setSelectedDate] = useState<Date>(
        initialDate ?? today,
    );
    const [weekStart, setWeekStart] = useState<Date>(
        startOfWeek(initialDate ?? today),
    );
    const [pickerVisible, setPickerVisible] = useState(false);

    // Build the 7-day array for the current week
    const days = useMemo<DayItem[]>(
        () =>
            Array.from({ length: 7 }, (_, i) => {
                const date = addDays(weekStart, i);
                return {
                    date,
                    dayLabel: DAYS[date.getDay()],
                    dayNum: date.getDate(),
                    isToday: isSameDay(date, today),
                    isSelected: isSameDay(date, selectedDate),
                };
            }),
        [weekStart, selectedDate, today],
    );

    // Month / year header label
    const headerLabel = useMemo(() => {
        const end = addDays(weekStart, 6);
        if (weekStart.getMonth() === end.getMonth()) {
            return `${MONTHS[weekStart.getMonth()]} ${weekStart.getFullYear()}`;
        }
        // Week spans two months
        return `${MONTHS[weekStart.getMonth()].slice(0, 3)} – ${MONTHS[end.getMonth()].slice(0, 3)} ${end.getFullYear()}`;
    }, [weekStart]);

    const changeWeek = useCallback((delta: number) => {
        setWeekStart(prev => addDays(prev, delta * 7));
    }, []);

    const handleDayPress = useCallback(
        (date: Date) => {
            setSelectedDate(date);
            // If the pressed date is outside the visible week, snap to that week
            setWeekStart(startOfWeek(date));
            onDateSelected?.(date);
        },
        [onDateSelected],
    );

    const handleLongPress = useCallback(() => {
        setPickerVisible(true);
    }, []);

    const handleMonthSelect = useCallback(
        (year: number, month: number) => {
            const jumpDate = new Date(year, month, 1);
            setWeekStart(startOfWeek(jumpDate));
            setSelectedDate(jumpDate);
            onDateSelected?.(jumpDate);
        },
        [onDateSelected],
    );

    // ── Swipe gesture (PanResponder) ──────────────────────────────────────────
    const swipeX = useRef(0);

    const panResponder = useMemo(
        () =>
            PanResponder.create({
                onMoveShouldSetPanResponder: (_, g) =>
                    Math.abs(g.dx) > 10 && Math.abs(g.dy) < 20,
                onPanResponderGrant: (_, g) => {
                    swipeX.current = g.x0;
                },
                onPanResponderRelease: (_, g) => {
                    const THRESHOLD = 50;
                    if (g.dx < -THRESHOLD) changeWeek(1);
                    else if (g.dx > THRESHOLD) changeWeek(-1);
                },
            }),
        [changeWeek],
    );

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <View style={styles.container} {...panResponder.panHandlers}>
            {/* Header row */}
            <View style={styles.header}>
                {showNavArrows ? (
                    <TouchableOpacity
                        onPress={() => changeWeek(-1)}
                        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                        style={styles.navBtn}
                    >
                        <Text style={[styles.navArrow, { color: accentColor }]}>‹</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.navBtn} />
                )}

                <TouchableOpacity onLongPress={() => setPickerVisible(true)}>
                    <Text style={styles.headerLabel}>{headerLabel}</Text>
                </TouchableOpacity>

                {showNavArrows ? (
                    <TouchableOpacity
                        onPress={() => changeWeek(1)}
                        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                        style={styles.navBtn}
                    >
                        <Text style={[styles.navArrow, { color: accentColor }]}>›</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.navBtn} />
                )}
            </View>

            {/* Day strip */}
            <View style={[styles.stripWrapper, wrapperStyle]}>
                <FlatList<DayItem>
                    data={days}
                    keyExtractor={item => toKey(item.date)}
                    horizontal
                    scrollEnabled={false} // Swipe handled by PanResponder above
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.strip}
                    renderItem={({ item }: ListRenderItemInfo<DayItem>) => (
                        <View style={styles.dayCellWrapper}>
                            <DayCell
                                item={item}
                                accentColor={accentColor}
                                onPress={handleDayPress}
                                onLongPress={handleLongPress}
                            />
                        </View>
                    )}
                />
            </View>

            {/* Month Quick-Jump Modal */}
            <MonthPicker
                visible={pickerVisible}
                currentYear={weekStart.getFullYear()}
                currentMonth={weekStart.getMonth()}
                accentColor={accentColor}
                onSelect={handleMonthSelect}
                onClose={() => setPickerVisible(false)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.background,
        borderRadius: 16,
        paddingVertical: 12,
        shadowColor: theme.colors.primary,
        shadowOpacity: 0.06,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        marginBottom: 10,
    },
    headerLabel: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.text,
        letterSpacing: 0.2,
    },
    navBtn: {
        width: 32,
        alignItems: 'center',
    },
    navArrow: {
        fontSize: 22,
        fontWeight: '600',
        lineHeight: 26,
    },
    stripWrapper: {
        width: '100%',
        alignSelf: 'center',
    },
    strip: {
        flexDirection: 'row',
        paddingHorizontal: 26,
        paddingVertical: 4,
        justifyContent: 'space-between',
        flex: 1,
    },
    dayCellWrapper: {
        flex: 1,
        alignItems: 'center',
    },
    dayCell: {
        width: 46,
        height: 64,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        backgroundColor: 'transparent',
    },
    dayLabel: {
        fontSize: 10,
        fontWeight: '500',
        color: theme.colors.secondary,
        letterSpacing: 0.3,
        textTransform: 'uppercase',
    },
    dayLabelSelected: {
        color: 'rgba(255,255,255,0.85)',
    },
    dayNum: {
        fontSize: 17,
        fontWeight: '700',
        color: theme.colors.text,
    },
    dayNumSelected: {
        color: theme.colors.surface,
    },
    dot: {
        width: 5,
        height: 5,
        borderRadius: 3,
        marginTop: 2,
    },

    // ── Month Picker ─────────────────────────────────────────────────────────────
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    picker: {
        backgroundColor: theme.colors.background,
        borderRadius: 20,
        padding: 24,
        width: 300,
        shadowColor: theme.colors.primary,
        shadowOpacity: 0.18,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        elevation: 12,
    },
    pickerYearRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 18,
    },
    pickerYear: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    pickerArrow: {
        fontSize: 24,
        color: theme.colors.secondary,
        paddingHorizontal: 8,
    },
    monthGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        justifyContent: 'space-between',
    },
    monthCell: {
        width: '30%',
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 10,
    },
    monthCellText: {
        fontSize: 14,
        fontWeight: '500',
        color: theme.colors.text,
    },
});

export default CalendarStrip;