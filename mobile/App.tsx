import { useMemo, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import Constants from 'expo-constants'
import { WebView } from 'react-native-webview'

function hostDoComputador() {
  const candidatos = [Constants.expoConfig?.hostUri, Constants.linkingUri, Constants.experienceUrl]
  for (const item of candidatos) {
    if (!item) {
      continue
    }
    const semProtocolo = item.replace(/^[a-zA-Z+]+:\/\//, '')
    const host = semProtocolo.split('/')[0]?.split(':')[0]
    if (host) {
      return host
    }
  }
  return 'localhost'
}

function enderecoDoJogo() {
  const fixo = process.env.EXPO_PUBLIC_JOGO_URL
  if (fixo) {
    return fixo
  }
  return `http://${hostDoComputador()}:5173`
}

export default function App() {
  const endereco = useMemo(() => enderecoDoJogo(), [])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [tentativa, setTentativa] = useState(0)

  return (
    <View style={estilos.tela}>
      <StatusBar style="light" />
      <WebView
        key={tentativa}
        source={{ uri: endereco }}
        style={estilos.jogo}
        originWhitelist={['*']}
        allowsInlineMediaPlayback
        setSupportMultipleWindows={false}
        onLoadStart={() => {
          setCarregando(true)
          setErro(null)
        }}
        onLoadEnd={() => setCarregando(false)}
        onError={() => {
          setCarregando(false)
          setErro('Não foi possível abrir o jogo. A API e o site precisam estar no ar, no mesmo Wi-Fi.')
        }}
      />
      {carregando && !erro ? (
        <View style={estilos.aviso}>
          <ActivityIndicator color="#e6c36a" />
          <Text style={estilos.texto}>Abrindo o museu...</Text>
        </View>
      ) : null}
      {erro ? (
        <View style={estilos.aviso}>
          <Text style={estilos.texto}>{erro}</Text>
          <Text style={estilos.endereco}>{endereco}</Text>
          <Pressable
            onPress={() => {
              setErro(null)
              setTentativa((atual) => atual + 1)
            }}
            style={estilos.botao}
          >
            <Text style={estilos.botaoTexto}>Tentar de novo</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  )
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#120c22',
  },
  jogo: {
    flex: 1,
    backgroundColor: '#120c22',
  },
  aviso: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
    backgroundColor: '#120c22',
  },
  texto: {
    color: '#f3e2b3',
    fontSize: 16,
    textAlign: 'center',
  },
  endereco: {
    color: '#e6c36a',
    fontSize: 14,
    textAlign: 'center',
  },
  botao: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    backgroundColor: '#e6c36a',
    borderWidth: 4,
    borderColor: '#2a160c',
  },
  botaoTexto: {
    color: '#2a160c',
    fontSize: 16,
  },
})
