import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet'
import type { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types'
import React, { forwardRef, ReactNode, useMemo } from 'react'

type Props = {
    children: ReactNode
}

const BottomSheetForm = forwardRef<BottomSheetMethods, Props>(({ children }, ref) => {
    const snapPoints = useMemo(() => ['50%', '80%'], [])

    const backdropComponent = (props: any) => (
        <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
        />
    )

    return (
        <BottomSheet
            ref={ref}
            index={-1} // đóng mặc định
            snapPoints={snapPoints}
            keyboardBehavior='interactive'
            android_keyboardInputMode='adjustResize'
            backdropComponent={backdropComponent}
            enablePanDownToClose
            enableDynamicSizing
        >
            <BottomSheetScrollView contentContainerStyle={{ padding: 16, paddingBottom: 20 }}>
                {children}
            </BottomSheetScrollView>
        </BottomSheet>
    )
})

BottomSheetForm.displayName = 'BottomSheetForm'

export default BottomSheetForm
