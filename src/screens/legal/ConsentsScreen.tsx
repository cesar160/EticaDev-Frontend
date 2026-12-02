import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { readConsents, updateConsent, type ConsentStatus } from '../../api/privacy';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import { screenStyles as s } from '../../components/common/ScreenStyles';

/** Consentimientos opcionales: solo los que el backend publica en /users/me/consents. */
export default function ConsentsScreen() {
  const [items, setItems] = useState<ConsentStatus[]>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!apiConfigured) return;
    let active = true;
    setError('');
    readConsents()
      .then(data => { if (active) setItems(data.items); })
      .catch(cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, [attempt]);

  async function toggle(consent: ConsentStatus) {
    if (consent.mandatory) return;
    setError('');
    try {
      const updated = await updateConsent(consent.purposeKey, !consent.granted);
      setItems(prev => prev?.map(item => item.purposeKey === updated.purposeKey ? updated : item));
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.content}>
      <View style={s.canvas}>
        <Text style={s.title}>Consentimientos</Text>
        <Text style={s.subtitle}>Finalidades opcionales publicadas por el backend. El aviso de privacidad no equivale a un consentimiento.</Text>

        {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
        {!apiConfigured && <Text style={s.demo}>Sin API configurada: no hay finalidades que mostrar.</Text>}

        {items?.length === 0 && (
          <View style={s.card}>
            <Text style={s.sectionTitle}>Sin finalidades opcionales</Text>
            <Text style={s.body}>
              El backend no tiene finalidades opcionales configuradas en esta versión, por lo que no hay
              consentimientos que activar ni desactivar.
            </Text>
          </View>
        )}

        {items?.filter(item => !item.mandatory).map(consent => (
          <TouchableOpacity
            key={consent.purposeKey}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: consent.granted }}
            onPress={() => toggle(consent)}
            style={s.card}
          >
            <Text style={s.sectionTitle}>{consent.description || consent.purposeKey}</Text>
            <Text style={s.body}>{consent.granted ? 'Activado' : 'Desactivado'} · toca para cambiar</Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity accessibilityRole="button" onPress={() => setAttempt(n => n + 1)} style={s.primary}>
          <Text style={s.primaryText}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
