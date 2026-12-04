import { useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { requestAccountDeletion } from '../../api/account';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import Notice from '../../components/common/Notice';
import TextField from '../../components/common/TextField';
import type { RootScreenProps } from '../../navigation/types';
import { colors } from '../../theme';
import { form, FormAction, ProfileForm } from './ProfileForm';

export default function DeleteAccountScreen({ navigation }: RootScreenProps<'DeleteAccount'>) {
  const [password, setPassword] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!password || !understood || busy) return;
    if (!apiConfigured) return setMessage('No hay conexión con la API.');
    setBusy(true);
    setMessage('');
    try {
      const receipt = await requestAccountDeletion(password, true);
      setPassword('');
      Alert.alert('Solicitud recibida',
        `Folio: ${receipt.folio}\nEstado: ${receipt.status}\n\n${receipt.message ?? receipt.trackingInstructions ?? 'Tu solicitud quedó registrada.'}\n\nTu cuenta sigue activa; la eliminación no es inmediata.`);
    } catch (cause) {
      setMessage(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ProfileForm title="Eliminar cuenta" description="Revisa las consecuencias antes de confirmar." onBack={() => navigation.goBack()}>
      <View style={form.card}>
        <Text style={form.label}>¿Solicitar eliminación?</Text>
        <Text style={form.text}>Esta acción afectará tu información de ÉticaDev.</Text>
        {['Tu cuenta y datos personales', 'Progreso y lecciones completadas', 'Puntos XP e insignias obtenidas'].map(item =>
          <Text key={item} style={form.text}>•  {item}</Text>)}
      </View>
      <View style={[form.card, { backgroundColor: '#FFF1EE' }]}>
        <Text style={form.label}>Importante</Text>
        <Text style={form.text}>Una vez procesada, no podrás recuperar el progreso. El tratamiento de los datos seguirá el Aviso de Privacidad.</Text>
      </View>
      <View style={form.card}>
        <Text style={form.label}>Confirma tu identidad</Text>
        <TextField label="Contraseña actual" placeholder="Ingresa tu contraseña actual" icon="lock" secure width="100%" height={48} value={password} onChangeText={setPassword} />
        <TouchableOpacity accessibilityRole="checkbox" accessibilityState={{ checked: understood }} onPress={() => setUnderstood(v => !v)} style={[form.row, { minHeight: 48 }]}>
          <View style={{ width: 22, height: 22, borderRadius: 5, borderWidth: 1, borderColor: colors.inkMuted, alignItems: 'center', justifyContent: 'center', backgroundColor: understood ? colors.greenDeep : colors.surface }}>
            {understood && <Text style={{ color: colors.surface }}>✓</Text>}
          </View>
          <Text style={[form.text, { flex: 1 }]}>Entiendo que perderé mi progreso.</Text>
        </TouchableOpacity>
      </View>
      {!!message && <Notice message={message} />}
      <FormAction label="Cancelar" onPress={() => navigation.goBack()} />
      <FormAction kind="danger" disabled={!password || !understood || busy}
        label={busy ? 'Enviando solicitud…' : 'Solicitar eliminación'} onPress={submit} />
    </ProfileForm>
  );
}
