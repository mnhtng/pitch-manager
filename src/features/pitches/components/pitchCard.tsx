import { Pitch } from '@/features/pitches/types/type'
import { theme } from '@/theme/theme'
import { formatPrice } from '@/utils/currency'
import { Ionicons } from '@expo/vector-icons'
import React, { useRef } from 'react'
import { Alert, Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { RectButton, Swipeable } from 'react-native-gesture-handler'

type Props = Pitch & {
    onEdit: (pitch: Pitch) => void
    onDelete: (id: string) => void
}

const RightActions = (
    progress: Animated.AnimatedInterpolation<string | number>,
    dragX: Animated.AnimatedInterpolation<string | number>,
    onDelete: () => void
) => {
    const scale = dragX.interpolate({
        inputRange: [-120, -60, 0],
        outputRange: [1, 0.95, 0.85],
        extrapolate: 'clamp'
    })
    const opacity = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [0.4, 1]
    })

    return (
        <View style={styles.actionContainer}>
            <RectButton onPress={onDelete} style={styles.actionButton}>
                <Animated.View style={[styles.actionContent, { transform: [{ scale }], opacity }]}>
                    <Ionicons name="trash" size={20} color={theme.colors.background} />
                    <Text style={styles.actionLabel}>Delete</Text>
                </Animated.View>
            </RectButton>
        </View>
    )
}

export default function PitchCard({
    name,
    id,
    type,
    address,
    price,
    image,
    onEdit,
    onDelete
}: Props) {
    const swipeableRef = useRef<Swipeable | null>(null)

    const confirmDelete = () => {
        Alert.alert(
            'Delete pitch',
            'Are you sure you want to delete this pitch?',
            [
                {
                    text: 'Cancel',
                    style: 'cancel',
                    onPress: () => swipeableRef.current?.close()
                },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: onDelete ? () => onDelete(id) : undefined
                }
            ]
        )
    }

    const handleEdit = () => {
        onEdit?.({
            id,
            name,
            address,
            type,
            price,
            image
        })
    }

    return (
        <View style={styles.swipeWrapper}>
            <Swipeable
                ref={swipeableRef}
                renderRightActions={(progress, dragX) => RightActions(progress, dragX, confirmDelete)}
                friction={2}
                overshootRight={false}
                rightThreshold={40}
            >
                <View style={styles.card}>
                    {/* IMAGE */}
                    <View style={styles.imageWrapper}>
                        {image ? (
                            <Image source={{ uri: image }} style={styles.image} />
                        ) : (
                            <View style={styles.placeholder}>
                                <Ionicons name="football" size={48} color={theme.colors.secondary} />
                            </View>
                        )}
                    </View>
                    {/* CONTENT */}
                    <View style={styles.content}>
                        <View style={styles.rowBetween}>
                            <Text style={styles.title}>{name}</Text>
                            <View style={styles.typeTag}>
                                <Text style={styles.typeText}>{type}</Text>
                            </View>
                        </View>

                        <Text style={styles.sub}>
                            <Ionicons name="location" size={14} />
                            {address}
                        </Text>

                        <View style={styles.divider} />

                        <View style={styles.rowBetween}>
                            <Text style={styles.price}>{formatPrice(price)}</Text>

                            <TouchableOpacity style={styles.editBtn} onPress={handleEdit}>
                                <Ionicons name="pencil" size={20} color={theme.colors.background} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Swipeable>
        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        overflow: 'hidden',
        elevation: 3
    },
    swipeWrapper: {
        marginBottom: 16
    },
    imageWrapper: {
        height: 140,
    },
    image: {
        width: '100%',
        height: '100%'
    },
    placeholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.textMuted,
        opacity: 0.75,
    },
    content: {
        padding: 14
    },
    title: {
        fontSize: 16,
        fontWeight: '700'
    },
    sub: {
        color: theme.colors.textMuted,
        marginTop: 2
    },
    typeTag: {
        backgroundColor: theme.colors.danger,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: theme.radius.sm
    },
    typeText: {
        color: theme.colors.background,
        fontSize: 12,
        fontWeight: '600'
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.border,
        marginVertical: 10
    },
    label: {
        fontSize: 12,
        color: theme.colors.textMuted
    },
    price: {
        fontSize: 22,
        fontWeight: '900',
        color: theme.colors.secondary
    },
    editBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: theme.colors.secondary,
        alignItems: 'center',
        justifyContent: 'center'
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    actionContainer: {
        width: 116,
        height: '100%',
        alignSelf: 'stretch',
        marginLeft: -12,
        borderTopLeftRadius: 0,
        borderBottomLeftRadius: 0,
        borderTopRightRadius: 16,
        borderBottomRightRadius: 16,
        overflow: 'hidden',
        backgroundColor: theme.colors.danger
    },
    actionButton: {
        flex: 1,
        width: '100%',
        height: '100%',
        backgroundColor: theme.colors.danger,
        justifyContent: 'center',
        alignItems: 'center'
    },
    actionContent: {
        alignItems: 'center',
        gap: 4
    },
    actionLabel: {
        color: theme.colors.background,
        fontSize: 12,
        fontWeight: '700'
    }
})
