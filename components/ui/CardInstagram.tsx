import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Linking,
  useWindowDimensions,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

import { useColorScheme } from '@/components/hooks/useColorScheme';
import { API_BASE } from '@/constants/api';
import { Link } from '@/services/links';

// ─── Constantes ───────────────────────────────────────────
const ANCHO_CONTAINER = 950;
const IMG_MIN_RATIO   = 4 / 5;
const IMG_MAX_RATIO   = 1.91;
const ALTURA_NO_IMG   = 80;
const IMG_ALTURA_MAX  = 400;

// ─── Tema ─────────────────────────────────────────────────
const COLORES = {
  light: {
    texto:           '#000000',
    textoSecundario: '#666666',
    fondo:           '#ffffff',
    borde:           '#e0e0e0',
    muted:           '#999999',
  },
  dark: {
    texto:           '#ffffff',
    textoSecundario: '#aaaaaa',
    fondo:           '#000000',
    borde:           '#333333',
    muted:           '#666666',
  },
};

const COLOR_TAG = '#2f95dc';

// ─── Helpers ──────────────────────────────────────────────
function formatearFecha(fecha: string): string {
  return new Date(fecha).toLocaleDateString('es-ES', {
    day:   '2-digit',
    month: 'short',
    year:  'numeric',
  });
}

// ─── Props ────────────────────────────────────────────────
type CardInstagramProps = {
  link:        Link;
  onEliminado?: (id: number) => void;
  onMovido?:    (id: number) => void;
};

// ─── Componente ───────────────────────────────────────────
export default function CardInstagram({ link }: CardInstagramProps) {
  const esquema   = useColorScheme();
  const c         = COLORES[esquema ?? 'light'];
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(ANCHO_CONTAINER, width);

  const [imageRatio, setImageRatio] = useState<number | null>(null);

  const urlImagen = link.link_ruta_img ? `${API_BASE}/${link.link_ruta_img}` : null;

  useEffect(() => {
    if (urlImagen) {
      Image.getSize(
        urlImagen,
        (w, h) => {
          const ratio = w / h;
          setImageRatio(Math.min(IMG_MAX_RATIO, Math.max(IMG_MIN_RATIO, ratio)));
        },
        () => setImageRatio(null),
      );
    }
  }, [urlImagen]);

  const styles          = crearEstilos(c, cardWidth, imageRatio, esquema ?? 'light');
  const colorCategoria  = link.categoria_color ?? '#CCCCCC';
  const letraCategoria  = link.categoria_nombre?.charAt(0).toUpperCase() ?? '?';
  const fecha           = formatearFecha(link.link_DATE_INSERT);

  function abrirUrl()    { Linking.openURL(link.link_url); }
  function abrirImagen() { if (urlImagen) Linking.openURL(urlImagen); }

  return (
    <View style={styles.contenedor}>

      {/* FILA 1 — Cabecera */}
      <View style={styles.fila1}>
        <View style={[styles.circulo, { backgroundColor: colorCategoria }]}>
          <Text style={styles.circuloLetra}>{letraCategoria}</Text>
        </View>

        <View style={styles.fila1Titulo}>
          <Text style={styles.titulo} numberOfLines={1}>{link.link_nombre}</Text>
          <Text style={styles.fecha}>{fecha}</Text>
        </View>
      </View>

      {/* FILA 2 — Imagen */}
      <TouchableOpacity onPress={abrirUrl} activeOpacity={0.9}>
        <View style={styles.fila2}>
          {urlImagen ? (
            <Image
              source={{ uri: urlImagen }}
              style={styles.imagen}
              resizeMode="contain"
              onError={() => setImageRatio(null)}
            />
          ) : (
            <View style={styles.sinImagen}>
              <FontAwesome name="link" size={20} color={c.muted} />
              <Text style={styles.sinImagenTexto} numberOfLines={2}>{link.link_url}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* FILA 3 — Tags, botones, título, descripción */}
      <View style={styles.fila3}>

        <View style={styles.filaTagsBotones}>
          <View style={styles.tagsContenedor}>
            {link.tags.map((tag, i) => (
              <View key={i} style={styles.tagPill}>
                <Text style={styles.tagTexto}>{tag}</Text>
              </View>
            ))}
          </View>

          <View style={styles.botonesContenedor}>
            <TouchableOpacity onPress={abrirUrl} style={styles.boton}>
              <FontAwesome name="external-link" size={16} color={c.textoSecundario} />
            </TouchableOpacity>
            {urlImagen && (
              <TouchableOpacity onPress={abrirImagen} style={styles.boton}>
                <FontAwesome name="image" size={16} color={c.textoSecundario} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {link.link_texto_titulo ? (
          <Text style={styles.linkTitulo} numberOfLines={1}>{link.link_texto_titulo}</Text>
        ) : null}

        {link.link_texto_description ? (
          <Text style={styles.descripcion}>{link.link_texto_description}</Text>
        ) : null}

      </View>

    </View>
  );
}

// ─── Estilos ──────────────────────────────────────────────
function crearEstilos(
  c:          typeof COLORES.dark,
  cardWidth:  number,
  imageRatio: number | null,
  tema:       string,
) {
  return StyleSheet.create({
    contenedor: {
      width:     cardWidth,
      alignSelf: 'center',
    },
    fila1: {
      height:          56,
      flexDirection:   'row',
      alignItems:      'center',
      paddingHorizontal: 12,
      gap:             8,
    },
    circulo: {
      width:           36,
      height:          36,
      borderRadius:    18,
      alignItems:      'center',
      justifyContent:  'center',
      flexShrink:      0,
    },
    circuloLetra: {
      color:      '#1b0002',
      fontSize:   15,
      fontWeight: '700',
    },
    fila1Titulo: {
      flex:            1,
      justifyContent:  'center',
    },
    titulo: {
      color:      c.texto,
      fontSize:   14,
      fontWeight: '600',
    },
    fecha: {
      color:     c.textoSecundario,
      fontSize:  11,
      marginTop: 2,
    },
    fila2: {
      height: imageRatio !== null
        ? Math.min(IMG_ALTURA_MAX, cardWidth / imageRatio)
        : ALTURA_NO_IMG,
      backgroundColor: tema === 'dark' ? '#000000' : '#ffffff',
      borderRadius:    cardWidth >= 480 ? 12 : 0,
      borderWidth:     1,
      borderColor:     c.borde,
      overflow:        'hidden',
    },
    imagen: {
      width:  '100%',
      height: '100%',
    },
    sinImagen: {
      flex:            1,
      alignItems:      'center',
      justifyContent:  'center',
      gap:             8,
      paddingHorizontal: 24,
    },
    sinImagenTexto: {
      fontSize:  11,
      color:     c.muted,
      textAlign: 'center',
    },
    fila3: {
      paddingHorizontal: 12,
      paddingTop:        8,
      paddingBottom:     16,
      gap:               8,
    },
    filaTagsBotones: {
      flexDirection:   'row',
      alignItems:      'center',
      justifyContent:  'space-between',
    },
    tagsContenedor: {
      flex:          1,
      flexDirection: 'row',
      flexWrap:      'wrap',
      gap:           4,
    },
    tagPill: {
      backgroundColor:  COLOR_TAG,
      borderRadius:     99,
      paddingHorizontal: 8,
      paddingVertical:  3,
    },
    tagTexto: {
      color:    '#ffffff',
      fontSize: 11,
    },
    botonesContenedor: {
      flexDirection: 'row',
      gap:           8,
      flexShrink:    0,
      paddingLeft:   8,
    },
    boton: {
      padding: 4,
    },
    linkTitulo: {
      color:      c.texto,
      fontSize:   14,
      fontWeight: '600',
    },
    descripcion: {
      color:      c.textoSecundario,
      fontSize:   11,
      lineHeight: 16,
    },
  });
}
