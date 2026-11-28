import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { I18nManager, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Blur,
  Canvas,
  FontWeight,
  Group,
  Paint,
  Paragraph,
  Path,
  Skia,
  TextAlign,
  TextDirection,
} from "@shopify/react-native-skia";
import Animated, {
  Easing,
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { BrainMascot, type OrbState } from "./Mascots";
import { FONTS, UI_COLORS } from "../../constants/theme";

const BLUR_PAD = 28;
const PILL_PAD_Y = 10;
const PILL_PAD_X = 18;
const BUBBLE_RADIUS = 16;
const TAIL_HEIGHT = 7;
const TAIL_HALF_WIDTH = 7.5;
const MASCOT_LEFT_PAD = 8;
const MASCOT_SIZE = 36;
const MASCOT_GAP = 10;
const MASCOT_RIGHT_PAD = 18;

interface MascotBuddyProps {
  message: string;
  visible: boolean;
  triggerKey?: number;
  state?: OrbState;
  showMascot?: boolean;
  topOffset?: number;
  /** Horizontal position of the upward speech-bubble tail as a fraction (0–1) of bubble width. */
  tailRatio?: number;
  onHide?: () => void;
  displayDurationMs?: number;
}

/**
 * Builds a single continuous Skia path for a rounded speech bubble with a smooth
 * upward-pointing pointer tail so fill, stroke, and blur reveal have zero seams.
 */
function buildSpeechBubblePath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  tailCenterX: number,
) {
  const path = Skia.Path.Make();
  const r = Math.min(radius, height / 2, width / 2);
  const top = y + TAIL_HEIGHT;
  const bottom = top + height;
  const right = x + width;

  // Keep tail safely clear of top-left and top-right rounded corners
  const minTailX = x + r + TAIL_HALF_WIDTH + 3;
  const maxTailX = right - r - TAIL_HALF_WIDTH - 3;
  const tx =
    minTailX <= maxTailX
      ? Math.max(minTailX, Math.min(maxTailX, x + tailCenterX))
      : x + width / 2;

  path.moveTo(x + r, top);

  // Top edge -> smooth upward speech-bubble tail -> top-right corner
  path.lineTo(tx - TAIL_HALF_WIDTH, top);
  path.quadTo(tx - TAIL_HALF_WIDTH * 0.35, top, tx - 1.5, y + 1.2);
  path.quadTo(tx, y - 0.6, tx + 1.5, y + 1.2);
  path.quadTo(tx + TAIL_HALF_WIDTH * 0.35, top, tx + TAIL_HALF_WIDTH, top);

  path.lineTo(right - r, top);
  path.quadTo(right, top, right, top + r);
  path.lineTo(right, bottom - r);
  path.quadTo(right, bottom, right - r, bottom);
  path.lineTo(x + r, bottom);
  path.quadTo(x, bottom, x, bottom - r);
  path.lineTo(x, top + r);
  path.quadTo(x, top, x + r, top);
  path.close();

  return path;
}

/**
 * Calm matte-obsidian floating speech bubble displaying adaptive encouragement
 * directly below the HUD mascot with a unified GPU Skia blur reveal.
 */
export function MascotBuddy({
  message,
  visible,
  triggerKey = 0,
  state = "done",
  showMascot = true,
  topOffset,
  tailRatio = 0.5,
  onHide,
  displayDurationMs = 2000,
}: MascotBuddyProps) {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(-6);
  const pillScale = useSharedValue(0.88);
  const revealBlur = useSharedValue(10);
  const revealOpacity = useSharedValue(0);

  const onHideRef = useRef(onHide);
  onHideRef.current = onHide;

  const notifyHidden = useCallback(() => {
    onHideRef.current?.();
  }, []);

  const maxTextWidth = showMascot ? 248 : 284;

  const skiaParagraph = useMemo(() => {
    if (!message) return null;
    try {
      const builder = Skia.ParagraphBuilder.Make({
        textAlign: TextAlign.Center,
        textDirection: I18nManager.isRTL
          ? TextDirection.RTL
          : TextDirection.LTR,
        maxLines: 2,
        ellipsis: "…",
      });
      builder.pushStyle({
        color: Skia.Color(UI_COLORS.textPrimary),
        fontFamilies: ["Nunito_700Bold", "Nunito", "System"],
        fontSize: 13.5,
        fontStyle: { weight: FontWeight.Bold },
        heightMultiplier: 1.35,
      });
      builder.addText(message);
      const paragraph = builder.build();
      paragraph.layout(maxTextWidth);
      const tightWidth = Math.min(
        maxTextWidth,
        Math.max(24, Math.ceil(paragraph.getLongestLine()) + 2),
      );
      paragraph.layout(tightWidth);
      const height = Math.max(18, Math.ceil(paragraph.getHeight()));
      return { paragraph, width: tightWidth, height };
    } catch {
      return null;
    }
  }, [maxTextWidth, message]);

  useEffect(() => {
    cancelAnimation(translateY);
    cancelAnimation(pillScale);
    cancelAnimation(revealBlur);
    cancelAnimation(revealOpacity);

    if (!visible || !message) {
      translateY.value = -6;
      pillScale.value = 0.88;
      revealBlur.value = 10;
      revealOpacity.value = 0;
      return;
    }

    translateY.value = -6;
    pillScale.value = 0.88;
    revealBlur.value = 10;
    revealOpacity.value = 0;

    translateY.value = withSpring(0, { damping: 18, stiffness: 300 });
    pillScale.value = withSpring(1, { damping: 18, stiffness: 320 });
    revealOpacity.value = withTiming(1, {
      duration: 180,
      easing: Easing.out(Easing.quad),
    });
    revealBlur.value = withTiming(0, {
      duration: 420,
      easing: Easing.inOut(Easing.cubic),
    });

    const timeout = setTimeout(() => {
      revealBlur.value = withTiming(10, {
        duration: 280,
        easing: Easing.in(Easing.cubic),
      });
      pillScale.value = withTiming(0.92, {
        duration: 260,
        easing: Easing.in(Easing.cubic),
      });
      translateY.value = withTiming(-6, {
        duration: 260,
        easing: Easing.in(Easing.cubic),
      });
      revealOpacity.value = withTiming(
        0,
        { duration: 260, easing: Easing.in(Easing.cubic) },
        (finished) => {
          if (finished) {
            runOnJS(notifyHidden)();
          }
        },
      );
    }, displayDurationMs);

    return () => clearTimeout(timeout);
  }, [
    visible,
    message,
    triggerKey,
    displayDurationMs,
    notifyHidden,
    pillScale,
    revealBlur,
    revealOpacity,
    translateY,
  ]);

  const containerTransformStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: pillScale.value },
    ],
  }));

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: revealOpacity.value,
  }));

  const textLeftPad = showMascot
    ? MASCOT_LEFT_PAD + MASCOT_SIZE + MASCOT_GAP
    : PILL_PAD_X;
  const textRightPad = showMascot ? MASCOT_RIGHT_PAD : PILL_PAD_X;
  const pillWidth = skiaParagraph
    ? Math.min(340, skiaParagraph.width + textLeftPad + textRightPad)
    : 0;
  const pillHeight = skiaParagraph
    ? Math.max(showMascot ? 52 : 38, skiaParagraph.height + PILL_PAD_Y * 2)
    : 0;
  const totalHeight = pillHeight + TAIL_HEIGHT;
  const textY = skiaParagraph
    ? TAIL_HEIGHT + (pillHeight - skiaParagraph.height) / 2
    : 0;

  const bubblePath = useMemo(() => {
    if (!pillWidth || !pillHeight) return null;
    const effectiveRatio = I18nManager.isRTL ? 1 - tailRatio : tailRatio;
    return buildSpeechBubblePath(
      BLUR_PAD,
      BLUR_PAD,
      pillWidth,
      pillHeight,
      BUBBLE_RADIUS,
      pillWidth * effectiveRatio,
    );
  }, [pillWidth, pillHeight, tailRatio]);

  if (!visible || !message) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrapper,
        { top: topOffset ?? insets.top + 60 },
        containerTransformStyle,
      ]}
    >
      {skiaParagraph && bubblePath ? (
        <View
          style={{
            width: pillWidth,
            height: totalHeight,
            overflow: "visible",
          }}
        >
          <Canvas
            style={{
              width: pillWidth + BLUR_PAD * 2,
              height: totalHeight + BLUR_PAD * 2,
              marginHorizontal: -BLUR_PAD,
              marginVertical: -BLUR_PAD,
            }}
          >
            <Group
              layer={
                <Paint opacity={revealOpacity}>
                  <Blur blur={revealBlur} mode="decal" />
                </Paint>
              }
            >
              <Path path={bubblePath} color={UI_COLORS.surfaceElevated} />
              <Path
                path={bubblePath}
                style="stroke"
                strokeWidth={1}
                color="rgba(255, 255, 255, 0.14)"
              />
              <Paragraph
                paragraph={skiaParagraph.paragraph}
                x={BLUR_PAD + textLeftPad}
                y={BLUR_PAD + textY}
                width={skiaParagraph.width}
              />
            </Group>
          </Canvas>

          {showMascot ? (
            <Animated.View
              style={[
                styles.mascotOverlay,
                {
                  top: TAIL_HEIGHT + (pillHeight - MASCOT_SIZE) / 2,
                  left: MASCOT_LEFT_PAD,
                },
                fadeStyle,
              ]}
            >
              <BrainMascot size={MASCOT_SIZE} state={state} />
            </Animated.View>
          ) : null}
        </View>
      ) : (
        <Animated.View style={[styles.fallbackContainer, fadeStyle]}>
          <View
            style={[
              styles.fallbackTail,
              {
                left: `${Math.round(
                  (I18nManager.isRTL ? 1 - tailRatio : tailRatio) * 100,
                )}%`,
              },
            ]}
          />
          <View
            style={[
              styles.fallbackBubble,
              !showMascot && styles.fallbackBubbleTextOnly,
            ]}
          >
            {showMascot ? (
              <View style={styles.mascotSlot}>
                <BrainMascot size={MASCOT_SIZE} state={state} />
              </View>
            ) : null}
            <Text style={styles.fallbackText} numberOfLines={2}>
              {message}
            </Text>
          </View>
        </Animated.View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
    zIndex: 40,
  },
  mascotOverlay: {
    position: "absolute",
    width: MASCOT_SIZE,
    height: MASCOT_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  fallbackContainer: {
    position: "relative",
    paddingTop: TAIL_HEIGHT,
    maxWidth: 340,
  },
  fallbackTail: {
    position: "absolute",
    top: 2,
    marginLeft: -6,
    width: 12,
    height: 12,
    backgroundColor: UI_COLORS.surfaceElevated,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    transform: [{ rotate: "45deg" }],
    zIndex: 2,
  },
  fallbackBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: MASCOT_GAP,
    backgroundColor: UI_COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    borderRadius: BUBBLE_RADIUS,
    borderCurve: "continuous",
    paddingVertical: 8,
    paddingLeft: MASCOT_LEFT_PAD,
    paddingRight: MASCOT_RIGHT_PAD,
  },
  fallbackBubbleTextOnly: {
    paddingVertical: PILL_PAD_Y,
    paddingLeft: PILL_PAD_X,
    paddingRight: PILL_PAD_X,
  },
  mascotSlot: {
    width: MASCOT_SIZE,
    height: MASCOT_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  fallbackText: {
    flexShrink: 1,
    fontFamily: FONTS.bodyBold,
    fontSize: 13.5,
    lineHeight: 18,
    color: UI_COLORS.textPrimary,
  },
});
