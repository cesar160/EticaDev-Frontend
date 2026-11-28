import { useState } from "react";
import {
  Image,
  Pressable,
  Text,
  TextInput,
  View,
  Modal,
  ScrollView,
  StyleSheet,
} from "react-native";
import docs from "./documents.json";

export function Action({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.action, { opacity: pressed ? 0.8 : 1 }]}
    >
      <Text style={styles.actionText}>{label}</Text>
      <Image
        source={require("../assets/arrow.png")}
        style={{ width: 20, height: 20, position: "absolute", right: 44 }}
      />
    </Pressable>
  );
}

const fields = {
  name: [
    "Nombre",
    "Ingresa tu nombre completo",
    require("../assets/person.png"),
  ],
  email: [
    "Correo electrónico",
    "Ingresa tu correo",
    require("../assets/mail.png"),
  ],
  age: [
    "Edad (años)",
    "Ingresa tu edad (18+)",
    require("../assets/person.png"),
  ],
  password: [
    "Contraseña",
    "Ingresa tu contraseña",
    require("../assets/lock.png"),
  ],
  confirmation: [
    "Confirmar contraseña",
    "Confirma tu contraseña",
    require("../assets/lock.png"),
  ],
} as const;
type Field = keyof typeof fields;

function Legal({ close }: { close: () => void }) {
  const [tab, setTab] = useState<keyof typeof docs>("Términos y condiciones");
  return (
    <Modal visible animationType="slide" onRequestClose={close}>
      <ScrollView
        key={tab}
        contentContainerStyle={{ padding: 24, paddingTop: 56, gap: 14 }}
      >
        <Text accessibilityRole="header" style={styles.title}>
          {tab}
        </Text>
        <Text style={styles.subtitle}>Borrador del prototipo</Text>
        {Object.keys(docs).map((title) => (
          <Pressable
            key={title}
            onPress={() => setTab(title as keyof typeof docs)}
            accessibilityRole="tab"
            accessibilityState={{ selected: title === tab }}
          >
            <Text style={styles.link}>{title}</Text>
          </Pressable>
        ))}
        {docs[tab].map((line, i) => (
          <Text key={line} style={i % 2 === 0 ? styles.label : styles.body}>
            {line}
          </Text>
        ))}
        <Action label="Volver" onPress={close} />
      </ScrollView>
    </Modal>
  );
}

export function Form({
  register,
  switchForm,
}: {
  register: boolean;
  switchForm: () => void;
}) {
  const [values, setValues] = useState({
    name: "",
    email: "",
    age: "",
    password: "",
    confirmation: "",
  });
  const [shown, setShown] = useState<Partial<Record<Field, boolean>>>({});
  const [consent, setConsent] = useState(false);
  const [legal, setLegal] = useState(false);
  const [message, setMessage] = useState("");
  const order: Field[] = register
    ? ["name", "email", "age", "password", "confirmation"]
    : ["email", "password"];
  function submit() {
    if (order.some((key) => !values[key].trim()))
      return setMessage("Completa todos los campos.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      return setMessage("Revisa tu correo electrónico.");
    if (register) {
      if (!/^\d+$/.test(values.age) || Number(values.age) < 18)
        return setMessage(
          "El registro está disponible a partir de los 18 años.",
        );
      if (values.password !== values.confirmation)
        return setMessage("Las contraseñas deben coincidir.");
      if (!consent)
        return setMessage("Lee y acepta los documentos para continuar.");
    }
    setMessage(
      "Formulario validado. La conexión con el servicio de " +
        (register ? "registro" : "inicio de sesión") +
        " está pendiente.",
    );
  }
  return (
    <View
      style={{ alignItems: "center", paddingHorizontal: 12, paddingBottom: 72 }}
    >
      <Text accessibilityRole="header" style={styles.title}>
        {register ? "Crear cuenta" : "Bienvenido de nuevo"}
      </Text>
      <Text style={styles.subtitle}>
        {register
          ? "Regístrate para comenzar tu recorrido en ÉticaDev"
          : "Inicia sesión para continuar con tus aprendizajes"}
      </Text>
      <View
        style={{
          width: "100%",
          maxWidth: 295,
          gap: register ? 16 : 28,
          marginTop: 42,
        }}
      >
        {order.map((key) => {
          const [label, placeholder, icon] = fields[key];
          const secret = key === "password" || key === "confirmation";
          return (
            <View key={key}>
              <Text style={styles.label}>{label}</Text>
              <View style={styles.inputRow}>
                <Image
                  source={icon}
                  resizeMode="contain"
                  style={{ width: 22, height: 22 }}
                />
                <TextInput
                  accessibilityLabel={label}
                  placeholder={placeholder}
                  placeholderTextColor="#6b7280"
                  value={values[key]}
                  onChangeText={(value) => {
                    setValues({ ...values, [key]: value });
                    setMessage("");
                  }}
                  keyboardType={
                    key === "age"
                      ? "number-pad"
                      : key === "email"
                        ? "email-address"
                        : "default"
                  }
                  autoCapitalize={key === "name" ? "words" : "none"}
                  autoCorrect={false}
                  secureTextEntry={secret && !shown[key]}
                  style={styles.input}
                />
                {secret && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      (shown[key] ? "Ocultar " : "Mostrar ") +
                      label.toLowerCase()
                    }
                    onPress={() => setShown({ ...shown, [key]: !shown[key] })}
                    style={styles.eye}
                  >
                    <Image
                      source={require("../assets/eye.png")}
                      resizeMode="contain"
                      style={{ width: 18, height: 18 }}
                    />
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
        {register && (
          <View>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: consent }}
              onPress={() => {
                setConsent(!consent);
                setMessage("");
              }}
              style={{ flexDirection: "row", gap: 9, alignItems: "flex-start" }}
            >
              <Text style={styles.box}>{consent ? "✓" : ""}</Text>
              <Text style={[styles.small, { flex: 1 }]}>
                He leído y acepto los Términos y Condiciones y el Aviso de
                Privacidad.
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setLegal(true)}
            >
              <Text
                style={[
                  styles.link,
                  { fontSize: 12, marginLeft: 28, paddingVertical: 12 },
                ]}
              >
                Consultar ambos documentos
              </Text>
            </Pressable>
          </View>
        )}
        {message !== "" && (
          <Text
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            style={styles.body}
          >
            {message}
          </Text>
        )}
      </View>
      <View style={{ width: "100%", marginTop: register ? 18 : 36 }}>
        <Action
          label={register ? "Crear cuenta" : "Iniciar sesión"}
          onPress={submit}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={switchForm}
        style={{ paddingVertical: 16, marginTop: register ? 4 : 20 }}
      >
        <Text style={styles.body}>
          {register ? "¿Ya tienes una cuenta? " : "¿No tienes cuenta? "}
          <Text style={styles.link}>
            {register ? "Iniciar sesión" : "Crear cuenta"}
          </Text>
        </Text>
      </Pressable>
      {legal && <Legal close={() => setLegal(false)} />}
    </View>
  );
}

export const styles = StyleSheet.create({
  title: {
    textAlign: "center",
    fontFamily: "Inter_800ExtraBold",
    fontSize: 32,
    color: "#060a1d",
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    lineHeight: 23,
    color: "#45516f",
    maxWidth: 262,
    textAlign: "center",
    alignSelf: "center",
    marginTop: 6,
  },
  action: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 268,
    minHeight: 56,
    borderRadius: 30,
    backgroundColor: "#17191b",
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: { fontFamily: "Inter_600SemiBold", fontSize: 20, color: "white" },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#111527",
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 24,
    minHeight: 53,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#c8ccd2",
    borderRadius: 32,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#111527",
    minHeight: 50,
  },
  eye: {
    width: 44,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { fontFamily: "Inter_400Regular", fontSize: 15, color: "#45516f" },
  link: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: "#177a45" },
  small: { fontFamily: "Inter_400Regular", fontSize: 12.3, color: "#45516f" },
  box: {
    width: 19,
    height: 19,
    borderWidth: 1,
    borderRadius: 5,
    borderColor: "#bdc4cc",
    backgroundColor: "white",
    textAlign: "center",
    color: "#177a45",
  },
});
