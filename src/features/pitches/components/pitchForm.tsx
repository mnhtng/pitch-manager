import { PITCH_TYPES } from "@/constants/pitch";
import { PitchField } from "@/features/pitches/services/pitchField";
import { Pitch } from "@/features/pitches/types/type";
import { globalStyles, theme } from "@/theme/theme";
import { Ionicons } from '@expo/vector-icons';
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Dropdown } from 'react-native-element-dropdown';

type Props = {
    onSubmit: (data: Pitch) => void;
    initialData?: Pitch | null;
    mode?: string;
}

const emptyForm: Pitch = {
    id: '',
    name: '',
    address: '',
    type: 'Artificial',
    price: 0,
    image: null,
};

export default function PitchForm(props: Props) {
    const { onSubmit, initialData = null, mode = 'add' } = props;

    const isEdit = mode === 'edit';
    const [formData, setFormData] = useState(initialData ? initialData : emptyForm);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const newErrors: Record<string, string> = {}

        if (!formData.name.trim()) {
            newErrors.name = 'Pitch Name is required'
        }

        if (!formData.address.trim()) {
            newErrors.address = 'Address is required'
        }

        if (!formData.price || isNaN(Number(formData.price))) {
            newErrors.price = 'Please enter a valid price'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = () => {
        if (!validate()) return

        const id = isEdit ? formData.id : PitchField.generateID()
        const image = isEdit ? formData.image : PitchField.getRandomImage()

        onSubmit({
            ...formData,
            price: Number(formData.price),
            id,
            image
        })

        if (!isEdit) {
            setFormData(emptyForm)
        }
        setErrors({})
    }

    useEffect(() => {
        if (isEdit && initialData) {
            setFormData(initialData)
            setErrors({})
        }
        if (!isEdit) {
            setFormData(emptyForm)
            setErrors({})
        }
    }, [initialData, isEdit])

    return (
        <View style={styles.container}>
            <Text style={globalStyles.title}>{isEdit ? 'Edit Pitch' : 'Add Pitch'}</Text>

            <View style={styles.form}>
                <View style={styles.field}>
                    <View style={styles.label}>
                        <Ionicons name="football-outline" size={20} />
                        <Text style={styles.labelText}>Pitch Name</Text>
                    </View>
                    <BottomSheetTextInput
                        placeholder="e.g. Anfield Turf"
                        value={formData.name}
                        onChangeText={(text) =>
                            setFormData({ ...formData, name: text })
                        }
                        style={[
                            styles.input,
                            errors.name && styles.errorInput
                        ]}
                    />
                    {errors.name && (
                        <Text style={styles.errorText}>{errors.name}</Text>
                    )}
                </View>

                <View style={styles.field}>
                    <View style={styles.label}>
                        <Ionicons name="location-outline" size={20} />
                        <Text style={styles.labelText}>Address</Text>
                    </View>
                    <BottomSheetTextInput
                        placeholder="e.g. Anfield, Liverpool"
                        value={formData.address}
                        onChangeText={(text) =>
                            setFormData({ ...formData, address: text })
                        }
                        style={[
                            styles.input,
                            errors.address && styles.errorInput
                        ]}
                    />
                    {errors.address && (
                        <Text style={styles.errorText}>{errors.address}</Text>
                    )}
                </View>

                <View style={styles.field}>
                    <View style={styles.label}>
                        <Ionicons name="options-outline" size={20} />
                        <Text style={styles.labelText}>Pitch Type</Text>
                    </View>
                    <Dropdown
                        style={styles.input}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
                        iconStyle={styles.iconStyle}
                        data={PITCH_TYPES}
                        maxHeight={300}
                        labelField="label"
                        valueField="value"
                        placeholder="Select Pitch Type"
                        value={formData.type}
                        onChange={(item) => {
                            setFormData({ ...formData, type: item.value });
                        }}
                    />
                </View>

                <View style={styles.field}>
                    <View style={styles.label}>
                        <Ionicons name="cash-outline" size={20} />
                        <Text style={styles.labelText}>Price</Text>
                    </View>
                    <BottomSheetTextInput
                        placeholder="e.g. 50"
                        keyboardType="numeric"
                        value={formData.price.toString()}
                        onChangeText={(text) => setFormData({ ...formData, price: parseFloat(text) || 0 })}
                        style={[
                            styles.input,
                            errors.price && styles.errorInput
                        ]}
                    />
                    <View style={styles.annotation}>
                        <Text style={styles.annotationText}>VND</Text>
                    </View>
                    {errors.price && (
                        <Text style={styles.errorText}>{errors.price}</Text>
                    )}
                </View>

                <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                    <Text style={styles.buttonText}>{isEdit ? 'Save Changes' : 'Add Pitch'}</Text>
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
    label: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    labelText: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text,
    },
    input: {
        borderWidth: 1,
        borderColor: theme.colors.textMuted,
        borderRadius: 10,
        padding: 12
    },
    placeholderStyle: {
        fontSize: 16,
    },
    selectedTextStyle: {
        fontSize: 16,
    },
    iconStyle: {
        width: 20,
        height: 20,
    },
    button: {
        backgroundColor: theme.colors.secondary,
        padding: 14,
        borderRadius: 25,
        alignItems: 'center',
        marginVertical: 10,
    },
    buttonText: {
        color: theme.colors.background,
        fontSize: 18,
        fontWeight: '800',
    },
    annotation: {
        position: 'absolute',
        right: 12,
        top: '70%',
        transform: [{ translateY: -10 }],
    },
    annotationText: {
        fontSize: 14,
        fontWeight: '800',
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
