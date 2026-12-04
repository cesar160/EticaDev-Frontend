import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { changePassword } from '../../api/account';
import { apiConfigured, clearSession, errorMessage } from '../../api/httpClient';
import Notice from '../../components/common/Notice';
import TextField from '../../components/common/TextField';
import type { RootScreenProps } from '../../navigation/types';
import { form, FormAction, ProfileForm } from './ProfileForm';

export default function ChangePasswordScreen({ navigation }: RootScreenProps<'ChangePassword'>) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!current) return setMessage('Ingresa tu contraseña actual.');
    if (next.length < 12 || next.length > 128) return setMessage('La nueva contraseña debe tener de 12 a 128 caracteres.');
    if (next !== confirm) return setMessage('Las contraseñas nuevas deben coincidir.');
    if (!apiConfigured) return setMessage('No hay conexión con la API.');
    setBusy(true);
    setMessage('');
    try {
      await changePassword(current, next);
      setCurrent('');
      setNext('');
      setConfirm('');
      await clearSession();
      navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
      Alert.alert('Contraseña actualizada', 'Inicia sesión con tu nueva contraseña.');
    } catch (cause) {
      setMessage(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ProfileForm title="Cambiar contraseña" description="Protege tu cuenta actualizando tu contraseña." onBack={() => navigation.goBack()}>
      <View style={form.card}>
        <TextField label="Contraseña actual" placeholder="Contraseña actual" icon="lock" secure width="100%" height={48} value={current} onChangeText={setCurrent} />
        <TextField label="Nueva contraseña" placeholder="Nueva contraseña" icon="lock" secure width="100%" height={48} value={next} onChangeText={setNext} />
        <TextField label="Confirmar nueva contraseña" placeholder="Confirmar nueva contraseña" icon="lock" secure width="100%" height={48} value={confirm} onChangeText={setConfirm} />
        <Text style={form.text}>La contraseña actual es necesaria para verificar el cambio.</Text>
      </View>
      <View style={[form.card, form.tip]}>
        <Text style={form.label}>Mantén tu cuenta segura</Text>
        <Text style={form.text}>Usa una contraseña nueva que no compartas con otras personas.</Text>
      </View>
      {!!message && <Notice message={message} />}
      <FormAction label={busy ? 'Actualizando…' : 'Actualizar contraseña'} disabled={busy} onPress={save} />
      <FormAction kind="secondary" label="Cancelar" onPress={() => navigation.goBack()} />
    </ProfileForm>
  );
}
