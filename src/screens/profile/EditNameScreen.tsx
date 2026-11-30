import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import TextField from '../../components/common/TextField';
import type { RootScreenProps } from '../../navigation/types';
import { form, FormAction, ProfileForm } from './ProfileForm';
import TapiMascot from '../../components/mascot/TapiMascot';

export default function EditNameScreen({ navigation }: RootScreenProps<'EditName'>) {
  const [name, setName] = useState('Cesar');
  return (
    <ProfileForm title="Editar nombre" description="Actualiza cómo aparece tu nombre en ÉticaDev." onBack={() => navigation.goBack()}>
      <View style={form.card}>
        <TextField label="Nombre completo" placeholder="Tu nombre" icon="person" width="100%" height={48} value={name} onChangeText={setName} />
        <Text style={form.text}>Este nombre se mostrará en tu perfil y en la app.</Text>
      </View>
      <View style={form.card}><Text style={form.label}>Tus datos de cuenta</Text>
        <Text style={form.text}>El correo electrónico y la edad no se pueden editar en esta versión.</Text>
      </View>
      <View style={[form.card, form.tip, form.row]}>
        <View style={{ flex: 1, gap: 6 }}><Text style={form.label}>Tu nombre, tu espacio</Text>
          <Text style={form.text}>Personaliza cómo te mostramos en ÉticaDev.</Text></View>
        <TapiMascot mood="saludando" size={72} label="Tapi en el perfil" />
      </View>
      <FormAction label="Guardar cambios" onPress={() => Alert.alert('Demo', 'Guardar nombre se conectará a la API.')} />
      <FormAction kind="secondary" label="Cancelar" onPress={() => navigation.goBack()} />
    </ProfileForm>
  );
}
