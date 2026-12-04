import { createContext, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Keyboard,
  Platform,
  ScrollView,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  type ScrollViewProps,
  type TextInputInstance,
} from 'react-native';

export const FormFieldVisibility = createContext<(input: TextInputInstance | null) => void>(() => {});

type Props = ScrollViewProps & { children: ReactNode };

/** Mantiene visible el campo enfocado sin alterar la posición normal del formulario. */
export default function KeyboardFormScrollView({ children, contentContainerStyle, ...props }: Props) {
  const scroll = useRef<ScrollViewInstance>(null);
  const focused = useRef<TextInputInstance | null>(null);
  const scrollY = useRef(0);
  const keyboardTop = useRef<number | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const reveal = useCallback(() => {
    const input = focused.current;
    const container = scroll.current;
    if (!input || !container || keyboardTop.current === null) return;
    input.measureInWindow((_x, y, _width, height) => {
      container.measureInWindow((_left, viewportY, _width, viewportHeight) => {
        const bottom = keyboardTop.current;
        if (bottom === null) return;
        const visibleBottom = Math.min(bottom, viewportY + viewportHeight);
        // La parte inferior del teclado y el borde visible del scroll pueden diferir
        // cuando hay una barra de navegación debajo del formulario.
        const overlap = y + height + 20 - visibleBottom;
        if (overlap > 0) container.scrollTo({ y: scrollY.current + overlap, animated: true });
        else if (y < viewportY + 44) {
          container.scrollTo({ y: Math.max(0, scrollY.current + y - viewportY - 44), animated: true });
        }
      });
    });
  }, []);

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', event => {
      keyboardTop.current = event.endCoordinates.screenY;
      setKeyboardHeight(event.endCoordinates.height);
      requestAnimationFrame(reveal);
    });
    const hidden = Keyboard.addListener('keyboardDidHide', () => {
      keyboardTop.current = null;
      setKeyboardHeight(0);
    });
    return () => { shown.remove(); hidden.remove(); };
  }, [reveal]);

  useEffect(() => {
    if (keyboardHeight > 0) requestAnimationFrame(reveal);
  }, [keyboardHeight, reveal]);

  const focusField = useCallback((input: TextInputInstance | null) => {
    focused.current = input;
    requestAnimationFrame(reveal);
  }, [reveal]);

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrollY.current = event.nativeEvent.contentOffset.y;
    props.onScroll?.(event);
  }

  return (
    <FormFieldVisibility.Provider value={focusField}>
      <ScrollView
        {...props}
        ref={scroll}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        contentContainerStyle={[contentContainerStyle, keyboardHeight > 0 && { paddingBottom: keyboardHeight + 24 }]}
      >
        {children}
      </ScrollView>
    </FormFieldVisibility.Provider>
  );
}
