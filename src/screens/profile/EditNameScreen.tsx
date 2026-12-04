import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { getProfile, updateName } from '../../api/account';
import { apiConfigured, errorMessage } from '../../api/httpClient';
import Notice from '../../components/common/Notice';
import TextField from '../../components/common/TextField';
import TapiMascot from '../../components/mascot/TapiMascot';
import type { RootScreenProps } from '../../navigation/types';
import { form, FormAction, ProfileForm } from './ProfileForm';

export default function EditNameScreen({ navigation }: RootScreenProps<'EditName'>) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!apiConfigured) { setMessage('No hay conexión con la API.'); return; }
    let active = true;
    getProfile().then(user => { if (active) setName(user.name); })
      .catch(cause => { if (active) setMessage(errorMessage(cause)); });
    return () => { active = false; };
  }, []);

  async function save() {
    const next = name.trim();
    if (next.length < 2 || next.length > 120) return setMessage('Usa un nombre de 2 a 120 caracteres.');
    if (!apiConfigured) return setMessage('No hay conexión con la API.');
    setBusy(true);
    setMessage('');
    try {
      const user = await updateName(next);
      setName(user.name);
      Alert.alert('Nombre actualizado', 'Tu nombre ya aparece actualizado en el perfil.');
    } catch (cause) {
      setMessage(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ProfileForm title="Editar nombre" description="Actualiza cómo aparece tu nombre en ÉticaDev." onBack={() => navigation.goBack()}>
      <View style={form.card}>
        <TextField label="Nombre completo" placeholder="Tu nombre" icon="person" width="100%" height={48} value={name} onChangeText={setName} />
        <Text style={form.text}>Este nombre se mostrará en tu perfil y en la app.</Text>
      </View>
      <View style={form.card}>
        <Text style={form.label}>Tus datos de cuenta</Text>
        <Text style={form.text}>El correo electrónico y la edad no se pueden editar en esta versión.</Text>
      </View>
      <View style={[form.card, form.tip, form.row]}>
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={form.label}>Tu nombre, tu espacio</Text>
          <Text style={form.text}>Personaliza cómo te mostramos en ÉticaDev.</Text>
        </View>
        <TapiMascot mood="saludando" size={72} label="Tapi en el perfil" />
      </View>
      {!!message && <Notice message={message} />}
      <FormAction label={busy ? 'Guardando…' : 'Guardar cambios'} disabled={busy} onPress={save} />
      <FormAction kind="secondary" label="Cancelar" onPress={() => navigation.goBack()} />
    </ProfileForm>
  );
}
