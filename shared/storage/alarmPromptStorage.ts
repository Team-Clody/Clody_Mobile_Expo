import AsyncStorage from '@react-native-async-storage/async-storage';

const SHOWN_KEY = '@Clody:alarm:promptShown';

/** 홈 알림 설정 유도 바텀시트 노출 여부 (닫거나 '다음에 하기'를 누르면 기기당 1회로 종료) */
class AlarmPromptStorage {
  async setShown(): Promise<void> {
    await AsyncStorage.setItem(SHOWN_KEY, 'true');
  }

  async isShown(): Promise<boolean> {
    return (await AsyncStorage.getItem(SHOWN_KEY)) === 'true';
  }
}

export const alarmPromptStorage = new AlarmPromptStorage();
