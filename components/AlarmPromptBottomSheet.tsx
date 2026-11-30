import { Linking, Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import i18n from "@/app/i18n/i18n";
import { MyPageAPI } from "@/api/myPageAPI";
import { GetAlarmResponseDTO } from "@/api/dto/myPage/response/getAlarmResponseDTO";
import { checkNotificationPermission } from "@/shared/notifications/pushClient";
import { alarmPromptStorage } from "@/shared/storage/alarmPromptStorage";
import { Typo } from "@/shared/components/typo/Typo";
import { palette } from "@/shared/theme/palette";

/**
 * 홈에서 바텀시트를 띄울지 판단. null이면 노출하지 않는다.
 * 조건: 미노출 && (OS 알림 권한 미허용 || 서버 답장 알림 꺼짐)
 */
export async function loadAlarmPrompt(): Promise<GetAlarmResponseDTO | null> {
  try {
    if (await alarmPromptStorage.isShown()) return null;
    const granted = await checkNotificationPermission();
    const alarm = await MyPageAPI.getAlarmSet();
    return granted && alarm.isReplyAlarm ? null : alarm;
  } catch (error) {
    console.warn("[alarmPrompt] 조건 검사 실패", error);
    return null;
  }
}

type Props = {
  alarm: GetAlarmResponseDTO | null;
  onClose: () => void;
  onSaved: () => void;
};

export default function AlarmPromptBottomSheet({ alarm, onClose, onSaved }: Props) {
  const insets = useSafeAreaInsets();

  const dismiss = () => {
    void alarmPromptStorage.setShown();
    onClose();
  };

  const handleNotify = async () => {
    if (!alarm) return;
    dismiss();
    if (!alarm.isReplyAlarm) {
      try {
        // time 을 생략하면 서버가 23:30 으로 덮어쓰므로 조회값을 그대로 되돌려 보낸다
        await MyPageAPI.postAlarmSet({ ...alarm, isReplyAlarm: true });
        onSaved();
      } catch (error) {
        console.warn("[alarmPrompt] 답장 알림 설정 실패", error);
      }
    }
    if (!(await checkNotificationPermission(true))) {
      void Linking.openSettings();
    }
  };

  return (
    <Modal
      visible={alarm !== null}
      transparent
      animationType="fade"
      onRequestClose={dismiss}
      // 안드로이드 모달 창은 기본적으로 시스템 바 안쪽에서 끝나 insets.bottom이 이중으로 더해짐
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={dismiss} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom }]}>
          <View style={styles.handle} />
          <Typo.Head variant="head2" color="#282A31" lineHeight={1.5} center style={styles.title}>
            {i18n.t("alarmPrompt.title")}
          </Typo.Head>
          <Typo.Caption variant="caption1" color="gray400" lineHeight={1.5} center>
            {i18n.t("alarmPrompt.description")}
          </Typo.Caption>
          <Typo.Body variant="body10" color="gray400" lineHeight={1.5} center style={styles.guide}>
            {i18n.t("alarmPrompt.guide")}
          </Typo.Body>
          <Pressable
            accessibilityRole="button"
            onPress={() => void handleNotify()}
            style={({ pressed }) => [styles.notifyButton, pressed && { opacity: 0.85 }]}
          >
            <Typo.Body variant="body2" color="#FFFFFF">
              {i18n.t("alarmPrompt.notify")}
            </Typo.Body>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={dismiss} style={styles.laterButton}>
            <Typo.Body variant="body11" color="#A7A9B2">
              {i18n.t("alarmPrompt.later")}
            </Typo.Body>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: palette.gray0,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 24,
    paddingTop: 9,
    alignItems: "center",
  },
  handle: {
    width: 48,
    height: 4,
    borderRadius: 2,
    backgroundColor: palette.gray100,
    marginBottom: 24,
  },
  title: {
    marginBottom: 14,
  },
  guide: {
    marginTop: 5,
    marginBottom: 28,
  },
  notifyButton: {
    alignSelf: "stretch",
    height: 48,
    borderRadius: 10,
    backgroundColor: "#293038",
    alignItems: "center",
    justifyContent: "center",
  },
  laterButton: {
    height: 40,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
