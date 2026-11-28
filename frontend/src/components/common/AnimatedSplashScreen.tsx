import React, { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { FONTS, UI_COLORS } from "../../constants/theme";
import { AnimatedLoader } from "./AnimatedLoader";
import { BrainMascot, type OrbExpressionName } from "./Mascots";

interface AnimatedSplashScreenProps {
  /** True once native splash is hidden so our visible animation starts cleanly on frame 1. */
  active?: boolean;
  /** Whether app hydration & initial auth verification have completed. */
  ready: boolean;
  /** Optional message revealed only when network verification takes longer than the intro beat. */
  statusMessage?: string;
  /** Invoked once the exit transition finishes so the overlay can unmount. */
  onFinish: () => void;
}

const MIN_SPLASH_MS = 4400;
const MASCOT_SIZE = 92;
const LOCKUP_GAP = 20;

export function AnimatedSplashScreen({
  active = true,
  ready,
  statusMessage,
  onFinish,
}: AnimatedSplashScreenProps) {
  const { t } = useTranslation("auth");
  const [minBeatDone, setMinBeatDone] = useState(false);
  const [showSlowStatus, setShowSlowStatus] = useState(false);
  const [mascotExpression, setMascotExpression] =
    useState<OrbExpressionName>("eager");
  const hasExitedRef = useRef(false);

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const notifyFinish = useCallback(() => {
    onFinishRef.current();
  }, []);

  const overlayOpacity = useSharedValue(1);
  const heroScale = useSharedValue(1);

  // Entrance animations for unified Mascot + two-color QUIZROPE lockup
  const titleOpacity = useSharedValue(0);
  const titleScale = useSharedValue(0.92);
  const titleTranslateY = useSharedValue(10);

  const mascotOpacity = useSharedValue(0);
  const mascotScale = useSharedValue(0.5);

  useEffect(() => {
    if (!active) return;

    mascotOpacity.value = withTiming(1, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
    mascotScale.value = withSpring(1, { damping: 14, stiffness: 130 });

    titleOpacity.value = withDelay(
      60,
      withTiming(1, {
        duration: 460,
        easing: Easing.out(Easing.cubic),
      }),
    );
    titleScale.value = withDelay(
      60,
      withTiming(1, {
        duration: 480,
        easing: Easing.out(Easing.cubic),
      }),
    );
    titleTranslateY.value = withDelay(
      60,
      withTiming(0, {
        duration: 460,
        easing: Easing.out(Easing.cubic),
      }),
    );

    // Expressive greeting sequence synchronized with `variant="welcome"`:
    // curious glance -> celebratory joy smile during sway -> friendly wink nod
    const curiousTimer = setTimeout(() => setMascotExpression("curious"), 600);
    const joyTimer = setTimeout(() => setMascotExpression("joy"), 1100);
    const winkTimer = setTimeout(() => setMascotExpression("wink"), 1900);
    const settleTimer = setTimeout(() => setMascotExpression("hopeful"), 2300);

    const slowTimer = setTimeout(() => setShowSlowStatus(true), 4500);
    const minTimer = setTimeout(() => setMinBeatDone(true), MIN_SPLASH_MS);

    return () => {
      clearTimeout(curiousTimer);
      clearTimeout(joyTimer);
      clearTimeout(winkTimer);
      clearTimeout(settleTimer);
      clearTimeout(slowTimer);
      clearTimeout(minTimer);

      cancelAnimation(overlayOpacity);
      cancelAnimation(heroScale);
      cancelAnimation(titleOpacity);
      cancelAnimation(titleScale);
      cancelAnimation(titleTranslateY);
      cancelAnimation(mascotOpacity);
      cancelAnimation(mascotScale);
    };
  }, [
    active,
    heroScale,
    mascotOpacity,
    mascotScale,
    overlayOpacity,
    titleOpacity,
    titleScale,
    titleTranslateY,
  ]);

  useEffect(() => {
    if (!active || !ready || !minBeatDone || hasExitedRef.current) return;
    hasExitedRef.current = true;

    heroScale.value = withTiming(1.03, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    });
    overlayOpacity.value = withTiming(
      0,
      { duration: 400, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) {
          runOnJS(notifyFinish)();
        }
      },
    );
  }, [active, heroScale, minBeatDone, notifyFinish, overlayOpacity, ready]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const heroExitStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heroScale.value }],
  }));

  const mascotStyle = useAnimatedStyle(() => ({
    opacity: mascotOpacity.value,
    transform: [{ scale: mascotScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [
      { translateY: titleTranslateY.value },
      { scale: titleScale.value },
    ],
  }));

  return (
    <Animated.View
      style={[styles.overlay, overlayStyle]}
      pointerEvents="auto"
      accessibilityLabel={t("appTitle", "QUIZROPE")}
    >
      <Animated.View style={[styles.centerStage, heroExitStyle]}>
        <Animated.View style={[styles.mascotWrap, mascotStyle]}>
          {active ? (
            <BrainMascot
              size={MASCOT_SIZE}
              variant="welcome"
              expression={mascotExpression}
              showFloorShadow={false}
              interactive={false}
            />
          ) : null}
        </Animated.View>

        <Animated.Text style={[styles.wordmark, titleStyle]}>
          <Text style={styles.wordmarkQuiz}>QUIZ</Text>
          <Text style={styles.wordmarkRope}>ROPE</Text>
        </Animated.Text>
      </Animated.View>

      <View style={styles.footerSlot} pointerEvents="none">
        {showSlowStatus && !ready && statusMessage ? (
          <AnimatedLoader
            size="sm"
            color="#A78BFA"
            message={statusMessage}
          />
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: UI_COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
    elevation: 999,
  },
  centerStage: {
    alignItems: "center",
    justifyContent: "center",
    gap: LOCKUP_GAP,
  },
  mascotWrap: {
    width: MASCOT_SIZE,
    height: MASCOT_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  wordmark: {
    fontFamily: FONTS.heading,
    fontSize: 42,
    lineHeight: 50,
    letterSpacing: 2.2,
  },
  wordmarkQuiz: {
    color: "#FFFFFF",
  },
  wordmarkRope: {
    color: "#42FAFE",
  },
  footerSlot: {
    position: "absolute",
    bottom: 68,
    left: 24,
    right: 24,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
});
