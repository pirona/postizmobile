import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  PixelRatio,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { captureRef } from "react-native-view-shot";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RATIO_PRESETS, RatioPreset, suggestPreset } from "@/lib/aspectRatio";
import { useColors } from "@/hooks/useColors";

// Instagram's own recommended upload width; tune here if a sharper/lighter output is needed.
const TARGET_LONG_EDGE_PX = 1080;

const BAR_COLORS = ["#000000", "#FFFFFF"];

interface Props {
  visible: boolean;
  imageUri: string;
  originalWidth: number;
  originalHeight: number;
  onCancel: () => void;
  onConfirm: (result: { uri: string; width: number; height: number }) => void;
}

export function AspectRatioFixModal({
  visible,
  imageUri,
  originalWidth,
  originalHeight,
  onCancel,
  onConfirm,
}: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const viewRef = useRef<View>(null);
  const [preset, setPreset] = useState<RatioPreset>(() =>
    suggestPreset(originalWidth || 1, originalHeight || 1)
  );
  const [barColor, setBarColor] = useState(BAR_COLORS[0]);
  const [processing, setProcessing] = useState(false);

  const { pxW, pxH, previewDpW, previewDpH } = useMemo(() => {
    const ratio = preset.ratio;
    const px =
      ratio >= 1
        ? { pxW: TARGET_LONG_EDGE_PX, pxH: Math.round(TARGET_LONG_EDGE_PX / ratio) }
        : { pxW: Math.round(TARGET_LONG_EDGE_PX * ratio), pxH: TARGET_LONG_EDGE_PX };
    const density = PixelRatio.get();
    const idealDpW = px.pxW / density;
    const maxDp = windowWidth - 64;
    const dpW = Math.min(idealDpW, maxDp);
    const dpH = dpW * (px.pxH / px.pxW);
    return { pxW: px.pxW, pxH: px.pxH, previewDpW: dpW, previewDpH: dpH };
  }, [preset, windowWidth]);

  const handleConfirm = async () => {
    if (!viewRef.current) return;
    setProcessing(true);
    try {
      const uri = await captureRef(viewRef, {
        width: pxW,
        height: pxH,
        format: "jpg",
        quality: 0.92,
        result: "tmpfile",
      });
      onConfirm({ uri, width: pxW, height: pxH });
    } catch {
      // no-op: leaving the modal open lets the user retry
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel} transparent>
      <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={onCancel} activeOpacity={0.7} style={styles.closeBtn}>
            <Feather name="x" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.foreground }]}>Fix aspect ratio</Text>
          <TouchableOpacity
            onPress={handleConfirm}
            disabled={processing}
            activeOpacity={0.8}
            style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
          >
            {processing ? (
              <ActivityIndicator size="small" color={colors.primaryForeground} />
            ) : (
              <Text style={[styles.confirmBtnText, { color: colors.primaryForeground }]}>Use this</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SHAPE</Text>
          <View style={styles.row}>
            {RATIO_PRESETS.map((p) => {
              const active = p.key === preset.key;
              return (
                <TouchableOpacity
                  key={p.key}
                  onPress={() => setPreset(p)}
                  activeOpacity={0.7}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.primary : colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>BAR COLOR</Text>
          <View style={styles.row}>
            {BAR_COLORS.map((c) => {
              const active = c === barColor;
              return (
                <TouchableOpacity
                  key={c}
                  onPress={() => setBarColor(c)}
                  activeOpacity={0.7}
                  style={[
                    styles.swatch,
                    { backgroundColor: c, borderColor: active ? colors.primary : colors.border },
                  ]}
                />
              );
            })}
          </View>

          <View style={styles.previewWrap}>
            <View
              ref={viewRef}
              collapsable={false}
              style={{
                width: previewDpW,
                height: previewDpH,
                backgroundColor: barColor,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Image
                source={{ uri: imageUri }}
                style={{ width: "100%", height: "100%" }}
                contentFit="contain"
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth, gap: 12,
  },
  closeBtn: { padding: 4 },
  title: { flex: 1, fontSize: 17, fontFamily: "Inter_600SemiBold" },
  confirmBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, minWidth: 72, alignItems: "center" },
  confirmBtnText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  body: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 0.8, marginBottom: 8 },
  row: { flexDirection: "row", gap: 8, marginBottom: 20 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  swatch: { width: 32, height: 32, borderRadius: 16, borderWidth: 2 },
  previewWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
});
