import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import TextField from '../../components/common/TextField';
import type { RootScreenProps } from '../../navigation/types';
import { form, FormAction, ProfileForm } from './ProfileForm';

export default function ChangePasswordScreen({ navigation }: RootScreenProps<'ChangePassword'>) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  return (
    <ProfileForm title="Cambiar contraseña" description="Protege tu cuenta actualizando tu contraseña." onBack={() => navigation.goBack()}>
      <View style={form.card}>
        <TextField label="Contraseña actual" placeholder="Contraseña actual" icon="lock" secure width="100%" height={48} value={current} onChangeText={setCurrent} />
        <TextField label="Nueva contraseña" placeholder="Nueva contraseña" icon="lock" secure width="100%" height={48} value={next} onChangeText={setNext} />
        <TextField label="Confirmar nueva contraseña" placeholder="Confirmar nueva contraseña" icon="lock" secure width="100%" height={48} value={confirm} onChangeText={setConfirm} />
        <Text style={form.text}>La contraseña actual es necesaria para verificar el cambio.</Text>
      </View>
      <View style={[form.card, form.tip]}><Text style={form.label}>Mantén tu cuenta segura</Text>
        <Text style={form.text}>Usa una contraseña nueva que no compartas con otras personas.</Text>
      </View>
      <FormAction label="Actualizar contraseña" onPress={() => Alert.alert('Demo', 'Actualizar contraseña se conectará a la API.')} />
      <FormAction kind="secondary" label="Cancelar" onPress={() => navigation.goBack()} />
    </ProfileForm>
  );
}
