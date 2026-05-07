import { TIME_SLOTS } from "@/constants/datetime";
import { TEAMS } from "@/constants/team";
import { BookingField } from "@/features/bookings/services/bookingField";
import { Booking } from "@/features/bookings/types/type";
import { usePitch } from "@/features/pitches/hooks/usePitch";
import { Pitch } from "@/features/pitches/types/type";
import { globalStyles, theme } from "@/theme/theme";
import { formatPrice } from "@/utils/currency";
import { addHoursToTime, coerceDate, formatShortDate, isSameDay, toMinutes } from "@/utils/datetime";
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Dropdown } from 'react-native-element-dropdown';
import DateTimePicker, { DateType, useDefaultStyles } from 'react-native-ui-datepicker';

type Props = {
    onSubmit: (data: Booking) => void;
    initialData?: Booking | null;
    mode?: string;
    bookings?: Booking[];
}

const emptyForm: Booking = {
    id: '',
    pitch: {
        id: '',
        name: '',
        address: '',
        type: 'Artificial',
        price: 0,
        image: null,
    },
    teamBooking: {
        id: '',
        name: '',
        members: 0,
    },
    date: new Date(),
    startTime: '',
    endTime: ''
};

const normalizeBooking = (data?: Booking | null): Booking => {
    if (!data) return emptyForm;
    const normalizedDate = data.date ? new Date(data.date) : new Date();
    return {
        ...emptyForm,
        ...data,
        date: normalizedDate,
        pitch: { ...emptyForm.pitch, ...data.pitch },
        teamBooking: { ...emptyForm.teamBooking, ...data.teamBooking },
    };
};

export default function BookingForm(props: Props) {
    const { onSubmit, initialData = null, mode = 'add', bookings = [] } = props;
    const { getPitches } = usePitch();
    const calendarStyles = useDefaultStyles();

    const isEdit = mode === 'edit';
    const [formData, setFormData] = useState(normalizeBooking(initialData));
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const pitches = getPitches();
    const selectedPitch = useMemo(
        () => pitches.find((pitch) => pitch.id === formData.pitch.id),
        [formData.pitch.id, pitches],
    );
    const estimatedCost = selectedPitch?.price ?? formData.pitch.price ?? 0;
    const activeBookingId = isEdit ? formData.id : undefined;

    const checkExistingBooking = useCallback((pitchId: string, date: Date, startTime: string, ignoreBookingId?: string) => {
        if (!pitchId || !startTime) {
            return false;
        }

        const targetStart = toMinutes(startTime);
        const targetEnd = toMinutes(addHoursToTime(startTime, 2));

        return bookings.some((booking) => {
            if (ignoreBookingId && booking.id === ignoreBookingId) {
                return false;
            }

            if (booking.pitch?.id !== pitchId) {
                return false;
            }

            if (!isSameDay(coerceDate(booking.date), date)) {
                return false;
            }

            const bookingStart = toMinutes(booking.startTime);
            const bookingEnd = toMinutes(booking.endTime || addHoursToTime(booking.startTime, 2));

            return targetStart < bookingEnd && bookingStart < targetEnd;
        });
    }, [bookings]);

    const pitchOptionsWithStatus = useMemo(
        () =>
            pitches.map((pitch) => {
                const isDisabled = Boolean(
                    formData.date &&
                    formData.startTime &&
                    checkExistingBooking(pitch.id, formData.date, formData.startTime, activeBookingId),
                );

                return {
                    label: `${pitch.name} - ${pitch.type}`,
                    value: pitch.id,
                    disabled: isDisabled,
                };
            }),
        [activeBookingId, checkExistingBooking, formData.date, formData.startTime, pitches],
    );

    const timeSlotOptionsWithStatus = useMemo(
        () =>
            TIME_SLOTS.map((start) => {
                const isDisabled = Boolean(
                    formData.pitch.id &&
                    formData.date &&
                    checkExistingBooking(formData.pitch.id, formData.date, start, activeBookingId),
                );

                return {
                    label: `${start} - ${addHoursToTime(start, 2)}`,
                    value: start,
                    disabled: isDisabled,
                };
            }),
        [activeBookingId, checkExistingBooking, formData.date, formData.pitch.id],
    );

    const disabledDates = useMemo(() => {
        if (!formData.pitch.id || !formData.startTime) {
            return undefined;
        }

        return (date: DateType) => checkExistingBooking(formData.pitch.id, coerceDate(date), formData.startTime, activeBookingId);
    }, [activeBookingId, checkExistingBooking, formData.pitch.id, formData.startTime]);

    const validate = () => {
        const newErrors: Record<string, string> = {}

        if (!formData.pitch.id) {
            newErrors.pitch = 'Please select a pitch'
        }

        if (!formData.teamBooking.id) {
            newErrors.team = 'Please select a team'
        }

        if (!formData.date) {
            newErrors.date = 'Please select a date'
        }

        if (!formData.startTime) {
            newErrors.timeSlot = 'Please select a time slot'
        }

        if (checkExistingBooking(formData.pitch.id, formData.date, formData.startTime, activeBookingId)) {
            newErrors.timeSlot = 'This time slot is already booked'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = () => {
        if (!validate()) return

        const bookingId = isEdit ? formData.id : BookingField.generateID()
        const teamId = formData.teamBooking.id
        const normalizedEndTime = formData.endTime || addHoursToTime(formData.startTime, 2)
        const pitchFallback: Pitch = formData.pitch.id ? formData.pitch : emptyForm.pitch

        onSubmit({
            ...formData,
            id: bookingId,
            pitch: {
                ...pitchFallback,
                price: Number(pitchFallback.price),
            },
            teamBooking: {
                ...formData.teamBooking,
                id: teamId,
                members: Number(formData.teamBooking.members) || 0,
            },
            endTime: normalizedEndTime,
        })

        if (!isEdit) {
            setFormData(emptyForm)
        }
        setErrors({})
    }

    useEffect(() => {
        if (isEdit && initialData) {
            setFormData(normalizeBooking(initialData))
            setErrors({})
        }
        if (!isEdit) {
            setFormData(emptyForm)
            setErrors({})
        }
    }, [initialData, isEdit])

    return (
        <View style={styles.container}>
            <Text style={globalStyles.title}>{isEdit ? 'Edit Booking' : 'Add New Booking'}</Text>

            <View style={styles.form}>
                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Select Pitch</Text>
                    <Dropdown
                        style={[styles.input, errors.pitch && styles.errorInput]}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
                        iconStyle={styles.iconStyle}
                        data={pitchOptionsWithStatus}
                        maxHeight={260}
                        labelField="label"
                        valueField="value"
                        placeholder="Choose a pitch..."
                        value={formData.pitch.id}
                        renderItem={(item) => (
                            <View style={styles.dropdownItem}>
                                <Text style={[styles.dropdownItemText, item.disabled && styles.disabledDropdownItemText]}>
                                    {item.label}
                                </Text>
                                {item.disabled && (
                                    <Text style={styles.dropdownItemBadge}>Booked</Text>
                                )}
                            </View>
                        )}
                        renderLeftIcon={() => (
                            <Ionicons name="football-outline" size={18} color={theme.colors.textMuted} style={{ marginEnd: 10 }} />
                        )}
                        onChange={(item) => {
                            if (item.disabled) {
                                return;
                            }

                            const pitch = pitches.find((p) => p.id === item.value);
                            if (!pitch) return;
                            setFormData({
                                ...formData,
                                pitch,
                            });
                        }}
                    />
                    {errors.pitch && (
                        <Text style={styles.errorText}>{errors.pitch}</Text>
                    )}
                </View>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Select Team</Text>
                    <Dropdown
                        style={[styles.input, errors.team && styles.errorInput]}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
                        iconStyle={styles.iconStyle}
                        data={TEAMS}
                        search
                        searchPlaceholder="Search for a team..."
                        maxHeight={260}
                        labelField="name"
                        valueField="id"
                        placeholder="Search for a team..."
                        value={formData.teamBooking.id}
                        renderLeftIcon={() => (
                            <Ionicons name="search-outline" size={18} color={theme.colors.textMuted} style={{ marginEnd: 10 }} />
                        )}
                        onChange={(item) => {
                            setFormData({
                                ...formData,
                                teamBooking: {
                                    id: item.id,
                                    name: item.name,
                                    members: item.members ?? 0,
                                },
                            });
                        }}
                    />
                    {errors.team && (
                        <Text style={styles.errorText}>{errors.team}</Text>
                    )}
                </View>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Date</Text>
                    <Pressable
                        style={[styles.inputRow, errors.date && styles.errorInput]}
                        onPress={() => setShowDatePicker((prev) => !prev)}
                    >
                        <Ionicons name="calendar-outline" size={18} color={theme.colors.textMuted} />
                        <Text style={styles.inputText}>{formatShortDate(formData.date)}</Text>
                        <Ionicons
                            name={showDatePicker ? "chevron-up" : "chevron-down"}
                            size={16}
                            color={theme.colors.textMuted}
                        />
                    </Pressable>
                    {showDatePicker && (
                        <View style={styles.calendarWrapper}>
                            <DateTimePicker
                                mode="single"
                                date={formData.date}
                                disabledDates={disabledDates}
                                onChange={({ date }) => {
                                    setFormData({
                                        ...formData,
                                        date: coerceDate(date),
                                    });
                                    setShowDatePicker(false);
                                }
                                }
                                styles={{
                                    ...calendarStyles,
                                    today: {
                                        borderColor: theme.colors.secondary,
                                        borderWidth: 1,
                                    },
                                    selected: {
                                        backgroundColor: theme.colors.secondary,
                                    },
                                    selected_label: {
                                        color: theme.colors.background,
                                        fontWeight: '700',
                                    },
                                }}
                            />
                        </View>
                    )}
                    {errors.date && (
                        <Text style={styles.errorText}>{errors.date}</Text>
                    )}
                </View>

                <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Time</Text>
                    <Dropdown
                        style={[styles.input, errors.timeSlot && styles.errorInput]}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
                        iconStyle={styles.iconStyle}
                        data={timeSlotOptionsWithStatus}
                        maxHeight={260}
                        labelField="label"
                        valueField="value"
                        placeholder="Select a time slot..."
                        value={formData.startTime}
                        renderItem={(item) => (
                            <View style={styles.dropdownItem}>
                                <Text style={[styles.dropdownItemText, item.disabled && styles.disabledDropdownItemText]}>
                                    {item.label}
                                </Text>
                                {item.disabled && (
                                    <Text style={styles.dropdownItemBadge}>Booked</Text>
                                )}
                            </View>
                        )}
                        renderLeftIcon={() => (
                            <Ionicons name="time-outline" size={18} color={theme.colors.textMuted} style={{ marginEnd: 10 }} />
                        )}
                        onChange={(item) => {
                            if (item.disabled) {
                                return;
                            }

                            const endTime = addHoursToTime(item.value, 2);
                            setFormData({
                                ...formData,
                                startTime: item.value,
                                endTime,
                            });
                        }}
                    />
                    {errors.timeSlot && (
                        <Text style={styles.errorText}>{errors.timeSlot}</Text>
                    )}
                </View>

                <View style={styles.costCard}>
                    <View style={styles.costIcon}>
                        <Ionicons name="information-circle" size={22} color={theme.colors.secondary} />
                    </View>
                    <View style={styles.costInfo}>
                        <Text style={styles.costLabel}>Estimated Cost</Text>
                        <Text style={styles.costValue}>{formatPrice(estimatedCost)}</Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                    <Ionicons name="checkmark-circle" size={18} color={theme.colors.background} />
                    <Text style={styles.buttonText}>{isEdit ? 'Save Changes' : 'Confirm Booking'}</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        gap: 24,
    },
    form: {
        flex: 1,
        gap: 16,
    },
    field: {
        marginBottom: 8,
        gap: 6,
        position: 'relative',
    },
    fieldLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.textMuted,
        letterSpacing: 0.2,
        textTransform: 'uppercase',
    },
    input: {
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        backgroundColor: theme.colors.background,
    },
    inputRow: {
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        backgroundColor: theme.colors.background,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
    },
    inputText: {
        flex: 1,
        fontSize: 16,
        color: theme.colors.text,
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 12,
        gap: 12,
    },
    dropdownItemText: {
        flex: 1,
        fontSize: 15,
        color: theme.colors.text,
    },
    disabledDropdownItemText: {
        color: theme.colors.textMuted,
        opacity: 0.5,
        userSelect: 'none',
        pointerEvents: 'none',
    },
    dropdownItemBadge: {
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.textMuted,
    },
    placeholderStyle: {
        fontSize: 16,
        color: theme.colors.textMuted,
    },
    selectedTextStyle: {
        fontSize: 16,
        color: theme.colors.text,
    },
    iconStyle: {
        width: 20,
        height: 20,
    },
    calendarWrapper: {
        borderWidth: 1,
        borderColor: theme.colors.border,
        borderRadius: 12,
        padding: 10,
        backgroundColor: theme.colors.background,
    },
    button: {
        backgroundColor: theme.colors.secondary,
        padding: 14,
        borderRadius: 25,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 8,
        marginVertical: 10,
    },
    buttonText: {
        color: theme.colors.background,
        fontSize: 18,
        fontWeight: '800',
    },
    costCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 12,
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.border,
    },
    costIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: theme.colors.background,
        alignItems: 'center',
        justifyContent: 'center',
    },
    costInfo: {
        flex: 1,
    },
    costLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.textMuted,
        marginBottom: 2,
    },
    costValue: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.text,
    },
    errorInput: {
        borderColor: theme.colors.danger,
    },
    errorText: {
        color: theme.colors.danger,
        fontSize: 12,
        marginTop: 4,
    },
})
