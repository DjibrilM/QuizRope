import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { usePortrait } from "../src/hooks/useOrientation";
import { hapticsService } from "../src/services/haptics";
import {
  BrainMascot,
  type OrbExpressionName,
  type OrbState,
} from "../src/components/common/Mascots";
import { PillButton } from "../src/components/ui";
import { getHeadingFont } from "../src/utils/fontForLocale";

type MascotVariant = "floatUp" | "headSideBounce" | "splashPop" | "welcome";

interface MascotStep {
  delayMs: number;
  state?: OrbState;
  variant?: MascotVariant;
  expression?: OrbExpressionName;
}

interface MascotPreset {
  id: string;
  label: string;
  category: "state" | "expression";
  state: OrbState;
  variant: MascotVariant;
  expression?: OrbExpressionName;
  durationMs: number;
  remount?: boolean;
  steps?: MascotStep[];
}

const START_DELAY_MS = 5000;
const END_DELAY_MS = 5000;
const SEQUENCE_GAP_MS = 450;

const JOYFUL_DEMO_REEL: MascotPreset = {
  id: "joyful-demo-reel",
  label: "Joyful Demo Reel",
  category: "state",
  state: "idle",
  variant: "welcome",
  expression: "eager",
  durationMs: 16200,
  remount: true,
  steps: [
    // Playful look around + surprised hello
    { delayMs: 900, expression: "curious" },
    { delayMs: 1750, expression: "curiousRight" },
    { delayMs: 2550, variant: "floatUp", expression: "surprised" },
    // First big joyful celebration
    { delayMs: 3300, state: "done", variant: "floatUp", expression: "joy" },
    // Giggle + playful double-wink + cheeky mischief
    { delayMs: 5100, state: "idle", expression: "giggle" },
    { delayMs: 6100, expression: "wink" },
    { delayMs: 6950, expression: "winkLeft" },
    { delayMs: 7800, expression: "mischief" },
    // Brief curious thinking beat -> lightbulb aha!
    { delayMs: 8700, state: "thinking", expression: "doubtful" },
    { delayMs: 9750, state: "listening", expression: "hopeful" },
    // Grand joyful finale + happy side dance + cozy smile + parting wink
    { delayMs: 10550, state: "done", variant: "floatUp", expression: "joy" },
    { delayMs: 12750, state: "idle", variant: "headSideBounce", expression: "giggle" },
    { delayMs: 14150, variant: "floatUp", expression: "content" },
    { delayMs: 15100, expression: "wink" },
  ],
};

const STATE_PRESETS: MascotPreset[] = [
  JOYFUL_DEMO_REEL,
  {
    id: "normal",
    label: "Normal",
    category: "state",
    state: "idle",
    variant: "floatUp",
    expression: "neutral",
    durationMs: 3200,
  },
  {
    id: "joy",
    label: "Happy / Joy",
    category: "state",
    state: "done",
    variant: "floatUp",
    expression: "joy",
    durationMs: 4400,
    remount: true,
  },
  {
    id: "sad",
    label: "Sad / Error",
    category: "state",
    state: "error",
    variant: "floatUp",
    expression: "sad",
    durationMs: 3800,
    remount: true,
  },
  {
    id: "welcome",
    label: "Welcome",
    category: "state",
    state: "idle",
    variant: "welcome",
    expression: "eager",
    durationMs: 3800,
    remount: true,
    steps: [
      { delayMs: 600, expression: "curious" },
      { delayMs: 1100, expression: "joy" },
      { delayMs: 1900, expression: "wink" },
      { delayMs: 2300, expression: "hopeful" },
    ],
  },
  {
    id: "splashPop",
    label: "Splash Pop",
    category: "state",
    state: "idle",
    variant: "splashPop",
    expression: "eager",
    durationMs: 3000,
    remount: true,
  },
  {
    id: "sideBounce",
    label: "Side Bounce",
    category: "state",
    state: "idle",
    variant: "headSideBounce",
    expression: "content",
    durationMs: 3600,
  },
  {
    id: "thinking",
    label: "Thinking",
    category: "state",
    state: "thinking",
    variant: "floatUp",
    expression: "doubtful",
    durationMs: 4000,
  },
  {
    id: "listening",
    label: "Listening",
    category: "state",
    state: "listening",
    variant: "floatUp",
    expression: "alert",
    durationMs: 3400,
  },
  {
    id: "streaming",
    label: "Focused / Flow",
    category: "state",
    state: "streaming",
    variant: "floatUp",
    expression: "focused",
    durationMs: 3400,
  },
  {
    id: "livingAuto",
    label: "Living Auto",
    category: "state",
    state: "idle",
    variant: "floatUp",
    expression: undefined,
    durationMs: 6000,
  },
];

const EXPRESSION_PRESETS: MascotPreset[] = (
  [
    { id: "exp-curious", label: "Curious", expression: "curious" },
    { id: "exp-curiousRight", label: "Curious Right", expression: "curiousRight" },
    { id: "exp-giggle", label: "Giggle", expression: "giggle" },
    { id: "exp-content", label: "Content", expression: "content" },
    { id: "exp-cozy", label: "Cozy", expression: "cozy" },
    { id: "exp-eager", label: "Eager", expression: "eager" },
    { id: "exp-hopeful", label: "Hopeful", expression: "hopeful" },
    { id: "exp-surprised", label: "Surprised", expression: "surprised" },
    { id: "exp-wink", label: "Wink", expression: "wink" },
    { id: "exp-winkLeft", label: "Wink Left", expression: "winkLeft" },
    { id: "exp-mischief", label: "Mischief", expression: "mischief" },
    { id: "exp-shy", label: "Shy", expression: "shy" },
    { id: "exp-sleepy", label: "Sleepy", expression: "sleepy" },
    { id: "exp-mildSad", label: "Mild Sad", expression: "mildSad" },
    { id: "exp-doubtful", label: "Doubtful", expression: "doubtful" },
    { id: "exp-skeptical", label: "Skeptical", expression: "skeptical" },
    { id: "exp-cross", label: "Cross", expression: "cross" },
    { id: "exp-deadpan", label: "Deadpan", expression: "deadpan" },
    { id: "exp-alert", label: "Alert", expression: "alert" },
    { id: "exp-focused", label: "Focused", expression: "focused" },
    { id: "exp-joy", label: "Joy Eyes", expression: "joy" },
    { id: "exp-sad", label: "Sad Eyes", expression: "sad" },
  ] as Array<{ id: string; label: string; expression: OrbExpressionName }>
).map((item) => ({
  ...item,
  category: "expression" as const,
  state: "idle" as const,
  variant: "floatUp" as const,
  durationMs: 2600,
}));

const SEQUENCE_PRESETS: MascotPreset[] = [
  ...STATE_PRESETS.filter(
    (p) => p.id !== "livingAuto" && p.id !== "joyful-demo-reel",
  ),
  ...EXPRESSION_PRESETS.filter(
    (p) =>
      p.expression !== "joy" &&
      p.expression !== "sad" &&
      p.expression !== "alert" &&
      p.expression !== "focused" &&
      p.expression !== "doubtful",
  ),
];

export default function MascotStudioScreen() {
  usePortrait();
  const insets = useSafeAreaInsets();
  const headingFont = getHeadingFont();

  const [controlsVisible, setControlsVisible] = useState(true);
  const [orbState, setOrbState] = useState<OrbState>("idle");
  const [orbVariant, setOrbVariant] = useState<MascotVariant>("floatUp");
  const [orbExpression, setOrbExpression] = useState<
    OrbExpressionName | undefined
  >("neutral");
  const [mascotKey, setMascotKey] = useState(0);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastTapRef = useRef(0);
  const controlsOpacity = useSharedValue(1);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  const resetToNeutral = useCallback(() => {
    setOrbState("idle");
    setOrbVariant("floatUp");
    setOrbExpression("neutral");
  }, []);

  const showControls = useCallback(() => {
    setControlsVisible(true);
    controlsOpacity.value = withTiming(1, {
      duration: 280,
      easing: Easing.out(Easing.cubic),
    });
  }, [controlsOpacity]);

  const hideControls = useCallback(() => {
    setControlsVisible(false);
    controlsOpacity.value = withTiming(0, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [controlsOpacity]);

  const applyPreset = useCallback(
    (preset: MascotPreset) => {
      if (preset.remount) {
        setMascotKey((k) => k + 1);
      }
      setOrbState(preset.state);
      setOrbVariant(preset.variant);
      setOrbExpression(preset.expression);

      if (preset.steps?.length) {
        for (const step of preset.steps) {
          schedule(() => {
            if (step.state !== undefined) setOrbState(step.state);
            if (step.variant !== undefined) setOrbVariant(step.variant);
            if (step.expression !== undefined) setOrbExpression(step.expression);
          }, step.delayMs);
        }
      }
    },
    [schedule],
  );

  const stopPlayback = useCallback(() => {
    clearAllTimers();
    resetToNeutral();
    showControls();
  }, [clearAllTimers, resetToNeutral, showControls]);

  const playSingle = useCallback(
    (preset: MascotPreset) => {
      hapticsService.selection();
      clearAllTimers();
      resetToNeutral();
      hideControls();

      // Wait 5s cleanly before starting the animation
      schedule(() => {
        applyPreset(preset);

        // Return to neutral once animation completes, then wait 5s before restoring controls
        schedule(() => {
          resetToNeutral();
          schedule(() => {
            showControls();
          }, END_DELAY_MS);
        }, preset.durationMs);
      }, START_DELAY_MS);
    },
    [
      applyPreset,
      clearAllTimers,
      hideControls,
      resetToNeutral,
      schedule,
      showControls,
    ],
  );

  const playAllSequence = useCallback(() => {
    hapticsService.selection();
    clearAllTimers();
    resetToNeutral();
    hideControls();

    let cursor = START_DELAY_MS;

    SEQUENCE_PRESETS.forEach((preset, index) => {
      schedule(() => {
        applyPreset(preset);
      }, cursor);

      cursor += preset.durationMs;

      // Brief neutral breath between presets so each animation reads cleanly
      if (index < SEQUENCE_PRESETS.length - 1) {
        const gapStart = cursor;
        schedule(() => {
          resetToNeutral();
        }, gapStart);
        cursor += SEQUENCE_GAP_MS;
      }
    });

    // Return to neutral at the end, then wait 5s before bringing controls back
    schedule(() => {
      resetToNeutral();
    }, cursor);

    schedule(() => {
      showControls();
    }, cursor + END_DELAY_MS);
  }, [
    applyPreset,
    clearAllTimers,
    hideControls,
    resetToNeutral,
    schedule,
    showControls,
  ]);

  // Double-tap anywhere while controls are hidden to stop recording early
  const handleStagePress = useCallback(() => {
    if (controlsVisible) return;
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      lastTapRef.current = 0;
      stopPlayback();
    } else {
      lastTapRef.current = now;
    }
  }, [controlsVisible, stopPlayback]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const controlsAnimatedStyle = useAnimatedStyle(() => ({
    opacity: controlsOpacity.value,
  }));

  return (
    <View className="flex-1 bg-game-bg">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="light" hidden={!controlsVisible} animated />

      {/* Fullscreen Recording Stage — Mascot stays rock-steady dead center */}
      <Pressable
        onPress={handleStagePress}
        className="flex-1 items-center justify-center"
      >
        <BrainMascot
          key={mascotKey}
          size={210}
          state={orbState}
          variant={orbVariant}
          expression={orbExpression}
          showFloorShadow={false}
          interactive={false}
        />
      </Pressable>

      {/* Unified Chrome Overlay — both top header & bottom controls fade out together */}
      <Animated.View
        pointerEvents={controlsVisible ? "box-none" : "none"}
        style={[StyleSheet.absoluteFillObject, controlsAnimatedStyle]}
      >
        <View
          style={{ paddingTop: insets.top + 8 }}
          className="absolute top-0 left-0 right-0 px-4 pb-2 flex-row items-center justify-between"
        >
          <TouchableOpacity
            onPress={() => {
              hapticsService.selection();
              clearAllTimers();
              router.back();
            }}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Back"
            className="w-10 h-10 rounded-full bg-white/[0.08] border border-white/[0.08] items-center justify-center"
          >
            <Ionicons name="chevron-back" size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <Text
            style={{ fontFamily: headingFont }}
            className="text-lg tracking-[1px] text-white"
          >
            Mascot Studio
          </Text>

          <View className="w-10 h-10" />
        </View>

        <View className="absolute bottom-0 left-0 right-0 max-h-[42%] bg-[#120F1C]/95 border-t border-white/[0.08] rounded-t-[28px]">
          <SafeAreaView edges={["bottom"]} className="px-4 pt-3.5 pb-2">
            <View className="mb-3 gap-2">
              <View className="flex-row gap-2">
                <View className="flex-1">
                  <PillButton
                    label="Joyful Demo Reel"
                    size="lg"
                    onPress={() => playSingle(JOYFUL_DEMO_REEL)}
                    icon={<Ionicons name="sparkles" size={15} color="#FFFFFF" />}
                  />
                </View>
                <TouchableOpacity
                  onPress={playAllSequence}
                  activeOpacity={0.8}
                  className="bg-[#1E182B] border border-white/[0.1] rounded-full px-4 flex-row items-center justify-center gap-1.5"
                >
                  <Ionicons name="play" size={14} color="#F9FAFB" />
                  <Text className="font-body-bold text-xs text-[#F9FAFB]">
                    Play All
                  </Text>
                </TouchableOpacity>
              </View>
              <Text className="font-body text-[11px] text-[#9CA3AF] text-center">
                Hides controls · 5s start delay · 5s end delay · Double-tap
                screen to stop
              </Text>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerClassName="pb-4 gap-4"
            >
              <View className="gap-2">
                <Text className="font-body-bold text-[11px] text-[#6E6480] uppercase tracking-[1px] px-1">
                  States & Animations
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {STATE_PRESETS.map((preset) => (
                    <TouchableOpacity
                      key={preset.id}
                      onPress={() => playSingle(preset)}
                      activeOpacity={0.78}
                      className="bg-[#1E182B] border border-white/[0.07] rounded-full px-3.5 py-2"
                    >
                      <Text className="font-body-bold text-xs text-[#F9FAFB]">
                        {preset.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View className="gap-2">
                <Text className="font-body-bold text-[11px] text-[#6E6480] uppercase tracking-[1px] px-1">
                  Expressions
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {EXPRESSION_PRESETS.map((preset) => (
                    <TouchableOpacity
                      key={preset.id}
                      onPress={() => playSingle(preset)}
                      activeOpacity={0.78}
                      className="bg-[#161221] border border-white/[0.06] rounded-full px-3 py-1.5"
                    >
                      <Text className="font-body-semibold text-xs text-[#C4B5FD]">
                        {preset.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>
          </SafeAreaView>
        </View>
      </Animated.View>
    </View>
  );
}
