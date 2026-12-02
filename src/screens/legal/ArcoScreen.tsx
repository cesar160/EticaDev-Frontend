import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { createArcoRequest, listArcoRequests, type ArcoReceipt, type ArcoRight } from '../../api/privacy';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import { screenStyles as s } from '../../components/common/ScreenStyles';

const RIGHTS: Array<{ value: ArcoRight; label: string }> = [
  { value: 'ACCESS', label: 'Acceso' },
  { value: 'RECTIFICATION', label: 'Rectificación' },
  { value: 'CANCELLATION', label: 'Cancelación' },
  { value: 'OBJECTION', label: 'Oposición' },
];

/** Solicitudes ARCO: alta y consulta con el contrato publicado, sin folios inventados. */
export default function ArcoScreen() {
  const [items, setItems] = useState<ArcoReceipt[]>();
  const [selected, setSelected] = useState<ArcoRight>('ACCESS');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<ArcoReceipt>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!apiConfigured) return;
    let active = true;
    setError('');
    listArcoRequests()
      .then(data => { if (active) setItems(data.items); })
      .catch(cause => { if (active) setError(errorMessage(cause)); });
    return () => { active = false; };
  }, [attempt]);

  async function submit() {
    if (!apiConfigured) {
      setError('Configura EXPO_PUBLIC_API_URL para enviar una solicitud.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const created = await createArcoRequest(selected);
      setReceipt(created);
      setItems(prev => [created, ...(prev ?? [])]);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.content}>
      <View style={s.canvas}>
        <Text style={s.title}>Derechos ARCO</Text>
        <Text style={s.subtitle}>Registra una solicitud y consulta su acuse. El folio lo emite el backend.</Text>

        <View style={s.card}>
          <Text style={s.sectionTitle}>Tipo de derecho</Text>
          {RIGHTS.map(right => (
            <TouchableOpacity
              key={right.value}
              accessibilityRole="button"
              accessibilityState={{ selected: selected === right.value }}
              onPress={() => setSelected(right.value)}
              style={[s.option, selected === right.value && s.optionSelected]}
            >
              <Text style={s.body}>{right.label}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={submit} style={s.primary}>
            <Text style={s.primaryText}>{busy ? 'Enviando…' : 'Enviar solicitud'}</Text>
          </TouchableOpacity>
        </View>

        {!!receipt && (
          <View style={s.card}>
            <Text style={s.sectionTitle}>Acuse recibido</Text>
            <Text style={s.body}>Folio: {receipt.folio}</Text>
            <Text style={s.body}>Estado: {receipt.status}</Text>
            <Text style={s.body}>Recibida: {receipt.receivedAt}</Text>
          </View>
        )}

        <Text style={s.sectionTitle}>Mis solicitudes</Text>
        {items?.length === 0 && <Text style={s.body}>Aún no has registrado solicitudes.</Text>}
        {items?.map(item => (
          <View key={item.requestId} style={s.card}>
            <Text style={s.sectionTitle}>{item.right}</Text>
            <Text style={s.body}>{item.status} · {item.receivedAt}</Text>
          </View>
        ))}

        {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
        <TouchableOpacity accessibilityRole="button" onPress={() => setAttempt(n => n + 1)} style={s.primary}>
          <Text style={s.primaryText}>Actualizar lista</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
